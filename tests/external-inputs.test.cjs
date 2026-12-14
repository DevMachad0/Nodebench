const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of ['services/board-drawing.js','services/connections.js','components/inputs/external-inputs.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','src',file),'utf8'),context);
assert(vm.runInContext(`
Object.keys(models).length===3 && Object.values(models).every(m=>m.category==='Entradas') &&
parts['input-phase'].pins.length===1 && parts['input-neutral'].pins.length===1 && parts['input-dc'].pins.length===2 &&
Object.values(parts).every(p=>p.pins.every(pin=>pin[1]>=0&&pin[1]<=100&&pin[2]>=0&&pin[2]<=100));
`,context));
assert(vm.runInContext(`
const project={nodes:[{id:'DC1',key:'input-dc'},{id:'DC2',key:'input-dc'},
{id:'L1',key:'input-phase'},{id:'N1',key:'input-neutral'},{id:'L2',key:'input-phase'}],wires:[]};
const separate=projectConnections(project);
!separate.connected('DC1',0,'DC1',1) && !separate.connected('DC1',0,'DC2',0) &&
!separate.connected('L1',0,'L2',0) && !separate.connected('L1',0,'N1',0);
`,context),'polarity, conductor labels and repeated inputs must not create implicit electrical connections');
assert(vm.runInContext(`
project.wires.push({a:'L1',p:0,b:'L2',q:0});
const wired=projectConnections(project);
wired.connected('L1',0,'L2',0) && !wired.connected('L1',0,'N1',0) && !wired.connected('DC1',0,'DC1',1);
`,context));
console.log('OK external entry catalog, terminal positions, DC polarity isolation and explicit conductor connectivity');
