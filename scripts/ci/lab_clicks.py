# Temporary: clicks through Hilal with the real mouse of the system. Removed again afterwards.
import base64, ctypes, io, json, os, subprocess, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from smoke.browser import Browser
from smoke.site import Site

binary, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
WIN, MAC = sys.platform == "win32", sys.platform == "darwin"
site = Site()
for name in "ABCDE": site.pages[f"/{name}"] = f"<title>{name}</title><h1>{name}</h1><p><a id=link href='/two'>A link to two</a>"
b = Browser(binary, out, {}); b.start(); mouse = b.mouse; print("LAB mouse", type(mouse).__name__, flush=True)
if WIN: user = ctypes.windll.user32
if WIN: PRESS = {"right": (0x8, 0x10), "middle": (0x20, 0x40)}


def button(name):
    if WIN: [mouse._send(flag) or time.sleep(.04) for flag in PRESS[name]]
    elif MAC:
        kinds, number = {"right": ((3, 4), 1), "middle": ((25, 26), 2)}[name]
        for kind in kinds: mouse._services.CGEventPost(0, mouse._services.CGEventCreateMouseEvent(None, kind, type(mouse)._send.__globals__["Point"](*mouse._place), number)); time.sleep(.04)
    else: mouse._do("click", {"right": 3, "middle": 2}[name])


def picture(label):
    try:
        from PIL import ImageGrab
        shot = ImageGrab.grab().convert("RGB"); shot.thumbnail((1000, 800)); data = io.BytesIO(); shot.save(data, "JPEG", quality=60)
        text = base64.b64encode(data.getvalue()).decode()
        for i in range(0, len(text), 4000): print("LAB-IMAGE", label, text[i:i + 4000])
    except Exception as error: print("LAB no picture", label, type(error).__name__, str(error)[:200])


def say(*parts): print("LAB", *parts, flush=True)
def point(target, x=0, y=0): b.point_with_mouse(target, x, y); time.sleep(.12)
def tap(count=1):
    for _ in range(count): mouse.press(); time.sleep(.04); mouse.release(); time.sleep(.07)
def click(target, x=0, y=0, count=1): point(target, x, y); tap(count); time.sleep(.45)
def page(): click("#tabbrowser-tabbox", y=150)
def prefs(**values):
    for name, value in values.items(): b.js("const [n, v] = args; typeof v == 'boolean' ? Services.prefs.setBoolPref(n, v) : Services.prefs.setStringPref(n, v)", name.replace("__", "."), value)
    time.sleep(.7)
def reset():
    b.js("for (const w of Services.wm.getEnumerator('navigator:browser')) if (w != window) w.close(); for (const p of document.querySelectorAll('menupopup, panel')) if (p.state != 'closed') p.hidePopup(); for (const d of document.querySelectorAll('dialog[open]')) d.close()")
    b.js("const old = [...gBrowser.tabs]; for (const p of args[0]) gBrowser.addTrustedTab(p); gBrowser.selectedTab = gBrowser.tabs.at(-args[0].length); for (const t of old) gBrowser.removeTab(t, { animate: false })", [site.url(f"/{n}") for n in "ABCDE"])
    b.wait("return gBrowser.tabs.map(t => t.label).join('') == 'ABCDE'"); time.sleep(.6)
LAYOUTS = {"default": dict(hilal__toolbar__inSidebar=False, sidebar__verticalTabs=True), "column": dict(hilal__toolbar__inSidebar=True, sidebar__verticalTabs=True), "top": dict(hilal__toolbar__inSidebar=False, sidebar__verticalTabs=False)}

CONTROLS = """
  const scale = devicePixelRatio / desktopToDeviceScale; const seen = [];
  const all = [...document.querySelectorAll("toolbarbutton, button, moz-button, .tabbrowser-tab, .tab-group-label, .tab-close-button, #urlbar-input, .urlbar-page-action, .urlbar-icon, #hilal-workspaces > *, .titlebar-button, #trust-icon-container, #sidebar-launcher-splitter")];
  for (const e of [...all, ...[...(document.querySelector("sidebar-main")?.shadowRoot?.querySelectorAll("moz-button") ?? [])]]) {
    const r = e.getBoundingClientRect(); if (!e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || r.width < 4 || r.height < 4 || e.closest("panel, menupopup, dialog")) continue;
    const spots = [[.5, .5], [.5, .15], [.5, .85], [.15, .5], [.85, .5]].map(([x, y]) => [r.left + r.width * x, r.top + r.height * y]);
    const [cx, cy] = spots[0]; const hit = document.elementFromPoint(cx, cy); if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight || !hit || !(e.contains(hit) || hit.contains(e) || e.getRootNode() != document)) continue;
    seen.push([`${e.localName}#${e.id || e.className.split(" ").at(-1) || e.getAttribute("view") || ""}`, spots.map(([x, y]) => [(mozInnerScreenX + x) * scale, (mozInnerScreenY + y) * scale])]);
  } return seen"""


def hit_tests(what):
    """What Windows says about the places of the controls"""
    if not WIN: return
    names = {1: "content", 2: "title bar", 8: "minimize", 9: "maximize", 20: "close", 10: "left edge", 11: "right edge", 12: "top edge", 13: "top left", 14: "top right", 15: "bottom edge", 16: "bottom left", 17: "bottom right"}
    controls, wrong = b.js(CONTROLS), []
    for name, spots in controls:
        found = []
        for x, y in spots:
            place = ctypes.wintypes.POINT(round(x), round(y)); window = user.WindowFromPoint(place); window = user.GetAncestor(window, 2) or window
            found.append(names.get(user.SendMessageW(window, 0x84, 0, ctypes.c_long((round(y) & 0xFFFF) << 16 | round(x) & 0xFFFF).value), "?"))
        expected = "minimize" if "titlebar-min" in name else "maximize" if "titlebar-max" in name or "titlebar-restore" in name else "close" if "titlebar-close" in name else "content"
        if any(f != expected for f in found): wrong.append(f"{name}: {found}")
    say(f"hit test, {what}: {len(controls)} controls,", "all right" if not wrong else "\n      ".join(["NOT ALL:", *wrong]))


if WIN: import ctypes.wintypes
b.js("window.moveTo(screen.availLeft + 10, screen.availTop + 10); window.resizeTo(Math.min(1000, screen.availWidth - 120), Math.min(720, screen.availHeight - 60)); focus()"); time.sleep(1.2)
only = os.environ.get("ONLY", "")
state = lambda: b.js("return [windowState, outerWidth, outerHeight]")
WIDGET = "document.getElementById('customizationui-widget-panel')?.state ?? 'closed'"
PANELS = {"#hilal-colors-button": WIDGET, "#PanelUI-menu-button": "PanelUI.panel?.state", "#trust-icon-container": "document.getElementById('trustpanel-popup')?.state ?? 'closed'", "#star-button-box": "document.getElementById('editBookmarkPanel')?.state ?? 'closed'", "#hilal-workspaces-button": "document.querySelector('#hilal-workspaces-button menupopup')?.state", "#hilal-closed-tabs-button": "document.getElementById('hilal-closed-tabs-popup').state", "#hilal-boosts-button": "document.querySelector('.hilal-boost-editor')?.checkVisibility() ? 'open' : 'closed'"}
for layout, values in LAYOUTS.items():
    if only and layout not in only: continue
    try:
        prefs(**values); reset(); say("==", layout, b.js("return [...document.querySelectorAll('toolbarbutton[id*=hilal], #hilal-workspaces > *')].map(e => e.id || e.className).join(' ')")[:200]); hit_tests("normal window")
        b.js("window.maximize()"); time.sleep(1.3); hit_tests("maximized"); b.js("window.restore()"); time.sleep(1.3)
        for selector, is_open in PANELS.items():
            if not b.js("const e = document.querySelector(args[0]); return !!e?.getBoundingClientRect().width", selector): continue
            story = []
            for step in ("first click", "second click", "third click", "click on the page"):
                page() if step == "click on the page" else click(selector); time.sleep(.5); story.append(b.js(f"return {is_open} ?? null"))
            wanted = ["open", "closed", "open", "closed"]; say(f"{selector}:", "all right" if story == wanted else f"{story}")
            b.js("for (const p of document.querySelectorAll('menupopup, panel')) if (p.state != 'closed') p.hidePopup()"); time.sleep(.3)
        before = b.js("return gBrowser.tabs.length"); size = state(); new_tab = "#hilal-new-tab-button" if layout != "top" else "#tabs-newtab-button"
        click(new_tab, count=2); time.sleep(1); say("double click on the new tab button:", b.js("return gBrowser.tabs.length") - before, "more tabs, window", "unchanged" if state() == size else f"{size} -> {state()}"); reset()
        size = state(); click("#sidebar-button", count=2); time.sleep(.8); say("double click on the sidebar button: window", "unchanged" if state() == size else f"{size} -> {state()}") if layout != "top" else None
        click(".tabbrowser-tab[label=D]"); selected = b.js("return gBrowser.selectedTab.label"); point(".tabbrowser-tab[label=B]"); button("middle"); time.sleep(.8); say("click on D selects", selected + ", middle click on B leaves", b.js("return gBrowser.tabs.map(t => t.label).join('')"))
        point(".tabbrowser-tab[label=C]"); time.sleep(.3); tap_close = b.js("const c = document.querySelector('.tabbrowser-tab[label=C] .tab-close-button'); return !!c && c.checkVisibility({ opacityProperty: true, visibilityProperty: true })"); click(".tabbrowser-tab[label=C] .tab-close-button") if tap_close else None; time.sleep(.6); say("the cross of C shows under the mouse:", tap_close, "after a click", b.js("return gBrowser.tabs.map(t => t.label).join('')"))
        if not MAC:
            point(".tabbrowser-tab[label=A]"); button("right"); time.sleep(.8); opened = b.js("return document.getElementById('tabContextMenu').state"); picture(f"{layout}-menu"); click("#context_pinTab") if opened == "open" else None; time.sleep(.6); say("right click on A:", opened + ", a click on Pin Tab pins", b.js("return gBrowser.tabs.filter(t => t.pinned).map(t => t.label)"))
            point("#tabbrowser-tabbox", y=100); button("right"); time.sleep(.8); opened = b.js("return document.getElementById('contentAreaContextMenu').state"); page(); time.sleep(.4); say("right click on the page:", opened + ", then a click elsewhere:", b.js("return document.getElementById('contentAreaContextMenu').state"))
        reset()
        if layout != "top":
            click("#hilal-new-workspace-button"); time.sleep(.5); opened = b.js("return document.getElementById('hilal-workspace-dialog').open"); picture(f"{layout}-dialog"); b.press("Escape"); time.sleep(.5); say("new workspace: dialog", opened, "after Escape", b.js("return document.getElementById('hilal-workspace-dialog').open"))
            width = b.js("return document.getElementById('sidebar-container').getBoundingClientRect().width"); point("#sidebar-launcher-splitter"); mouse.press(); point("#sidebar-launcher-splitter", x=60); time.sleep(.3); mouse.release(); time.sleep(.8); wider = b.js("return document.getElementById('sidebar-container').getBoundingClientRect().width"); point("#sidebar-launcher-splitter"); mouse.press(); point("#sidebar-launcher-splitter", x=-60); time.sleep(.3); mouse.release(); time.sleep(.8); say("sidebar's edge dragged:", width, "->", wider, "->", b.js("return document.getElementById('sidebar-container').getBoundingClientRect().width"))
            point(".tabbrowser-tab[label=B]"); time.sleep(1.6); say("preview of the tab under the mouse:", b.js("return document.getElementById('tab-preview-panel')?.state")); picture(f"{layout}-preview")
        page(); b.js("window.fullScreen = true"); b.wait("return window.fullScreen"); time.sleep(1.5); point("#tabbrowser-tabbox", x=40); point("#tabbrowser-tabbox"); time.sleep(1.2); where = "const r = s => document.querySelector(s).getBoundingClientRect(); return [Math.round(r('#back-button').top), Math.round(r('#sidebar-container').right)]"; hidden = b.js(where)
        point("#tabbrowser-tabbox", y=b.js("return -innerHeight / 2")); time.sleep(1.2); top = b.js(where); point("#tabbrowser-tabbox"); time.sleep(1.5); point("#tabbrowser-tabbox", x=b.js("return -innerWidth / 2")); time.sleep(1.2); left = b.js(where); b.js("window.fullScreen = false"); time.sleep(1.8); say("full screen [button's top, sidebar's right]: in the page", hidden, "at the top", top, "at the left", left)
    except Exception as error: say(layout, "STOPPED", type(error).__name__, str(error)[:400]); b.js("if (window.fullScreen) window.fullScreen = false"); time.sleep(1)
if not MAC:
    prefs(**LAYOUTS["default"]); reset(); start = state()
    try:
        click(".titlebar-max"); time.sleep(1); big = state(); click(".titlebar-restore" if b.js("return !!document.querySelector('.titlebar-restore')?.getBoundingClientRect().width") else ".titlebar-max"); time.sleep(1); small = state(); click(".titlebar-min"); time.sleep(1); mini = b.js("return windowState"); b.js("window.restore()"); time.sleep(1); say("window buttons:", start, "maximize", big, "restore", small, "minimize", mini, "back", state())
    except Exception as error: say("window buttons", type(error).__name__, str(error)[:200])
errors = b.js("return Services.console.getMessageArray().filter(m => m instanceof Ci.nsIScriptError && !(m.flags & 1)).map(m => `${m.errorMessage} ${m.sourceName}:${m.lineNumber} ${m.stack}`).filter(m => /ilal|chrome:..browser.content/.test(m)).map(m => m.slice(0, 300))")
say("errors", errors[:6]); say("running", b.process.poll() is None); b.quit()
