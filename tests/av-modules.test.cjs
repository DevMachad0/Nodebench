const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of ['services/board-drawing.js', 'components/modules/traffic-light.js', 'components/modules/active-buzzer.js',
  'components/modules/microphone-ky038.js', 'components/modules/camera-spi-ir.js', 'services/component-dimensions.js',
  'services/geometry.js', 'services/enclosure-layout.js', 'services/connections.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8'), context);
assert(vm.runInContext(`
const expected={
 'led-traffic-light':['GND','R','Y','G'],
 'buzzer-active-module':['GND','I/O','VCC'],
 'microphone-ky038':['AO','GND','VCC','DO'],
 'camera-spi-ir':['CS','MOSI','MISO','SCLK','GND','VCC','SDA','SCL','IR+','IR−']
};
Object.entries(expected).every(([key,names])=>{
 const part=parts[key],dimensions=componentDimensions[key];
 return JSON.stringify(part.pins.map(p=>p[0]))===JSON.stringify(names)&&
 part.pins.every(p=>p[1]>0&&p[1]<100&&p[2]>0&&p[2]<100)&&
 new Set(part.pins.map(p=>p.slice(1).join(','))).size===names.length&&
 dimensions.width>0&&dimensions.height>0&&dimensions.depth>0&&part.documentation.sources.length>0;
});
`,context));
assert(vm.runInContext(`
const project={nodes:Object.keys(expected).map((key,i)=>({id:'M'+i,key,x:i*400,y:0})),wires:[]};
const graph=projectConnections(project);
project.nodes.every(n=>parts[n.key].pins.every((p,i)=>parts[n.key].pins.every((q,j)=>i===j||!graph.connected(n.id,i,n.id,j))));
`,context),'LED colors, buzzer control, AO/DO and camera/IR supplies must not be modeled as shorts');
assert(vm.runInContext(`
const cam=project.nodes.find(n=>n.key==='camera-spi-ir');
!graph.connected(cam.id,4,cam.id,9)&&!graph.connected(cam.id,5,cam.id,8)&&
!graph.connected(cam.id,3,cam.id,7)&&!graph.connected(cam.id,1,cam.id,2);
`,context),'the external IR power connector and the SPI/SCCB signals must remain distinct');
assert(vm.runInContext(`
parts.box={kind:'enclosure'};project.nodes.push({id:'BOX',key:'box'});
project.nodes.filter(n=>n.id!=='BOX').every(n=>{
 n.parentId='BOX';n.rotation=37;
 const physical=size(n),visual=componentVisualBox(n);
 return visual.width/physical[0]>.99&&visual.height/physical[1]>.99&&
 parts[n.key].pins.every((p,i)=>endpoint(n.id,i).every(Number.isFinite));
});
`,context));
console.log('OK traffic light, active buzzer, KY-038 and SPI/IR camera: pinouts, signal isolation, separate IR power and compact rotated footprints');
