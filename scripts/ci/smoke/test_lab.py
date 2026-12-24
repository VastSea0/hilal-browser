"""Temporary: prints pictures and facts from systems that the author cannot use."""

import base64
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
from .test_upgrade import TOOLBARS, WORKSPACES

IS_MAC = sys.platform == "darwin"
IS_WINDOWS = sys.platform == "win32"

BOX = """
  const read = selector => {
    const element = document.querySelector(selector);
    if (!element) { return null; }
    const { left, top, right, bottom } = element.getBoundingClientRect();
    return [left, top, right, bottom].map(Math.round);
  };
"""


def show(name, value):
    print(f"LAB {name}: {json.dumps(value)}", flush=True)


def shoot(name):
    """The whole screen, with everything that the system draws."""
    file = Path(tempfile.mkdtemp()) / "screen.jpg"
    if IS_MAC:
        subprocess.run(["screencapture", "-x", "-t", "jpg", str(file)], check=True)
        subprocess.run(["sips", "-Z", "1100", "-s", "formatOptions", "55", str(file)], check=True, capture_output=True)
    elif IS_WINDOWS:
        script = (
            "Add-Type -AssemblyName System.Windows.Forms,System.Drawing;"
            "$b=[System.Windows.Forms.SystemInformation]::VirtualScreen;"
            "$m=New-Object System.Drawing.Bitmap $b.Width,$b.Height;"
            "[System.Drawing.Graphics]::FromImage($m).CopyFromScreen($b.Location,[System.Drawing.Point]::Empty,$b.Size);"
            f"$m.Save('{file}',[System.Drawing.Imaging.ImageFormat]::Jpeg)"
        )
        subprocess.run(["powershell", "-NoProfile", "-Command", script], check=True)
    else:
        subprocess.run(["import", "-window", "root", "-quality", "55", str(file)], check=True)
    data = base64.b64encode(file.read_bytes()).decode()
    for i in range(0, len(data), 8000):
        print(f"LAB-IMAGE {name} {data[i:i + 8000]}", flush=True)


@unittest.skipUnless(os.environ.get("LAB"), "Only for the lab")
class LabTest(SmokeTest):
    def setUp(self):
        self.site.requests.clear()

    def start(self, prefs=None, **files):
        options = {**SmokeTest.browser.options, **(prefs or {})}
        browser = Browser(SmokeTest.browser.binary, Path(tempfile.mkdtemp()), options)
        self.addCleanup(browser.kill)
        return browser

    def step(self, name, function):
        try:
            function()
        except Exception:
            print(f"LAB {name} FAILED {traceback.format_exc()}", flush=True)

    def test_lab_1_facts(self):
        b = SmokeTest.browser
        show("media", b.js("""
          return Object.fromEntries(["(prefers-reduced-motion: reduce)", "(-moz-overlay-scrollbars)", "(-moz-windows-mica)",
            "(-moz-windows-accent-color-in-titlebar)", "(-moz-mac-tahoe-theme)", "(-moz-native-theme)", "(forced-colors)",
            "(prefers-contrast)", "(-moz-gtk-csd-available)"].map(q => [q, matchMedia(q).matches]));
        """))
        show("window", b.js("return { outer: [outerWidth, outerHeight], inner: [innerWidth, innerHeight], at: [screenX, screenY],"
             " screen: [screen.width, screen.height], mode: document.documentElement.getAttribute('sizemode'),"
             " ratio: devicePixelRatio, titlebar: document.documentElement.hasAttribute('customtitlebar') }"))
        show("prefs", b.js("""
          return Object.fromEntries(["accessibility.tabfocus", "widget.macos.native-popovers", "widget.windows.mica", "focusmanager.testmode"]
            .map(name => { try { return [name, Services.prefs.getPrefType(name) == Services.prefs.PREF_INT ? Services.prefs.getIntPref(name) : Services.prefs.getBoolPref(name)]; } catch (e) { return [name, String(e)]; } }));
        """))

    def test_lab_2_hidden_sidebar(self):
        b = SmokeTest.browser
        state = BOX + """
          const bar = document.getElementById("sidebar-container");
          const root = document.documentElement;
          const { opacity, translate } = getComputedStyle(bar);
          return {
            hover: bar.matches(":hover"), focus: bar.matches(":focus-within"), active: document.activeElement?.id || document.activeElement?.localName,
            popup: root.hasAttribute("hilal-bar-popup"), opacity, translate, hidden: bar.hidden, box: read("#sidebar-container"),
            over: [...document.querySelectorAll(":hover")].at(-1)?.id || [...document.querySelectorAll(":hover")].at(-1)?.localName,
            popups: [...document.querySelectorAll("panel, menupopup, tooltip")].filter(p => p.state != "closed").map(p => [p.id || p.localName, p.state, (p.triggerNode || p.anchorNode)?.id]),
          };
        """
        b.js("window.labEvents = []; for (const type of ['popupshown', 'popuphidden']) addEventListener(type, e => labEvents.push([type, e.target.id || e.target.localName, (e.target.triggerNode || e.target.anchorNode)?.id]), true);"
             "for (const type of ['mousemove', 'mouseover']) addEventListener(type, e => labEvents.push([type, e.clientX, e.clientY, e.target.id || e.target.localName]), true);")
        show("sidebar before", b.js(state))
        b.click("#sidebar-button")
        b.hover("#tabbrowser-tabbox")
        for i in range(6):
            show(f"sidebar {i}", b.js(state))
            time.sleep(0.4)
        show("sidebar events", b.js("return labEvents"))
        self.step("shoot", lambda: shoot("sidebar-hidden"))
        b.click("#sidebar-button")
        b.hover("#tabbrowser-tabbox")

    def test_lab_3_glass_and_panel(self):
        b = SmokeTest.browser
        try:
            b.click("#hilal-colors-button")
            b.wait("return document.querySelector('#customizationui-widget-panel')?.state == 'open'")
            time.sleep(0.5)
            self.step("shoot", lambda: shoot("colors-panel"))
            b.click("#PanelUI-hilal-colors [name='hilal.glass.mode'][value='glass']")
            time.sleep(1)
            show("panel", b.js(BOX + """
              const panel = document.getElementById("customizationui-widget-panel");
              const swatch = panel.querySelector("[name='hilal.glass.gradient'][value='sunset']");
              const { left, top, width, height } = swatch.getBoundingClientRect();
              const hit = document.elementFromPoint(left + width / 2, top + height / 2);
              return { state: panel.state, outer: [panel.getOuterScreenRect().x, panel.getOuterScreenRect().y, panel.getOuterScreenRect().width, panel.getOuterScreenRect().height],
                box: read("#customizationui-widget-panel"), swatch: [left, top, width, height].map(Math.round), hit: hit?.id || hit?.localName,
                popovers: Services.prefs.getBoolPref("widget.macos.native-popovers", null), background: getComputedStyle(panel).backgroundColor };
            """))
            self.step("shoot", lambda: shoot("colors-panel-glass"))
            b.click("#PanelUI-hilal-colors [name='hilal.glass.gradient'][value='sunset']")
            time.sleep(0.5)
            show("gradient", b.js("return Services.prefs.getStringPref('hilal.glass.gradient')"))
            b.press("Escape")
            b.press("Escape")
            time.sleep(0.5)
            self.step("shoot", lambda: shoot("glass"))
            b.click("#hilal-colors-button")
            b.wait("return document.querySelector('#customizationui-widget-panel')?.state == 'open'")
            time.sleep(0.5)
            self.step("shoot", lambda: shoot("glass-panel-anew"))
            b.press("Escape")
        finally:
            b.js("Services.prefs.clearUserPref('hilal.glass.mode'); Services.prefs.clearUserPref('hilal.glass.gradient')")
            time.sleep(0.5)

    def test_lab_4_toolbar_module(self):
        b = self.start()
        (b.profile / "prefs.js").write_text(
            "".join(f"user_pref({json.dumps(name)}, {json.dumps(value)});\n" for name, value in {
                "browser.uiCustomization.state": json.dumps(TOOLBARS),
                "hilal.workspaces.data": json.dumps(WORKSPACES),
            }.items())
        )
        b.environment["MOZ_LOG"] = "JSModuleLoader:5"
        b.environment["MOZ_LOG_FILE"] = str(b.out / "modules")
        b.start()
        show("toolbar", b.js("return CustomizableUI.getWidgetIdsInArea('nav-bar')"))
        b.kill()
        log = "\n".join(file.read_text(errors="replace") for file in sorted(b.out.glob("modules*")) if "child" not in file.name)
        names = [line.partition("oading ")[2].strip() for line in log.splitlines() if "oading " in line]
        first = next((i for i, name in enumerate(names) if "CustomizableUI.sys" in name), None)
        migration = next((i for i, name in enumerate(names) if "HilalMigration" in name), None)
        show("modules", {"count": len(names), "CustomizableUI": first, "HilalMigration": migration})
        for i in (first, migration):
            if i is not None:
                show(f"modules around {i}", names[max(0, i - 25): i + 4])

    def test_lab_5_new_tab_dialog(self):
        b = SmokeTest.browser
        b.js("Services.prefs.setStringPref('hilal.newtab.sites', '[]'); gBrowser.selectedTab = gBrowser.addTrustedTab('about:newtab')")
        b.wait("return gBrowser.contentDocument?.querySelector('#add button')")
        state = """
          const page = gBrowser.contentDocument;
          return { active: page.activeElement?.id || page.activeElement?.localName, focus: page.hasFocus(), window: document.activeElement?.localName,
            name: page.getElementById("name").value, address: page.getElementById("address").value, open: page.getElementById("editor").open,
            valid: page.forms[1]?.checkValidity(), sites: Services.prefs.getStringPref("hilal.newtab.sites") };
        """
        with b.in_page():
            b.click("#add button")
        show("dialog open", b.js(state))
        b.type("Long")
        show("dialog typed", b.js(state))
        b.press("Tab")
        show("dialog tab", b.js(state))
        b.type("http://127.0.0.1/long")
        show("dialog address", b.js(state))
        b.press("Enter")
        time.sleep(0.5)
        show("dialog enter", b.js(state))
        self.step("shoot", lambda: shoot("newtab"))
        b.js("gBrowser.removeCurrentTab(); Services.prefs.clearUserPref('hilal.newtab.sites')")

    def test_lab_6_welcome(self):
        for testmode in (False, True):
            b = self.start({"remote.prefs.recommended": False, "focusmanager.testmode": testmode})
            del b.prefs["browser.startup.homepage_override.mstone"]
            b.start()
            b.wait("return gBrowser.currentURI.spec == 'about:welcome' && gBrowser.contentDocument.readyState == 'complete'")
            time.sleep(1)
            state = """
              const page = gBrowser.contentDocument;
              return { active: page.activeElement?.outerHTML.slice(0, 60), focus: page.hasFocus(), window: document.activeElement?.id || document.activeElement?.localName,
                activeWindow: Services.focus.activeWindow == window, focused: Services.focus.focusedElement?.id || Services.focus.focusedElement?.localName,
                step: page.querySelector("section:not([hidden])")?.id, transition: !!page.activeViewTransition, visible: page.visibilityState };
            """
            show(f"welcome {testmode}", b.js(state))
            self.step("shoot", lambda: shoot(f"welcome-{testmode}"))
            b.press("Enter")
            time.sleep(1.5)
            show(f"welcome {testmode} after Enter", b.js(state))
            if testmode:
                self.step("shoot", lambda: shoot("welcome-look"))
            b.kill()

    def test_lab_7_dialog_keys(self):
        b = SmokeTest.browser
        b.click("#hilal-new-workspace-button")
        b.wait("return document.getElementById('hilal-workspace-dialog').open")
        time.sleep(0.5)
        state = "const f = document.getElementById('hilal-workspace-name'); return [f.value, f.selectionStart, f.selectionEnd, document.activeElement.id]"
        b.type("Work")
        b.press("Accel+A")
        show("select all", b.js(state))
        b.type("X")
        show("typed over", b.js(state))
        self.step("shoot", lambda: shoot("workspace-dialog"))
        b.press("Escape")
        time.sleep(0.5)

    def test_lab_8_pictures(self):
        b = SmokeTest.browser
        self.open_tab("/two")
        b.js("gBrowser.pinTab(gBrowser.selectedTab)")
        self.open_tab("/long")
        b.js("gBrowser.addTabGroup([gBrowser.selectedTab], { label: 'Trip', color: 'green' })")
        self.open_tab("/account#Ada")
        b.js("BrowserCommands.openTab()")
        time.sleep(1.5)
        shoot("window")
        b.js("gBrowser.selectedTab = gBrowser.tabs.at(-2)")

        def look(name, prefs, extra=lambda: None):
            for key, value in prefs.items():
                b.js("const [n, v] = args; typeof v == 'boolean' ? Services.prefs.setBoolPref(n, v) : Services.prefs.setStringPref(n, v)", key, value)
            time.sleep(1)
            self.step(name, extra)
            time.sleep(0.6)
            self.step(name, lambda: shoot(name))
            for key in prefs:
                b.js("Services.prefs.clearUserPref(args[0])", key)

        look("column", {"hilal.toolbar.inSidebar": True})
        look("top", {"sidebar.verticalTabs": False})
        if IS_WINDOWS:
            look("menubar", {}, lambda: b.press("Alt"))
            b.press("Escape")
        look("appmenu", {}, lambda: b.click("#PanelUI-menu-button"))
        b.press("Escape")
        look("tabmenu", {}, lambda: b.click(".tabbrowser-tab[selected]", button=2))
        b.js("document.getElementById('tabContextMenu').hidePopup()")
        look("bookmarks", {}, lambda: b.js("await SidebarController.show('viewBookmarksSidebar')"))
        b.js("SidebarController.hide()")
        look("commandbar", {"hilal.newtab.mode": "commandbar"}, lambda: b.press("Accel+T"))
        b.press("Escape")
        look("settings", {}, lambda: b.js("openPreferences()"))
        dark = "const { HilalTheme } = ChromeUtils.importESModule('moz-src:///browser/components/hilal/HilalTheme.sys.mjs'); await HilalTheme.setMode(args[0])"
        b.js(dark, "dark")
        look("dark", {})
        look("dark-glass", {"hilal.glass.mode": "glass"})
        b.js(dark, "system")
        look("library", {}, lambda: b.js("PlacesCommandHook.showPlacesOrganizer('AllBookmarks'); await new Promise(r => setTimeout(r, 1500))"))
        b.js("Services.wm.getMostRecentWindow('Places:Organizer')?.close()")
        look("window-narrow", {}, lambda: b.js("resizeTo(700, 560)"))

    def test_lab_9_restart(self):
        b = self.start({"remote.prefs.recommended": False})
        b.start()
        old, SmokeTest_browser = self.browser, b
        self.browser = b
        try:
            self.open_tab("/two")
            b.js("gBrowser.pinTab(gBrowser.selectedTab)")
            self.open_tab("/account#Ada")
            b.js("""
              const { HilalWorkspaces } = ChromeUtils.importESModule("moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs");
              gHilalWorkspaces.switchTo(HilalWorkspaces.add({ ...HilalWorkspaces.nextLook, name: "Work" }));
            """)
            self.open_tab("/account#Bob")
            tabs = """
              return gBrowser.tabs.map(tab => [tab.label, tab.hidden, tab.userContextId, tab.selected, tab.linkedBrowser.currentURI.spec, tab.hasAttribute("pending")]);
            """
            show("tabs before", b.js(tabs))
            b.restart()
            for i in range(4):
                show(f"tabs after {i}", b.js(tabs))
                time.sleep(0.5)
        finally:
            self.browser = old
            b.kill()
