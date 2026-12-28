"""Temporary: updates Hilal for Android from the released version, with everything that it can store.

update_lab.py OLD.apk NEW.apk balanced|strict
"""

import base64
import importlib.util
import json
import re
import subprocess
import sys
import time
import traceback
from pathlib import Path
from xml.etree import ElementTree

spec = importlib.util.spec_from_file_location("smoke_test", Path(__file__).with_name("android-smoke.py"))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)

OUT = Path("update-lab")
OUT.mkdir(exist_ok=True)
phone, APP, site = smoke.Phone(OUT), smoke.APP, smoke.Site()
site.pages.update(smoke.PAGES)
DATA = f"/data/data/{APP}"
old, new, level, hasty = sys.argv[1:]
bad = []


def show(name):
    phone.screenshot(name)
    from PIL import Image

    picture = Image.open(OUT / f"{name}.png").convert("RGB")
    picture.resize((400, picture.height * 400 // picture.width)).save(OUT / "small.jpg", quality=70)
    text = base64.b64encode((OUT / "small.jpg").read_bytes()).decode()
    for i in range(0, len(text), 6000):
        print(f"LAB-IMAGE {name} {text[i : i + 6000]}")
    sys.stdout.flush()


def check(name, okay, detail=""):
    print("RESULT", "ok " if okay else "BAD", name, detail if not okay else "", flush=True)
    if not okay:
        bad.append(name)


def attempt(name, function):
    try:
        result = function()
        check(name, result is not False, result)
    except Exception as error:
        check(name, False, f"{type(error).__name__}: {str(error)[:600]}")
        show(f"bad-{name.replace(' ', '-')}")


def url(path):
    return site.url(path, phone.computer)


def visit(path):
    count = site.requests.count(path.partition("#")[0])
    phone.start("-a", "android.intent.action.VIEW", "-d", url(path))
    phone.wait(lambda: site.requests.count(path.partition("#")[0]) > count, f"Loading {path}", 60)
    time.sleep(3)


def stop():
    phone.key("HOME")
    time.sleep(3)
    phone.shell(f"am force-stop {APP}")


def read(path):
    return phone.shell(f"cat {DATA}/{path} 2>/dev/null || true")


def write(path, text):
    (OUT / "file").write_text(text, encoding="utf-8")
    phone.adb("push", str(OUT / "file"), "/data/local/tmp/file")
    phone.shell(f"cp /data/local/tmp/file {DATA}/{path}; chown $(stat -c %u:%g {DATA}/files) {DATA}/{path}; chmod 660 {DATA}/{path}; restorecon {DATA}/{path} || true")


def prefs(name):
    text = read(f"shared_prefs/{name}.xml")
    values = {}
    for node in ElementTree.fromstring(text) if text.strip() else []:
        values[node.get("name")] = sorted(item.text for item in node) if node.tag == "set" else node.get("value") or node.text or ""
    return values


def change(name, **values):
    """Values are given as (type, value)."""
    text = read(f"shared_prefs/{name}.xml")
    root = ElementTree.fromstring(text) if text.strip() else ElementTree.Element("map")
    for key, (kind, value) in values.items():
        for node in [node for node in root if node.get("name") == key]:
            root.remove(node)
        node = ElementTree.SubElement(root, kind, name=key)
        if kind == "string":
            node.text = value
        elif kind == "set":
            for item in value:
                ElementTree.SubElement(node, "string").text = item
        else:
            node.set("value", str(value))
    write(f"shared_prefs/{name}.xml", '<?xml version="1.0" encoding="utf-8" standalone="yes" ?>\n' + ElementTree.tostring(root, encoding="unicode"))



from smoke.marionette import Marionette


def connect():
    phone.adb("forward", "tcp:2828", "tcp:2828")
    connection = None
    for _ in range(40):
        try:
            connection = Marionette(2828, 10)
            break
        except Exception:
            time.sleep(1)
    connection.send("WebDriver:NewSession", capabilities={"alwaysMatch": {"pageLoadStrategy": "none", "timeouts": {"script": 20000}}})
    connection.send("Marionette:SetContext", value="chrome")

    def js(source, *args):
        result = connection.send(
            "WebDriver:ExecuteAsyncScript",
            script="const done = arguments[arguments.length - 1];"
            f"(async (...args) => {{ {source}\n }})(...[...arguments].slice(0, -1))"
            ".then(value => done({ value }), e => done({ error: `${e}\\n${e?.stack}` }));",
            args=args, sandbox="default")
        return result.get("value", result.get("error"))

    return js


BACKGROUND = """
const policy = WebExtensionPolicy.getByID("uBlock0@raymondhill.net");
const { extension } = policy;
const out = { version: extension.version, state: extension.backgroundState, startup: extension.startupReason, views: [...extension.views].map(v => v.viewType + " " + v.contextId) };
out.listeners = [...(extension.persistentListeners ?? [])].flatMap(([m, e]) => [...e].map(([n, l]) => m + "." + n + " " + [...l.values()].map(x => x.listeners.map(y => (y.added ? "added" : "") + (y.primed ? "primed " + y.primed.pendingEvents.length : "")).join())));
const view = [...extension.views].find(v => v.viewType == "background");
if (view) {
  const { messageManager } = view.xulBrowser;
  out.inside = await new Promise(resolve => {
    messageManager.addMessageListener("lab", m => resolve(m.data));
    messageManager.loadFrameScript("data:," + encodeURIComponent(`
      const w = content.wrappedJSObject, u = w.µBlock;
      sendAsyncMessage("lab", JSON.stringify({ url: content.location.href, ready: u && u.readyToFilter, stats: u && u.supportStats, net: w.vAPI && w.vAPI.net && [w.vAPI.net.suspendDepth, w.vAPI.net.unprocessedTabs && w.vAPI.net.unprocessedTabs.size, w.vAPI.net.deferredSuspendableListener ? 1 : 0, w.vAPI.net.pendingRequests && w.vAPI.net.pendingRequests.length] }));
    `), false);
    setTimeout(() => resolve("no answer"), 6000);
  });
}
return JSON.stringify(out);
"""
PAGES = """
const { NetUtil } = ChromeUtils.importESModule("resource://gre/modules/NetUtil.sys.mjs");
const http = await new Promise(r => Cc["@mozilla.org/network/dashboard;1"].getService(Ci.nsIDashboard).requestHttpConnections(r));
return JSON.stringify({
  io: [Services.io.offline, Services.io.connectivity],
  http: http.connections.map(c => [c.host, c.port, c.active.length, c.idle.length]).slice(0, 20),
  pages: [...Services.wm.getEnumerator(null)].map(w => {
    const b = w.browser ?? w.document.querySelector("browser");
    const bc = b?.browsingContext;
    const group = bc?.webProgress;
    const load = bc?.currentWindowGlobal?.domProcess?.pid;
    return [b?.currentURI?.spec, bc?.originAttributes.geckoViewSessionContextId, "loading " + group?.isLoadingDocument, "remote " + b?.remoteType, "pid " + load, "active " + bc?.isActive, "docshell " + b?.docShellIsActive, ];
  }),
});
"""
ERRORS = "return Services.console.getMessageArray().map(m => m.message ?? '').filter(m => !/Reading manifest|Native manifests/.test(m)).map(m => m.slice(0, 420)).slice(-45)"


def big():
    return phone.shell(f"find {DATA}/files/mozilla/*.default/storage/default/moz-ext* -size +9000k -exec du -k {{}} + | sed 's/.*moz-ext/moz-ext/' || true")


def welcome():
    phone.start()
    for _ in range(9):
        time.sleep(3)
        labels = phone.labels()
        button = next((label for label in ("Start browsing", "Continue") if label in labels), None)
        if button:
            phone.tap(button)
        elif "Menu" in labels:
            break


subprocess.run(["adb", "uninstall", APP], capture_output=True)
phone.adb("install", old)
welcome()
stop()
visit("/account#Bob")
for _ in range(24):
    time.sleep(15)
    if big().count("moz-ext") >= 2 and level == "long":
        break
time.sleep(30)
print("BIG before", big(), flush=True)
visit("/account")
time.sleep(5)
stop()
owner = phone.shell(f"stat -c %u:%g {DATA}/files").strip()
phone.shell(f"cd {DATA} && tar cf /data/local/tmp/kept.tar files shared_prefs databases")
phone.adb("install", "-r", new)
for number in range(1):
    print("ROUND", number, flush=True)
    if number:
        phone.shell(f"cd {DATA} && find files shared_prefs databases -delete; tar xf /data/local/tmp/kept.tar && restorecon -R {DATA} || true")
    count = site.requests.count("/account")
    phone.start()
    started = time.monotonic()
    try:
        phone.wait(lambda: site.requests.count("/account") > count, "/account", 45)
        print(f"RESULT round {number}: asked for after {time.monotonic() - started:.0f} s", flush=True)
    except AssertionError:
        print(f"RESULT round {number}: HANGS", flush=True)
    try:
        js = connect()
        for name, source in (("UBLOCK", BACKGROUND), ("PAGES", PAGES), ("ERRORS", ERRORS)):
            value = js(source)
            print("INSIDE", name, "\n   ".join(value) if isinstance(value, list) else value, flush=True)
    except Exception:
        traceback.print_exc()
    print("BIG after", big(), flush=True)
    for path in ("/two", "/article"):
        count = site.requests.count(path)
        phone.start("-a", "android.intent.action.VIEW", "-d", url(path))
        started = time.monotonic()
        try:
            phone.wait(lambda: site.requests.count(path) > count, path, 25)
            print(f"RESULT {path} asked for after {time.monotonic() - started:.0f} s", flush=True)
        except AssertionError:
            print(f"RESULT {path} HANGS", flush=True)
    visit("/ads")
    started = time.monotonic()
    try:
        phone.see("No ads", 60)
        print(f"RESULT ads blocked in the same run after {time.monotonic() - started:.0f} s", flush=True)
    except AssertionError:
        print("RESULT ads NOT blocked in the same run", flush=True)
    try:
        print("INSIDE", js(PAGES), js(BACKGROUND), flush=True)
    except Exception:
        traceback.print_exc()
    show(f"round-{number}")
    stop()
