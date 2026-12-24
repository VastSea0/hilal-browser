"""Temporary: prints pictures and facts from systems that the author cannot use."""

import base64
import json
import os
import struct
import subprocess
import sys
import tempfile
import time
import traceback
import unittest
from pathlib import Path

from .browser import Browser
from .case import RESET, SmokeTest

IS_MAC = sys.platform == "darwin"
IS_WINDOWS = sys.platform == "win32"

PANEL = """
  const panel = document.getElementById(args[0] ?? "customizationui-widget-panel");
  if (!panel) { return null; }
  const { x, y, width, height } = panel.getOuterScreenRect();
  const view = panel.querySelector("panelview[visible]");
  return { state: panel.state, rect: [x, y, width, height], view: view?.id, background: getComputedStyle(panel).backgroundColor,
    popovers: Services.prefs.getBoolPref("widget.macos.native-popovers", null), focus: document.activeElement?.id || document.activeElement?.name || document.activeElement?.localName };
"""


def show(name, value):
    print(f"LAB {name}: {json.dumps(value)}", flush=True)


def shoot(name):
    """The whole screen, with everything that the system draws."""
    file = Path(tempfile.mkdtemp()) / "screen.jpg"
    if IS_MAC:
        subprocess.run(["screencapture", "-x", "-t", "jpg", str(file)], check=True)
        subprocess.run(["sips", "-Z", "1100", "-s", "formatOptions", "55", str(file)], check=True, capture_output=True)
    else:
        subprocess.run(["import", "-window", "root", "-quality", "55", str(file)], check=True)
    data = base64.b64encode(file.read_bytes()).decode()
    for i in range(0, len(data), 8000):
        print(f"LAB-IMAGE {name} {data[i:i + 8000]}", flush=True)


def screen_colors(*points):
    """What the screen shows, at points in screen coordinates."""
    folder = Path(tempfile.mkdtemp())
    if IS_MAC:
        subprocess.run(["screencapture", "-x", str(folder / "screen.png")], check=True)
        subprocess.run(["sips", "-s", "format", "bmp", str(folder / "screen.png"), "--out", str(folder / "screen.bmp")], check=True, capture_output=True)
    else:
        subprocess.run(["import", "-window", "root", f"BMP3:{folder / 'screen.bmp'}"], check=True)
    data = (folder / "screen.bmp").read_bytes()
    start, _, width, height, _, bits = struct.unpack_from("<IIiiHH", data, 10)
    row = (width * bits // 8 + 3) // 4 * 4
    colors = []
    for x, y in points:
        y = abs(height) - 1 - y if height > 0 else y
        at = start + int(y) * row + int(x) * bits // 8
        colors.append(list(reversed(data[at:at + 3])))
    return {"size": [width, height, bits], "colors": colors}


@unittest.skipUnless(os.environ.get("LAB"), "Only for the lab")
class LabTest(SmokeTest):
    def setUp(self):
        self.site.requests.clear()

    def start(self, prefs=None, **environment):
        options = {**SmokeTest.browser.options, **(prefs or {})}
        browser = Browser(SmokeTest.browser.binary, Path(tempfile.mkdtemp()), options)
        self.addCleanup(browser.kill)
        browser.environment.update(environment)
        browser.start()
        return browser

    def step(self, name, function):
        try:
            return function()
        except Exception:
            print(f"LAB {name} FAILED {traceback.format_exc()}", flush=True)

    def test_lab_1_popovers(self):
        b = self.start({"hilal.glass.mode": "glass", "ui.popup.disable_autohide": False})
        wait_open = lambda: b.wait("return document.querySelector('#customizationui-widget-panel')?.state == 'open'", timeout=4)
        for i in range(3):
            b.click("#hilal-colors-button")
            self.step(f"popover {i}", wait_open)
            time.sleep(0.5)
            show(f"popover {i}", b.js(PANEL))
            if i < 2:
                self.step("shoot", lambda: shoot(f"popover-{i}"))
            for gradient in ("sunset", "none"):
                self.step("gradient", lambda: b.click(f"#PanelUI-hilal-colors [name='hilal.glass.gradient'][value='{gradient}']"))
                time.sleep(0.3)
                show(f"popover {i} {gradient}", b.js("return Services.prefs.getStringPref('hilal.glass.gradient')"))
            b.press("Escape")
            time.sleep(1)
            show(f"popover {i} after Escape", b.js(PANEL))
            b.js("document.querySelector('#customizationui-widget-panel')?.hidePopup()")
            time.sleep(0.5)
        b.click("#PanelUI-menu-button")
        time.sleep(1)
        show("app menu", b.js(PANEL, "appMenu-popup"))
        self.step("shoot", lambda: shoot("popover-appmenu"))
        b.js("document.getElementById('appMenu-popup')?.hidePopup()")
        time.sleep(0.5)
        # Now the setting changes, first while the panel is closed.
        for mode in ("off", "glass"):
            b.js("Services.prefs.setStringPref('hilal.glass.mode', args[0])", mode)
            time.sleep(1)
            b.click("#hilal-colors-button")
            time.sleep(1)
            show(f"changed to {mode}", b.js(PANEL))
            self.step("shoot", lambda: shoot(f"popover-changed-{mode}"))
            b.js("document.querySelector('#customizationui-widget-panel')?.hidePopup()")
            time.sleep(0.5)
        # Then while it is open.
        b.js("Services.prefs.setStringPref('hilal.glass.mode', 'off')")
        time.sleep(16)
        b.click("#hilal-colors-button")
        time.sleep(1)
        b.js("window.labEvents = []; for (const type of ['popuphiding', 'popuphidden', 'popupshown', 'popupshowing', 'blur', 'deactivate', 'resize'])"
             " addEventListener(type, e => labEvents.push([type, e.target.id || e.target.localName || String(e.target), Math.round(performance.now()), new Error().stack.slice(0, 200)]), true);")
        b.click("#PanelUI-hilal-colors [name='hilal.glass.mode'][value='glass']")
        for i in range(6):
            show(f"changed while open {i}", b.js(PANEL))
            time.sleep(0.2)
        show("changed while open, events", b.js("return labEvents"))

    def test_lab_2_tab_key(self):
        log = Path(tempfile.mkdtemp()) / "focus"
        b = self.start(MOZ_LOG="Focus:5,FocusNavigation:5", MOZ_LOG_FILE=str(log))
        b.js("Services.prefs.setStringPref('hilal.newtab.sites', '[]'); gBrowser.selectedTab = gBrowser.addTrustedTab('about:newtab')")
        b.wait("return gBrowser.contentDocument?.querySelector('#add button')")
        b.js("""
          window.labKeys = [];
          for (const type of ["keydown", "keypress"]) {
            for (const [phase, capture] of [["capture", true], ["bubble", false]]) {
              addEventListener(type, e => labKeys.push([phase, type, e.key, e.keyCode, e.altKey, e.ctrlKey, e.metaKey, e.defaultPrevented, e.composedTarget?.id || e.composedTarget?.localName]), { capture });
            }
          }
        """)

        def lines():
            return "\n".join(file.read_text(errors="replace") for file in sorted(log.parent.glob("focus*")) if "child" not in file.name)

        def press(name, state):
            b.js("labKeys.length = 0")
            before = len(lines())
            b.press("Tab")
            time.sleep(0.5)
            show(f"{name} state", b.js(state))
            show(f"{name} keys", b.js("return labKeys"))
            for line in lines()[before:].splitlines()[:40]:
                print(f"LAB {name} log {line[-220:]}")

        with b.in_page():
            b.click("#add button")
        time.sleep(0.5)
        press("tab in a page", "const page = gBrowser.contentDocument; return [page.activeElement.id, page.hasFocus()]")
        show("moveFocus in a page", b.js("""
          const page = gBrowser.contentDocument;
          const moved = Services.focus.moveFocus(page.defaultView, null, Services.focus.MOVEFOCUS_FORWARD, Services.focus.FLAG_BYKEY);
          return [moved?.id || moved?.localName, page.activeElement.id];
        """))
        b.press("Escape")
        b.js("ToolbarKeyboardNavigator._focusButton(document.querySelector('#hilal-colors-button'))")
        b.press("Enter")
        self.step("panel by key", lambda: b.wait("return document.querySelector('#customizationui-widget-panel')?.state == 'open'", timeout=4))
        time.sleep(1)
        show("panel by key", b.js(PANEL))
        press("tab in a panel", "return [document.activeElement.name, document.activeElement.value, document.activeElement.type]")
        press("tab in a panel again", "return [document.activeElement.name, document.activeElement.value, document.activeElement.type]")
        show("look and feel", b.js("return [Services.prefs.getIntPref('accessibility.tabfocus'), Services.prefs.getBoolPref('browser.toolbars.keyboard_navigation')]"))

    def test_lab_3_hidden_sidebar(self):
        b = SmokeTest.browser
        state = """
          const bar = document.getElementById("sidebar-container");
          const root = document.documentElement;
          const { opacity, translate } = getComputedStyle(bar);
          const box = bar.getBoundingClientRect();
          const name = e => e && (e.id || e.localName);
          return {
            hover: bar.matches(":hover"), focus: bar.matches(":focus-within"), active: name(document.activeElement), hasFocus: document.hasFocus(),
            popup: root.hasAttribute("hilal-bar-popup"), opacity, translate, hidden: bar.hidden, left: box.left, right: box.right,
            over: [...document.querySelectorAll(":hover")].slice(-3).map(name), button: document.getElementById("sidebar-button").matches(":hover"),
            popups: [...document.querySelectorAll("panel, menupopup, tooltip")].filter(p => p.state != "closed").map(p => [name(p), p.state, name(p.triggerNode || p.anchorNode)]),
          };
        """
        b.js(RESET)
        for i in range(2):
            b.js("""
              const win = OpenBrowserWindow();
              await new Promise(resolve => win.addEventListener("load", resolve, { once: true }));
              while (!win.gBrowserInit.delayedStartupFinished) {
                await new Promise(resolve => setTimeout(resolve, 50));
              }
              win.close();
            """)
            b.js(RESET)
            b.js("window.labEvents = []; for (const type of ['popupshowing', 'popupshown', 'popuphidden', 'mousemove', 'mouseover', 'mouseout', 'mousedown', 'command'])"
                 " addEventListener(type, e => labEvents.push([type, e.clientX, e.clientY, e.target.id || e.target.localName]), true);")
            show(f"sidebar {i} before", b.js(state))
            b.click("#sidebar-button")
            b.hover("#tabbrowser-tabbox")
            for j in range(6):
                show(f"sidebar {i} {j}", b.js(state))
                time.sleep(0.5)
            show(f"sidebar {i} events", b.js("return labEvents.splice(0)"))
            b.hover("#browser", x=b.js("return 1 - Math.floor(innerWidth / 2)"))
            time.sleep(1)
            show(f"sidebar {i} at the edge", b.js(state))
            b.click("#sidebar-button")
            b.hover("#tabbrowser-tabbox")
            time.sleep(1)
            show(f"sidebar {i} after", b.js(state))
            show(f"sidebar {i} events", b.js("return labEvents.splice(0)"))

    def test_lab_4_dialog(self):
        b = SmokeTest.browser
        b.js(RESET)
        focus = "return [document.activeElement?.id || document.activeElement?.name || document.activeElement?.localName, document.getElementById('hilal-workspace-dialog').open]"
        b.click("#hilal-new-workspace-button")
        b.wait("return document.getElementById('hilal-workspace-dialog').open")
        b.type("Work")
        show("dialog typed", b.js(focus))
        b.click("#hilal-workspace-dialog [name=color][value=green]")
        show("dialog color", b.js(focus))
        b.press("Enter")
        time.sleep(0.5)
        show("dialog Enter", b.js(focus))
        b.js(RESET)

    def test_lab_5_glass_colors(self):
        b = self.start({"hilal.glass.mode": "clear", "hilal.glass.gradient": "ocean", "hilal.glass.opacity": 80})
        b.js("BrowserCommands.openTab()")
        time.sleep(2)
        points = b.js("""
          const box = document.getElementById("tabbrowser-tabbox").getBoundingClientRect();
          const y = innerHeight / 2;
          return [[innerWidth - 3, y], [box.right - 30, y], [box.right - 60, y], [box.right - 90, y], [100, y + 100]];
        """)
        at, ratio = b.js("return [[mozInnerScreenX, mozInnerScreenY], devicePixelRatio]")
        for page in ("new tab", "website"):
            show(f"glass {page} snapshot", [b.color_at(*point) for point in points])
            show(f"glass {page} screen", self.step("screen", lambda: screen_colors(*[((x + at[0]) * ratio, (y + at[1]) * ratio) for x, y in points])))
            self.step("shoot", lambda: shoot(f"glass-{page.replace(' ', '-')}"))
            b.js("gBrowser.selectedTab = gBrowser.addTrustedTab(args[0])", self.site.url("/long"))
            time.sleep(1.5)
