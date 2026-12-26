# Temporary: uses Hilal with the real mouse of the system. Removed again afterwards.
import base64, ctypes, io, json, os, subprocess, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from smoke.browser import Browser
from smoke.site import Site

binary, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)


class X11:
    def _do(self, *args): subprocess.run(["xdotool", *map(str, args)], check=True)
    def move(self, x, y): self._do("mousemove", round(x), round(y))
    def down(self): self._do("mousedown", 1)
    def up(self): self._do("mouseup", 1)
    def escape(self): self._do("key", "Escape")


class Windows:
    def __init__(self):
        self.user = ctypes.windll.user32
        self.user.SetProcessDpiAwarenessContext(ctypes.c_void_p(-4))
        self.size = self.user.GetSystemMetrics(0), self.user.GetSystemMetrics(1)
        print("LAB screen", self.size)
    def move(self, x, y):
        w, h = self.size
        self.user.mouse_event(0x8001, round(x * 65535 / (w - 1)), round(y * 65535 / (h - 1)), 0, 0)
    def down(self): self.user.mouse_event(0x0002, 0, 0, 0, 0)
    def up(self): self.user.mouse_event(0x0004, 0, 0, 0, 0)
    def escape(self): self.user.keybd_event(0x1B, 0, 0, 0); time.sleep(.05); self.user.keybd_event(0x1B, 0, 2, 0)


class Point(ctypes.Structure):
    _fields_ = [("x", ctypes.c_double), ("y", ctypes.c_double)]


class Mac:
    def __init__(self):
        self.cg = ctypes.CDLL("/System/Library/Frameworks/ApplicationServices.framework/ApplicationServices")
        self.cg.CGEventCreateMouseEvent.restype = ctypes.c_void_p
        self.cg.CGEventCreateMouseEvent.argtypes = [ctypes.c_void_p, ctypes.c_uint32, Point, ctypes.c_uint32]
        self.cg.CGEventCreateKeyboardEvent.restype = ctypes.c_void_p
        self.cg.CGEventCreateKeyboardEvent.argtypes = [ctypes.c_void_p, ctypes.c_uint16, ctypes.c_bool]
        self.cg.CGEventSetIntegerValueField.argtypes = [ctypes.c_void_p, ctypes.c_uint32, ctypes.c_int64]
        self.cg.CGEventPost.argtypes = [ctypes.c_uint32, ctypes.c_void_p]
        self.at, self.pressed, self.clicks, self.last = Point(0, 0), False, 1, 0
    def _post(self, kind):
        event = self.cg.CGEventCreateMouseEvent(None, kind, self.at, 0)
        self.cg.CGEventSetIntegerValueField(event, 1, self.clicks)  # kCGMouseEventClickState
        self.cg.CGEventPost(0, event)
    def move(self, x, y): self.at = Point(x, y); self._post(6 if self.pressed else 5)
    def down(self):
        self.clicks = 2 if time.time() - self.last < .3 else 1
        self.last, self.pressed = time.time(), True
        self._post(1)
    def up(self): self.pressed = False; self._post(2)
    def escape(self):
        for pressed in (True, False): self.cg.CGEventPost(0, self.cg.CGEventCreateKeyboardEvent(None, 53, pressed)); time.sleep(.05)


mouse = {"win32": Windows, "darwin": Mac}.get(sys.platform, X11)()
site = Site()
for name in "ABCDE":
    site.pages[f"/{name}"] = f"<title>{name}</title><h1>{name}</h1><p><a id=link href='/two'>A link to two</a>"
b = Browser(binary, out, {})
b.start()


def picture(label):
    try:
        from PIL import ImageGrab
        shot = ImageGrab.grab().convert("RGB"); shot.thumbnail((1000, 800)); data = io.BytesIO(); shot.save(data, "JPEG", quality=60)
        text = base64.b64encode(data.getvalue()).decode()
        for i in range(0, len(text), 4000): print("LAB-IMAGE", label, text[i:i + 4000])
    except Exception as error: print("LAB no picture", label, type(error).__name__, str(error)[:200])


def scale(): return b.js("return devicePixelRatio") if sys.platform == "win32" else 1


def at(selector, x=.5, y=.5):
    find = selector if selector.startswith("return") else f"return document.querySelector({json.dumps(selector)})"
    left, top = b.js(f"const e = (() => {{ {find} }})(); const r = e.getBoundingClientRect(); return [mozInnerScreenX + r.left + r.width * args[0], mozInnerScreenY + r.top + r.height * args[1]]", x, y)
    factor = scale()
    return left * factor, top * factor


def tab(label): return f"return gBrowser.tabs.find(t => t.label == '{label}')"
def click(where): mouse.move(*where); time.sleep(.15); mouse.down(); time.sleep(.05); mouse.up(); time.sleep(.5)


def drag(source, target, hold=.35, steps=18, label="", escape=False):
    (sx, sy), (tx, ty) = source, target
    mouse.move(sx, sy); time.sleep(.25); mouse.down(); time.sleep(.15)
    for i in range(1, 4): mouse.move(sx + i * 4 * (1 if tx >= sx else -1), sy + i * 4 * (1 if ty >= sy else -1)); time.sleep(.05)
    for i in range(1, steps + 1): mouse.move(sx + (tx - sx) * i / steps, sy + (ty - sy) * i / steps); time.sleep(.03)
    mouse.move(tx + 1, ty); time.sleep(.06); mouse.move(tx, ty); time.sleep(hold)
    if label: picture(label)
    if escape: mouse.escape(); time.sleep(.3)
    mouse.up(); time.sleep(1.1)


def reset(prefs={}):
    b.wait("return [...Services.wm.getEnumerator('navigator:browser')].every(w => w.gBrowserInit?.delayedStartupFinished)")
    b.js("for (const w of Services.wm.getEnumerator('navigator:browser')) if (w != window) w.close()")
    for name, value in {"hilal.toolbar.inSidebar": False, "sidebar.verticalTabs": True, "hilal.toolbar.autohide": False, **prefs}.items():
        b.js("Services.prefs.setBoolPref(args[0], args[1])", name, value)
    b.js("""const old = [...gBrowser.tabs]; for (const p of args[0]) gBrowser.addTrustedTab(p); gBrowser.selectedTab = gBrowser.tabs.at(-args[0].length); for (const t of old) gBrowser.removeTab(t, { animate: false })""", [site.url(f"/{n}") for n in "ABCDE"])
    b.wait("return gBrowser.tabs.map(t => t.label).join('') == 'ABCDE'"); time.sleep(.8)


def look():
    return b.js("""
      const left = [...document.querySelectorAll("#tabbrowser-tabs, #tabbrowser-tabs *")].filter(e => !e.classList.contains("tab-drop-indicator") && (["dragtarget", "movingtab", "movingtabgroup", "movingtabsinsidebar", "dragover-groupTarget"].some(a => e.hasAttribute(a)) || e.style?.transform || e.style?.top)).map(e => `${e.localName}#${e.id}.${e.className}`);
      const names = w => w.gBrowser.tabs.map(t => `${t.pinned ? "^" : ""}${t.group ? `(${t.label})` : t.splitview ? `[${t.label}]` : t.label}${t.hidden ? "-" : ""}`).join("");
      return [...Services.wm.getEnumerator("navigator:browser")].map(names).join(" | ") + (left.length ? ` LEFT ${left}` : "")""")


def case(name, source, target, **options):
    try:
        watch(); drag(at(source) if isinstance(source, str) else source, target() if callable(target) else target, **options)
        print(f"LAB {name}: {look()}{watched()}", flush=True)
    except Exception as error: print(f"LAB {name}: {type(error).__name__} {str(error)[:300]}", flush=True)


def watch():
    b.js("""window.labSeen = []; window.labWatch ??= e => { const t = document.querySelector("#tabbrowser-tabs [dragtarget]"); if (!t) return; const r = t.getBoundingClientRect(); const { verticalMode } = gBrowser.tabContainer; labSeen.push(Math.round(verticalMode ? e.clientY - (r.top + r.height / 2) : e.clientX - (r.left + r.width / 2))) };
      removeEventListener("dragover", labWatch, { mozSystemGroup: true }); addEventListener("dragover", labWatch, { mozSystemGroup: true })""")


def watched():
    seen = b.js("return labSeen"); own = seen[4:]
    return f" (pointer {min(own)} to {max(own)} px from the middle of the tab, {len(seen)} moves)" if own else f" ({len(seen)} moves)"


b.js("window.moveTo(screen.availLeft + 10, screen.availTop + 10); window.resizeTo(Math.min(1000, screen.availWidth - 120), Math.min(720, screen.availHeight - 60)); focus()"); time.sleep(1.5)
print("LAB window", b.js("return [screenX, screenY, outerWidth, outerHeight, devicePixelRatio, screen.width, screen.height]"))
reset(); click(at(tab("C"))); selected = b.js("return gBrowser.selectedTab.label"); print("LAB a click on C selects", selected, flush=True)
if selected != "C":
    picture("nomouse"); time.sleep(1); click(at(tab("C"))); selected = b.js("return gBrowser.selectedTab.label"); print("LAB the second click selects", selected, flush=True)
if selected == "C":
    LINK = "return document.getElementById('tabbrowser-tabbox')"
    def link(): x, y = at(LINK, 0, 0); f = scale(); return x + 60 * f, y + 98 * f
    if not b.js("return getComputedStyle(gBrowser.tabContainer).position == 'relative'"):
        reset(); case("before the fix, A below C", tab("A"), lambda: at(tab("C"), y=.95), hold=.05)
        reset(); case("before the fix, E before B", tab("E"), lambda: at(tab("B"), y=.2), hold=.05)
        b.js("windowUtils.loadSheetUsingURIString(`data:text/css,${encodeURIComponent('#tabbrowser-tabs[orient=\"vertical\"] { position: relative; } .dragfeedback-tab { pointer-events: none; }')}`, windowUtils.AUTHOR_SHEET)")
    for layout, prefs in {"default": {}, "column": {"hilal.toolbar.inSidebar": True}}.items():
        reset(prefs); case(f"{layout}: A below C", tab("A"), lambda: at(tab("C"), y=.95), hold=.05, label=f"{layout}-drag")
        reset(prefs); case(f"{layout}: E before B", tab("E"), lambda: at(tab("B"), y=.2), hold=.05)
        reset(prefs); case(f"{layout}: A onto C", tab("A"), lambda: at(tab("C"), y=.7), hold=.9, label=f"{layout}-group"); b.press("Escape"); time.sleep(.5); print("LAB   closed:", look())
    reset({"sidebar.verticalTabs": False}); case("top: A behind C", tab("A"), lambda: at(tab("C"), x=.95), hold=.05, label="top-drag")
    reset({"sidebar.verticalTabs": False}); case("top: E before B", tab("E"), lambda: at(tab("B"), x=.1), hold=.05)
    def group(): reset(); b.js("gBrowser.addTabGroup(gBrowser.tabs.filter(t => 'BC'.includes(t.label)), { label: 'Trip' })"); time.sleep(1)
    group(); print("LAB with a group:", look()); case("group above D", "tab-group .tab-group-label", lambda: at(tab("D"), y=.2))
    group(); case("A into the group", tab("A"), lambda: at(tab("B"), y=.95)); group(); case("C out of the group", tab("C"), lambda: at(tab("D"), y=.2), hold=.05)
    def pins(*labels): reset(); b.js("for (const l of args[0]) gBrowser.pinTab(gBrowser.tabs.find(t => t.label == l))", list(labels)); time.sleep(.8)
    pins("A", "B", "C"); case("pinned A behind C", tab("A"), lambda: at(tab("C"), x=.8), hold=.5); pins("A", "B"); case("pinned B down to E", tab("B"), lambda: at(tab("E"), y=.6), hold=.3)
    pins("A", "B"); case("D onto the pinned", tab("D"), lambda: at(tab("B"), x=.8), hold=.5); reset(); case("D to the pin target", tab("D"), lambda: at(tab("A"), y=.1), hold=.9, label="pin-target")
    reset(); case("A over E, Escape", tab("A"), lambda: at(tab("E"), y=.9), escape=True)
    reset(); case("a link between B and C", link(), lambda: at(tab("B"), y=.97), hold=.3)
    reset(); case("B into the page", tab("B"), lambda: at("#tabbrowser-tabbox"), hold=.3); time.sleep(2); print("LAB   windows:", look(), flush=True)
    reset(); b.click("#hilal-new-workspace-button"); b.wait("return document.getElementById('hilal-workspace-dialog').open"); b.type("Work"); b.press("Enter"); time.sleep(.8); b.press("Accel+Alt+PageUp"); time.sleep(.8)
    case("D onto the workspace Work", tab("D"), lambda: at("#hilal-workspaces > [tooltiptext='Work']"), hold=.4); print("LAB   workspaces:", b.js("return gBrowser.tabs.map(t => `${t.label}: ${gHilalWorkspaces.of(t).name}`).join(', ')"), flush=True)
    # The window itself
    reset(); b.js("focus()"); before = b.js("return [screenX, screenY, outerWidth, outerHeight]")
    f = scale(); x, y = at("#urlbar", 0, .5); drag((x - 16 * f, y), (x + 34 * f, y + 30 * f), hold=.2); print("LAB window dragged:", before, b.js("return [screenX, screenY, outerWidth, outerHeight]"), flush=True)
    x, y = at("#urlbar", 0, .5); mouse.move(x - 16 * f, y); time.sleep(.3)
    for _ in range(2): mouse.down(); time.sleep(.04); mouse.up(); time.sleep(.08)
    time.sleep(1.5); big = b.js("return [screenX, screenY, outerWidth, outerHeight, windowState]"); x, y = at("#urlbar", 0, .5); mouse.move(x - 16 * f, y); time.sleep(.7)
    for _ in range(2): mouse.down(); time.sleep(.04); mouse.up(); time.sleep(.08)
    time.sleep(1.5); print("LAB double click:", big, "and again:", b.js("return [screenX, screenY, outerWidth, outerHeight, windowState]"), flush=True)
    b.js("window.moveTo(screen.availLeft + 10, screen.availTop + 10); window.resizeTo(800, 600)"); time.sleep(1); f = scale(); right = b.js("return [mozInnerScreenX + innerWidth, mozInnerScreenY + innerHeight / 2]")
    for inset in (0, 2, -2):
        size = b.js("return outerWidth"); drag(((right[0] - inset) * f, right[1] * f), ((right[0] - inset - 80) * f, right[1] * f), hold=.2); now = b.js("return outerWidth"); print(f"LAB right edge ({inset}) dragged:", size, now, flush=True)
        if now != size: break
    # Hidden toolbars and a hidden sidebar come when the mouse is at the edge.
    b.js("window.resizeTo(Math.min(1000, screen.availWidth - 120), Math.min(720, screen.availHeight - 60))"); time.sleep(1); reset({"hilal.toolbar.autohide": True})
    bars = "const r = s => document.getElementById(s).getBoundingClientRect(); return `toolbar ends at ${Math.round(r('nav-bar').bottom)}, address ${getComputedStyle(document.getElementById('urlbar')).opacity}, sidebar ends at ${Math.round(r('sidebar-container').right)}`"
    def rest(): mouse.move(*at("#tabbrowser-tabbox")); time.sleep(.2); mouse.move(*at("#tabbrowser-tabbox", .52, .52)); time.sleep(1.6)
    f = scale(); rest(); print("LAB hidden toolbar:", b.js(bars)); top = b.js("return [mozInnerScreenX + innerWidth / 2, mozInnerScreenY]")
    for y in (60, 20, 6, 2, 1): mouse.move(top[0] * f, (top[1] + y) * f); time.sleep(.05)
    time.sleep(1.2); print("LAB mouse at the top edge:", b.js(bars)); picture("autohide"); rest(); print("LAB mouse in the page:", b.js(bars), flush=True)
    reset(); b.js("Services.prefs.setStringPref('sidebar.visibility', 'hide-sidebar')"); time.sleep(.5); b.press("Accel+Alt+M"); time.sleep(1); rest(); print("LAB hidden sidebar:", b.js(bars)); left = b.js("return [mozInnerScreenX, mozInnerScreenY + innerHeight / 2]")
    for x in (60, 20, 6, 2, 1): mouse.move((left[0] + x) * f, left[1] * f); time.sleep(.05)
    time.sleep(1.2); print("LAB mouse at the left edge:", b.js(bars)); picture("sidebar"); click(at(tab("D"))); print("LAB a click there selects", b.js("return gBrowser.selectedTab.label")); rest(); print("LAB mouse in the page:", b.js(bars), flush=True)
    b.press("Accel+Alt+M"); b.js("Services.prefs.clearUserPref('sidebar.visibility')"); time.sleep(.6)
errors = b.js("return Services.console.getMessageArray().filter(m => m instanceof Ci.nsIScriptError && !(m.flags & 1)).map(m => `${m.errorMessage} ${m.sourceName}:${m.lineNumber} ${m.stack}`).filter(m => /ilal|drag-and-drop/.test(m)).map(m => m.slice(0, 400))")
print("LAB errors", errors); print("LAB running", b.process.poll() is None)
b.quit()
