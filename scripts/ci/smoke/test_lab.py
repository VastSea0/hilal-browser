"""Temporary: prints pictures from systems that the author cannot use."""

import base64
import ctypes
import json
import os
import subprocess
import sys
import tempfile
import time
import traceback
import unittest
from pathlib import Path

from .browser import Browser
from .case import SmokeTest

IS_MAC = sys.platform == "darwin"
IS_WINDOWS = sys.platform == "win32"

COPY_SCREEN = """
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
$area = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$picture = New-Object System.Drawing.Bitmap $area.Width, $area.Height
[System.Drawing.Graphics]::FromImage($picture).CopyFromScreen($area.Location, [System.Drawing.Point]::Empty, $area.Size)
$picture.Save('FILE', [System.Drawing.Imaging.ImageFormat]::Jpeg)
"""


def shoot(name):
    """The whole screen, with everything that the system draws."""
    time.sleep(1)
    file = Path(tempfile.mkdtemp()) / "screen.jpg"
    if IS_MAC:
        subprocess.run(["screencapture", "-x", "-t", "jpg", str(file)], check=True)
        subprocess.run(["sips", "-Z", "1200", "-s", "formatOptions", "60", str(file)], check=True, capture_output=True)
    elif IS_WINDOWS:
        subprocess.run(["powershell", "-NoProfile", "-Command", COPY_SCREEN.replace("FILE", str(file))], check=True)
    else:
        subprocess.run(["import", "-window", "root", "-quality", "60", str(file)], check=True)
    data = base64.b64encode(file.read_bytes()).decode()
    for i in range(0, len(data), 8000):
        print(f"LAB-IMAGE {name} {data[i:i + 8000]}", flush=True)


class HighContrast(ctypes.Structure):
    _fields_ = [("size", ctypes.c_uint), ("flags", ctypes.c_uint), ("scheme", ctypes.c_wchar_p)]


def set_high_contrast(on):
    setting = HighContrast(ctypes.sizeof(HighContrast), int(on), "High Contrast Black")
    result = ctypes.windll.user32.SystemParametersInfoW(0x43, setting.size, ctypes.byref(setting), 3)
    print(f"LAB high contrast {on}: {result}", flush=True)
    time.sleep(8)


@unittest.skipUnless(os.environ.get("LAB"), "Only for the lab")
class LabTest(SmokeTest):
    def setUp(self):
        options = {**SmokeTest.browser.options, "remote.prefs.recommended": False}
        self.b = Browser(SmokeTest.browser.binary, Path(tempfile.mkdtemp()), options)
        self.addCleanup(self.b.kill)
        self.b.start()
        if IS_MAC:
            # The first browser would stay in front.
            SmokeTest.browser.js("window.minimize()")
            self.b.js("Cc['@mozilla.org/widget/macdocksupport;1'].getService(Ci.nsIMacDockSupport).activateApplication(true)")
            time.sleep(2)

    def step(self, name, *actions):
        try:
            for action in actions:
                action()
            shoot(name)
        except Exception:
            print(f"LAB {name} FAILED {json.dumps(traceback.format_exc())}", flush=True)

    def fill(self):
        self.b.js(
            """
              const { HilalWorkspaces } = ChromeUtils.importESModule(
                "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs"
              );
              HilalWorkspaces.change("default", { name: "Personal", emoji: "🏠", color: "blue", shape: "cookie9" });
              HilalWorkspaces.add({ name: "Work", emoji: "💼", color: "orange", shape: "cookie12" });
              const open = url => gBrowser.addTrustedTab(url, { skipAnimation: true });
              const [base] = args;
              const first = gBrowser.selectedTab;
              gBrowser.pinTab(open(base + "/one"));
              gBrowser.addTabGroup([open(base + "/two"), open(base + "/three")], { label: "Notes", color: "purple" });
              open("about:license");
              gBrowser.selectedTab = open(base + "/long");
              gBrowser.removeTab(first);
            """,
            self.site.url("").rstrip("/"),
        )
        time.sleep(2)

    def pref(self, name, value):
        kind = {bool: "Bool", str: "String", int: "Int"}[type(value)]
        self.b.js(f"Services.prefs.set{kind}Pref(args[0], args[1])", name, value)

    def mode(self, mode):
        self.b.js(
            """
              const { HilalTheme } = ChromeUtils.importESModule("moz-src:///browser/components/hilal/HilalTheme.sys.mjs");
              HilalTheme.setMode(args[0]);
            """,
            mode,
        )
        time.sleep(1)

    def settings(self, pane):
        self.b.js("openPreferences(args[0])", pane)
        time.sleep(2.5)

    def show(self, address):
        self.b.js("gBrowser.selectedTab = gBrowser.addTrustedTab(args[0])", address)
        time.sleep(2)

    def test_lab(self):
        b = self.b
        self.step("welcome", lambda: self.show("about:welcome"))
        self.step("window", self.fill)
        self.step("results", lambda: b.click("#urlbar-input"), lambda: b.type("!w"), lambda: b.press("Down"))
        b.press("Escape", "Escape")
        self.step("colors", lambda: b.click("#hilal-colors-button"))
        b.press("Escape")
        self.step("menu", lambda: b.click("#PanelUI-menu-button"))
        b.press("Escape")
        self.step("workspace-dialog", lambda: b.click("#hilal-new-workspace-button"), lambda: b.type("Study"))
        b.press("Escape")
        self.step("boost", lambda: b.click("#hilal-boosts-button"), lambda: time.sleep(1),
                  lambda: b.draw(".hilal-boost-editor .wheel", (12, 12), (0, -10), (-14, -30)))
        self.step("boost-close", lambda: b.click(".hilal-boost-editor [value='close']"))
        self.step("boosts-panel", lambda: b.click("#hilal-boosts-button"))
        b.press("Escape")
        for pane in ("appearance", "tabsBrowsing", "home", "privacy", "search", "workspaces"):
            self.step(f"settings-{pane}", lambda: self.settings(pane))
        self.step("new-tab", lambda: self.show("about:newtab"))
        self.step("commandbar", lambda: self.pref("hilal.newtab.mode", "commandbar"), lambda: b.press("Accel+T"), lambda: b.type("lic"))
        b.press("Escape", "Escape")
        self.step("top", lambda: self.pref("sidebar.verticalTabs", False))
        self.pref("sidebar.verticalTabs", True)
        self.step("one-column", lambda: self.pref("hilal.toolbar.inSidebar", True))
        self.pref("hilal.toolbar.inSidebar", False)
        self.step("dark-new-tab", lambda: self.mode("dark"))
        self.step("dark-settings", lambda: self.settings("appearance"))
        self.step("dark-boost", lambda: self.show(self.site.url("/long")), lambda: b.click("#hilal-boosts-button"))
        self.mode("light")
        self.step("about", lambda: b.js("openAboutDialog()"), lambda: time.sleep(1))
        b.js("for (const win of Services.wm.getEnumerator(null)) { if (win != window) { win.close(); } }")
        self.step("private", lambda: b.js("OpenBrowserWindow({ private: true })"), lambda: time.sleep(3))
        b.js("for (const win of Services.wm.getEnumerator(null)) { if (win != window) { win.close(); } }")
        if IS_MAC:
            self.pref("ui.useAccessibilityTheme", 1)
            self.step("contrast-window", lambda: self.show(self.site.url("/long")))
            self.step("contrast-settings", lambda: self.settings("appearance"))
        if IS_WINDOWS:
            try:
                set_high_contrast(True)
                self.step("contrast-window", lambda: self.show(self.site.url("/long")))
                self.step("contrast-new-tab", lambda: self.show("about:newtab"))
                self.step("contrast-settings", lambda: self.settings("appearance"))
                self.step("contrast-workspaces", lambda: self.settings("workspaces"))
                self.step("contrast-colors", lambda: b.click("#hilal-colors-button"))
                b.press("Escape")
                self.step("contrast-results", lambda: b.click("#urlbar-input"), lambda: b.type("!w"), lambda: b.press("Down"))
                b.press("Escape", "Escape")
                self.step("contrast-dialog", lambda: b.click("#hilal-new-workspace-button"))
                b.press("Escape")
                self.step("contrast-menu", lambda: b.click("#PanelUI-menu-button"))
                b.press("Escape")
            finally:
                set_high_contrast(False)
