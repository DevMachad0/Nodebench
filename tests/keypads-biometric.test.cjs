const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of ['services/board-drawing.js', 'components/modules/matrix-keypads.js', 'components/modules/fingerprint-fpm10a.js',
  'services/component-dimensions.js', 'services/geometry.js', 'services/enclosure-layout.js', 'services/connections.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8'), context);
assert(vm.runInContext(`
const expected={
 'keypad-4x4':['R1','R2','R3','R4','C1','C2','C3','C4'],
 'keypad-3x4':['R1','R2','R3','R4','C1','C2','C3'],
 'fingerprint-fpm10a':['NC1','NC2','VCC','TXD','RXD','GND']
};
Object.entries(expected).every(([key,names])=>{
 const p=parts[key];
 return JSON.stringify(p.pins.map(pin=>pin[0]))===JSON.stringify(names)&&
 p.pins.every(pin=>pin[1]>0&&pin[1]<100&&pin[2]>0&&pin[2]<100)&&
 new Set(p.pins.map(pin=>pin.slice(1).join(','))).size===names.length&&p.documentation.sources.length>0;
});
`,context));
assert(vm.runInContext(`
const full=parts['keypad-4x4'].keyMatrix,phone=parts['keypad-3x4'].keyMatrix;
full.rows===4&&full.columns===4&&full.keys.flat().join('')==='123A456B789C*0#D'&&
phone.rows===4&&phone.columns===3&&phone.keys.flat().join('')==='123456789*0#'&&
full.keys.every(row=>row.length===4)&&phone.keys.every(row=>row.length===3);
`,context),'every key must have a unique row/column mapping, including A-D and *0#');
assert(vm.runInContext(`
const project={nodes:Object.keys(expected).map((key,i)=>({id:'N'+i,key,x:i*400,y:0})),wires:[]};
let graph=projectConnections(project);
project.nodes.every(n=>parts[n.key].pins.every((p,i)=>parts[n.key].pins.every((q,j)=>i===j||!graph.connected(n.id,i,n.id,j))));
`,context),'passive matrix contacts, unused biometric pins, supply and UART must not be shorted');
assert(vm.runInContext(`
project.wires.push({a:'N0',p:0,b:'N1',q:0});graph=projectConnections(project);
graph.connected('N0',0,'N1',0)&&!graph.connected('N0',0,'N0',4)&&!graph.connected('N2',0,'N2',5)&&!graph.connected('N2',3,'N2',4);
`,context));
assert(vm.runInContext(`
parts.box={kind:'enclosure'};project.nodes.push({id:'BOX',key:'box'});
project.nodes.filter(n=>n.id!=='BOX').every(n=>{
 n.parentId='BOX';n.rotation=37;
 const visual=componentVisualBox(n),physical=size(n);
 return visual.width/physical[0]>.99&&visual.height/physical[1]>.99&&
 parts[n.key].pins.every((p,i)=>endpoint(n.id,i).every(Number.isFinite));
});
`,context));
console.log('OK 4x4/3x4 key layout, row/column terminals, passive isolation, biometric UART/NC pins, compact footprints and rotation');
