"""Run with `python tests/pinout_audit.py` (Playwright and Edge installed)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from app_server import running_app

ROOT = Path(__file__).resolve().parents[1]
# Header counts from the referenced board variants, excluding USB/DC socket internals.
EXPECTED_COUNTS = {"uno":44,"mega":98,"esp":38,"hc":4,"dht":3,"relay":6,"relay4":20,"power":24,"bread":400,"zmpt101b":6,"contactor-2p":6,"contactor-3p":12,"breaker-1p":2,"breaker-3p":6,"pressure-pipe":3,"ntc-probe":2,"ds18b20-probe":3,"resistor":2,"capacitor-ceramic":2,"capacitor-electrolytic":2,"ir-obstacle":3,"buck-lm2596":4,"terminal-pcb-2p":4,"terminal-din":2,"busbar-common":8,"distribution-3p":12,"potentiometer":3,"trimpot":3,"mega-wifi":106}

EXPECTED_COUNTS.update({
    "ethernet-enc28j60": 10,
    "usb-host-ch376a": 19,
    "keypad-4x4": 8, "keypad-3x4": 7, "fingerprint-fpm10a": 6,
    "led-traffic-light": 4, "buzzer-active-module": 3, "microphone-ky038": 4, "camera-spi-ir": 10,
    "bluetooth-hc05": 6,
    "door-magnetic-contact": 2,
    "infrared-analog": 3, "infrared-digital": 3,
    "lcd-16x2-i2c": 4, "lcd-20x4-i2c": 4, "lcd-128x64-st7920": 20, "oled-128x64-i2c": 4,
    "input-phase": 1, "input-neutral": 1, "input-dc": 2,
    "charger-tp4056": 4, "battery-li-ion-1s": 2, "battery-li-ion-3s": 2,
    "battery-sla-12v": 2, "battery-9v-arduino": 2,
    "supply-din-12v": 7, "supply-din-24v": 7,
    "supply-metal-12v": 7, "supply-metal-24v": 7,
    "enclosure-small": 0, "enclosure-medium": 0, "enclosure-panel": 0,
    "enclosure-large": 0, "enclosure-xl": 0, "enclosure-industrial": 0, "enclosure-cabinet": 0,
    "rail-din-500": 0, "rail-din-1000": 0, "wiring-duct-50": 0, "wiring-duct-80": 0,
    "rail-din": 0, "wiring-duct": 0,
})

with running_app() as base_url, sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="msedge")
    page = browser.new_page(viewport={"width": 1500, "height": 1000})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(base_url)
    page.wait_for_function("typeof project !== 'undefined' && typeof catalog === 'function' && document.querySelectorAll('.card').length===Object.values(models).filter(m=>!m.legacy&&!m.internal).length")
    page.wait_for_timeout(150)
    catalog = page.evaluate("Object.keys(models).filter(key => !models[key].legacy&&!models[key].internal)")
    count = 0
    for key in catalog:
        page.evaluate("""key => {
            project={schemaVersion:2,name:'Audit',nodes:[{id:'A1',key,x:0,y:0}],wires:[]};
            picked=null; pending=null; mode='select'; scale=2; tx=300; ty=200;
            showLayers(false); render(); transform();
        }""", key)
        pins = page.evaluate("key => parts[key].pins", key)
        assert len(pins) == EXPECTED_COUNTS[key], (key, "header count")
        if not pins:
            assert page.evaluate("key => !!parts[key].kind && parts[key].documentation.sources.length>0",key)
            print(key,"mechanical component, no electrical terminals")
            continue
        assert pins and all(pin and pin[0] for pin in pins), (key, "missing pin")
        coordinates = [(pin[1], pin[2]) for pin in pins]
        assert len(set(coordinates)) == len(pins), (key, "overlapping terminals")
        assert all(0 <= x <= 100 and 0 <= y <= 100 for x, y in coordinates), key
        assert page.evaluate("key=>parts[key].inputMarker || parts[key].documentation?.sources?.length>0", key), (key, "sources")
        for index, pin in enumerate(pins):
            bounds = page.locator('.node .pin').nth(index).bounding_box()
            page.mouse.click(bounds["x"] + bounds["width"] / 2, bounds["y"] + bounds["height"] / 2)
            pending = page.evaluate("pending")
            assert pending == {"id": "A1", "i": index}, (key, index, pin[0], pending)
            page.keyboard.press("Escape")
            count += 1
        # Verify rotated geometry against rendered connector positions, including every hole.
        page.evaluate("project.nodes[0].rotation=37;render()")
        assert page.evaluate("""()=>Array.from(document.querySelectorAll('.node .pin')).every((el,index)=>{
            const r=el.getBoundingClientRect();
            const target=nearestPin({clientX:r.x+r.width/2,clientY:r.y+r.height/2});
            return target?.id==='A1' && target.i===index;
        })"""), (key, "rotated connector targeting")
        print(key, len(pins), "terminals verified")
    assert page.evaluate("parts.bread.connections.length===64 && parts.bread.connections.flat().length===400")
    assert not errors, errors
    print(f"Verified {count} terminals through actual mouse input and rotated hit testing.")
    browser.close()
