"""Free labels and ENC28J60 catalog, editing, hierarchy and persistence."""
from pathlib import Path
import json
import tempfile
from playwright.sync_api import sync_playwright
from app_server import running_app

with running_app() as url, sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge')
    page = browser.new_page(viewport={'width': 1600, 'height': 1050}, accept_downloads=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url)
    page.wait_for_function("typeof catalog==='function'&&document.querySelectorAll('.card').length===Object.values(models).filter(m=>!m.legacy&&!m.internal).length")
    assert page.locator('.card[data-key="project-label"]').count() == 0
    page.evaluate('project=emptyProject();picked=null;past=[];future=[];save()')
    page.locator('#addLabel').click()
    editor = page.get_by_role('textbox', name='Texto da etiqueta')
    editor.fill('ENTRADA 12 V')
    editor.press('Enter')
    assert page.locator('.projectLabelText').inner_text() == 'ENTRADA 12 V'
    assert page.evaluate('valid(project)&&project.nodes.length===1')
    assert page.evaluate('routingObstacles().length===0&&projectConnections(project).contactsFor("ET1",0).length===0')
    assert '0 componentes' in page.locator('#counts').inner_text()
    # Inline editing must leave text literal, and Escape must not delete the label.
    page.locator('.projectLabelText').dblclick()
    editor.fill('<img src=x onerror=alert(1)>')
    editor.press('Enter')
    assert page.locator('.projectLabelText img').count() == 0
    page.keyboard.press('F2')
    editor.fill('cancelled')
    editor.press('Escape')
    assert page.evaluate('project.nodes[0].label.startsWith("<img")')
    page.keyboard.press('F2')
    editor.fill('ENTRADA 12 V\nFonte externa')
    editor.press('Enter')
    page.evaluate('showLayers(false);fit()')
    old = page.evaluate('({x:project.nodes[0].x,y:project.nodes[0].y})')
    rect = page.locator('.projectLabelText').bounding_box()
    page.mouse.move(rect['x'] + 30, rect['y'] + 15)
    page.mouse.down()
    page.mouse.move(rect['x'] + 110, rect['y'] + 55, steps=10)
    page.mouse.up()
    assert page.evaluate('project.nodes[0].x') > old['x']
    page.evaluate('copyNodes();pasteNodes()')
    assert page.evaluate('project.nodes.length===2&&project.nodes[0].label===project.nodes[1].label&&valid(project)')
    page.keyboard.press('Delete')
    assert page.evaluate('project.nodes.length===1')
    page.keyboard.press('Control+z')
    assert page.evaluate('project.nodes.length===2')
    # Label inside a box follows the box and remains independent of name visibility.
    page.evaluate("project=emptyProject();picked=null;save()")
    page.locator('.card[data-key="enclosure-large"]').click()
    page.locator('#addLabel').click()
    editor.fill('QUADRO PRINCIPAL')
    editor.press('Enter')
    assert page.evaluate('project.nodes[1].parentId===project.nodes[0].id')
    page.evaluate('project.hideNames=true;save();showLayers(false);fit()')
    assert page.locator('.projectLabelText').is_visible()
    before = page.evaluate('project.nodes.map(n=>({x:n.x,y:n.y}))')
    r = page.locator('.enclosureMove').bounding_box()
    page.mouse.move(r['x']+r['width']/2, r['y']+r['height']/2)
    page.mouse.down();page.mouse.move(r['x']+r['width']/2+45,r['y']+r['height']/2+25,steps=10);page.mouse.up()
    after = page.evaluate('project.nodes.map(n=>({x:n.x,y:n.y}))')
    assert abs((after[0]['x']-before[0]['x'])-(after[1]['x']-before[1]['x'])) < .01
    page.locator('#search').fill('RJ45')
    assert page.locator('.card[data-key="ethernet-enc28j60"]').count() == 1
    page.locator('.card[data-key="ethernet-enc28j60"]').click()
    page.evaluate('showLayers(true)')
    page.locator('#pinout').click()
    assert page.locator('#pinoutTerminals tbody tr').count() == 10
    assert page.locator('#pinoutSources a').count() > 0
    page.keyboard.press('Escape')
    assert page.evaluate('valid(project)')
    with page.expect_download() as event:
        page.locator('#export').click()
    exported = json.loads(Path(event.value.path()).read_text(encoding='utf-8'))
    with tempfile.TemporaryDirectory() as directory:
        file = Path(directory)/'labels.json'
        file.write_text(json.dumps(exported), encoding='utf-8')
        page.evaluate('project=emptyProject();save()')
        page.locator('#file').set_input_files(str(file))
        page.wait_for_function('project.nodes.length===3')
    page.reload()
    page.wait_for_function('project.nodes.length===3')
    assert page.evaluate('valid(project)&&project.nodes.find(n=>n.key==="project-label").label==="QUADRO PRINCIPAL"')
    assert not errors, errors
    page.evaluate('showLayers(false);fit()')
    page.screenshot(path=str(Path(tempfile.gettempdir())/'nodebench-labels-ethernet.png'))
    browser.close()
print('OK labels: inline editing, escaping, cancel, drag, copy/delete/history, enclosure hierarchy, export/import/reload; RJ45 search and reference pinout')
