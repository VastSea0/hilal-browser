#!/usr/bin/env python3
"""Tests the Android app with real taps and keys.

    python3 scripts/ci/android-smoke.py path/to/app.apk [--only tabs]

Needs adb and an emulator. It deletes the data that the app has there.
"""

import argparse
import re
import shlex
import socket
import struct
import subprocess
import time
import unittest
from pathlib import Path
from xml.etree import ElementTree

from smoke.site import Site

APP = "com.vastsea.hilal"

PAGES = {
    "/questions": """<title>Questions</title>
      <button onclick="document.title = confirm('Are you there?') ? 'Yes' : 'No'">Ask</button>
      <p><select aria-label=Number onchange="document.title = value"><option>One<option>Two<option>Three</select>""",
    "/article": "<title>Article</title><h1>Headline</h1>",
    "/film": "<title>Film</title><button onclick='document.documentElement.requestFullscreen()'>Fill the screen</button>",
    # The last two are in the page itself.
    "/file": """<title>File</title><a href=/hilal.zip>Get the file</a>
      <p><a href="data:application/octet-stream,Hello" download="Notes 2.1.txt">Get the notes</a>
      <p><img alt=Pixel width=200 height=200 src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJ
        AAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==">""",
    "/hilal.zip": ("application/zip", b"PK\5\6" + bytes(18)),
}


class Phone:
    # How the emulator calls the computer that it runs on
    computer = "10.0.2.2"

    def __init__(self, out):
        self.out = out

    def adb(self, *args):
        return subprocess.run(["adb", *args], check=True, capture_output=True, timeout=120).stdout

    def shell(self, command):
        return self.adb("shell", command).decode(errors="replace")

    def start(self, *args):
        self.shell(f"am start -W -n {APP}/.MainActivity {shlex.join(args)}")

    def nodes(self):
        """What a screen reader finds on the screen."""
        dump = self.adb("exec-out", "uiautomator dump /dev/tty").decode(errors="replace")
        # There is none while something moves.
        match = re.search("<hierarchy.*</hierarchy>", dump, re.DOTALL)
        return [*ElementTree.fromstring(match[0]).iter("node")] if match else []

    def labels(self):
        """The labels on the screen, and the middle of what has them."""
        labels = {}
        for node in self.nodes():
            left, top, right, bottom = map(int, re.findall(r"-?\d+", node.get("bounds")))
            for name in ("text", "content-desc"):
                if label := node.get(name):
                    labels.setdefault(label, ((left + right) // 2, (top + bottom) // 2))
        if any(re.fullmatch("(?!Hilal).* isn't responding", label) for label in labels):
            # A new emulator is so slow that Android complains about its own programs.
            self.shell("input tap {} {}".format(*labels["Wait"]))
            return self.labels()
        return labels

    def find(self, label):
        return self.labels().get(label)

    def wait(self, check, what, timeout=30):
        end = time.monotonic() + timeout
        while not (result := check()):
            if time.monotonic() > end:
                raise AssertionError(f"{what} did not happen. On the screen: {self.labels()}")
            time.sleep(0.3)
        return result

    def see(self, label, timeout=30):
        return self.wait(lambda: self.find(label), f"“{label}”", timeout)

    def see_no(self, label):
        self.wait(lambda: (labels := self.labels()) and label not in labels, f"No “{label}”")

    def tap(self, label):
        x, y = self.see(label)
        self.shell(f"input tap {x} {y}")

    def hold(self, label):
        x, y = self.see(label)
        self.shell(f"input swipe {x} {y} {x} {y} 900")

    def scroll_to(self, label):
        width, height = self.size
        for _ in range(12):
            if self.find(label):
                return
            self.shell(f"input swipe {width // 2} {height * 3 // 4} {width // 2} {height * 9 // 20} 300")
        self.see(label, timeout=0)

    def type(self, text):
        field = {"focused": "true", "class": "android.widget.EditText"}
        self.wait(lambda: any(field.items() <= node.attrib.items() for node in self.nodes()), "A text field")
        self.shell(f"input text {shlex.quote(text.replace(' ', '%s'))}")

    def key(self, name):
        self.shell(f"input keyevent KEYCODE_{name}")

    @property
    def size(self):
        return tuple(map(int, re.findall(r"(\d+)x(\d+)", self.shell("wm size"))[-1]))

    def color(self, x, y):
        """Red, green and blue of one pixel. The position is given in parts of the screen."""
        picture = self.adb("exec-out", "screencap")
        width, height = struct.unpack("<II", picture[:8])
        start = len(picture) - width * height * 4 + (int(y * height) * width + int(x * width)) * 4
        return tuple(picture[start : start + 3])

    def is_dark(self, x, y):
        return sum(self.color(x, y)) < 270

    def screenshot(self, name):
        (self.out / f"{name}.png").write_bytes(self.adb("exec-out", "screencap -p"))


class AppTest(unittest.TestCase):
    """Each test begins with the first start of the app."""

    phone = None
    site = None

    def setUp(self):
        self.site.requests.clear()
        self.addCleanup(self.check_crashes)
        self.addCleanup(self.phone.screenshot, self.id().rpartition("test_")[2])
        self.phone.shell(f"logcat -c -b all; pm clear {APP}")
        self.phone.start()
        self.phone.see("Start browsing")

    def check_crashes(self):
        crashes = self.phone.shell("logcat -d -b crash")
        self.assertNotIn(APP, crashes, crashes)

    def begin(self):
        self.phone.tap("Start browsing")
        self.phone.see("Menu")

    def url(self, path):
        return self.site.url(path, self.phone.computer)

    def open(self, path):
        """Opens a page as another app does."""
        self.phone.start("-a", "android.intent.action.VIEW", "-d", self.url(path))
        self.phone.wait(lambda: path.partition("#")[0] in self.site.requests, f"Loading {path}")

    def test_welcome(self):
        self.phone.screenshot("welcome-top")
        self.phone.scroll_to("Add workspaces for work and school")
        self.phone.screenshot("welcome-end")
        self.begin()
        self.phone.screenshot("start-page")
        self.phone.tap("Tabs: 1")
        for workspace in ("Personal · 1", "Work · 0", "School · 0"):
            self.phone.see(workspace)

    def test_address_bar(self):
        self.begin()
        self.phone.tap("Search or type URL")
        self.phone.type(self.url("/"))
        self.phone.screenshot("address-bar")
        self.phone.key("ENTER")
        self.phone.see("Home")
        self.phone.tap("Two")
        self.phone.wait(lambda: "/two" in self.site.requests, "Following a link")
        self.phone.see_no("Home")
        self.phone.key("BACK")
        self.phone.see("Home")

    def test_tabs(self):
        self.begin()
        self.open("/")
        self.phone.see("Home")
        # The app takes the picture for the overview when a page has been there for a moment.
        time.sleep(3)
        self.open("/two")
        self.phone.tap("Tabs: 3")
        self.phone.see("Two")
        # Below its title is a picture of the page, which is white.
        x, y = self.phone.see("Home")
        width, height = self.phone.size
        self.assertEqual(self.phone.color(x / width, y / height + 0.1), (255, 255, 255))
        self.phone.screenshot("tab-overview")
        self.phone.tap("Menu")
        self.phone.tap("Close all tabs")
        self.phone.tap("Undo")
        self.phone.see("Home")

    def test_swiping_the_address_bar(self):
        self.begin()
        self.open("/")
        self.open("/two")
        self.phone.see("Tabs: 3")
        _, y = self.phone.see("10.0.2.2")
        width, _ = self.phone.size
        # A slow emulator sees too little of a quick swipe to know its speed.
        self.phone.shell(f"input swipe {width // 5} {y} {width * 19 // 20} {y} 1000")
        self.phone.see("Home")

    def test_link_menu(self):
        self.begin()
        self.open("/")
        self.phone.hold("Two")
        self.phone.tap("Open in new tab")
        self.phone.see("Tabs: 3")

    def test_workspaces(self):
        self.begin()
        self.open("/account#Ada")
        self.phone.see("name=Ada")
        self.phone.tap("Tabs: 2")
        self.phone.tap("Work · 0")
        self.phone.tap("New tab")
        self.phone.tap("Search or type URL")
        self.phone.type(self.url("/account"))
        self.phone.key("ENTER")
        self.phone.see("Nobody")

    def test_find_in_page(self):
        self.begin()
        self.open("/long")
        self.phone.tap("Menu")
        self.phone.tap("Find in page")
        self.phone.type("lines")
        self.phone.see("1/300")
        self.phone.screenshot("find")
        self.phone.tap("Next match")
        self.phone.see("2/300")

    def test_full_screen(self):
        self.begin()
        self.open("/film")
        self.phone.tap("Fill the screen")
        self.phone.see_no("Menu")
        self.phone.key("BACK")
        self.phone.tap("Menu")
        self.phone.tap("Split view")
        self.phone.see("Shortcuts")
        self.phone.tap("Fill the screen")
        self.phone.see_no("Shortcuts")
        self.phone.key("BACK")
        self.phone.see("Shortcuts")

    def test_split_view(self):
        self.begin()
        self.open("/article")
        self.phone.see("Headline")
        self.phone.tap("Menu")
        self.phone.tap("Split view")
        self.phone.tap("Search or type URL")
        self.phone.type(self.url("/two"))
        self.phone.key("ENTER")
        self.phone.see("Two")
        self.phone.see("Headline")
        self.phone.screenshot("split-view")
        self.phone.tap("Menu")
        self.phone.tap("Split view")
        self.phone.see_no("Headline")
        self.phone.wait(lambda: self.phone.color(0.5, 0.5) == (255, 255, 255), "A white page on the whole screen")
        self.phone.tap("Tabs: 3")
        self.phone.see("Article")

    def test_restart(self):
        self.begin()
        self.open("/")
        self.phone.see("Home")
        time.sleep(2)
        self.phone.shell(f"am force-stop {APP}")
        self.phone.start()
        self.phone.see("Home")
        self.phone.see("Tabs: 2")

    def test_restart_while_a_page_loads(self):
        # The page of this server never comes.
        with socket.create_server(("127.0.0.1", 0)) as server:
            self.begin()
            self.phone.start("-a", "android.intent.action.VIEW", "-d", f"http://{self.phone.computer}:{server.getsockname()[1]}")
            self.phone.see(self.phone.computer)
            self.phone.see_no("Search or type URL")
            time.sleep(2)
            self.phone.shell(f"am force-stop {APP}")
            self.phone.start()
            self.phone.see(self.phone.computer)
            self.phone.see_no("Search or type URL")

    def test_ads(self):
        self.begin()
        self.open("/ads")
        self.phone.tap("Tabs: 2")
        self.phone.see("No ads", timeout=60)

    def test_exceptions_for_sites(self):
        """In an old profile, the engine turns off Firefox's exceptions for sites that break. A new one is not old."""
        self.begin()
        self.open("/")
        self.phone.see("Home")
        time.sleep(3)
        self.phone.key("HOME")
        time.sleep(3)
        prefs = self.phone.shell(f"su 0 sh -c 'cat /data/data/{APP}/files/mozilla/*/prefs.js'")
        self.assertIn("user_pref", prefs)
        self.assertNotRegex(prefs, r"allow_list\.(baseline|convenience)\.enabled")

    def test_boost(self):
        self.begin()
        self.open("/article")
        self.phone.see("Headline")
        self.assertFalse(self.phone.is_dark(0.5, 0.3))
        self.phone.tap("Menu")
        self.phone.see("Find in page")
        self.phone.screenshot("menu")
        self.phone.tap("Boost this site")
        self.phone.tap("Night owl")
        self.phone.wait(lambda: self.phone.is_dark(0.5, 0.3), "A dark page")
        self.phone.screenshot("boost-editor")
        color = self.phone.color(0.5, 0.3)
        # The way goes over the color wheel, which must not turn.
        self.phone.scroll_to("Zap")
        self.assertEqual(self.phone.color(0.5, 0.3), color)
        self.phone.tap("Zap")
        self.phone.see("Tap what you want to hide")
        self.assertTrue(self.phone.is_dark(0.01, 0.97), "The page below the bar is not dark")
        self.phone.tap("Headline")
        self.phone.see("Show all")
        self.phone.tap("Done")
        self.phone.see_no("Headline")

    def test_questions(self):
        self.begin()
        self.open("/questions")
        self.phone.tap("Ask")
        self.phone.see("Are you there?")
        self.phone.screenshot("question")
        self.phone.tap("OK")
        self.phone.tap("Number")
        self.phone.tap("Three")
        self.phone.tap("Tabs: 2")
        self.phone.see("Three")

    def test_download(self):
        self.begin()
        self.open("/file")
        self.phone.tap("Get the file")
        self.phone.see("hilal.zip downloaded")
        self.phone.tap("Get the notes")
        self.phone.see("Notes 2.1.txt downloaded")
        self.phone.hold("Pixel")
        self.phone.tap("Save picture")
        self.phone.see("download.png downloaded")
        self.phone.tap("Show")
        for name in ("hilal.zip", "Notes 2.1.txt", "download.png"):
            self.phone.see(name)
        # The app must not crash if the file is gone.
        self.phone.shell("rm '/sdcard/Download/Notes 2.1.txt'")
        self.phone.tap("Notes 2.1.txt")
        time.sleep(2)

    def test_private_tab(self):
        self.begin()
        self.phone.tap("Menu")
        self.phone.tap("New private tab")
        self.phone.see("Private tab")
        self.phone.screenshot("private-tab")
        self.phone.tap("Search or type URL")
        self.phone.type(self.url("/two"))
        self.phone.key("ENTER")
        self.phone.see("Two")
        self.phone.tap("Menu")
        self.phone.scroll_to("History")
        self.phone.tap("History")
        self.phone.see("Pages you visit appear here")

    def test_settings(self):
        self.begin()
        self.phone.tap("Menu")
        self.phone.scroll_to("Settings")
        self.phone.tap("Settings")
        self.phone.see("General")
        self.phone.screenshot("settings")
        self.phone.scroll_to("Dark")
        self.phone.tap("Dark")
        self.phone.wait(lambda: self.phone.is_dark(0.5, 0.02), "The dark theme")
        self.phone.screenshot("settings-dark")
        self.phone.scroll_to("Glass")
        self.phone.tap("Glass")
        self.phone.scroll_to("Balanced")
        self.phone.screenshot("glass-settings")
        self.phone.key("BACK")
        self.phone.see("Menu")
        self.phone.screenshot("glass")
        self.phone.tap("Menu")
        self.phone.tap("Colors")
        self.phone.see("Automatic Boosts")
        self.phone.screenshot("glass-panel")
        self.phone.key("BACK")
        self.open("/two")
        _, y = self.phone.see("10.0.2.2")
        place = 0.22, y / self.phone.size[1]
        self.phone.wait(lambda: sum(self.phone.color(*place)) < 360, "Glass that is dark enough for white words on a white page")

    def test_link_from_another_app(self):
        self.begin()
        self.phone.tap("Menu")
        self.phone.scroll_to("Settings")
        self.phone.tap("Settings")
        self.phone.see("General")
        self.open("/two")
        self.phone.see_no("General")
        self.phone.see("Two")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("apk")
    parser.add_argument("--out", type=Path, default="android-smoke", help="folder for the screenshots")
    parser.add_argument("--only", action="append", help="run the tests whose names contain this")
    args = parser.parse_args()

    args.out.mkdir(parents=True, exist_ok=True)
    AppTest.phone = Phone(args.out)
    AppTest.site = Site()
    AppTest.site.pages.update(PAGES)
    AppTest.phone.adb("install", "-r", args.apk)
    # Android explains full screen once, in a window over the app.
    AppTest.phone.shell("settings put secure immersive_mode_confirmations confirmed")
    loader = unittest.TestLoader()
    loader.testNamePatterns = args.only and [f"*{pattern}*" for pattern in args.only]
    result = unittest.TextTestRunner(verbosity=2, durations=5).run(loader.loadTestsFromTestCase(AppTest))
    raise SystemExit(not result.wasSuccessful())


if __name__ == "__main__":
    main()
