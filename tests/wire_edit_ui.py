"""Wire editing regression: python tests/wire_edit_ui.py (Playwright/Edge)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from app_server import running_app
import json

ROOT = Path(__file__).resolve().parents[1]
with running_app() as base_url, sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge')
    page = browser.new_page(viewport={'width': 1600, 'height': 1000})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base_url)
    page.wait_for_function("typeof catalog === 'function' && document.querySelectorAll('.card').length===Object.values(models).filter(m=>!m.legacy&&!m.internal).length")
    page.evaluate("""project = structuredClone(demo); project.wires = [project.wires[0]];
        past=[];future=[];selectWire(0);save();fit();""")
    assert page.locator('.wireHandle').count() > 0
    assert abs(page.locator('.wireHandle').first.bounding_box()['width'] - 11.5) < 0.1
    page.evaluate('zoom(0.8)')
    assert abs(page.locator('.wireHandle').first.bounding_box()['width'] - 11.5) < 0.1
    page.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))')

    def drag_handle(distance=-35, cancel=False):
        handle = page.locator('.wireHandle').first
        handle.hover()
        box = handle.bounding_box()
        horizontal = 'ns-resize' in handle.get_attribute('style')
        x, y = box['x'] + box['width']/2, box['y'] + box['height']/2
        page.mouse.move(x, y)
        page.mouse.down()
        assert page.evaluate('!!wireEditGesture && !wireGesture'), 'the visible handle must receive the drag'
        page.mouse.move(x + (0 if horizontal else distance),
                        y + (distance if horizontal else 0), steps=8)
        if cancel:
            page.keyboard.press('Escape')
        page.mouse.up()

    drag_handle()
    assert page.evaluate('project.wires[0].waypoints.length > 0')
    assert page.evaluate('past.length === 1 && valid(project)')
    assert page.evaluate('wireSegments(routeConnection(project.wires[0],[],routingObstacles())).every(s=>s.a[0]===s.b[0]||s.a[1]===s.b[1])')
    adjusted = page.evaluate('JSON.stringify(project.wires[0].waypoints)')
    drag_handle(20, cancel=True)
    assert page.evaluate('JSON.stringify(project.wires[0].waypoints)') == adjusted
    assert page.evaluate('past.length === 1')
    page.evaluate('historyMove(past,future)')
    assert page.evaluate('project.wires[0].waypoints === undefined')
    page.evaluate('historyMove(future,past);selectWire(0);render()')
    assert page.evaluate('JSON.stringify(project.wires[0].waypoints)') == adjusted
    page.reload()
    page.wait_for_function('project.wires.length === 1')
    assert page.evaluate('JSON.stringify(project.wires[0].waypoints)') == adjusted

    # A shared move and a duplicate carry the edited route with the components.
    page.evaluate("picked=new Set(['U1','S1']);copyNodes();pasteNodes()")
    expected = [[x+32, y+32] for x, y in json.loads(adjusted)]
    assert page.evaluate('project.wires[1].waypoints') == expected
    page.evaluate("""const items=project.nodes.filter(n=>['U1','S1'].includes(n.id))
        .map(node=>({node,x:node.x,y:node.y}));
        const gesture={items,wireRoutes:[{wire:project.wires[0],points:structuredClone(project.wires[0].waypoints)}]};
        for(const item of items){item.node.x+=40;item.node.y+=25;}
        moveDraggedWireRoutes(gesture);""")
    assert page.evaluate('project.wires[0].waypoints') == [[x+40,y+25] for x,y in json.loads(adjusted)]
    page.evaluate('selectWire(0);showLayers(true);render()')
    page.locator('#resetWireRoute').click()
    assert page.evaluate('project.wires[0].waypoints === undefined')
    assert page.locator('#resetWireRoute').is_disabled()
    assert page.evaluate("!validWireWaypoints([[NaN,0]]) && !validWireWaypoints([[0]]) && !validWireWaypoints('bad') && !validWireWaypoints(Array(257).fill([0,0]))")
    assert not errors, errors
    browser.close()
print('OK wire drag, cancellation, undo/redo, reload, validation, copy, shared movement and automatic reset')
