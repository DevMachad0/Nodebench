"""HC-05 catalog and wiring regression: python tests/bluetooth_ui.py."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from app_server import running_app
import tempfile,json

with running_app() as base_url, sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge')
    page=browser.new_page(viewport={'width':1600,'height':1100},accept_downloads=True)
    errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(base_url)
    page.wait_for_function("typeof catalog === 'function' && document.querySelectorAll('.card').length===Object.values(models).filter(m=>!m.legacy&&!m.internal).length")
    page.evaluate("project={schemaVersion:2,name:'Bluetooth HC-05',nodes:[],wires:[]};picked=null;save()")
    page.locator('#search').fill('bluetoof')
    assert page.locator('.card').count()==1
    page.locator('.card').click()
    assert page.evaluate("project.nodes[0].key==='bluetooth-hc05'&&project.nodes[0].id==='BT1'&&valid(project)")
    page.evaluate('showLayers(true);fit()')
    page.locator('#pinout').click()
    assert page.locator('#pinoutTerminals tbody tr').count()==6
    assert page.locator('#pinoutSources a').count()==2
    page.keyboard.press('Escape')
    page.evaluate('showLayers(false);fit()')
    for index in range(6):
        page.locator('.node .pin').nth(index).click(force=True)
        assert page.evaluate('pending.i')==index
        page.keyboard.press('Escape')
    for angle in [37,90,180]:
        page.evaluate('angle=>{project.nodes[0].rotation=angle;render()}',angle)
        assert page.evaluate("""()=>[...document.querySelectorAll('.node .pin')].every((el,index)=>{
            const r=el.getBoundingClientRect(),pin=nearestPin({clientX:r.x+r.width/2,clientY:r.y+r.height/2});
            return pin?.id==='BT1'&&pin.i===index;
        })""")
    page.evaluate("""project.nodes=[{id:'U1',key:'esp',x:30,y:50},
        {id:'BT1',key:'bluetooth-hc05',x:380,y:100}];picked=null;save();fit();""")
    rx=page.evaluate("parts.esp.pins.findIndex(p=>p[0].includes('RX0'))")
    tx=page.evaluate("parts.esp.pins.findIndex(p=>p[0].includes('TX0'))")
    assert rx>=0 and tx>=0
    def pin(id,index):
        r=page.locator('.node[data-id="'+id+'"] .pin').nth(index).bounding_box()
        return r['x']+r['width']/2,r['y']+r['height']/2
    for a,i,b,j in [('BT1',2,'U1',rx),('U1',tx,'BT1',1)]:
        page.mouse.move(*pin(a,i));page.mouse.down();page.mouse.move(*pin(b,j),steps=12);page.mouse.up()
    assert page.evaluate('project.wires.length===2&&valid(project)')
    page.evaluate("picked=new Set(['BT1']);copyNodes();pasteNodes()")
    assert page.evaluate("project.nodes.some(n=>n.id==='BT2')&&valid(project)")
    page.evaluate('historyMove(past,future)')
    assert page.evaluate('project.nodes.length===2')
    with page.expect_download() as event:
        page.locator('#export').click()
    exported=json.loads(Path(event.value.path()).read_text(encoding='utf-8'))
    with tempfile.TemporaryDirectory() as directory:
        file=Path(directory)/'bluetooth.json';file.write_text(json.dumps(exported),encoding='utf-8')
        page.evaluate('project=emptyProject();save()')
        page.locator('#file').set_input_files(str(file))
        page.wait_for_function("project.name==='Bluetooth HC-05'")
    page.reload()
    page.wait_for_function("project.nodes.length===2&&project.wires.length===2")
    assert page.evaluate('valid(project)')
    assert not errors,errors
    browser.close()
print('OK HC-05 catalog/search, six terminal clicks, pinout, rotation, UART wiring, duplication, undo, JSON import/export and reload')
