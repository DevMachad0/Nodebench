"""Matrix keypad and FPM10A catalog/wiring regression."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from app_server import running_app
import json,tempfile

MODULES={'keypad-4x4':8,'keypad-3x4':7,'fingerprint-fpm10a':6}
with running_app() as base_url, sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge')
    page=browser.new_page(viewport={'width':1700,'height':1150},accept_downloads=True)
    errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(base_url)
    page.wait_for_function("typeof catalog==='function'&&document.querySelectorAll('.card').length===Object.values(models).filter(m=>!m.legacy&&!m.internal).length")
    for query,key in [('teckado','keypad-4x4'),('3x4','keypad-3x4'),('biometria','fingerprint-fpm10a')]:
        page.locator('#search').fill(query)
        assert page.locator('.card[data-key="'+key+'"]').count()==1
    page.locator('#search').fill('')
    for key,count in MODULES.items():
        page.evaluate("project={schemaVersion:2,name:'Teclados e biometria',nodes:[],wires:[]};picked=null;save()")
        page.locator('.card[data-key="'+key+'"]').click()
        assert page.evaluate('project.nodes.length===1&&valid(project)'),key
        page.evaluate('showLayers(true);fit()')
        page.locator('#pinout').click()
        assert page.locator('#pinoutTerminals tbody tr').count()==count,key
        assert page.locator('#pinoutSources a').count()>0,key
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
    page.evaluate("""project={schemaVersion:2,name:'Teclados e biometria',nodes:[
        {id:'U1',key:'uno',x:20,y:160}, {id:'KP1',key:'keypad-4x4',x:450,y:30},
        {id:'KP2',key:'keypad-3x4',x:760,y:30}, {id:'BIO1',key:'fingerprint-fpm10a',x:1050,y:40}
        ],wires:[]};picked=null;past=[];future=[];save();fit();""")
    d2=page.evaluate("parts.uno.pins.findIndex(p=>p[0].startsWith('D2'))")
    d3=page.evaluate("parts.uno.pins.findIndex(p=>p[0].startsWith('D3'))")
    d4=page.evaluate("parts.uno.pins.findIndex(p=>p[0].startsWith('D4'))")
    assert min(d2,d3,d4)>=0
    def pin(id,index):
        r=page.locator('.node[data-id="'+id+'"] .pin').nth(index).bounding_box()
        return r['x']+r['width']/2,r['y']+r['height']/2
    for a,i,b,j in [('KP1',0,'U1',d2),('KP2',4,'U1',d3),('BIO1',3,'U1',d4)]:
        page.mouse.move(*pin(a,i));page.mouse.down();page.mouse.move(*pin(b,j),steps=12);page.mouse.up()
    assert page.evaluate('project.wires.length===3&&valid(project)')
    page.evaluate("picked=new Set(['KP1','BIO1']);copyNodes();pasteNodes()")
    assert page.evaluate("project.nodes.some(n=>n.id==='KP3')&&project.nodes.some(n=>n.id==='BIO2')&&valid(project)")
    page.evaluate('historyMove(past,future)')
    assert page.evaluate('project.nodes.length===4')
    with page.expect_download() as event:
        page.locator('#export').click()
    exported=json.loads(Path(event.value.path()).read_text(encoding='utf-8'))
    with tempfile.TemporaryDirectory() as directory:
        file=Path(directory)/'keypads.json';file.write_text(json.dumps(exported),encoding='utf-8')
        page.evaluate('project=emptyProject();save()')
        page.locator('#file').set_input_files(str(file))
        page.wait_for_function("project.name==='Teclados e biometria'")
    page.reload()
    page.wait_for_function('project.wires.length===3&&project.nodes.length===4')
    assert page.evaluate('valid(project)')
    assert not errors,errors
    browser.close()
print('OK 4x4/3x4 keypads and FPM10A: search, 21 terminal clicks, references, rotation, wiring, duplication, history, JSON import/export and persistence')
