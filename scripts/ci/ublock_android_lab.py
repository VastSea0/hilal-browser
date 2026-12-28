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
old, new, level, way = sys.argv[1:]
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



def state(when):
    print("STATE", when, flush=True)
    print(phone.shell(f"""
cd {DATA}/files/mozilla/*.default/
grep -o 'extensions.webextensions.uuids.*' prefs.js | cut -c1-600
grep -c . prefs.js
ls storage/default | grep moz-ext
find storage/default/moz-ext* -size +4000k -exec du -k {{}} + | sed 's/.*files.mozilla//' || true
ls -la extensions extensions/staged 2>&1 | tail -12
ps -A -o PID,RSS,ETIME,NAME | grep hilal || true
"""), flush=True)
    text = read("files/mozilla/*.default/extensions.json")
    for addon in json.loads(text or "{}").get("addons", []):
        print("ADDON", {key: addon.get(key) for key in ("id", "version", "active", "userDisabled", "appDisabled", "softDisabled", "signedState", "path", "location", "incognito")}, flush=True)


def ads(when, wait=90):
    visit("/ads")
    started = time.monotonic()
    try:
        phone.see("No ads", wait)
        print(f"RESULT {when}: blocks after {time.monotonic() - started:.0f} s", flush=True)
    except AssertionError:
        print(f"RESULT {when}: BLOCKS NOTHING", flush=True)
    state(when)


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
    time.sleep(10)
    stop()
    if level == "strict":
        change("hilal_app_prefs", privacy_profile=("int", 1))


def log(when):
    lines = phone.shell("logcat -d -t 6000").splitlines()
    keep = [line for line in lines if re.search("GeckoConsole|HilalAddons|extension process|disableExt|Process.*vastsea|am_|E Gecko|W Gecko", line)]
    print(f"LOG {when} {len(keep)}")
    for line in keep[:25] + ["..."] + keep[-70:]:
        print("   ", line[:420])
    sys.stdout.flush()
    phone.shell("logcat -c")


subprocess.run(["adb", "uninstall", APP], capture_output=True)
if way != "fresh":
    phone.adb("install", old)
    welcome()
    ads("old, first")
    time.sleep(240)
    stop()
    state("before the update")
    phone.shell("logcat -c -b all")
    phone.adb("install", "-r", new)
    phone.start()
    time.sleep(4 if way == "hasty" else 60)
    stop()
    log("update")
    state("after the update")
else:
    phone.adb("install", new)
    welcome()
for number in range(3):
    ads(f"new, {number}")
    log(f"new, {number}")
    stop()
print(phone.shell("logcat -d -b crash")[:3000])
