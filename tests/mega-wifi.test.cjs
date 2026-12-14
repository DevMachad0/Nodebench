const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const context=vm.createContext({structuredClone});
for(const file of ['services/board-drawing.js','services/component-values.js','services/connections.js','services/board-configuration.js','components/controllers/arduino-mega-2560.js','components/controllers/mega-wifi-r3.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','src',file),'utf8'),context);
}
vm.runInContext(`
const part=parts['mega-wifi'];
function settings(switches,serialPort=3){return {dip:Array.from({length:8},(_,i)=>switches.includes(i+1)),serialPort}}
function check(condition,message){if(!condition)throw Error(message)}
check(part.pins.length===106,'header count');
check(part.pins[92][0].includes('RX')&&part.pins[99][0].includes('TX'),'ESP header UART pinout');
check(part.pins[94][0].includes('GPIO0'),'ESP boot contact');
const independent=part.logicFor(settings([]));
check(!independent.connected(99,22)&&!independent.connected(92,23),'independent MCUs');
const linked3=part.logicFor(settings([1,2]));
check(linked3.connected(99,22)&&linked3.connected(92,23)&&!linked3.connected(99,42),'Mega Serial3');
const linked0=part.logicFor(settings([1,2],0));
check(linked0.connected(99,42)&&linked0.connected(92,43)&&!linked0.connected(99,22),'Mega Serial0');
const usbMega=part.logicFor(settings([3,4]));
check(usbMega.connected('USB TX / CH340G',42)&&usbMega.connected('USB RX / CH340G',43),'USB to Mega');
check(!usbMega.usbEsp&&!usbMega.megaEsp&&!usbMega.warnings.length,'USB Mega isolation');
const usbEsp=part.logicFor(settings([5,6]));
check(usbEsp.connected('USB TX / CH340G',92)&&usbEsp.connected('USB RX / CH340G',99),'USB to ESP');
check(!usbEsp.gpio0Grounded,'normal ESP startup');
check(part.logicFor(settings([5,6,7])).gpio0Grounded,'ESP flash mode');
check(!part.logicFor(settings([1,2,3,4])).warnings.length,'combined Serial3 must be valid');
check(part.logicFor(settings([1,2,3,4],0)).warnings.length>0,'Serial0 driver conflict');
check(!part.validConfiguration(settings([1,2],2)),'invalid serial rejected');
check(!part.validConfiguration({dip:[true],serialPort:3}),'incomplete DIP rejected');
for(let mask=0;mask<256;mask++)for(const serialPort of [0,3]){
  const configuration={dip:Array.from({length:8},(_,i)=>!!(mask&(1<<i))),serialPort};
  const state=part.logicFor(configuration);
  check(state.gpio0Grounded===configuration.dip[6],'DIP7 controls GPIO0');
  check(!state.connected(38,98)&&!state.connected(37,98),'supply rails must stay separate');
  const other=structuredClone(configuration);other.dip[7]=!other.dip[7];
  check(JSON.stringify(state.connections)===JSON.stringify(part.logicFor(other).connections),'DIP8 is reserved');
  const contacts=state.connections.flat();
  check(contacts.every(i=>Number.isInteger(i)&&i>=0&&i<106),'physical header contacts only');
  check(new Set(contacts).size===contacts.length,'connection groups partition terminals');
}
const board={id:'U1',key:'mega-wifi',configuration:settings([1,2])};
const other={id:'U2',key:'mega-wifi'};
const circuit={nodes:[board,other],wires:[{a:'U1',p:99,b:'U2',q:92}]};
check(projectConnections(circuit).connected('U1',22,'U2',92),'DIP route must propagate to external wires');
board.configuration=settings([]);
check(!projectConnections(circuit).connected('U1',22,'U2',92),'opening DIP must disconnect routed MCU');
check(other.configuration===undefined,'instances must be independent');
`,context);
console.log('OK 106 headers, official UART/USB/boot modes, 512 DIP/selector combinations, conflicts, per-instance state and external connectivity');
