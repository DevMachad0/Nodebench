const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..", "src");
const context = vm.createContext({});
for (const file of [
  "services/board-drawing.js",
  "services/power-supply-drawing.js",
  "services/connections.js",
  "components/connectors/common-busbar.js",
  ...fs
    .readdirSync(path.join(root, "components/power"))
    .map((name) => "components/power/" + name),
])
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context);

assert(
  vm.runInContext(
    `
const groupsFor = key => new ConnectionMap(parts[key].connections || []);
['supply-din-12v', 'supply-din-24v'].every(key => {
  const g=groupsFor(key);
  return g.connected(0,1) && g.connected(2,3) && !g.connected(0,2) &&
    [4,5,6].every(i=>[0,1,2,3,4,5,6].every(j=>i===j || !g.connected(i,j)));
}) && ['supply-metal-12v', 'supply-metal-24v'].every(key => {
  const g=groupsFor(key);
  return g.connected(3,4) && g.connected(5,6) && !g.connected(3,5) &&
    [0,1,2].every(i=>[0,1,2,3,4,5,6].every(j=>i===j || !g.connected(i,j)));
});
`,
    context,
  ),
  "Duplicated DC contacts must be common, with L/N/PE and opposite polarity isolated",
);

assert(
  vm.runInContext(
    `
const charger=groupsFor('charger-tp4056');
charger.connected(1,3) && !charger.connected(0,2) && !charger.connected(0,1) &&
['battery-li-ion-1s','battery-li-ion-3s','battery-sla-12v','battery-9v-arduino']
  .every(key=>!groupsFor(key).connected(0,1));
`,
    context,
  ),
  "Charger has common GND only. A battery voltage source must never short its poles",
);

assert(
  vm.runInContext(
    `
const assembly={nodes:[{id:'PS1',key:'supply-din-24v'},{id:'X1',key:'busbar-common'},
  {id:'PS2',key:'supply-metal-12v'},{id:'U1',key:'charger-tp4056'},
  {id:'BT1',key:'battery-li-ion-1s'}], wires:[
  {a:'PS1',p:2,b:'X1',q:0},
  {a:'U1',p:2,b:'BT1',q:0},{a:'U1',p:3,b:'BT1',q:1}
]};
const circuit=projectConnections(assembly);
circuit.connected('PS1',3,'X1',7) && !circuit.connected('PS1',0,'X1',0) &&
!circuit.connected('PS1',4,'X1',0) && !circuit.connected('PS1',3,'PS2',5) &&
circuit.connected('U1',1,'BT1',1) && circuit.connected('U1',2,'BT1',0) &&
!circuit.connected('BT1',0,'BT1',1);
`,
    context,
  ),
  "Distribution continuity must propagate through wires without merging sources or battery poles",
);

assert(
  vm.runInContext(
    `
parts['supply-din-12v'].pins.map(p=>p[0]).join('|') ===
 'TB2.1 −V|TB2.2 −V|TB2.3 +V|TB2.4 +V|TB1.1 PE|TB1.2 N|TB1.3 L' &&
parts['supply-metal-24v'].pins.map(p=>p[0]).join('|') ===
 'TB.1 L|TB.2 N|TB.3 PE|TB.4 −V|TB.5 −V|TB.6 +V|TB.7 +V';
`,
    context,
  ),
  "Physical terminal order must match the EDR-120 and LRS-150 reference diagrams",
);
console.log(
  "OK power terminal assignments, DC continuity, AC/PE isolation, battery polarity and external distribution",
);
