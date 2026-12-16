"""Interactive enclosure regression: python tests/enclosure_ui.py (Playwright/Edge)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from app_server import running_app
import tempfile,json
ROOT=Path(__file__).resolve().parents[1]
with running_app() as base_url, sync_playwright() as p:
 browser=p.chromium.launch(channel='msedge')
 page=browser.new_page(viewport={'width':1700,'height':1100},accept_downloads=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(base_url)
 page.wait_for_function("typeof catalog === 'function' && document.querySelectorAll('.card').length===Object.values(models).filter(m=>!m.legacy&&!m.internal).length")
 page.evaluate("project={schemaVersion:2,name:'Painel de montagem',nodes:[],wires:[]};save()")
 page.locator('#search').fill('Caixa para painel')
 page.locator('.card').click()
 assert page.evaluate("project.nodes[0].key==='enclosure-panel'")
 for name,value in [('width','360'),('height','300'),('depth','180')]:
  page.locator('#physicalDimensions input[name='+name+']').fill(value)
 page.locator('#physicalDimensions button').click()
 assert page.evaluate('layoutDimensions(project.nodes[0]).width===360')
 page.get_by_role('button',name='Adicionar trilho DIN',exact=True).click()
 assert page.evaluate("project.nodes[1].parentId==='BX1'")
 page.locator('#search').fill('Disjuntor trifásico')
 page.locator('.card').click()
 assert page.evaluate("project.nodes.find(n=>n.id==='Q1').parentId==='BX1'")
 assert page.locator('#partScale').is_disabled()
 page.locator('#mountRail').select_option('TR1')
 assert page.evaluate("project.nodes.find(n=>n.id==='Q1').railId==='TR1'")
 page.evaluate("picked=new Set(['BX1']);render()")
 page.get_by_role('button',name='Adicionar canaleta',exact=True).click()
 assert page.evaluate("project.nodes.find(n=>n.key==='wiring-duct').parentId==='BX1'")
 page.locator('#search').fill('Fonte DIN 24 V')
 page.locator('.card').click()
 assert page.evaluate("project.nodes.find(n=>n.id==='PS1').parentId==='BX1'")
 page.evaluate('showLayers(false);fit()')
 def pin(node,index):
  r=page.locator('.node[data-id="'+node+'"] .pin').nth(index).bounding_box()
  return r['x']+r['width']/2,r['y']+r['height']/2
 page.mouse.move(*pin('Q1',1));page.mouse.down();page.mouse.move(*pin('PS1',6),steps=15);page.mouse.up()
 assert page.evaluate('project.wires.length===1')
 assert page.evaluate('routeConnection(project.wires[0],[],routingObstacles()).length>1')
 # Container move carries descendants and the wire exactly once.
 before=page.evaluate('project.nodes.map(n=>({id:n.id,x:n.x,y:n.y}))')
 z=page.evaluate('scale')
 r=page.locator('.enclosureMove').bounding_box()
 page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2)
 page.mouse.down();page.mouse.move(r['x']+r['width']/2+60,r['y']+r['height']/2+35,steps=15);page.mouse.up()
 after=page.evaluate('project.nodes.map(n=>({id:n.id,x:n.x,y:n.y}))')
 for a,b in zip(before,after):
  assert abs(b['x']-a['x']-60/z)<0.01,(a,b)
  assert abs(b['y']-a['y']-35/z)<0.01,(a,b)
 # A marquee inside the enclosure selects its parts, without selecting the box.
 page.evaluate("picked=null;render()")
 r=page.locator('.node[data-id="BX1"]').bounding_box()
 page.mouse.move(r['x']+r['width']-40,r['y']+r['height']-40)
 page.mouse.down();page.mouse.move(r['x']+40,r['y']+40,steps=20);page.mouse.up()
 assert page.evaluate("picked instanceof Set && picked.has('Q1') && !picked.has('BX1')")
 # Pins remain aligned to the fitted illustration and freely rotated physical part.
 page.evaluate("const n=project.nodes.find(n=>n.id==='PS1');n.rotation=37;render()")
 assert page.evaluate("""()=>Array.from(document.querySelectorAll('.node[data-id="PS1"] .pin')).every((el,index)=>{
 const r=el.getBoundingClientRect(),target=nearestPin({clientX:r.x+r.width/2,clientY:r.y+r.height/2});return target?.id==='PS1'&&target.i===index;})""")
 page.evaluate("project.nodes.find(n=>n.id==='PS1').rotation=0;picked=new Set(['BX1']);copyNodes();pasteNodes()")
 assert page.evaluate("valid(project)&&project.nodes.length===10&&project.wires.length===2")
 assert page.evaluate("project.nodes.filter(n=>n.parentId==='BX2').length===4")
 page.evaluate("historyMove(past,future)")
 assert page.evaluate('project.nodes.length===5')
 page.evaluate("historyMove(future,past)")
 assert page.evaluate('project.nodes.length===10')
 page.evaluate("picked=new Set(['BX2']);remove()")
 assert page.evaluate("project.nodes.length===5&&project.wires.length===1&&valid(project)")
 # Hiding a box hides mounted parts and their wires; no ghost clickable pins.
 page.evaluate("project.nodes[0].hidden=true;save()")
 assert page.locator('.node').count()==0
 assert page.locator('#wires path').count()==0
 page.evaluate("project.nodes[0].hidden=false;save()")
 page.reload()
 assert page.evaluate("valid(project)&&project.nodes.length===5&&project.nodes.some(n=>n.railId==='TR1')")
 with page.expect_download() as info:page.locator('#export').click()
 output=Path(tempfile.gettempdir())/'enclosure-test-project.json';info.value.save_as(output)
 saved=json.loads(output.read_text(encoding='utf-8'))
 assert saved['nodes'][0]['layout']['width']==360
 page.evaluate("project.nodes=[];project.wires=[];save()")
 page.locator('#file').set_input_files(output)
 page.wait_for_function('project.nodes.length===5')
 assert page.evaluate('valid(project)')
 page.locator('#file').set_input_files(ROOT/'src'/'examples'/'organized-panel.json')
 page.wait_for_function('project.nodes.length===8')
 assert page.evaluate('valid(project) && project.wires.length===4')
 assert page.locator('#routingStatus').is_hidden()
 assert page.evaluate('project.nodes.filter(n=>n.parentId).every(n=>fitWithinEnclosure(n,enclosureFor(n),false))')
 # Compact layout and property controls remain reachable on mobile.
 page.set_viewport_size({'width':390,'height':844})
 assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
 assert not errors,errors
 print('PASS dimensions UI, catalog insertion, DIN mounting, wiring, moving box, marquee, contained pins, copy/remap, undo/redo, delete, visibility, save and JSON import/export')
 browser.close()
