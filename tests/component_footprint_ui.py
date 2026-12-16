"""Compact component interaction and routing: python tests/component_footprint_ui.py."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from app_server import running_app
import tempfile

ROOT=Path(__file__).resolve().parents[1]
with running_app() as base_url, sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge')
    page=browser.new_page(viewport={'width':1600,'height':1100})
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(base_url)
    page.wait_for_function("typeof catalog === 'function' && document.querySelectorAll('.card').length===Object.values(models).filter(m=>!m.legacy&&!m.internal).length")
    page.evaluate("""project={schemaVersion:2,name:'Limites compactos',nodes:[
        {id:'BX1',key:'enclosure-panel',x:0,y:0,layout:{width:440,height:340,depth:150}},
        {id:'Q1',key:'breaker-3p',x:120,y:180,parentId:'BX1'},
        {id:'Q2',key:'breaker-3p',x:550,y:180,parentId:'BX1'},
        {id:'PS1',key:'supply-din-12v',x:360,y:400,parentId:'BX1'}
        ],wires:[]};picked=new Set(['Q1']);past=[];future=[];showLayers(false);save();fit();""")
    assert page.evaluate("size(project.nodes[1])[0]===105 && size(project.nodes[1])[1]===176")
    surface=page.locator('.node[data-id="Q1"] .componentSurface').bounding_box()
    frame=page.locator('.node[data-id="Q1"]').bounding_box()
    assert surface['height'] < frame['height'] * .75
    x,y=frame['x']+frame['width']/2,frame['y']+frame['height']-5
    assert page.evaluate("([x,y])=>!document.elementFromPoint(x,y)?.closest('.node.electronic')",[x,y])
    page.mouse.move(x,y)
    page.mouse.down()
    assert page.evaluate('!!drag?.box'), 'empty mounting padding must not drag the component'
    page.mouse.up()
    page.evaluate("""const a=endpoint('Q1',1),b=endpoint('Q2',1);
        const bottom=project.nodes[1].y+size(project.nodes[1])[1]-8;
        project.wires=[{a:'Q1',p:1,b:'Q2',q:1,c:2,waypoints:[[a[0],bottom],[b[0],bottom]]}];
        selectWire(0);save();""")
    assert page.evaluate("""()=>{
        const node=project.nodes[1],physical=bounds(node),visual=visualBounds(node);
        const y=physical.y+physical.height-8;
        const points=routeConnection(project.wires[0],[],routingObstacles());
        return points.length>0 && wireSegments(points).some(({a,b})=>a[1]===y&&b[1]===y&&
            Math.min(a[0],b[0])<physical.x+physical.width&&Math.max(a[0],b[0])>physical.x) &&
            clearWirePath(points.slice(1,-1),routingObstacles()) && visual.height<physical.height;
    }"""), 'a wire must be able to use the empty band below the drawing'
    for angle in [0,37,90,185]:
        page.evaluate("angle=>{project.nodes[1].rotation=angle;project.nodes[3].rotation=angle;render()}",angle)
        assert page.evaluate("""()=>['Q1','PS1'].every(id=>{
            const node=project.nodes.find(n=>n.id===id);
            return [...document.querySelectorAll('.node[data-id="'+id+'"] .pin')].every((pin,i)=>{
                const r=pin.getBoundingClientRect(),worldPoint=endpoint(id,i),rect=cv.getBoundingClientRect();
                return Math.hypot(r.x+r.width/2-(rect.x+tx+worldPoint[0]*scale),
                    r.y+r.height/2-(rect.y+ty+worldPoint[1]*scale))<.1;
            });
        })"""), 'tightening the hit area must preserve pin alignment after rotation'
    page.evaluate("project.nodes[1].rotation=project.nodes[3].rotation=0;picked=new Set(['Q1','PS1']);render()")
    page.screenshot(path=str(Path(tempfile.gettempdir())/'nodebench-compact-components.png'))
    assert not errors,errors
    browser.close()
print('OK compact selection, empty padding passes pointer, wire crosses unused band, physical dimensions preserved and rotated pins stay aligned')
