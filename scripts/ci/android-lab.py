"""Temporary: pictures of the Android app for its author, who has no phone here."""

import base64
import importlib.util
import re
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
SITE.pages.update(smoke.PAGES)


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


def fresh(start="Start browsing", language=None):
    phone.shell(f"logcat -c -b all; pm clear {APP}")
    if language:
        phone.shell(f"cmd locale set-app-locales {APP} --user 0 --locales {language}")
    phone.start()
    phone.tap(start)
    time.sleep(2)


def visit(url, seconds=8):
    phone.start("-a", "android.intent.action.VIEW", "-d", url)
    time.sleep(seconds)


def to_page(tabs="Tabs: "):
    """Closes what lies over the page. Only the address bar has the number of tabs."""
    for _ in range(6):
        if any(label.startswith(tabs) for label in phone.labels()):
            return
        phone.key("BACK")
        time.sleep(1)
    raise AssertionError(f"No page. On the screen: {phone.labels()}")


def menu(item, button="Menu"):
    phone.tap(button)
    time.sleep(1.2)
    phone.scroll_to(item)
    time.sleep(0.8)
    phone.tap(item)
    time.sleep(2)


def tap_first(start):
    """The tab count and the workspaces have a number at the end."""
    x, y = phone.wait(lambda: next((place for label, place in phone.labels().items() if label.startswith(start)), None), start)
    phone.shell(f"input tap {x} {y}")


def tap_address():
    """The name of the site is in the middle of the address bar."""
    width, height = phone.size
    phone.shell(f"input tap {width * 47 // 100} {height - 159}")


def swipe_up(share=0.55):
    width, height = phone.size
    phone.shell(f"input swipe {width // 2} {height * 3 // 4} {width // 2} {int(height * (0.75 - share))} 400")
    time.sleep(1)


def write(name, labels=None):
    print("LAB-LABELS", name, labels or [*phone.labels()], flush=True)


# What was not seen yet


def tabs():
    fresh()
    for url in (WIKI + "Lunar_phase", "https://github.com/VastSea0/hilal-browser", "https://science.nasa.gov/moon/"):
        visit(url, 10)
    tap_first("Tabs: ")
    time.sleep(1.5)
    show("tabs")
    to_page()


def search():
    tap_address()
    time.sleep(1.5)
    show("address-page")
    phone.key("DEL")
    phone.type("moon")
    time.sleep(2)
    show("address-moon")
    phone.shell("input keycombination 113 29; input keyevent KEYCODE_DEL")
    phone.type("!w crescent")
    time.sleep(1.5)
    show("address-bang")
    to_page()


def split():
    menu("Split view")
    time.sleep(2)
    show("split")
    visit("https://science.nasa.gov/moon/", 8)
    show("split-pages")
    write("split")
    menu("Split view")
    show("split-end")


def find():
    menu("Find in page")
    phone.type("Moon")
    time.sleep(2)
    show("find")
    to_page()


def addon():
    phone.tap("Menu")
    time.sleep(1)
    tap_first("uBlock Origin")
    time.sleep(4)
    show("addon")
    to_page()
    menu("Add-ons")
    phone.tap("Find add-ons")
    time.sleep(8)
    show("addon-site")


def permissions():
    visit("https://permission.site/", 8)
    write("permission.site")
    for label in ("Location", "Camera", "Notifications"):
        if phone.find(label):
            phone.tap(label)
            time.sleep(2)
            show(f"ask-{label.lower()}")
            write(f"ask-{label.lower()}")
            phone.key("BACK")
            time.sleep(1.5)


def local_network():
    fresh()
    port = re.search(r":(\d+)", SITE.url("/", "x"))[1]
    phone.adb("reverse", "tcp:8000", f"tcp:{port}")
    visit("https://lna-testing.notyetsecure.com/", 8)
    phone.tap("Fetch!")
    time.sleep(3)
    show("ask-local-network")
    write("ask-local-network")


def frames(name, seconds=4):
    """How often the app draws while nothing happens."""
    phone.shell(f"dumpsys gfxinfo {APP} reset")
    time.sleep(seconds)
    count = re.search(r"Total frames rendered: (\d+)", phone.shell(f"dumpsys gfxinfo {APP}"))[1]
    print("LAB-FRAMES", name, count, "in", seconds, "s", flush=True)


def drag():
    fresh()
    frames("start")
    for path in ("/two", "/article"):
        visit(SITE.url(path, phone.computer), 5)
    to_page()
    frames("page")
    width, height = phone.size
    y = height - 159

    def pull(name, places):
        kinds = ["DOWN"] + ["MOVE"] * (len(places) - 1)
        phone.shell("; ".join(f"input motionevent {kind} {x} {y}" for kind, (x, y) in zip(kinds, places)))
        time.sleep(1)
        show(name)
        phone.shell("input motionevent UP {} {}".format(*places[-1]))
        time.sleep(2)
        show(name + "-end")

    pull("sideways", [(width // 4 + i * width // 20, y) for i in range(12)])
    pull("upwards", [(width // 2, y - i * 25) for i in range(9)])


def about():
    to_page()
    menu("Settings")
    phone.scroll_to("Hilal")
    time.sleep(0.8)
    phone.tap("Hilal")
    time.sleep(2)
    show("about")
    to_page()


def colors():
    menu("Colors")
    show("colors")
    phone.tap("One color")
    phone.tap("Compatible")
    time.sleep(1)
    show("colors-own")
    to_page()


def turkish():
    fresh("Gezinmeye başla", "tr")
    show("tr-start")
    menu("Ayarlar", "Menü")
    for i in range(1, 6):
        show(f"tr-settings-{i}")
        swipe_up()
    to_page("Sekmeler: ")
    menu("Renkler", "Menü")
    show("tr-colors")
    to_page("Sekmeler: ")
    phone.tap("Menü")
    time.sleep(1.5)
    show("tr-menu")
    to_page("Sekmeler: ")


def large_text():
    phone.shell("settings put system font_scale 1.5")
    try:
        fresh("Gezinmeye başla", "tr")
        show("large-start")
        visit(WIKI + "Crescent", 9)
        menu("Bu siteye Boost uygula", "Menü")
        show("large-boosts")
        to_page("Sekmeler: ")
    finally:
        phone.shell("settings put system font_scale 1.0")


def dark():
    phone.shell("cmd uimode night yes")
    fresh()
    menu("Settings")
    phone.scroll_to("Glass")
    phone.tap("Glass")
    time.sleep(1)
    to_page()
    show("glass-start")
    frames("glass-start")
    # Nothing moves on this page. The emulator is too slow for glass over one that never rests.
    visit(SITE.url("/article", phone.computer), 5)
    to_page()
    show("glass-page")
    frames("glass-page")
    menu("Boost this site")
    show("glass-boosts")
    frames("glass-boosts")
    phone.tap("Night owl")
    time.sleep(2)
    show("glass-boost")
    frames("glass-boost")
    to_page()
    menu("Colors")
    show("glass-colors")
    to_page()
    visit(SITE.url("/article", phone.computer), 4)
    menu("Boost this site")
    phone.tap("Night owl")
    time.sleep(2)
    to_page()
    show("night-short", 1080, quality=60)
    phone.tap("Menu")
    time.sleep(1.5)
    show("glass-menu")
    to_page()
    phone.shell("cmd uimode night no")
    time.sleep(3)
    show("glass-light", 1080, quality=60)


def wide():
    phone.shell("wm size 2560x1600; wm density 320")
    fresh()
    for url in (WIKI + "Lunar_phase", WIKI + "Crescent"):
        visit(url, 15)
    show("wide", 1000)
    menu("Settings")
    time.sleep(2)
    show("wide-settings", 1000)
    phone.scroll_to("At the top")
    time.sleep(0.8)
    phone.tap("At the top")
    to_page()
    time.sleep(2)
    show("wide-strip", 1000)
    phone.shell("wm size reset; wm density reset")


def ask(title, command, limit=6000, timeout=60):
    """Asks the phone, even if it hardly answers any more."""
    try:
        answer = subprocess.run(["adb", "shell", command], capture_output=True, timeout=timeout)
        text = (answer.stdout + answer.stderr).decode(errors="replace")
    except subprocess.TimeoutExpired as error:
        text = f"NO ANSWER {(error.stdout or b'').decode(errors='replace')}"
    print(f"LAB-ASK {title}: {text[-limit:]}", flush=True)


def reports(app):
    """Where the threads of the app were when it did not answer."""
    for path in phone.shell("ls -t /data/anr | head -2").split():
        report = phone.shell(f"cat /data/anr/{path}")
        print("LAB-ANR", path, len(report), "\n".join(report.splitlines()[:12]), flush=True)
        blocks = report.split("\n\n")
        for title, wanted in {
            "main": r'^"(main|AndroidUI)"',
            "render": r'^"RenderThread"',
            "gecko": r'^"Gecko"',
            "busy": r'state=R ',
        }.items():
            for block in [block for block in blocks if re.search(wanted, block, re.M)][:3]:
                print(f"LAB-THREAD {title}", block[:7000], flush=True)
    phone.shell("rm -f /data/anr/*")


def threads(process):
    """The stacks of a process of Android, from the first thread on, and where its threads are in the kernel."""
    ask(process, f"debuggerd -b $(pidof {process}) | head -150", 14000)
    ask(f"{process} kernel", f"for task in /proc/$(pidof {process})/task/*; do echo $(cat $task/comm $task/wchan); cat $task/stack | head -12; done", 9000)


def random_use(app, seed):
    """What Android's own tool for random input prints, or None if the phone hangs."""
    log = OUT / f"events-{seed}.txt"
    with open(log, "w") as events:
        process = subprocess.Popen(
            ["adb", "shell", f"monkey -v -v -p {app} -s {seed} --throttle 80 --pct-touch 50 --pct-motion 26 --pct-nav 4 --pct-majornav 12 "
             "--pct-syskeys 0 --pct-appswitch 1 --pct-flip 0 --pct-trackball 0 --pct-anyevent 0 --pct-rotation 4 --pct-pinchzoom 3 "
             "--ignore-security-exceptions 1800"], stdout=events, stderr=subprocess.STDOUT)
    began = time.monotonic()
    sizes = []
    while process.poll() is None:
        time.sleep(5)
        sizes.append(log.stat().st_size)
        if len(sizes) > 6 and sizes[-6] == sizes[-1]:
            print(f"LAB-HANG {app} {seed} after {time.monotonic() - began:.0f} s", flush=True)
            print(log.read_text(errors="replace")[-3000:], flush=True)
            ask("top", "top -b -n 1 -m 14")
            ask("memory", "head -5 /proc/meminfo; cat /proc/pressure/memory /proc/pressure/cpu")
            ask("window", "dumpsys window displays | grep -E 'init=|mCurrentFocus|mRotation|mDisplayRotation' | head -20")
            ask("busy threads", "top -H -b -n 1 -m 24")
            threads("android.hardware.graphics.composer3-service.ranchu")
            threads("surfaceflinger")
            ask("app", f"debuggerd -b $(pidof {app}) | head -120", 12000)
            ask("app java", f"debuggerd -j $(pidof {app}) | grep -A40 -E '^.(main|AndroidUI|RenderThread|Gecko).'", 14000)
            ask("layers", "timeout 8 dumpsys SurfaceFlinger --list")
            ask("frames", f"dumpsys gfxinfo {app} | head -60")
            ask("log", "logcat -d -v brief | tail -80", 9000)
            process.kill()
            return None
    print(f"LAB-TIME {seed} {time.monotonic() - began:.0f} s", flush=True)
    return log.read_text(errors="replace")


def monkey(look, *seeds):
    """Random taps, swipes and keys, which stop at a crash."""
    subprocess.run(["adb", "root"])
    time.sleep(5)
    if look == "wide":
        phone.shell("wm size 2560x1600; wm density 320")
        time.sleep(3)
    fresh()
    if look == "glass":
        menu("Settings")
        phone.scroll_to("Glass")
        phone.tap("Glass")
        time.sleep(1)
        to_page()
    for path in ("/", "/article", "/two"):
        visit(SITE.url(path, phone.computer), 3)
    phone.shell("logcat -G 8M")
    for seed in seeds:
        phone.shell("logcat -c")
        # Pinned to the screen, the app keeps all taps.
        task = re.search(r"Task\{\S+ #(\d+) [^}]*" + re.escape(APP), phone.shell("dumpsys activity activities"))
        print("LAB-TASK", task and task[1], phone.shell(f"am task lock {task[1]}").strip() if task else "", flush=True)
        time.sleep(1)
        text = random_use(APP, seed)
        if text is None:
            print("LAB-MONKEY", seed, look, "HUNG", flush=True)
            return
        bad = [text.find(word) for word in ("CRASH:", "NOT RESPONDING") if word in text]
        print("LAB-MONKEY", seed, look, "CRASHED" if bad else "fine", text[-200:].replace("\n", " | "), flush=True)
        if bad:
            print(text[max(0, min(bad) - 1500) : min(bad) + 2500], flush=True)
            reports(APP)
        show(f"monkey-{look}-{seed}")
        errors = phone.shell("logcat -d -v brief *:E").splitlines()
        wanted = [line for line in errors if re.search("hilal|Gecko|AndroidRuntime|JavaScript", line, re.I) and "Out of order" not in line]
        print("LAB-ERRORS", seed, len(wanted), "\n".join(dict.fromkeys(line[:300] for line in wanted[:400])), flush=True)
        memory = re.search(r"TOTAL PSS: +(\d+)", phone.shell(f"dumpsys meminfo {APP}") or "")
        print("LAB-MEMORY", seed, memory and memory[1], flush=True)
        phone.shell("am task lock stop; cmd statusbar collapse; svc wifi enable; svc data enable; cmd connectivity airplane-mode disable")
        phone.start()
        time.sleep(3)
    phone.shell("wm size reset; wm density reset")


# From the released version to this one


def upgrade():
    subprocess.run(["adb", "uninstall", APP])
    subprocess.run(["adb", "install", "old.apk"], check=True)
    phone.start()
    time.sleep(4)
    for _ in range(6):
        labels = phone.labels()
        write("old welcome", [*labels])
        button = next((label for label in ("Start browsing", "Continue") if label in labels), None)
        if not button:
            break
        phone.tap(button)
        time.sleep(1.5)
    for path in ("/", "/article", "/two"):
        visit(SITE.url(path, phone.computer), 5)
    show("old-page")
    phone.tap("Menu")
    time.sleep(1.5)
    phone.tap("Bookmark")
    time.sleep(1.5)
    write("old menu")
    if not phone.find("Boost this site"):
        phone.tap("Menu")
        time.sleep(1.5)
    phone.tap("Boost this site")
    time.sleep(2)
    show("old-boost")
    write("old boost")
    phone.tap("Big type")
    time.sleep(2)
    phone.key("BACK")
    time.sleep(1.5)
    if not phone.find("Menu"):
        phone.key("BACK")
        time.sleep(1.5)
    menu("Settings")
    phone.scroll_to("Dark")
    time.sleep(0.8)
    phone.tap("Dark")
    time.sleep(1)
    phone.key("BACK")
    time.sleep(1.5)
    phone.tap(next(label for label in phone.labels() if label.endswith(" tabs")))
    time.sleep(2)
    show("old-tabs")
    write("old tabs")
    phone.key("HOME")
    time.sleep(3)
    subprocess.run(["adb", "root"])
    subprocess.run(["adb", "wait-for-device"])
    print("LAB-DATA", phone.shell(f"cd /data/data/{APP}; ls files shared_prefs databases; cat files/tabs.json; for f in shared_prefs/hilal*.xml; do echo; echo $f; cat $f; done")[:9000], flush=True)

    subprocess.run(["adb", "install", "-r", "android/app/build/outputs/apk/release/app-release.apk"], check=True)
    phone.start()
    time.sleep(6)
    show("new-start")
    write("new start")
    tap_first("Tabs: ")
    time.sleep(2)
    show("new-tabs")
    write("new tabs")
    phone.tap("Two")
    time.sleep(4)
    show("new-page")
    menu("Boost this site")
    show("new-boosts")
    write("new boosts")
    to_page()
    for item in ("Bookmarks", "History", "Settings"):
        menu(item)
        show(f"new-{item.lower()}")
        write(f"new {item.lower()}")
        to_page()
    print("LAB-DATA", phone.shell(f"cd /data/data/{APP}; cat files/tabs.json; for f in shared_prefs/hilal*.xml; do echo; echo $f; cat $f; done")[:9000], flush=True)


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
    demo("network", mobile="hide")
    demo("notifications", visible="false")


# Names of the parts of the app that the pictures need
TEXTS = {
    "en": {
        "start": "Start browsing",
        "menu": "Menu",
        "boost": "Boost this site",
        "calm": "Calm reading",
        "private": "New private tab",
        "tabs": "Tabs: ",
        "close": ("Close", "I already donated"),
        "sites": [WIKI + "Lunar_phase", "https://science.nasa.gov/moon/", WIKI + "Astronomy", WIKI + "Crescent"],
        "word": "moon",
    },
    "tr": {
        "start": "Gezinmeye başla",
        "menu": "Menü",
        "boost": "Bu siteye Boost uygula",
        "calm": "Sakin okuma",
        "private": "Yeni gizli sekme",
        "tabs": "Sekmeler: ",
        "close": ("Kapat", "Zaten bağış yaptım"),
        "sites": [f"https://tr.wikipedia.org/wiki/{name}" for name in ("Ay_evreleri", "Ay", "Astronomi", "Hilal")],
        "word": "ay",
    },
}


def pictures(language, theme, size):
    texts = TEXTS[language]
    phone.shell(f"cmd uimode night {'yes' if theme == 'dark' else 'no'}; wm size {size}")
    tidy_status_bar()
    time.sleep(3)
    fresh(texts["start"], language)
    tidy_status_bar()
    prefix = f"final-{language}-{theme}"

    def take(name):
        time.sleep(1.5)
        if size == "1080x2400":
            show(f"{prefix}-{name}", 540, "webp", 86)
        else:
            show(f"{prefix}-{name}", 1080, "jpg", 88)

    take("start")
    for url in texts["sites"]:
        visit(url, 14)
        labels = phone.labels()
        # Wikipedia asks for donations at this time of the year.
        if banner := next((labels[label] for label in texts["close"] if label in labels), None):
            phone.shell(f"input tap {banner[0]} {banner[1]}")
            time.sleep(2)
            phone.shell(f"input swipe {phone.size[0] // 2} 700 {phone.size[0] // 2} 1500 200")
            time.sleep(2)
    take("page")
    tap_first(texts["tabs"])
    take("tabs")
    to_page(texts["tabs"])
    phone.tap(texts["menu"])
    phone.tap(texts["boost"])
    phone.tap(texts["calm"])
    time.sleep(2)
    take("boost")
    to_page(texts["tabs"])
    tap_address()
    time.sleep(1.5)
    phone.key("DEL")
    phone.type(texts["word"])
    take("search")
    to_page(texts["tabs"])
    phone.tap(texts["menu"])
    phone.tap(texts["private"])
    take("private")


def chrome(*seeds):
    """The same with another browser, which the emulator brings along."""
    app = "com.android.chrome"
    subprocess.run(["adb", "root"])
    time.sleep(5)
    phone.shell("logcat -G 8M; echo 'chrome --disable-fre --no-first-run --no-default-browser-check' > /data/local/tmp/chrome-command-line")
    phone.shell(f"am set-debug-app --persistent {app}")
    for path in ("/", "/article", "/two"):
        phone.shell(f"am start -W -a android.intent.action.VIEW -d {SITE.url(path, phone.computer)} {app}")
        time.sleep(5)
    show("chrome")
    for number, seed in enumerate(seeds):
        phone.shell(f"am start -W -a android.intent.action.VIEW -d {SITE.url('/article', phone.computer)} {app}")
        time.sleep(3)
        task = re.search(r"Task\{\S+ #(\d+) [^}]*" + re.escape(app), phone.shell("dumpsys activity activities"))
        phone.shell(f"am task lock {task[1]}")
        text = random_use(app, seed)
        bad = "HUNG" if text is None else "CRASHED" if re.search("CRASH:|NOT RESPONDING", text) else "fine"
        print("LAB-MONKEY chrome", seed, bad, (text or "")[-160:].replace("\n", " | "), flush=True)
        if text is None:
            return
        phone.shell("am task lock stop; cmd statusbar collapse; svc wifi enable; svc data enable; cmd connectivity airplane-mode disable")
        if number == 1:
            show("chrome-later")


def mirrored(look):
    """The app in a language that is written from the right. Its texts stay English."""
    if look == "wide":
        phone.shell("wm size 2560x1600; wm density 320")
        time.sleep(3)
    fresh(language="ar")
    show(f"rtl-{look}-start")
    for path in ("/", "/article", "/two"):
        visit(SITE.url(path, phone.computer), 4)
    show(f"rtl-{look}-page")
    if look == "wide":
        menu("Split view")
        show("rtl-wide-split")
        menu("Split view")
        menu("Settings")
        show("rtl-wide-settings")
        return
    phone.tap("Menu")
    time.sleep(1.5)
    show("rtl-menu")
    to_page()
    tap_first("Tabs: ")
    time.sleep(1.5)
    show("rtl-tabs")
    to_page()
    tap_address()
    time.sleep(1.5)
    phone.key("DEL")
    phone.type("two")
    time.sleep(1.5)
    show("rtl-address")
    to_page()
    for item in ("Settings", "Boost this site", "History", "Find in page", "Split view"):
        menu(item)
        show(f"rtl-{item.split()[0].lower()}")
        if item == "Settings":
            swipe_up()
            show("rtl-settings-below")
        if item != "Split view":
            to_page()


PARTS = {
    "chrome1": [(chrome, "304", "305", "313", "304", "312", "304")],
    "chrome2": [(chrome, "313", "501", "304", "306", "305", "304")],
    "chrome3": [(chrome, "500", "501", "304", "502", "307", "304")],
    "mirrored": [(mirrored, "phone"), (mirrored, "wide")],
}
for function, *args in PARTS[sys.argv[1]]:
    step(function, *args)
