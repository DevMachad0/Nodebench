"""Mounted rail assembly regression: python tests/rail_drag_ui.py."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from app_server import running_app

ROOT = Path(__file__).resolve().parents[1]
with running_app() as base_url, sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge')
    page = browser.new_page(viewport={'width':1600,'height':1050})
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(base_url)
    page.wait_for_function("typeof catalog === 'function' && document.querySelectorAll('.card').length===Object.values(models).filter(m=>!m.legacy&&!m.internal).length")
    page.evaluate("""project={schemaVersion:2,name:'Trilho e componentes',nodes:[
        {id:'BX1',key:'enclosure-panel',x:0,y:0,layout:{width:440,height:360,depth:150}},
        {id:'Q1',key:'breaker-1p',x:140,y:170,parentId:'BX1'},
        {id:'Q2',key:'breaker-1p',x:250,y:170,parentId:'BX1',hidden:true},
        {id:'TR1',key:'rail-din',x:80,y:220,parentId:'BX1'},
        {id:'Q3',key:'breaker-1p',x:640,y:420,parentId:'BX1'}
        ],wires:[]};
        for(const id of ['Q1','Q2']) {
          if(!snapToRail(project.nodes.find(n=>n.id===id),'TR1')) throw Error('fixture mount failed');
        }
        project.wires=[{a:'Q1',p:0,b:'Q2',q:0,c:0,waypoints:[[180,110],[270,110]]}];
        past=[];future=[];picked=null;showLayers(false);save();fit();""")

    def positions():
        return page.evaluate('Object.fromEntries(project.nodes.map(n=>[n.id,[n.x,n.y]]))')

    def drag_at(x,y,dx,dy):
        page.mouse.move(x,y)
        page.mouse.down()
        assert page.evaluate("drag?.items?.length===3 && drag.items.some(i=>i.node.id==='Q2')")
        page.mouse.move(x+dx,y+dy,steps=12)
        page.mouse.up()

    before=positions()
    points=page.evaluate('project.wires[0].waypoints')
    z=page.evaluate('scale')
    label=page.locator('.railDragHandle').bounding_box()
    drag_at(label['x']+label['width']/2,label['y']+label['height']/2,45,30)
    after=positions()
    for id in ['TR1','Q1','Q2']:
        assert abs(after[id][0]-before[id][0]-45/z)<0.01
        assert abs(after[id][1]-before[id][1]-30/z)<0.01
    assert after['Q3']==before['Q3'] and after['BX1']==before['BX1']
    assert page.evaluate("['Q1','Q2'].every(id=>project.nodes.find(n=>n.id===id).railId==='TR1') && valid(project)")
    moved_points=page.evaluate('project.wires[0].waypoints')
    for a,b in zip(points,moved_points):
        assert abs(b[0]-a[0]-45/z)<0.01 and abs(b[1]-a[1]-30/z)<0.01
    page.evaluate('historyMove(past,future)')
    assert positions()==before
    page.evaluate('historyMove(future,past)')
    assert positions()==after
    # The rail image itself also moves its complete assembly.
    rail=page.locator('.node[data-id="TR1"]').bounding_box()
    drag_at(rail['x']+rail['width']-20,rail['y']+rail['height']/2,20,20)
    assert page.evaluate("['Q1','Q2'].every(id=>railSupportsPart(project.nodes.find(n=>n.id===id),project.nodes.find(n=>n.id==='TR1'))) && valid(project)")
    # Clamp the entire assembly at the box boundary, including hidden equipment.
    label=page.locator('.railDragHandle').bounding_box()
    drag_at(label['x']+label['width']/2,label['y']+label['height']/2,1200,1200)
    assert page.evaluate("project.nodes.filter(n=>['TR1','Q1','Q2'].includes(n.id)).every(n=>rectContains(enclosureInterior(project.nodes[0]),bounds(n)))")
    saved=positions()
    page.reload()
    page.wait_for_function("project.name==='Trilho e componentes'")
    assert positions()==saved
    assert page.evaluate("project.nodes.find(n=>n.id==='Q2').railId==='TR1' && valid(project)")
    assert not errors,errors
    browser.close()
print('OK rail image/label drag, hidden mounted parts, unassigned parts stay, wires, mounting preservation, bounds, history and persistence')
