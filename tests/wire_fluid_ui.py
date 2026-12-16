"""Direct wire manipulation and duct regression: python tests/wire_fluid_ui.py."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from app_server import running_app
import tempfile

ROOT = Path(__file__).resolve().parents[1]
with running_app() as base_url, sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge')
    page = browser.new_page(viewport={'width': 1450, 'height': 980})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base_url)
    page.wait_for_function("typeof catalog === 'function' && document.querySelectorAll('.card').length===Object.values(models).filter(m=>!m.legacy&&!m.internal).length")
    page.evaluate("""project=structuredClone(demo);project.wires=[project.wires[0]];
        project.nodes=project.nodes.filter(n=>n.id!=='B1');
        project.nodes.push({id:'CD1',key:'wiring-duct',x:100,y:390,layout:{width:290,height:25,depth:25}});
        past=[];future=[];picked=null;showLayers(false);save();fit();""")

    def line_drag(distance=None, target_y=None, cancel=False):
        # Grab the line away from all handles; no prior selection is needed.
        point = page.evaluate("""()=>{
            const wire=project.wires[0],core=renderedWireRoutes.get(wire).slice(1,-1);
            const segments=wireSegments(core).filter(s=>s.horizontal);
            segments.sort((a,b)=>routeLength([b.a,b.b])-routeLength([a.a,a.b]));
            const s=segments[0],r=cv.getBoundingClientRect();
            return {x:r.x+tx+(s.a[0]+(s.b[0]-s.a[0])*.3)*scale,
                y:r.y+ty+s.a[1]*scale,scale,top:r.y+ty};
        }""")
        x,y = point['x'],point['y']
        page.mouse.move(x,y)
        page.mouse.down()
        assert page.evaluate('!!wireEditGesture'), 'drag must begin directly on the line'
        end = point['top'] + target_y * point['scale'] if target_y is not None else y + distance
        page.mouse.move(x,end,steps=18)
        if cancel:
            page.keyboard.press('Escape')
        page.mouse.up()
        assert page.evaluate('!wireEditGesture && !wireGesture && !drag')

    line_drag(distance=-45)
    assert page.evaluate('project.wires[0].waypoints.length>0 && past.length===1')
    assert page.locator('#layers').is_hidden(), 'editing must not open a panel or shift the canvas'
    assert page.locator('#wireToolbar').count() == 0
    before = page.evaluate('JSON.stringify(project.wires[0])')
    line_drag(distance=18,cancel=True)
    assert page.evaluate('JSON.stringify(project.wires[0])') == before
    for distance in [-25,40,-50,35,-20]:
        line_drag(distance=distance)
        assert page.evaluate("""()=>{
            const points=renderedWireRoutes.get(project.wires[0]).slice(1,-1);
            return JSON.stringify(points)===JSON.stringify(cleanWireRoute(points)) &&
                clearWirePath(points,routingObstacles());
        }"""), 'repeated drags must leave a clean path without loops or equipment crossings'

    page.evaluate('showLayers(true);fit()')
    page.locator('#wireDuct').select_option('CD1')
    assert page.evaluate("project.wires[0].ductId==='CD1' && !project.wires[0].waypoints")
    assert page.evaluate("wireSegments(renderedWireRoutes.get(project.wires[0])).some(s=>s.horizontal&&s.a[1]>=390&&s.a[1]<=440&&routeLength([s.a,s.b])>50)")
    page.evaluate("project.nodes.find(n=>n.id==='CD1').y+=60;save()")
    assert page.evaluate("wireSegments(renderedWireRoutes.get(project.wires[0])).some(s=>s.horizontal&&s.a[1]>=450&&s.a[1]<=500&&routeLength([s.a,s.b])>50)")
    page.reload()
    page.wait_for_function("project.wires[0].ductId==='CD1'")
    page.evaluate('selectWire(0);render()')
    page.locator('#resetWireRoute').click()
    assert page.evaluate('!project.wires[0].ductId && !project.wires[0].waypoints')
    line_drag(target_y=475)
    assert page.evaluate("project.wires[0].ductId==='CD1'"), 'dropping a wire on a duct must attach it'
    page.evaluate('historyMove(past,future)')
    assert page.evaluate('!project.wires[0].ductId')
    page.evaluate('historyMove(future,past);selectWire(0);render()')
    assert page.evaluate("project.wires[0].ductId==='CD1' && valid(project)")
    page.screenshot(path=str(Path(tempfile.gettempdir())/'nodebench-wire-edit.png'))
    assert not errors,errors
    browser.close()
print('OK direct dragging, stable canvas, repeated edits without loops, no floating toolbar, duct assignment, duct snapping, duct movement, persistence and history')
