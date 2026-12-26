# Temporary: the app menu and the menu bar in full screen on a real Mac. Removed again afterwards.
import base64, io, os, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from smoke.browser import Browser
from smoke.site import Site

binary, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
site = Site()
for name in "ABCDE": site.pages[f"/{name}"] = f"<title>{name}</title><h1>{name}</h1><p><a id=link href='/two'>A link to two</a>"
b = Browser(binary, out, {}); b.start(); mouse = b.mouse; print("LAB mouse", type(mouse).__name__, flush=True)


def say(*parts): print("LAB", *parts, flush=True)
def picture(label):
    try:
        from PIL import ImageGrab
        shot = ImageGrab.grab().convert("RGB"); shot.thumbnail((1000, 800)); data = io.BytesIO(); shot.save(data, "JPEG", quality=60)
        text = base64.b64encode(data.getvalue()).decode()
        for i in range(0, len(text), 4000): print("LAB-IMAGE", label, text[i:i + 4000])
    except Exception as error: print("LAB no picture", label, type(error).__name__, str(error)[:200])
def click(target, x=0, y=0): b.point_with_mouse(target, x, y); time.sleep(.12); mouse.press(); time.sleep(.04); mouse.release()
def prefs(values):
    for name, value in values.items(): b.js("const [n, v] = args; Services.prefs.setBoolPref(n, v)", name, value)
    time.sleep(.8)


for name in "ABCDE": b.js("gBrowser.selectedTab = gBrowser.addTrustedTab(args[0])", site.url(f"/{name}")); time.sleep(.3)
time.sleep(1)
say("window", b.js("return [screenX, screenY, outerWidth, outerHeight, innerWidth, innerHeight, screen.width, screen.height, devicePixelRatio]"))
MENU = "PanelUI.panel?.state ?? 'closed'"
b.js("window.seen = []; for (const type of ['mousedown', 'mouseup', 'click', 'popupshown', 'popuphidden', 'activate', 'deactivate']) addEventListener(type, e => window.seen.push([type, e.target?.id || e.target?.localName, e.screenX, e.screenY].join(' ')), { capture: true, mozSystemGroup: true })")
for layout, values in (("default", {}), ("column", {"hilal.toolbar.inSidebar": True})):
    prefs(values); bad = 0
    for i in range(14):
        b.js("window.seen = []"); click("#PanelUI-menu-button"); time.sleep(.8); opened = b.js(f"return {MENU}")
        if i == 0: say(layout, "menu", b.js("const r = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round) }; return ['menu', r(PanelUI.panel), 'button', r(document.getElementById('PanelUI-menu-button')), 'page', r(document.getElementById('tabbrowser-tabbox'))]")); picture(f"{layout}-app-menu")
        click("#tabbrowser-tabbox", y=150); time.sleep(.8); closed = b.js(f"return {MENU}")
        if (opened, closed) != ("open", "closed"): bad += 1; say(layout, i, opened, closed, b.js("return window.seen")); picture(f"{layout}-bad-{i}") if bad == 1 else None
        b.js("PanelUI.hide()"); time.sleep(.3)
    say(layout, "app menu:", bad, "of 14 rounds wrong")

PLACES = "const r = s => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round) }; return ['toolbox', r('#navigator-toolbox'), 'back', r('#back-button'), 'address', r('#urlbar'), 'menu', r('#PanelUI-menu-button'), 'sidebar', r('#sidebar-container'), 'tab', r('.tabbrowser-tab'), 'page', r('#tabbrowser-tabbox')]"
for layout, values in (("default", {"hilal.toolbar.inSidebar": False}), ("column", {"hilal.toolbar.inSidebar": True}), ("autohide", {"hilal.toolbar.inSidebar": False, "hilal.toolbar.autohide": True}), ("top", {"sidebar.verticalTabs": False, "hilal.toolbar.autohide": False})):
    prefs(values); b.js("window.fullScreen = true"); b.wait("return window.fullScreen"); time.sleep(1.8); b.point_with_mouse("#tabbrowser-tabbox"); time.sleep(.8)
    say(layout, "full screen", b.js(PLACES)); b.point_with_mouse("body", y=b.js("return -innerHeight / 2")); time.sleep(2); say(layout, "menu bar   ", b.js(PLACES)); picture(f"{layout}-menu-bar")
    b.point_with_mouse("#tabbrowser-tabbox"); time.sleep(2); say(layout, "again      ", b.js(PLACES))
    if layout == "column":
        b.press("Accel+Alt+B"); time.sleep(1.5); b.point_with_mouse("body", y=b.js("return -innerHeight / 2")); time.sleep(2); say(layout, "sidebar away, menu bar", b.js(PLACES)); picture("column-away-menu-bar"); b.point_with_mouse("#tabbrowser-tabbox"); time.sleep(2); say(layout, "again", b.js(PLACES)); b.press("Accel+Alt+B"); time.sleep(1)
    b.js("window.fullScreen = false"); b.wait("return !window.fullScreen"); time.sleep(1.8)
say("running", b.is_running()); b.kill()
