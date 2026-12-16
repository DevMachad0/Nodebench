"""Interactive regression for sensors, locks and displays."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from app_server import running_app
import json,tempfile

ROOT=Path(__file__).resolve().parents[1]
NEW={
 'door-magnetic-contact':2,
 'infrared-analog':3,'infrared-digital':3,
 'lcd-16x2-i2c':4,'lcd-20x4-i2c':4,'lcd-128x64-st7920':20,'oled-128x64-i2c':4,
}
with running_app() as base_url, sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge')
    page=browser.new_page(viewport={'width':1700,'height':1100},accept_downloads=True)
    errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(base_url)
    page.wait_for_function("typeof catalog === 'function' && document.querySelectorAll('.card').length===Object.values(models).filter(m=>!m.legacy&&!m.internal).length")
    assert 'DISPLAYS' in page.locator('#catalog').inner_text()
    assert 'ATUADORES' not in page.locator('#catalog').inner_text()
    assert page.locator('.card[data-key="lock-solenoid"]').count()==0
    assert page.locator('.card[data-key="lock-electromagnetic"]').count()==0
    page.locator('#search').fill('sensor magnetico')
    assert page.locator('.card').count()==1
    assert page.locator('.card[data-key="door-magnetic-contact"]').count()==1
    assert page.locator('.card[data-key="magnetic-digital"]').count()==0
    assert page.locator('.card[data-key="door-magnetic-digital"]').count()==0
    page.locator('#search').fill('display oled i2x')
    # Search by the common alternate interface spelling.
    page.locator('#search').fill('i2x')
    assert page.locator('.card[data-key="oled-128x64-i2c"]').count()==1
    page.locator('#search').fill('')

    for key,count in NEW.items():
        page.evaluate("project={schemaVersion:2,name:'Novos componentes',nodes:[],wires:[]};picked=null;save()")
        page.locator('.card[data-key="'+key+'"]').click()
        assert page.evaluate('valid(project) && project.nodes.length===1'),key
        assert page.locator('.node .pin').count()==count,key
        page.evaluate("picked=new Set([project.nodes[0].id]);showLayers(true);render();fit()")
        page.locator('#pinout').click()
        assert page.locator('#pinoutTerminals tbody tr').count()==count,key
        assert page.locator('#pinoutSources a').count()>0,key
        page.keyboard.press('Escape')
        page.evaluate('showLayers(false);fit()')
        for index in range(count):
            pin=page.locator('.node .pin').nth(index)
            pin.click(force=True)
            assert page.evaluate('pending && pending.i')==index,key
            page.keyboard.press('Escape')
        for angle in [37,90]:
            page.evaluate('angle=>{project.nodes[0].rotation=angle;render()}',angle)
            assert page.evaluate("""()=>[...document.querySelectorAll('.node .pin')].every((el,index)=>{
                const r=el.getBoundingClientRect(),pin=nearestPin({clientX:r.x+r.width/2,clientY:r.y+r.height/2});
                return pin?.id===project.nodes[0].id&&pin.i===index;
            })"""),key

    # A real analog sensor-to-Arduino connection and I2C display connection.
    page.evaluate("""project={schemaVersion:2,name:'Sensores e displays',nodes:[
      {id:'U1',key:'uno',x:30,y:200},
      {id:'S1',key:'infrared-analog',x:500,y:50},
      {id:'DS1',key:'lcd-16x2-i2c',x:500,y:340}
      ],wires:[]};past=[];future=[];picked=null;save();fit();""")
    analog=page.evaluate("parts.uno.pins.findIndex(p=>p[0]==='A0')")
    sda=page.evaluate("parts.uno.pins.findIndex(p=>p[0]==='SDA')")
    if sda<0:
        sda=page.evaluate("parts.uno.pins.findIndex(p=>p[0]==='A4')")
    assert analog>=0 and sda>=0
    for a,i,b,j in [('S1',2,'U1',analog),('DS1',2,'U1',sda)]:
        def pin(id,index):
            r=page.locator('.node[data-id="'+id+'"] .pin').nth(index).bounding_box()
            return r['x']+r['width']/2,r['y']+r['height']/2
        page.mouse.move(*pin(a,i));page.mouse.down();page.mouse.move(*pin(b,j),steps=12);page.mouse.up()
    assert page.evaluate('project.wires.length===2 && valid(project)')
    page.evaluate("picked=new Set(['DS1']);copyNodes();pasteNodes()")
    assert page.evaluate("project.nodes.some(n=>n.id==='DS2')&&valid(project)")
    page.evaluate('historyMove(past,future)')
    assert page.evaluate('project.nodes.length===3')
    with page.expect_download() as event:
        page.locator('#export').click()
    exported=json.loads(Path(event.value.path()).read_text(encoding='utf-8'))
    with tempfile.TemporaryDirectory() as directory:
        file=Path(directory)/'components.json';file.write_text(json.dumps(exported),encoding='utf-8')
        page.evaluate('project=emptyProject();save()')
        page.locator('#file').set_input_files(str(file))
        page.wait_for_function("project.name==='Sensores e displays'")
    page.reload()
    page.wait_for_function("project.wires.length===2 && project.nodes.length===3")
    assert page.evaluate('valid(project)')
    assert not errors,errors
    browser.close()
print('OK 7 new components: reed model, removed locks, catalog/search, all 40 terminals, rotation, Arduino wiring, copy, history and JSON round trip')
