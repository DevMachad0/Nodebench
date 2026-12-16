const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of [
  'services/board-drawing.js', 'services/sensor-drawing.js', 'services/display-drawing.js',
  'components/sensors/door-sensors.js', 'components/sensors/magnetic-sensors.js', 'components/sensors/door-magnetic-contact.js', 'components/sensors/infrared-sensors.js',
  'components/actuators/solenoid-lock.js', 'components/actuators/electromagnetic-lock.js',
  'components/displays/lcd-16x2-i2c.js', 'components/displays/lcd-20x4-i2c.js',
  'components/displays/lcd-128x64-st7920.js', 'components/displays/oled-i2c.js',
  'services/component-dimensions.js', 'services/geometry.js', 'services/enclosure-layout.js', 'services/connections.js',
]) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8'), context);

const result = vm.runInContext(`
const expected={
 'door-magnetic-contact':['REED A','REED B'],
 'infrared-analog':['VCC','GND','AOUT'], 'infrared-digital':['VCC','GND','DOUT'],
 'lcd-16x2-i2c':['GND','VCC','SDA','SCL'], 'lcd-20x4-i2c':['GND','VCC','SDA','SCL'],
 'oled-128x64-i2c':['GND','VCC','SCL','SDA'],
 'lcd-128x64-st7920':['1 VSS','2 VDD','3 V0 / NC','4 RS / CS','5 R/W / SID','6 E / SCLK',
 '7 DB0','8 DB1','9 DB2','10 DB3','11 DB4','12 DB5','13 DB6','14 DB7','15 PSB','16 NC','17 /RST','18 VOUT / NC','19 LEDK','20 LEDA']
};
Object.keys(expected).length===7 && Object.entries(expected).every(([key,names])=>{
 const part=parts[key], dimensions=componentDimensions[key];
 return JSON.stringify(part.pins.map(p=>p[0]))===JSON.stringify(names) &&
 part.pins.every(p=>p[1]>=0&&p[1]<=100&&p[2]>=0&&p[2]<=100) &&
 new Set(part.pins.map(p=>p.slice(1).join(','))).size===names.length &&
 part.pinDirections.length===names.length && part.documentation.sources.length>0 &&
 dimensions.width>0&&dimensions.height>0&&dimensions.depth>0;
});
`, context);
assert(result, 'all variants must expose the documented, distinct terminals and have mounting dimensions');
assert(vm.runInContext(`
const project={nodes:Object.keys(expected).map((key,i)=>({id:'C'+i,key,x:i*500,y:0})),wires:[]};
const isolated=projectConnections(project);
project.nodes.every(node=>parts[node.key].pins.every((p,i)=>parts[node.key].pins.every((q,j)=>
 i===j || !isolated.connected(node.id,i,node.id,j))));
`, context), 'sensor signals, lock coils and display supply/bus terminals must not be modeled as short circuits');
assert(vm.runInContext(`
const first=project.nodes.find(n=>n.key==='lcd-16x2-i2c'),second=project.nodes.find(n=>n.key==='lcd-20x4-i2c');
project.wires.push({a:first.id,p:2,b:second.id,q:2});
const bus=projectConnections(project);
bus.connected(first.id,2,second.id,2) && !bus.connected(first.id,2,second.id,3) && !bus.connected(first.id,0,first.id,1);
`, context), 'shared I2C data must remain separate from clock and supply');
assert(vm.runInContext(`
function enclosureFor(node){return node.parentId ? {id:'BOX'} : undefined;}
project.nodes.every(node=>{
 node.parentId='BOX';node.rotation=37;
 const box=componentVisualBox(node),sizeMm=physicalDimensions(node),physical=size(node),view=visualBounds(node);
 return Math.abs(physical[0]-sizeMm.width*2)<.001 && Math.abs(physical[1]-sizeMm.height*2)<.001 &&
 box.width/physical[0]>.98 && box.height/physical[1]>.98 &&
 view.width>0&&view.height>0&&parts[node.key].pins.every((p,i)=>endpoint(node.id,i).every(Number.isFinite));
});
`, context), 'new drawings must fit their physical envelopes without excess padding and keep rotated pins finite');
assert(vm.runInContext(`['door-magnetic-digital','door-magnetic-analog','magnetic-digital','magnetic-analog','lock-solenoid','lock-electromagnetic'].every(key=>models[key].legacy)`,context));
console.log('OK 7 sensor/display variants: reed contact, pinouts, isolated signals, I2C, physical sizes, rotation and hidden legacy variants');
