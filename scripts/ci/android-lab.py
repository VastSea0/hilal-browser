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
SITE = smoke.Site()
SITE.pages["/probe"] = """<title>Probe</title><h1>Probe</h1><p><a href=/two>Two</a></p><p id=log>Nothing yet</p><script>
  for (const type of ["pointerdown", "touchstart", "mousedown", "click"]) {
    addEventListener(type, event => {
      const { clientX, clientY } = event.touches?.[0] ?? event;
      document.getElementById("log").append(` ${type} ${Math.round(clientX)},${Math.round(clientY)}`);
    }, true);
  }
</script>"""


def show(name, width=432, kind="jpg", quality=72):
    phone.screenshot(name)
    data = subprocess.run(
        ["convert", str(OUT / f"{name}.png"), "-resize", f"{width}x", "-quality", str(quality), f"{kind}:-"], check=True, capture_output=True
    ).stdout
    text = base64.b64encode(data).decode()
    for i in range(0, len(text), 6000):
        print(f"LAB-IMAGE {name} {text[i:i + 6000]}")
    sys.stdout.flush()


def step(function, *args):
    started = time.monotonic()
    name = "-".join([function.__name__, *args])
    try:
        function(*args)
        print(f"LAB {name} done in {time.monotonic() - started:.0f} s", flush=True)
    except Exception:
        print(f"LAB {name} FAILED {traceback.format_exc()[-1500:]}", flush=True)
        try:
            show(f"{name}-failed")
        except Exception:
            print("No picture")
        phone.shell(f"am force-stop {APP}")
        phone.start()
        time.sleep(4)
    crashes = phone.shell("logcat -d -b crash")
    if APP in crashes:
        print("LAB CRASH", crashes[-6000:], flush=True)
    phone.shell("logcat -c -b crash")


def fresh(start="Start browsing"):
    phone.shell(f"logcat -c -b all; pm clear {APP}")
    phone.start()
    phone.tap(start)
    time.sleep(2)


def visit(url, seconds=8):
    phone.start("-a", "android.intent.action.VIEW", "-d", url)
    time.sleep(seconds)


def menu(item, button="Menu"):
    phone.tap(button)
    time.sleep(1)
    phone.scroll_to(item)
    phone.tap(item)
    time.sleep(1.5)


def tap_first(start):
    """The tab count and the workspaces have a number at the end."""
    x, y = phone.wait(lambda: next((place for label, place in phone.labels().items() if label.startswith(start)), None), start)
    phone.shell(f"input tap {x} {y}")


def back(times=1):
    for _ in range(times):
        phone.key("BACK")
        time.sleep(0.7)


def swipe_up(share=0.55):
    width, height = phone.size
    phone.shell(f"input swipe {width // 2} {height * 3 // 4} {width // 2} {int(height * (0.75 - share))} 400")
    time.sleep(1)


# What was not seen yet


def probe(path):
    """Why did a link not open after its page was loaded from the address bar?"""
    fresh()
    SITE.requests.clear()
    phone.tap("Search or type URL")
    phone.type(SITE.url("/" + path, phone.computer))
    phone.key("ENTER")
    phone.wait(lambda: "/" + path in SITE.requests, "Loading")
    for attempt in range(3):
        labels = phone.labels()
        print("LAB-PROBE", path, attempt, labels, SITE.requests, flush=True)
        show(f"probe-{path}-{attempt}", 1080, quality=60)
        x, y = labels.get("Two", (30, 240))
        phone.shell(f"input tap {x} {y}")
        time.sleep(4)
    print("LAB-PROBE", path, "end", phone.labels(), SITE.requests, flush=True)
    show(f"probe-{path}-end", 1080, quality=60)


def boost():
    fresh()
    visit(WIKI + "Crescent", 12)
    phone.tap("Menu")
    phone.tap("Boost this site")
    phone.tap("Calm reading")
    time.sleep(3)
    show("boost-editor")
    swipe_up(0.3)
    show("boost-editor-2")
    swipe_up(0.3)
    show("boost-editor-3")
    swipe_up(0.3)
    show("boost-editor-4")
    phone.scroll_to("Share Boost")
    phone.tap("Share Boost")
    time.sleep(1)
    show("boost-share")
    back()


def tabs():
    for url in (WIKI + "Lunar_phase", "https://github.com/VastSea0/hilal-browser", "https://science.nasa.gov/moon/"):
        visit(url, 9)
    tap_first("Tabs: ")
    time.sleep(1.5)
    show("tabs")
    tap_first("Work · ")
    time.sleep(1.5)
    show("tabs-work")
    tap_first("Personal · ")
    time.sleep(1)
    phone.tap("Menu")
    phone.tap("New folder")
    time.sleep(1.5)
    show("folder")
    back(3)


def search():
    phone.shell("input tap 470 2241")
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


def sheets():
    menu("Colors")
    show("colors")
    back()
    phone.tap("Site information")
    time.sleep(1.5)
    show("site-info")
    back()
    tap_first("Tabs: ")
    tap_first("Personal · ")
    time.sleep(1)
    show("workspace")
    back(2)


def library():
    for item in ("Bookmarks", "History", "Downloads", "Add-ons"):
        menu(item)
        show(item.lower())
        back()


def settings():
    menu("Settings")
    show("settings-1")
    for i in range(2, 7):
        swipe_up()
        show(f"settings-{i}")
    phone.scroll_to("About")
    phone.tap("About")
    time.sleep(1)
    show("about")
    back(2)


def http_only():
    visit("http://http.badssl.com/", 12)
    show("http-only")
    phone.tap("Open anyway")
    time.sleep(8)
    show("http-opened")


def glass():
    phone.shell("cmd uimode night yes")
    time.sleep(3)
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
    visit(WIKI + "Crescent", 10)
    show("glass-page")
    phone.tap("Menu")
    time.sleep(1.2)
    show("glass-menu")
    back()
    phone.shell("cmd uimode night no")
    time.sleep(3)
    show("glass-light")


def wide():
    phone.shell("wm size 2560x1600; wm density 320")
    fresh()
    for url in (WIKI + "Lunar_phase", WIKI + "Crescent"):
        visit(url, 10)
    show("wide", 1000)
    menu("Settings")
    show("wide-settings", 1000)
    phone.scroll_to("At the top")
    phone.tap("At the top")
    back()
    time.sleep(1.5)
    show("wide-strip", 1000)
    phone.shell("wm size reset; wm density reset")


# For the website and Google Play


def demo(command, **extras):
    values = " ".join(f"-e {name} {value}" for name, value in extras.items())
    phone.shell(f"am broadcast -a com.android.systemui.demo -e command {command} {values}")


def tidy_status_bar():
    phone.shell("settings put global sysui_demo_allowed 1")
    demo("enter")
    demo("clock", hhmm="0930")
    demo("battery", level=100, plugged="false")
    demo("network", wifi="show", level=4, fully="true")
    demo("network", mobile="show", datatype="none", level=4)
    demo("notifications", visible="false")


# Names of the parts of the app that the pictures need
TEXTS = {
    "en": {
        "start": "Start browsing",
        "hint": "Search or type URL",
        "menu": "Menu",
        "boost": "Boost this site",
        "calm": "Calm reading",
        "private": "New private tab",
        "tabs": "Tabs: ",
        "sites": [WIKI + "Lunar_phase", "https://science.nasa.gov/moon/", WIKI + "Astronomy", WIKI + "Crescent"],
        "word": "moon",
    },
    "tr": {
        "start": "Gezinmeye başla",
        "hint": "Arama veya adres",
        "menu": "Menü",
        "boost": "Bu siteye Boost uygula",
        "calm": "Sakin okuma",
        "private": "Yeni gizli sekme",
        "tabs": "Sekmeler: ",
        "sites": [f"https://tr.wikipedia.org/wiki/{name}" for name in ("Ay_evreleri", "Ay", "Astronomi", "Hilal")],
        "word": "ay",
    },
}


def pictures(language, theme, size):
    texts = TEXTS[language]
    phone.shell(f"cmd uimode night {'yes' if theme == 'dark' else 'no'}; wm size {size}")
    phone.shell(f"cmd locale set-app-locales {APP} --user 0 --locales {language}")
    tidy_status_bar()
    fresh(texts["start"])
    prefix = f"final-{language}-{theme}"

    def take(name):
        time.sleep(1.5)
        if size == "1080x2400":
            show(f"{prefix}-{name}", 540, "webp", 86)
        else:
            show(f"{prefix}-{name}", 1080, "jpg", 88)

    take("start")
    for url in texts["sites"]:
        visit(url, 10)
    take("page")
    tap_first(texts["tabs"])
    take("tabs")
    back()
    phone.tap(texts["menu"])
    phone.tap(texts["boost"])
    phone.tap(texts["calm"])
    time.sleep(2)
    take("boost")
    back(2)
    width, height = phone.size
    # In the middle of the address bar is the name of the site.
    phone.shell(f"input tap {width * 47 // 100} {height - 159}")
    time.sleep(1)
    phone.type(texts["word"])
    take("search")
    back(2)
    phone.tap(texts["menu"])
    phone.tap(texts["private"])
    take("private")


PARTS = {
    "lab": [(probe, "probe"), (probe, ""), *((it,) for it in (boost, tabs, search, split, sheets, library, settings, http_only, glass, wide))],
    "website": [(pictures, "en", "light", "1080x2400"), (pictures, "en", "dark", "1080x2400")],
    "store": [(pictures, "en", "light", "1080x1920"), (pictures, "tr", "light", "1080x1920")],
}
for function, *args in PARTS[sys.argv[1]]:
    step(function, *args)
