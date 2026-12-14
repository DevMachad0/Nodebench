const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of [
  'services/board-drawing.js', 'services/component-values.js',
  'components/connectors/pcb-terminal-2p.js', 'components/connectors/din-terminal.js',
  'components/connectors/common-busbar.js', 'components/connectors/three-phase-distributor.js',
  'components/modules/lm2596-buck.js', 'components/passives/rotary-potentiometer.js',
  'components/passives/trimpot.js',
]) vm.runInContext(fs.readFileSync(path.join(__dirname,'..','src',file),'utf8'),context);
assert(vm.runInContext(`
const joins = (key,a,b) => parts[key].connections.some(group=>group.includes(a)&&group.includes(b));
joins('terminal-pcb-2p',0,2) && joins('terminal-pcb-2p',1,3) && !joins('terminal-pcb-2p',0,1) &&
joins('terminal-din',0,1) &&
parts['busbar-common'].connections[0].length===8 &&
joins('distribution-3p',0,3) && joins('distribution-3p',4,7) && joins('distribution-3p',8,11) &&
!joins('distribution-3p',0,4) && !joins('distribution-3p',4,8) &&
joins('buck-lm2596',1,3) && !joins('buck-lm2596',0,2)
`,context),'distribution must preserve fixed contacts and isolate different phases');
assert(vm.runInContext(`
['potentiometer','trimpot'].every(key=>{
  const node={key,properties:{value:10000,position:0}};
  const first=componentImage(node);
  if(!validComponentProperties(node))return false;
  node.properties.position=100;
  const last=componentImage(node);
  if(!validComponentProperties(node)||first===last)return false;
  node.properties.position=-1;
  if(validComponentProperties(node))return false;
  node.properties.position=101;
  return !validComponentProperties(node);
});
`,context),'adjustment must support both end stops, update the drawing and reject invalid positions');
console.log('OK PCB isolation, DIN continuity, common bus, three isolated phases, buck ground, adjustable pot/trimpot limits');
