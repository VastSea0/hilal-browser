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


def rows(query):
    return phone.shell(f"sqlite3 {DATA}/databases/hilal.db {json.dumps(query)}").splitlines()


def tabs():
    state = json.loads(read("files/tabs.json"))
    names = {item["id"]: item["name"] for item in state["workspaces"] + state["folders"]}
    return [
        (names.get(tab["workspace"]), names.get(tab.get("folder")), tab.get("pinned"), tab.get("desktop"), tab["url"].replace(url(""), ""), tab["title"])
        for tab in state["tabs"]
    ]


def menu(item):
    # On a busy emulator a swipe can turn into a tap.
    for _ in range(4):
        phone.tap("Menu")
        time.sleep(1.5)
        try:
            phone.scroll_to(item)
            break
        except AssertionError:
            to_page()
    time.sleep(0.6)
    phone.tap(item)
    time.sleep(2)


def tap_first(start):
    x, y = phone.wait(lambda: next((place for label, place in phone.labels().items() if label.startswith(start)), None), start)
    phone.shell(f"input tap {x} {y}")
    time.sleep(1.5)


def to_page():
    for _ in range(6):
        if "Menu" in (labels := phone.labels()) and any(label.startswith("Tabs: ") for label in labels):
            return
        phone.key("BACK")
        time.sleep(1)


def prepare():
    subprocess.run(["adb", "uninstall", APP], capture_output=True)
    phone.adb("install", old)
    print("INFO", phone.shell(f"dumpsys package {APP} | grep -E 'versionName|primaryCpuAbi|versionCode'").split(), flush=True)
    phone.start()
    for _ in range(9):
        time.sleep(3)
        labels = phone.labels()
        button = next((label for label in ("Start browsing", "Continue") if label in labels), None)
        if button:
            phone.tap(button)
        elif "Menu" in labels:
            break
    stop()
    if level == "strict":
        change("hilal_app_prefs", privacy_profile=("int", 1))
    for path in ("/", "/article", "/two", "/account#Ada"):
        visit(path)
    phone.see("name=Ada", 120)
    show("old-page")
    menu("Bookmark")
    to_old_page()
    menu("Boost this site")
    phone.tap("Big type")
    time.sleep(2)
    stop()

    state = json.loads(read("files/tabs.json"))
    personal, work = (next(space for space in state["workspaces"] if space["name"] == name) for name in ("Personal", "Work"))
    state["folders"] = [{"id": "f1", "name": "Reading", "color": "Red", "workspace": personal["id"], "collapsed": False}]
    for tab in state["tabs"]:
        path = tab["url"].replace(url(""), "")
        tab["pinned"] = path == "/"
        tab["desktop"] = path == "/two"
        if path == "/article":
            tab["folder"] = "f1"
    state["tabs"].append(
        {"id": "t1", "url": url("/account#Bob"), "title": "", "workspace": work["id"], "lastAccessed": 1, "desktop": False, "pinned": False}
    )
    state.update(selected="t1", activeWorkspace=work["id"])
    write("files/tabs.json", json.dumps(state))
    change(
        "hilal_app_prefs",
        theme_mode=("int", 2),
        ui_style=("int", 0 if level == "strict" else 1),
        address_bar_position=("int", 1),
        default_search_engine=("string", "Mine"),
        custom_search_engines_json=("string", f"Mine\t{url('/two')}?mine=%s\t"),
        custom_bangs_json=("string", f"hb\tHilal\t{url('/two')}?bang={{query}}"),
        etp_exceptions=("set", ["example.org"]),
        auto_boost_excluded_hosts=("set", ["example.net"]),
        wide_tab_layout=("int", 2),
        haptics=("boolean", "false"),
        telemetry_install_id=("string", "abc"),
    )
    change(
        "hilal_newtab_prefs",
        custom_greeting=("string", "Good luck"),
        ambient_preset=("int", 2),
        show_quick_access=("boolean", "false"),
        pinned_shortcuts_json=("string", json.dumps([{"id": "s1", "title": "My site", "url": url("/article")}])),
    )
    phone.start()
    phone.see("name=Bob", 120)
    # Without the name in the address only the cookie knows it.
    visit("/account")
    phone.see("name=Bob", 120)
    show("old-work")
    # Long enough for uBlock Origin to download its lists
    time.sleep(240)
    print("INFO lists", phone.shell(f"du -a {DATA}/files/mozilla/*/storage/default | grep moz-ext | sort -n | tail -6"), flush=True)
    stop()


def to_old_page():
    for _ in range(4):
        if phone.find("Menu"):
            return
        phone.key("BACK")
        time.sleep(1.5)


def inventory():
    return {
        "tabs": tabs(),
        "settings": prefs("hilal_app_prefs"),
        "start page": prefs("hilal_newtab_prefs"),
        "Boosts": [(boost["host"], boost["name"], boost["enabled"]) for boost in json.loads(prefs("hilal_boosts_prefs")["site_boosts_v2_json"])],
        "history": sorted(rows("select title from history")),
        "bookmarks": sorted(rows("select title, url, folder from bookmarks")),
    }


def update():
    before = inventory()
    for name, value in before.items():
        print("BEFORE", name, value, flush=True)
    phone.shell("logcat -c -b all")
    print("INFO", phone.adb("install", "-r", new).decode().split(), phone.shell(f"dumpsys package {APP} | grep -E 'versionName|versionCode'").split(), flush=True)
    count = site.requests.count("/account")
    phone.start()
    if hasty != "hasty":
        started = time.monotonic()
        for limit in (30, 60, 90):
            try:
                phone.wait(lambda: site.requests.count("/account") > count, "/account", limit)
                break
            except AssertionError:
                print(f"INFO after {time.monotonic() - started:.0f} s no request", flush=True)
                print(phone.shell("top -b -n 1 -m 14 | tail -14"), flush=True)
        took = time.monotonic() - started
        print(f"INFO the page was asked for after {took:.0f} s", flush=True)
        check("the page of the Work workspace loads again", took < 80)
        for line in phone.shell("logcat -d").splitlines():
            if re.search("GeckoConsole|HilalAddons|vastsea|lowmemorykiller|lmkd|GeckoViewStartup|WebExtension: |Displayed", line) and "BrowserAction:Update" not in line:
                print("   LOG", line[:330])
        time.sleep(20)
    else:
        time.sleep(4)
    show("new-work")
    stop()
    after = inventory()
    for name in before:
        if name == "settings":
            expected = {key: value for key, value in before[name].items() if not key.startswith("telemetry_")}
            lost = {key: (value, after[name].get(key)) for key, value in expected.items() if after[name].get(key) != value}
            check("settings are the same", not lost, lost)
            check("the old counter is gone", not [key for key in after[name] if key.startswith("telemetry_")])
        else:
            check(f"{name}: the same", before[name] == after[name], f"\n  {before[name]}\n  {after[name]}")


def ublock():
    visit("/ads")
    started = time.monotonic()
    try:
        phone.see("No ads", 60)
        check("uBlock Origin blocks ads", True)
        return
    except AssertionError as error:
        check("uBlock Origin blocks ads", False, str(error)[:200])
    print("INFO top", phone.shell("top -b -n 1 -m 12 | tail -13"), flush=True)
    try:
        phone.see("No ads", 240)
        print(f"INFO it blocks after {time.monotonic() - started:.0f} s", flush=True)
    except AssertionError:
        print("INFO it blocks nothing after 5 minutes", flush=True)
    print("INFO top", phone.shell("top -b -n 1 -m 12 | tail -13"), flush=True)
    stop()
    profile = phone.shell(f"cat {DATA}/files/mozilla/*/prefs.js")
    uuid = re.search(r'uBlock0@raymondhill.net[^:]*:[^0-9a-f]*([0-9a-f-]{36})', profile)[1]
    state = json.loads(read("files/tabs.json"))
    kept = json.dumps(state)
    state["tabs"].append({"id": "u1", "url": f"moz-extension://{uuid}/support.html", "title": "", "workspace": "default", "lastAccessed": 1})
    state.update(selected="u1", activeWorkspace="default")
    write("files/tabs.json", json.dumps(state))
    phone.start()
    time.sleep(40)
    print("INFO support", json.dumps([*phone.labels()])[:5000], flush=True)
    show("support")
    print("INFO sizes", phone.shell(f"cd {DATA}/files/mozilla/*/; du -a storage browser-extension-data 2>/dev/null | grep -i 'moz-ext\\|uBlock' | tail -40"), flush=True)
    stop()
    write("files/tabs.json", kept)
    phone.start()
    time.sleep(10)


def use():
    height = phone.size[1]
    phone.start()
    attempt("it starts again", lambda: phone.see("name=Bob", 60))
    attempt("the address bar is at the top", lambda: phone.see("Menu")[1] < height / 2)
    visit("/account")
    attempt("Work is still signed in as Bob", lambda: phone.see("name=Bob", 30))
    tap_first("Tabs: ")
    show("new-tabs-work")
    tap_first("Personal · ")
    labels = phone.labels()
    print("INFO tabs", [*labels], flush=True)
    show("new-tabs-personal")
    for label in ("Home", "Reading · 1", "Article", "Two"):
        check(f"the tab overview shows {label}", label in labels)
    phone.tap("Two")
    time.sleep(3)
    visit("/account")
    attempt("Personal is still signed in as Ada", lambda: phone.see("name=Ada", 30))
    show("new-account")
    ublock()
    menu("Boost this site")
    attempt("the Boost is there", lambda: phone.see("Big type"))
    to_page()
    menu("History")
    attempt("the history is there", lambda: phone.see("Article"))
    show("new-history")
    to_page()
    menu("Bookmarks")
    attempt("the bookmark is there", lambda: phone.see("name=Ada"))
    to_page()
    tap_first("Tabs: ")
    phone.tap("New tab")
    attempt("the start page has my greeting", lambda: phone.see("Good luck"))
    attempt("the start page has my site", lambda: phone.see("My site"))
    show("new-start")
    for typed, path in (("!hb moon", "/two?bang=moon"), ("star", "/two?mine=star")):
        phone.tap("Search or type URL")
        phone.type(typed)
        phone.key("ENTER")
        attempt(f"typing “{typed}” uses what I added", lambda path=path: phone.wait(lambda: path in site.requests, path, 40))
        tap_first("Tabs: ")
        phone.tap("New tab")
    menu("Settings")
    show("new-settings")
    phone.scroll_to("Balanced" if level == "balanced" else "Strict")
    show("new-settings-privacy")
    stop()
    profile = phone.shell(f"cat {DATA}/files/mozilla/*/prefs.js || true")
    for name in ("privacy.firstparty.isolate", "media.peerconnection.ice.no_host", "webgl.disabled", "allow_list"):
        print("INFO prefs", name, re.findall(rf".*{re.escape(name)}.*", profile), flush=True)
    print("INFO folders", phone.shell(f"ls {DATA}/files {DATA}/files/mozilla; du -sh {DATA}/files {DATA}/cache"), flush=True)


def start_often(which):
    for number in range(1, 7):
        count = site.requests.count("/account")
        phone.shell("logcat -c -b all")
        started = time.monotonic()
        phone.start()
        times = []
        for check_, what in ((lambda: site.requests.count("/account") > count, "asked"), (lambda: phone.find("name=Bob"), "seen")):
            try:
                phone.wait(check_, what, 100)
                times.append(f"{what} after {time.monotonic() - started:.0f} s")
            except AssertionError:
                times.append(f"NOT {what} after {time.monotonic() - started:.0f} s")
        print(f"RESULT {which} start {number}:", ", ".join(times), flush=True)
        if "NOT" in str(times) or number == 1:
            print(phone.shell("top -b -n 1 -m 10 | tail -11"), flush=True)
            for line in phone.shell("logcat -d").splitlines():
                if re.search("GeckoConsole|vastsea|lowmemorykiller|lmkd|WebExtension: |Displayed", line) and "BrowserAction:Update" not in line:
                    print("   LOG", line[:260])
            show(f"{which}-{number}")
        time.sleep(20 if number % 2 else 60)
        stop()


def old_starts():
    start_often("old")


def new_starts():
    start_often("new")


for step in (prepare, old_starts, update, new_starts):
    started = time.monotonic()
    try:
        step()
        print(f"LAB {step.__name__} done in {time.monotonic() - started:.0f} s", flush=True)
    except Exception:
        check(step.__name__, False, traceback.format_exc()[-1800:])
        print("LAB-LABELS", [*phone.labels()], flush=True)
        show(f"{step.__name__}-failed")
        if step is prepare:
            print(phone.shell("logcat -d -t 400")[-9000:])
            break
crashes = phone.shell("logcat -d -b crash")
frames = [line[line.find("DEBUG") :] if "DEBUG" in line else line for line in crashes.splitlines()]
check("no crash", APP not in crashes, "\n".join(line[:260] for line in frames[:90]))
for number, line in enumerate(frames):
    if re.search("Abort message|signal [0-9]+ |Cmdline|FATAL", line):
        print("INFO crash", line[:300], flush=True)
print("RESULT", "FAILED: " + ", ".join(bad) if bad else "all is well")
sys.exit(bool(bad))
