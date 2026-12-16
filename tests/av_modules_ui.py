"""Traffic light, buzzer, microphone and SPI/IR camera integration."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from app_server import running_app
import json,tempfile

MODULES={'led-traffic-light':4,'buzzer-active-module':3,'microphone-ky038':4,'camera-spi-ir':10}
with running_app() as base_url, sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge')
    page=browser.new_page(viewport={'width':1700,'height':1150},accept_downloads=True)
    errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(base_url)
    page.wait_for_function("typeof catalog==='function'&&document.querySelectorAll('.card').length===Object.values(models).filter(m=>!m.legacy&&!m.internal).length")
    for query,key in [('semaforo','led-traffic-light'),('buzer','buzzer-active-module'),
                      ('microfone','microphone-ky038'),('camera','camera-spi-ir')]:
        page.locator('#search').fill(query)
        assert page.locator('.card[data-key="'+key+'"]').count()==1
    page.locator('#search').fill('')
    for key,count in MODULES.items():
        page.evaluate("project={schemaVersion:2,name:'Módulos',nodes:[],wires:[]};picked=null;save()")
        page.locator('.card[data-key="'+key+'"]').click()
        assert page.evaluate('project.nodes.length===1&&valid(project)'),key
        page.evaluate('showLayers(true);fit()')
        page.locator('#pinout').click()
        assert page.locator('#pinoutTerminals tbody tr').count()==count,key
        page.keyboard.press('Escape')
        page.evaluate('showLayers(false);fit()')
        for index in range(count):
            page.locator('.node .pin').nth(index).click(force=True)
            assert page.evaluate('pending.i')==index,key
            page.keyboard.press('Escape')
        for angle in [37,90]:
            page.evaluate('angle=>{project.nodes[0].rotation=angle;render()}',angle)
            assert page.evaluate("""()=>[...document.querySelectorAll('.node .pin')].every((el,i)=>{
                const r=el.getBoundingClientRect(),pin=nearestPin({clientX:r.x+r.width/2,clientY:r.y+r.height/2});
                return pin?.id===project.nodes[0].id&&pin.i===i;
            })"""),key
    # SPI camera wiring works with both Uno and ESP board geometries.
    for board in ['uno','esp']:
        page.evaluate("""board=>{project={schemaVersion:2,name:'Câmera Arduino ESP',nodes:[
            {id:'U1',key:board,x:40,y:100},{id:'CAM1',key:'camera-spi-ir',x:520,y:130}
            ],wires:[]};picked=null;past=[];future=[];save();fit();}""",board)
        clock=page.evaluate("board=>parts[board].pins.findIndex(p=>board==='uno'?p[0].startsWith('D13'):p[0].startsWith('GPIO18'))",board)
        assert clock>=0
        def pin(id,index):
            r=page.locator('.node[data-id="'+id+'"] .pin').nth(index).bounding_box()
            return r['x']+r['width']/2,r['y']+r['height']/2
        page.mouse.move(*pin('CAM1',3));page.mouse.down();page.mouse.move(*pin('U1',clock),steps=12);page.mouse.up()
        assert page.evaluate('project.wires.length===1&&valid(project)'),board
    page.evaluate("picked=new Set(['CAM1']);copyNodes();pasteNodes()")
    assert page.evaluate("project.nodes.some(n=>n.id==='CAM2')&&valid(project)")
    page.evaluate('historyMove(past,future)')
    assert page.evaluate('project.nodes.length===2')
    with page.expect_download() as event:
        page.locator('#export').click()
    exported=json.loads(Path(event.value.path()).read_text(encoding='utf-8'))
    with tempfile.TemporaryDirectory() as directory:
        file=Path(directory)/'camera.json';file.write_text(json.dumps(exported),encoding='utf-8')
        page.evaluate('project=emptyProject();save()')
        page.locator('#file').set_input_files(str(file))
        page.wait_for_function("project.name==='Câmera Arduino ESP'")
    page.reload()
    page.wait_for_function('project.wires.length===1&&project.nodes.length===2')
    assert page.evaluate('valid(project)')
    assert not errors,errors
    browser.close()
print('OK semaforo/buzzer/microphone/camera: search, all 21 pin clicks, references, rotation, Uno/ESP wiring, copy, history and JSON round trip')
