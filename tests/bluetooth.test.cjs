const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of ['services/board-drawing.js', 'components/modules/bluetooth-hc05.js',
  'services/component-dimensions.js', 'services/geometry.js', 'services/enclosure-layout.js', 'services/connections.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8'), context);
assert(vm.runInContext(`
const part=parts['bluetooth-hc05'];
JSON.stringify(part.pins.map(p=>p[0]))===JSON.stringify(['STATE','RXD','TXD','GND','VCC','EN / KEY']) &&
new Set(part.pins.map(p=>p.slice(1).join(','))).size===6 &&
part.pins.every(p=>p[1]>0&&p[1]<100&&p[2]>0&&p[2]<100) &&
part.pinDirections.every(p=>p[0]===0&&p[1]===1) &&
models['bluetooth-hc05'].prefix==='BT' && !models['bluetooth-hc05'].legacy;
`, context));
assert(vm.runInContext(`
const project={nodes:[{id:'BT1',key:'bluetooth-hc05',x:0,y:0},{id:'BT2',key:'bluetooth-hc05',x:300,y:0}],wires:[]};
let graph=projectConnections(project);
part.pins.every((p,i)=>part.pins.every((q,j)=>i===j||!graph.connected('BT1',i,'BT1',j))) &&
!graph.connected('BT1',2,'BT2',1);
`, context), 'UART, control and supply pins must remain isolated without explicit wires');
assert(vm.runInContext(`
project.wires.push({a:'BT1',p:2,b:'BT2',q:1});graph=projectConnections(project);
graph.connected('BT1',2,'BT2',1)&&!graph.connected('BT1',1,'BT1',2)&&!graph.connected('BT1',3,'BT1',4);
`, context));
assert(vm.runInContext(`
project.nodes.push({id:'BOX',key:'testbox',x:0,y:0});parts.testbox={kind:'enclosure'};
const node=project.nodes[0];node.parentId='BOX';node.rotation=37;
const visual=componentVisualBox(node),physical=size(node);
Math.abs(physical[0]-33)<.001&&Math.abs(physical[1]-78.3)<.001&&
visual.width/physical[0]>.99&&visual.height/physical[1]>.99&&
part.pins.every((p,i)=>endpoint('BT1',i).every(Number.isFinite));
`, context));
console.log('OK HC-05: six-pin component-side orientation, isolated UART/supply, explicit TX-to-RX wiring and compact physical footprint');
