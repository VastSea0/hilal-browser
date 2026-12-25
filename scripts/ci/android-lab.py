"""Temporary: pictures of the Android app for its author, who has no phone here."""

import base64
import importlib.util
import subprocess
import sys
import time
import traceback
from pathlib import Path

spec = importlib.util.spec_from_file_location("smoke_test", Path(__file__).with_name("android-smoke.py"))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)

OUT = Path("android-lab")
OUT.mkdir(exist_ok=True)
phone = smoke.Phone(OUT)
APP = smoke.APP
WIKI = "https://en.wikipedia.org/wiki/"


def show(name, width=432, quality=72):
    phone.screenshot(name)
    data = subprocess.run(
        ["convert", str(OUT / f"{name}.png"), "-resize", f"{width}x", "-quality", str(quality), "jpg:-"], check=True, capture_output=True
    ).stdout
    text = base64.b64encode(data).decode()
    for i in range(0, len(text), 3000):
        print(f"LAB-IMAGE {name} {text[i:i + 3000]}")
    sys.stdout.flush()


def step(function):
    started = time.monotonic()
    try:
        function()
        print(f"LAB {function.__name__} done in {time.monotonic() - started:.0f} s", flush=True)
    except Exception:
        print(f"LAB {function.__name__} FAILED {traceback.format_exc()[-1500:]}", flush=True)
        try:
            show(f"{function.__name__}-failed")
        except Exception:
            print("No picture")
    crashes = phone.shell("logcat -d -b crash")
    if APP in crashes:
        print("LAB CRASH", crashes[-6000:], flush=True)
    phone.shell("logcat -c -b crash")


def fresh():
    phone.shell(f"logcat -c -b all; pm clear {APP}")
    phone.start()
    phone.see("Start browsing", timeout=60)


def visit(url, seconds=8):
    phone.start("-a", "android.intent.action.VIEW", "-d", url)
    time.sleep(seconds)


def menu(item):
    phone.tap("Menu")
    phone.see("Find in page") if item != "Settings" else time.sleep(1)
    phone.scroll_to(item)
    phone.tap(item)
    time.sleep(1.5)


def back(times=1):
    for _ in range(times):
        phone.key("BACK")
        time.sleep(0.7)


def welcome():
    fresh()
    show("welcome")
    phone.scroll_to("Add workspaces for work and school")
    show("welcome-end")
    phone.tap("Start browsing")
    phone.see("Menu")
    time.sleep(1)
    show("start")


def page():
    visit(WIKI + "Crescent", 15)
    show("page")
    phone.tap("Menu")
    time.sleep(1.5)
    show("menu")
    phone.shell("input swipe 540 1900 540 500 300")
    time.sleep(1)
    show("menu-end")
    back()


def boost():
    phone.tap("Menu")
    phone.tap("Boost this site")
    time.sleep(1.5)
    show("boosts")
    phone.tap("Calm reading")
    time.sleep(3)
    show("boost-editor")
    phone.scroll_to("Zap")
    show("boost-editor-end")
    back()


def tabs():
    for url in (WIKI + "Lunar_phase", "https://github.com/VastSea0/hilal-browser", "https://news.ycombinator.com/"):
        visit(url, 7)
    phone.tap("Tabs: 5")
    time.sleep(1.5)
    show("tabs")
    phone.tap("Work")
    time.sleep(1.5)
    show("tabs-work")
    phone.tap("Personal")
    back()


def search():
    phone.tap("Edit address") if phone.find("Edit address") else phone.shell("input tap 500 2200")
    time.sleep(1)
    show("address-empty")
    phone.type("moon")
    time.sleep(2)
    show("address-moon")
    back(2)


def split():
    phone.tap("Menu")
    phone.tap("Split view")
    time.sleep(4)
    show("split")
    phone.tap("Menu")
    phone.tap("Split view")
    time.sleep(1)


def colors():
    menu("Colors")
    show("colors")
    back()


def site():
    phone.tap("Site information")
    time.sleep(1.5)
    show("site-info")
    back()


def library():
    for item in ("Bookmarks", "History", "Downloads", "Add-ons"):
        menu(item)
        show(item.lower())
        back()


def settings():
    menu("Settings")
    show("settings-1")
    for i in range(2, 7):
        phone.shell("input swipe 540 1900 540 500 400")
        time.sleep(0.8)
        show(f"settings-{i}")
    phone.scroll_to("About")
    phone.tap("About")
    time.sleep(1)
    show("about")
    back(2)


def private():
    phone.tap("Menu")
    phone.scroll_to("New private tab")
    phone.tap("New private tab")
    time.sleep(1.5)
    show("private")


def http_only():
    visit("http://http.badssl.com/", 12)
    show("http-only")
    phone.tap("Open anyway")
    time.sleep(8)
    show("http-opened")


def dark_glass():
    phone.shell("cmd uimode night yes")
    time.sleep(3)
    show("dark-page")
    phone.tap("Menu")
    time.sleep(1.2)
    show("dark-menu")
    back()
    menu("Settings")
    phone.scroll_to("Glass")
    phone.tap("Glass")
    time.sleep(1)
    show("glass-settings")
    back()
    time.sleep(1.5)
    show("glass-page")
    phone.tap("Menu")
    time.sleep(1.2)
    show("glass-menu")
    back()
    phone.shell("cmd uimode night no")
    time.sleep(3)
    show("glass-light")


def turkish():
    phone.shell(f"cmd locale set-app-locales {APP} --user 0 --locales tr")
    phone.shell(f"pm clear {APP}")
    phone.shell(f"cmd locale set-app-locales {APP} --user 0 --locales tr")
    phone.start()
    time.sleep(12)
    show("tr-welcome")
    phone.shell("input swipe 540 1900 540 400 300")
    time.sleep(1)
    show("tr-welcome-end")
    phone.shell(f"cmd locale set-app-locales {APP} --user 0 --locales en-US")


def wide():
    phone.shell("wm size 2560x1600; wm density 320")
    fresh()
    phone.tap("Start browsing")
    phone.see("Menu", timeout=60)
    for url in (WIKI + "Lunar_phase", WIKI + "Crescent"):
        visit(url, 10)
    show("wide", 1000)
    menu("Settings")
    phone.scroll_to("At the top")
    phone.tap("At the top")
    show("wide-settings", 1000)
    back()
    time.sleep(1.5)
    show("wide-strip", 1000)
    phone.shell("wm size reset; wm density reset")


only = sys.argv[1:]
for function in (welcome, page, boost, tabs, search, split, colors, site, library, settings, private, http_only, dark_glass, turkish, wide):
    if not only or function.__name__ in only:
        step(function)
