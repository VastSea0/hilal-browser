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
    b.js("windowUtils.loadSheetUsingURIString(`data:text/css,${encodeURIComponent('#tabbrowser-tabs[orient=\"vertical\"] { position: relative; } .dragfeedback-tab { pointer-events: none; } :root:not(:has(#navigator-toolbox:is(:hover, :focus-within))) .urlbar { pointer-events: none; }')}`, windowUtils.AUTHOR_SHEET)")
    for y in (.5, .6, .7, .8):
        reset(); case(f"A onto C at {y}", tab("A"), lambda: at(tab("C"), y=y), hold=.9); b.press("Escape"); time.sleep(.4)
    bars = "return `toolbar ends at ${Math.round(document.getElementById('nav-bar').getBoundingClientRect().bottom)}`"
    def rest(): mouse.move(*at("#tabbrowser-tabbox")); time.sleep(.2); mouse.move(*at("#tabbrowser-tabbox", .52, .52)); time.sleep(1)
    def edge(what):
        f = scale(); found = []
        for y in (13, 10, 7, 3, 0):
            rest(); before = b.js(bars); top = b.js("return [mozInnerScreenX + innerWidth / 2, mozInnerScreenY]")
            for step in (60, 30, y + 4, y): mouse.move(top[0] * f, (top[1] + step) * f); time.sleep(.05)
            time.sleep(.7); found.append(f"{y}: {before} -> {b.js(bars)}")
        print("LAB", what, "; ".join(found), flush=True)
    for layout, prefs in {"default": {}, "top": {"sidebar.verticalTabs": False}}.items():
        reset({**prefs, "hilal.toolbar.autohide": True}); edge(f"{layout}, normal window")
        b.js("window.maximize()"); time.sleep(1.5); edge(f"{layout}, maximized"); b.js("window.restore()"); time.sleep(1.5)
    b.js("windowUtils.loadSheetUsingURIString(`data:text/css,${encodeURIComponent(':root[sizemode=\"normal\"] #navigator-toolbox { --hilal-strip: 14px; }')}`, windowUtils.AUTHOR_SHEET)"); time.sleep(.5)
    for layout, prefs in {"default": {}, "top": {"sidebar.verticalTabs": False}}.items():
        reset({**prefs, "hilal.toolbar.autohide": True}); edge(f"with the fix: {layout}, normal window")
    f = scale(); rest(); top = b.js("return [mozInnerScreenX + innerWidth / 2, mozInnerScreenY]")
    for step in (60, 30, 12): mouse.move(top[0] * f, (top[1] + step) * f); time.sleep(.05)
    time.sleep(.6); click(at(tab("D"))); print("LAB a click on a tab of the hidden toolbar selects", b.js("return gBrowser.selectedTab.label")); picture("top-autohide")
errors = b.js("return Services.console.getMessageArray().filter(m => m instanceof Ci.nsIScriptError && !(m.flags & 1)).map(m => `${m.errorMessage} ${m.sourceName}:${m.lineNumber} ${m.stack}`).filter(m => /ilal|drag-and-drop/.test(m)).map(m => m.slice(0, 400))")
print("LAB errors", errors); print("LAB running", b.process.poll() is None)
b.quit()
