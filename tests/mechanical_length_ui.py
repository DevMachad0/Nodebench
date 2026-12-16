"""Custom rail/duct lengths, rotated anchored resizing, mounted parts and history."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from app_server import running_app

with running_app() as url, sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge')
    page=browser.new_page(viewport={'width':1600,'height':1050})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url);page.wait_for_function("typeof attachMechanicalLengthHandle==='function'")
    page.evaluate('project=emptyProject();picked=null;past=[];future=[];save()')
    page.locator('.card[data-key="enclosure-large"]').click()
    page.locator('.card[data-key="rail-din"]').click()
    assert page.evaluate("layoutDimensions(project.nodes[1]).width===364&&project.nodes[1].parentId===project.nodes[0].id&&valid(project)")
    page.evaluate("picked=new Set(['BX1']);render()")
    page.locator('.card[data-key="wiring-duct"]').click()
    assert page.evaluate("layoutDimensions(project.nodes[2]).width===364&&valid(project)")
    # Exact cut length through the panel.
    page.locator('#physicalDimensions input[name="width"]').fill('312.5')
    page.locator('#physicalDimensions button').click()
    assert page.evaluate("layoutDimensions(project.nodes[2]).width===312.5&&valid(project)")
    page.get_by_role('button',name='Ajustar comprimento à caixa',exact=True).click()
    assert page.evaluate("layoutDimensions(project.nodes[2]).width>312.5&&fitWithinEnclosure(project.nodes[2],project.nodes[0],false)")
    # Test all four orientations; the start of the cut must remain fixed.
    for angle in [0,90,180,270]:
        page.evaluate('''angle=>{
          project={schemaVersion:2,name:'Cuts',nodes:[{id:'TR1',key:'rail-din',x:180,y:160,rotation:angle}],wires:[]};
          picked=new Set(['TR1']);past=[];future=[];save();showLayers(false);fit();
        }''',angle)
        start=page.evaluate("pinPosition(project.nodes[0],0,50)")
        rect=page.locator('.lengthResize').bounding_box()
        direction={0:(1,0),90:(0,1),180:(-1,0),270:(0,-1)}[angle]
        page.mouse.move(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
        page.mouse.down();page.mouse.move(rect['x']+rect['width']/2+direction[0]*90,rect['y']+rect['height']/2+direction[1]*90,steps=10);page.mouse.up()
        assert page.evaluate('layoutDimensions(project.nodes[0]).width>200&&valid(project)'),angle
        end=page.evaluate('pinPosition(project.nodes[0],0,50)')
        assert abs(start[0]-end[0])<.001 and abs(start[1]-end[1])<.001,(angle,start,end)
        page.keyboard.press('Control+z')
        assert page.evaluate('layoutDimensions(project.nodes[0]).width===200'),angle
        page.keyboard.press('Control+y')
        page.evaluate("picked=new Set(['TR1']);render()")
        length=page.evaluate('layoutDimensions(project.nodes[0]).width')
        rect=page.locator('.lengthResize').bounding_box()
        page.mouse.move(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
        page.mouse.down();page.mouse.move(rect['x']+rect['width']/2+direction[0]*30,rect['y']+rect['height']/2+direction[1]*30,steps=5)
        page.keyboard.press('Escape');page.mouse.up()
        assert page.evaluate('layoutDimensions(project.nodes[0]).width')==length
    page.evaluate("""project={schemaVersion:2,name:'Mounted',nodes:[
      {id:'BX1',key:'enclosure-large',x:0,y:0},
      {id:'TR1',key:'rail-din',parentId:'BX1',x:50,y:200,layout:{width:300,height:35,depth:7.5}},
      {id:'Q1',key:'breaker-3p',parentId:'BX1',railId:'TR1',x:420,y:150}],wires:[]};
      snapToRail(project.nodes[2],'TR1');picked=new Set(['TR1']);past=[];future=[];save();fit();""")
    q=page.evaluate('({x:project.nodes[2].x,y:project.nodes[2].y})')
    rect=page.locator('.lengthResize').bounding_box()
    page.mouse.move(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
    page.mouse.down();page.mouse.move(rect['x']-500,rect['y'],steps=15);page.mouse.up()
    assert page.evaluate('railSupportsPart(project.nodes[2],project.nodes[1])&&valid(project)')
    assert page.evaluate('({x:project.nodes[2].x,y:project.nodes[2].y})')==q
    page.reload();page.wait_for_function("project.name==='Mounted'")
    assert page.evaluate('railSupportsPart(project.nodes[2],project.nodes[1])&&valid(project)')
    assert not errors,errors
    browser.close()
print('OK custom rail/duct lengths, large box fit, numeric input, all rotations, fixed start point, cancel, undo/redo, mounted-part protection and reload')
