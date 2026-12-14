const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const context = vm.createContext({});
for (const file of ["services/geometry.js", "services/wire-routing.js"]) {
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8"),
    context,
  );
}
vm.runInContext(
  `
const models={part:{displayWidth:50},box:{displayWidth:500},duct:{displayWidth:460},rail:{displayWidth:300}};
const parts={part:{ratio:1,pins:[['OUT',90,50]]},box:{ratio:1.25,kind:'enclosure',pins:[]},
 duct:{ratio:11.5,kind:'duct',pins:[]},rail:{ratio:300/35,kind:'rail',pins:[]}};
const project={nodes:[
 {id:'BOX',key:'box',x:0,y:0},
 {id:'DUCT',key:'duct',x:20,y:130,parentId:'BOX'},
 {id:'RAIL',key:'rail',x:40,y:60,parentId:'BOX'},
 {id:'A',key:'part',x:40,y:50,parentId:'BOX'},
 {id:'B',key:'part',x:400,y:50,parentId:'BOX'},
 {id:'C',key:'part',x:40,y:230,parentId:'BOX'},
 {id:'D',key:'part',x:400,y:230,parentId:'BOX'},
]};
function mechanicalKind(node){return parts[node.key].kind;}
function enclosureFor(node){return project.nodes.find(n=>n.id===node.parentId);}
function enclosureInterior(node){return {x:node.x+10,y:node.y+10,width:480,height:380};}
function visibleInLayout(node){return !node.hidden && !enclosureFor(node)?.hidden;}
const wire1={a:'A',p:0,b:'B',q:0},wire2={a:'C',p:0,b:'D',q:0};
`,
  context,
);
assert(
  vm.runInContext(
    `
const obstacles=routingObstacles();
obstacles.length===4 && obstacles.every(box=>!['BOX','DUCT','RAIL'].includes(box.id));
`,
    context,
  ),
  "Mechanical fixtures must not obstruct electrical wires",
);
assert(
  vm.runInContext(
    `
const first=routeConnection(wire1,[],obstacles);
const reserved=wireSegments(first);
const second=routeConnection(wire2,reserved,obstacles);
const inside=points=>points.every(([x,y])=>x>=10&&x<=490&&y>=10&&y<=390);
const usesDuct=points=>wireSegments(points).some(({a,b})=>a[1]===b[1] &&
 a[1]>=130&&a[1]<=170&&Math.abs(a[0]-b[0])>100);
first.length>2 && second.length>2 && inside(first)&&inside(second)&&
 usesDuct(first)&&usesDuct(second)&&clearWirePath(first.slice(1,-1),obstacles)&&clearWirePath(second.slice(1,-1),obstacles)&&
 wireSegments(first).concat(wireSegments(second)).every(({a,b})=>a[0]===b[0]||a[1]===b[1]) &&
 routeConflict(second,reserved)<100000;
`,
    context,
  ),
  "Shared-enclosure routes must use separate duct lanes, remain inside and avoid equipment",
);
assert(
  vm.runInContext(
    `
project.nodes.push({id:'BLOCK',key:'part',x:230,y:130,parentId:'BOX'});
const blockedObstacles=routingObstacles();
const detour=routeConnection(wire1,[],blockedObstacles);
detour.length>0 && clearWirePath(detour.slice(1,-1),blockedObstacles) && inside(detour);
`,
    context,
  ),
  "Equipment placed across a duct must still be avoided",
);
assert(
  vm.runInContext(
    `
project.nodes.find(n=>n.id==='DUCT').hidden=true;
enclosureRoutingDucts(project.nodes[0]).length===0;
`,
    context,
  ),
  "Hidden ducts must not influence the route",
);
assert(
  vm.runInContext(
    `
project.nodes.find(n=>n.id==='B').parentId=undefined;
commonWireEnclosure(wire1)===null && routeConnection(wire1,[],routingObstacles()).length>0;
`,
    context,
  ),
  "A wire leaving an enclosure must not be trapped by its interior walls",
);
assert(
  vm.runInContext(
    `
project.nodes[0].hidden=true;
routingObstacles().every(box=>box.id==='B');
`,
    context,
  ),
  "Hidden enclosures must hide descendant routing obstacles",
);
console.log(
  "OK mechanical overlays, enclosure confinement, parallel duct lanes, obstructions, hidden fixtures and external links",
);
assert(vm.runInContext(`
project.nodes[0].hidden=false;
project.nodes.find(n=>n.id==='B').parentId='BOX';
project.nodes.find(n=>n.id==='DUCT').hidden=false;
const assigned={...wire1,ductId:'DUCT'};
const assignedPath=routeConnection(assigned,[],routingObstacles());
assignedPath.length>0 && usesDuct(assignedPath) && inside(assignedPath) &&
clearWirePath(assignedPath.slice(1,-1),routingObstacles());
`,context),'an explicitly chosen duct must actually carry the wire');
assert(vm.runInContext(`
project.nodes=project.nodes.filter(n=>n.id!=='BLOCK');
for (const node of project.nodes) delete node.parentId;
const freePath=routeConnection(assigned,[],routingObstacles());
freePath.length>0 && usesDuct(freePath) && enclosureRoutingDucts(null).length===1;
`,context),'standalone ducts must work outside enclosures');
assert(vm.runInContext(`
const beforeDuctPath=routeConnection(assigned,[],routingObstacles());
project.nodes.find(n=>n.id==='DUCT').y+=50;
const movedDuctPath=routeConnection(assigned,[],routingObstacles());
movedDuctPath.length>0 && JSON.stringify(movedDuctPath)!==JSON.stringify(beforeDuctPath) &&
wireSegments(movedDuctPath).some(({a,b})=>a[1]===b[1]&&a[1]>=180&&a[1]<=220&&Math.abs(a[0]-b[0])>100);
`,context),'the assigned route must follow a moved duct');
console.log('OK explicit duct assignment, free ducts and following moved ducts');
