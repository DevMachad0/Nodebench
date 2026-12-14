const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const context = vm.createContext({});
for (const file of [
  "services/board-drawing.js",
  "services/panel-drawing.js",
  "services/enclosure-drawing.js",
  "services/power-supply-drawing.js",
  "services/component-dimensions.js",
  "components/controllers/arduino-uno.js",
  "components/controllers/arduino-mega-2560.js",
  "components/switchgear/single-pole-breaker.js",
  "components/switchgear/three-pole-breaker.js",
  "components/switchgear/three-phase-contactor.js",
  "components/power/din-supply-12v.js",
  "components/enclosures/small-enclosure.js",
  "components/enclosures/medium-enclosure.js",
  "components/enclosures/panel-enclosure.js",
  "components/enclosures/din-rail.js",
  "components/enclosures/wiring-duct.js",
  "services/geometry.js",
  "services/enclosure-layout.js",
  "services/wire-routing.js",
]) {
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, "..", "src", file), "utf8"),
    context,
  );
}
vm.runInContext(
  `
let project={nodes:[],wires:[]};
const close=(a,b)=>Math.abs(a-b)<1e-8;
const testBox=()=>({id:'BX1',key:'enclosure-panel',x:0,y:0});
`,
  context,
);
const check = (code, message) =>
  assert(vm.runInContext(code, context), message);

check(
  `
const free={id:'U1',key:'uno',x:0,y:0,sizeScale:.35};
const freeSize=size(free);
close(freeSize[0],models.uno.displayWidth*.35) && close(freeSize[0]/freeSize[1],parts.uno.ratio);
`,
  "Loose components retain the existing freely chosen scale",
);
check(
  `
const box=testBox();project.nodes=[box,free];
assignEnclosure(free,box) && usesPhysicalScale(free) &&
close(size(free)[0],68.6*2) && close(size(free)[1],53.4*2) &&
free.sizeScale===.35 && rectContains(enclosureInterior(box),bounds(free));
`,
  "Enclosure membership uses physical millimetres, ignores free scale and clamps inside",
);
check(
  `
const envelope=size(free), visual=componentVisualBox(free);
const p0=visualPoint(free,0,0),p1=visualPoint(free,100,100);
close(visual.width/visual.height,parts.uno.ratio) &&
visual.width<=envelope[0] && visual.height<=envelope[1] &&
close(p0[0]/100*envelope[0],visual.x) && close(p0[1]/100*envelope[1],visual.y) &&
close(p1[0]/100*envelope[0],visual.x+visual.width) && close(p1[1]/100*envelope[1],visual.y+visual.height);
`,
  "Contained illustrations preserve aspect ratio and pin percentages include the inset",
);
check(
  `
free.rotation=37;
const pin=pinPosition(free,0,0), rad=37*Math.PI/180;
const localX=visual.x-envelope[0]/2,localY=visual.y-envelope[1]/2;
close(pin[0],free.x+envelope[0]/2+localX*Math.cos(rad)-localY*Math.sin(rad)) &&
close(pin[1],free.y+envelope[1]/2+localX*Math.sin(rad)+localY*Math.cos(rad));
`,
  "Arbitrarily rotated pins stay aligned with the contained drawing",
);
check(
  `
const big={id:'U2',key:'mega',x:800,y:700,sizeScale:.1,physicalSize:{width:700,height:500},railId:'old-rail'};
project.nodes.push(big);
const before=JSON.stringify(big);
!assignEnclosure(big,box) && JSON.stringify(big)===before;
`,
  "A tiny free-scale image cannot bypass physical fit, and failed membership rolls back entirely",
);
check(
  `
const smaller={id:'BX2',key:'enclosure-small',x:50,y:50};
project.nodes.push(smaller);
const tooTall={id:'QX',key:'breaker-1p',x:70,y:80};
!assignEnclosure(tooTall,smaller) && !tooTall.parentId;
`,
  "A real 88 mm breaker does not fit the compact box interior of 76 mm",
);
check(
  `
free.rotation=0;
const centreBefore=[free.x+size(free)[0]/2,free.y+size(free)[1]/2];
detachEnclosure(free);
!free.parentId && !usesPhysicalScale(free) &&
close(size(free)[0],freeSize[0]) &&
close(free.x+size(free)[0]/2,centreBefore[0]) && close(free.y+size(free)[1]/2,centreBefore[1]);
`,
  "Detaching restores free scale without jumping the component centre",
);
check(
  `
const a={id:'UA',key:'uno',x:0,y:0},b={id:'UB',key:'uno',x:0,y:0};
project.nodes=[box,a,b];
assignEnclosure(a,box,true) && assignEnclosure(b,box,true) &&
!rectanglesOverlap(bounds(a),bounds(b),6) &&
rectContains(enclosureInterior(box),bounds(a)) && rectContains(enclosureInterior(box),bounds(b));
`,
  "Automatic positioning respects physical component clearance",
);
check(
  `
const rail={id:'TR1',key:'rail-din',x:40,y:170,parentId:'BX1'};
const breaker={id:'Q1',key:'breaker-1p',x:100,y:117,parentId:'BX1'};
project.nodes=[box,rail,breaker];
snapToRail(breaker) && breaker.railId==='TR1' && breaker.rotation===0 &&
close(bounds(breaker).y+bounds(breaker).height/2,bounds(rail).y+bounds(rail).height/2);
`,
  "Compatible breakers snap to the centreline of nearby horizontal TS35 rails",
);
check(
  `
const collision={id:'Q2',key:'breaker-1p',x:100,y:117,parentId:'BX1'};
project.nodes.push(collision);
const old=[collision.x,collision.y,collision.rotation];
!snapToRail(collision) && collision.x===old[0] && collision.y===old[1] &&
collision.rotation===old[2] && !collision.railId;
`,
  "Proximity snapping rejects overlap and restores the previous pose",
);
check(`
snapToRail(collision,'TR1') && collision.railId==='TR1' &&
!rectanglesOverlap(bounds(breaker),bounds(collision),1.99) && railSupportsPart(collision,rail);
`, "Explicit assignment finds the nearest free slot instead of rejecting an occupied position");
check(
  `
const plain={id:'U3',key:'uno',x:200,y:120,parentId:'BX1'};
project.nodes.push(plain);
!snapToRail(plain,'TR1') && !plain.railId;
`,
  "A board without a DIN fitting is not mechanically mounted by proximity",
);
check(
  `
const otherBox={id:'BX2',key:'enclosure-panel',x:650,y:0};
const foreign={id:'Q3',key:'breaker-1p',x:100,y:117,parentId:'BX2'};
project.nodes.push(otherBox,foreign);
!snapToRail(foreign,'TR1');
`,
  "A rail from another enclosure cannot accept a component",
);
check(
  `
const vRail={id:'TRV',key:'rail-din',x:100,y:200,parentId:'BX1',rotation:90};
const vBreaker={id:'QV',key:'breaker-1p',x:270,y:180,parentId:'BX1'};
project.nodes=[box,vRail,vBreaker];
snapToRail(vBreaker,'TRV') && vBreaker.rotation===90 &&
close(bounds(vBreaker).x+bounds(vBreaker).width/2,bounds(vRail).x+bounds(vRail).width/2) &&
rectContains(enclosureInterior(box),bounds(vBreaker));
`,
  "Vertical TS35 rails rotate and align the equipment while keeping the envelope inside",
);
check(
  `
box.hidden=true;
!visibleInLayout(box) && !visibleInLayout(vRail) && !visibleInLayout(vBreaker);
`,
  "Hiding an enclosure also hides its mounted descendants",
);
check(
  `
box.hidden=false;vBreaker.hidden=true;
visibleInLayout(box) && visibleInLayout(vRail) && !visibleInLayout(vBreaker);
`,
  "A child can be hidden independently of its enclosure",
);
check(
  `
const ids=descendantsOf(['BX1']);
ids.size===3 && ['BX1','TRV','QV'].every(id=>ids.has(id));
`,
  "Enclosure group operations include all children once",
);
check(
  `
const originalOrder=project.nodes;
project.nodes=[vBreaker,vRail,box];
const railIds=descendantsOf(['TRV']),boxIds=descendantsOf(['BX1']);
project.nodes=originalOrder;
railIds.size===2 && railIds.has('QV') && !railIds.has('BX1') &&
boxIds.size===3 && ['BX1','TRV','QV'].every(id=>boxIds.has(id));
`,
  "Rail group operations include mounted equipment regardless of layer ordering",
);
check(
  `
validLayoutNode({id:'X',key:'enclosure-panel',x:0,y:0,layout:{width:400,height:300,depth:100}}) &&
validLayoutNode({id:'X',key:'rail-din',x:0,y:0,rotation:90,layout:{width:150,height:35}}) &&
!validLayoutNode({id:'X',key:'rail-din',x:0,y:0,layout:{height:40}}) &&
!validLayoutNode({id:'X',key:'enclosure-panel',x:0,y:0,rotation:90}) &&
!validLayoutNode({id:'X',key:'wiring-duct',x:0,y:0,rotation:37}) &&
!validLayoutNode({id:'X',key:'uno',x:0,y:0,layout:{width:100}}) &&
!validLayoutNode({id:'X',key:'uno',x:0,y:0,physicalSize:{width:NaN}}) &&
!validLayoutNode({id:'X',key:'uno',x:0,y:0,physicalSize:{width:-1}}) &&
!validLayoutNode({id:'X',key:'uno',x:0,y:0,physicalSize:[]}) &&
!validLayoutNode({id:'X',key:'uno',x:0,y:0,parentId:123}) &&
!validLayoutNode({id:'X',key:'uno',x:0,y:0,parentId:''}) &&
!validLayoutNode({id:'X',key:'uno',x:0,y:0,parentId:'bad id'}) &&
!validLayoutNode({id:'X',key:'breaker-1p',x:0,y:0,railId:''}) &&
!validLayoutNode({id:'X',key:'uno',x:0,y:0,railId:'TR1'});
`,
  "Layout validation rejects malformed dimensions, unsupported rotations and impossible DIN metadata",
);
check(
  `
validLayoutProject({nodes:[box,vRail,vBreaker]}) &&
!validLayoutProject({nodes:[{...vBreaker,parentId:'MISSING'}]}) &&
!validLayoutProject({nodes:[box,{...vBreaker,parentId:'QV'}]}) &&
!validLayoutProject({nodes:[box,{...vBreaker,railId:'MISSING'}]}) &&
!validLayoutProject({nodes:[box,rail,{...vBreaker,railId:'BX1'}]}) &&
!validLayoutProject({nodes:[box,otherBox,{...vRail,parentId:'BX2'},vBreaker]});
`,
  "Import validation rejects missing parents, self membership, wrong mount kinds and cross-box mounts",
);
check(
  `
models.fixture={displayWidth:100};
parts.fixture={ratio:2,pins:[['P',35,5]]};
componentDimensions.fixture={width:50,height:150};
const contained={id:'F1',key:'fixture',x:80,y:80,parentId:'BX1',sizeScale:.1};
project.nodes=[box,contained];
const physicalObstacles=routingObstacles(),fixtureObstacle=physicalObstacles.find(o=>o.id==='F1');
const access=terminalAccess('F1',0,physicalObstacles),actual=endpoint('F1',0);
close(fixtureObstacle.width,108) && close(fixtureObstacle.height,58) &&
close(access.point[0],actual[0]) && close(access.point[1],actual[1]) &&
close(access.exit[0],actual[0]) && close(access.exit[1],fixtureObstacle.y);
`,
  "Terminal approaches and compact routing clearance follow the visible image, ignoring empty mounting padding",
);
check(`{
const panel={id:'BOX',key:'enclosure-panel',x:0,y:0};
const mount={id:'R',key:'rail-din',x:40,y:170,parentId:'BOX'};
const contactor={id:'K',key:'contactor-3p',x:60,y:128,parentId:'BOX',railId:'R'};
const supply={id:'PS',key:'supply-din-12v',x:270,y:79.8,parentId:'BOX',railId:'R'};
const tripolar={id:'Q',key:'breaker-3p',x:167,y:117,parentId:'BOX'};
project.nodes=[panel,mount,contactor,supply,tripolar];
const supplyX=supply.x,contactorX=contactor.x;
if (!snapToRail(tripolar,'R') || !close(tripolar.x,163) || tripolar.railId!=='R' ||
    !railSupportsPart(tripolar,mount) || !close(supply.x,supplyX) || !close(contactor.x,contactorX)) false;
else {
  const pose=JSON.stringify(tripolar);
  const shortRail={id:'SHORT',key:'rail-din',x:400,y:170,parentId:'BOX',layout:{width:20,height:35,depth:7.5}};
  project.nodes.push(shortRail);
  const rejected=!snapToRail(tripolar,'SHORT');
  rejected && JSON.stringify(tripolar)===pose;
}
}`, "A tripolar breaker finds the gap between contactor and supply; a failed reassignment preserves its pose and mounting");
console.log(
  "OK free/physical size, undistorted pin placement, fit rejection, packing, DIN mounting, hierarchy visibility and malformed layout validation",
);
