"""External input catalog/wiring regression: python tests/external_inputs_ui.py."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from app_server import running_app
import tempfile,json

ROOT=Path(__file__).resolve().parents[1]
with running_app() as base_url, sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge')
    page=browser.new_page(viewport={'width':1700,'height':1100},accept_downloads=True)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(base_url)
    page.wait_for_function("typeof catalog === 'function' && document.querySelectorAll('.card').length===Object.values(models).filter(m=>!m.legacy&&!m.internal).length")
    headings=page.locator('.group h3').all_inner_texts()
    inputs=next(i for i,title in enumerate(headings) if title.startswith('ENTRADAS'))
    assert inputs>0 and headings[inputs-1].startswith('COMANDO E PROTEÇÃO')
    page.evaluate("project={schemaVersion:2,name:'Entradas externas',nodes:[],wires:[]};picked=null;save()")
    for name in ['Entrada de fase','Entrada de neutro','Entrada DC externa','Disjuntor trifásico','LM2596','Borne de passagem']:
        page.locator('#search').fill(name)
        page.locator('.card').click()
    assert page.evaluate('project.nodes.length===6 && valid(project)')
    page.evaluate('showLayers(false);fit()')

    def pin(id,index):
        box=page.locator('.node[data-id="'+id+'"] .pin').nth(index).bounding_box()
        return box['x']+box['width']/2,box['y']+box['height']/2

    buck=page.evaluate("project.nodes.find(n=>n.key==='buck-lm2596').id")
    terminal=page.evaluate("project.nodes.find(n=>n.key==='terminal-din').id")
    for a,i,b,j in [('L1',0,'Q1',0),('N1',0,terminal,0),('DC1',0,buck,0),('DC1',1,buck,1)]:
        page.mouse.move(*pin(a,i));page.mouse.down()
        page.mouse.move(*pin(b,j),steps=12);page.mouse.up()
    assert page.evaluate('project.wires.length===4 && valid(project)')
    assert page.evaluate("const g=projectConnections(project);g.connected('L1',0,'Q1',0)&&!g.connected('L1',0,'N1',0)&&!g.connected('DC1',0,'DC1',1)")
    page.evaluate("picked=new Set(['DC1']);copyNodes();pasteNodes()")
    assert page.evaluate("project.nodes.some(n=>n.id==='DC2') && !projectConnections(project).connected('DC1',0,'DC2',0)")
    page.evaluate('historyMove(past,future)')
    assert page.evaluate('project.nodes.length===6')
    with page.expect_download() as event:
        page.locator('#export').click()
    exported=json.loads(Path(event.value.path()).read_text(encoding='utf-8'))
    assert len(exported['wires'])==4 and len(exported['nodes'])==6
    with tempfile.TemporaryDirectory() as directory:
        file=Path(directory)/'inputs.json';file.write_text(json.dumps(exported),encoding='utf-8')
        page.evaluate("project=structuredClone(demo);save()")
        page.locator('#file').set_input_files(str(file))
        page.wait_for_function("project.name==='Entradas externas'")
    page.reload()
    page.wait_for_function("project.name==='Entradas externas' && project.wires.length===4")
    assert page.evaluate('valid(project)')
    page.screenshot(path=str(Path(tempfile.gettempdir())/'nodebench-external-inputs.png'))
    assert not errors,errors
    browser.close()
print('OK Entradas category, library insertion, phase/neutral/DC wiring, isolation, copy, history, export/import and reload')
