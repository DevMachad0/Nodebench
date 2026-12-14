const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
vm.runInThisContext(fs.readFileSync(require('node:path').join(__dirname,'../src/services/wire-routing.js'),'utf8'));
function sharedLength(a,b){
 if(a.horizontal!==b.horizontal)return 0;
 const axis=a.horizontal?0:1,cross=1-axis;
 if(Math.abs(a.a[cross]-b.a[cross])>.01)return 0;
 return Math.max(0,Math.min(Math.max(a.a[axis],a.b[axis]),Math.max(b.a[axis],b.b[axis]))-Math.max(Math.min(a.a[axis],a.b[axis]),Math.min(b.a[axis],b.b[axis])));
}
const fixtures=[
 [[[50,50],[250,200]],[[100,50],[300,200]],[[150,50],[350,200]]],
 [[[250,200],[50,50]],[[300,200],[100,50]],[[350,200],[150,50]]],
 [[[50,50],[250,50]],[[100,50],[300,50]],[[150,50],[350,50]]],
 [[[50,50],[50,250]],[[50,100],[50,300]],[[50,150],[50,350]]],
 [[[50,50],[250,200]],[[100,50],[300,200]],[[150,50],[350,200]]].map(([a,b])=>[[a[0]+74,a[1]-13],[b[0]+74,b[1]-13]])
];
for(const connections of fixtures){
 const reserved=[];
 for(const [a,b] of connections){
  const path=routeWire(a,b,reserved),segments=wireSegments(path);
  assert.deepEqual(path[0],a);assert.deepEqual(path.at(-1),b);
  for(const next of segments){assert(next.a[0]===next.b[0]||next.a[1]===next.b[1]);for(const prior of reserved)assert.equal(sharedLength(next,prior),0,'independent cables must not share a segment');}
  reserved.push(...segments);
 }
}
console.log('OK separated three-phase channels, reverse routing, horizontal/vertical endpoints and translated components');
// Intermediate equipment blocks the direct channel and needs multiple bends.
for(const [start,end,obstacles] of [
 [[0,0],[300,0],[{x:80,y:-40,width:140,height:80}]],
 [[0,0],[300,0],[{x:50,y:-40,width:50,height:160},{x:150,y:-120,width:50,height:160}]],
 [[0,0],[300,180],[{x:40,y:20,width:160,height:110}]]
]){
 const path=routeWire(start,end,[],obstacles);
 assert(path.length>0,'free exterior must remain routable');
 assert.deepEqual(path[0],start);assert.deepEqual(path.at(-1),end);
 assert(clearWirePath(path,obstacles),'route must avoid component interiors');
}
assert.deepEqual(routeWire([0,0],[50,50],[],[{x:40,y:40,width:20,height:20}]),[],'covered destination cannot receive a path through another component');
console.log('OK intermediate component avoidance, staggered barriers and covered-terminal handling');
// A free rotation must never turn the terminal approach into a diagonal.
const routingContext=vm.createContext({});
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../src/services/wire-routing.js'),'utf8'),routingContext);
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../src/services/geometry.js'),'utf8'),routingContext);
assert(vm.runInContext(`
const models={test:{displayWidth:100}};
const parts={test:{ratio:1,pins:[['OUT',35,12]]}};
const project={nodes:[{id:'A',key:'test',x:0,y:0},{id:'B',key:'test',x:350,y:300}]};
[0,2,37,89,90,103,180,185,270,359.9].every(angle=>{
  project.nodes[0].rotation=angle;
  project.nodes[1].rotation=angle+25;
  const obstacles=routingObstacles();
  const points=routeConnection({a:'A',p:0,b:'B',q:0},[],obstacles);
  return points.length>0&&wireSegments(points).every(({a,b})=>a[0]===b[0]||a[1]===b[1]);
});`,routingContext));
assert.deepEqual(simplifyWirePath([[0,0],[0,0],[0,10],[0,20],[10,20]]),[[0,0],[0,20],[10,20]]);
console.log('OK strictly orthogonal approaches on rotated parts and clean collinear paths');
assert(vm.runInContext(`
project.nodes[0].sizeScale=.1;
project.nodes[0].rotation=0;
project.nodes[1].sizeScale=1;
const factor=wireSizeFactor({a:'A',b:'B'});
const smallObstacle=routingObstacles().find(box=>box.id==='A');
factor===.1 && Math.abs(smallObstacle.width-10.8)<1e-9;
`,routingContext),'a reduced component must proportionally reduce wire geometry and terminal clearance');
console.log('OK mixed-size wires follow the smaller endpoint and scaled terminal clearance');
for (const [points,index,delta] of [
 [[[0,0],[100,0]],0,25],
 [[[0,0],[50,0],[50,100],[100,100]],1,30],
 [[[0,0],[50,0],[50,100],[100,100]],0,-25],
 [[[0,0],[50,0],[50,100],[100,100]],2,25],
]) {
 const original=structuredClone(points),moved=moveWireSegment(points,index,delta);
 assert.deepEqual(points,original,'editing must not mutate the initial gesture path');
 assert.deepEqual(moved[0],points[0]);
 assert.deepEqual(moved.at(-1),points.at(-1));
 assert(wireSegments(moved).every(({a,b})=>a[0]===b[0]||a[1]===b[1]));
}
assert(vm.runInContext(`
project.nodes[0].sizeScale=1;
project.nodes[1].rotation=0;
const manual={a:'A',p:0,b:'B',q:0,waypoints:[[-60,-60],[500,-60]]};
const manualPath=routeConnection(manual,[],routingObstacles());
manualPath.length>0 && manual.waypoints.every(p=>manualPath.some(q=>p[0]===q[0]&&p[1]===q[1])) &&
clearWirePath(manualPath.slice(1,-1),routingObstacles()) &&
wireSegments(manualPath).every(({a,b})=>a[0]===b[0]||a[1]===b[1]);
`,routingContext),'manual routes must preserve stops while avoiding equipment');
console.log('OK editable segments preserve terminals and orthogonal manual routes avoid equipment');
assert.deepEqual(cleanWireRoute([[0,0],[150,0],[150,50],[30,50],[30,0],[180,0]]),[[0,0],[180,0]],'closed excursions must be erased');
assert.deepEqual(cleanWireRoute([[0,0],[100,0],[25,0],[25,40]]),[[0,0],[25,0],[25,40]],'a reversing leg must never leave a dangling spur');
assert.deepEqual(cleanWireRoute([[0,0],[100,0],[100,40],[30,40],[30,-40],[180,-40]]),[[0,0],[30,0],[30,-40],[180,-40]],'crossings inside segments must erase loops');
console.log('OK loop removal, reversed-leg cleanup and crossing cleanup');
assert(vm.runInContext(`
const stable=routeConnection(manual,[],routingObstacles());
JSON.stringify(stable)===JSON.stringify(routeConnection(manual,wireSegments(stable),routingObstacles()));
`,routingContext),'reservations from other wires must not distort a manually positioned route');
