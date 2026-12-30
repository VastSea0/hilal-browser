"""The colors of the window: the colors button of the toolbar, and themes."""

import json
import tempfile
from pathlib import Path

from .browser import wait_for
from .case import BrowserTest

ACCENT = """
  const { HilalTheme } = ChromeUtils.importESModule("moz-src:///browser/components/hilal/HilalTheme.sys.mjs");
  return HilalTheme.accentOf(window);
"""

SET_MODES = """
  const { HilalTheme } = ChromeUtils.importESModule("moz-src:///browser/components/hilal/HilalTheme.sys.mjs");
  await Promise.all(args.map(mode => HilalTheme.setMode(mode)));
"""


class ColorsPanelTest(BrowserTest):
    def open_panel(self):
        self.browser.click("#hilal-colors-button")
        self.browser.wait("return document.querySelector('#customizationui-widget-panel')?.state == 'open'")

    def close_panel(self):
        self.browser.press("Escape")
        self.browser.wait("return !document.querySelector('#customizationui-widget-panel')")

    def choose(self, name, value):
        self.browser.click(f"#PanelUI-hilal-colors [name='{name}'][value='{value}']")

    def pref(self, name):
        return self.browser.js("return Services.prefs.getStringPref(args[0])", name)

    def test_accent_color(self):
        """It belongs to the workspace and colors the frame."""
        frame = self.browser.js("return [innerWidth - 3, innerHeight / 2]")
        before = self.browser.color_at(*frame)
        self.open_panel()
        self.choose("accent", "green")
        self.assertEqual(self.browser.js(ACCENT), "#51cd00")
        self.close_panel()
        self.browser.wait("return !document.getAnimations().some(({ playState }) => playState == 'running')")
        red, green, blue, _ = self.browser.color_at(*frame)
        self.assertNotEqual([red, green, blue], before[:3])
        self.assertGreater(green, max(red, blue))

        self.open_panel()
        self.browser.wait("return document.querySelector('#PanelUI-hilal-colors [value=green]').checked")

    def test_glass(self):
        self.set_prefs({"hilal.glass.mode": "off", "hilal.glass.gradient": "none"})
        self.open_panel()
        gradient = "return document.querySelector('#hilal-colors-gradient').checkVisibility()"
        self.assertFalse(self.browser.js(gradient))
        self.choose("hilal.glass.mode", "glass")
        self.browser.wait(gradient)
        self.choose("hilal.glass.gradient", "sunset")
        self.assertEqual(self.pref("hilal.glass.gradient"), "sunset")
        self.browser.screenshot("colors-panel")
        # Else the new accent would not show.
        self.choose("accent", "red")
        self.assertEqual(self.pref("hilal.glass.gradient"), "workspace")

    def test_increased_contrast(self):
        """A switch in the settings of macOS. It gives the page a line that is easy to see."""
        edge = self.browser.js(
            """
              const { right, y, height } = gBrowser.selectedBrowser.getBoundingClientRect();
              return [right, y + height / 2];
            """
        )
        before = sum(self.browser.color_at(*edge)[:3])
        self.set_prefs({"ui.useAccessibilityTheme": 1})
        wait_for(lambda: sum(self.browser.color_at(*edge)[:3]) < before - 100, lambda _: "The line stays pale")

    def test_automatic_boost_of_a_site(self):
        self.set_prefs({"hilal.boosts.auto.mode": "off", "hilal.boosts.auto.excluded": "other.example"})
        self.open_tab("/two")
        self.open_panel()
        self.choose("hilal.boosts.auto.mode", "all")
        self.browser.wait("return document.querySelector('#hilal-colors-this-site').checkVisibility()")
        for excluded in ("other.example,127.0.0.1", "other.example"):
            self.browser.flip("#hilal-colors-this-site")
            self.assertEqual(self.pref("hilal.boosts.auto.excluded"), excluded)

    def test_keyboard(self):
        """Tab goes from one group of choices to the next, and the arrow keys choose."""
        # Else macOS only stops at text fields.
        self.set_prefs({"accessibility.tabfocus": 7})
        focus = "return document.activeElement[args[0]]"
        self.browser.js("ToolbarKeyboardNavigator._focusButton(document.querySelector('#hilal-colors-button'))")
        # On macOS, Enter does not press buttons.
        self.browser.press("Space")
        self.browser.wait("return document.activeElement.type == 'color'")
        self.browser.press("Tab")
        self.assertEqual(self.browser.js(focus, "name"), "accent")
        before = self.browser.js(ACCENT)
        self.browser.press("Right")
        self.assertNotEqual(self.browser.js(ACCENT), before)
        self.browser.press("Tab")
        self.assertEqual(self.browser.js(focus, "name"), "hilal.glass.mode")
        self.close_panel()
        self.browser.wait("return document.activeElement.id == 'hilal-colors-button'")


class ModeTest(BrowserTest):
    def test_quick_changes(self):
        """Firefox has no theme at all after one was switched on while another was starting."""
        self.addCleanup(self.browser.js, SET_MODES, "system")
        self.browser.js(SET_MODES, "light", "dark", "light", "dark")
        self.assertTrue(self.browser.js("return matchMedia('(prefers-color-scheme: dark)').matches"))


class InstalledThemeTest(BrowserTest):
    """A theme from addons.mozilla.org replaces the colors of the frame."""

    def install(self, **theme):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        (Path(folder.name) / "stars.svg").write_text(
            """
              <svg xmlns="http://www.w3.org/2000/svg" width="3000" height="200">
                <rect width="3000" height="200" fill="#0000ff"/>
              </svg>
            """
        )
        manifest = {
            "manifest_version": 2,
            "name": "Test",
            "version": "1",
            "browser_specific_settings": {"gecko": {"id": "theme@hilal.test"}},
            "theme": theme,
        }
        (Path(folder.name) / "manifest.json").write_text(json.dumps(manifest))
        self.addCleanup(self.browser.js, SET_MODES, "system")
        self.browser.js(
            """
              const { AddonManager } = ChromeUtils.importESModule("resource://gre/modules/AddonManager.sys.mjs");
              const { FileUtils } = ChromeUtils.importESModule("resource://gre/modules/FileUtils.sys.mjs");
              await AddonManager.installTemporaryAddon(new FileUtils.File(args[0]));
            """,
            folder.name,
        )
        self.browser.wait("return document.documentElement.hasAttribute('lwtheme')")

    def wait_for_color(self, place, color):
        wait_for(lambda: self.browser.color_at(*place)[:3] == color, lambda _: f"It is not {color}")

    def test_dark_theme(self):
        """The pages are dark too, and a picture does not end at a line in the sidebar."""
        self.install(
            images={"theme_frame": "stars.svg"},
            colors={"frame": "#200000", "tab_background_text": "#ffffff", "ntp_background": "#002000", "ntp_text": "#ffffff"},
        )
        self.open_tab()
        with self.browser.in_page():
            self.assertTrue(self.browser.js("return matchMedia('(prefers-color-scheme: dark)').matches"))
        self.browser.press("Accel+T")
        page = self.browser.js(
            """
              const { left, top, width } = gBrowser.selectedBrowser.getBoundingClientRect();
              return [left + width / 2, top + 40];
            """
        )
        self.wait_for_color(page, [0, 32, 0])
        # In Wayland, the window has round corners of its own.
        red, _, blue, _ = zip(*(self.browser.color_at(3, y) for y in range(20, 260, 20)))
        self.assertEqual([blue[0], red[-1], blue[-1]], [255, 32, 0])
        self.assertLess(max(before - after for before, after in zip(blue, blue[1:])), 80)
        self.browser.screenshot("installed-theme")

    def test_pattern(self):
        """It is made for the tabs along the top, and is too dark for the text in the sidebar."""
        self.install(
            images={"additional_backgrounds": ["stars.svg"]},
            colors={"frame": "#ffffff", "toolbar": "rgba(255, 255, 255, 0.8)", "tab_background_text": "#111111"},
        )
        self.wait_for_color((3, 100), [204, 204, 255])

    def test_accent(self):
        """It is Hilal's, unless the theme has its own."""
        colors = {"frame": "#ff7f50", "tab_background_text": "#111111"}
        accents = """
          const color = name => {
            const span = document.createElement("span");
            span.style.color = `var(${name})`;
            document.body.append(span);
            const { color } = getComputedStyle(span);
            span.remove();
            return color;
          };
          return ["--primary", "--toolbarbutton-icon-fill-attention", "--focus-outline-color", "--link-color"].map(color);
        """
        self.install(colors=colors)
        self.assertEqual(len(set(self.browser.js(accents))), 1)
        self.install(colors=colors | {"icons_attention": "#0000ff"})
        self.browser.wait(f"return (() => {{ {accents} }})()[1] == 'rgb(0, 0, 255)'")

    def test_what_a_theme_replaces_is_not_offered(self):
        self.install(colors={"frame": "#ff7f50", "tab_background_text": "#111111"})
        self.browser.click("#hilal-colors-button")
        self.browser.wait("return document.querySelector('#customizationui-widget-panel')?.state == 'open'")
        self.assertEqual(
            self.browser.js(
                """
                  return ["accent", "hilal.glass.mode"].map(
                    name => document.querySelector(`#PanelUI-hilal-colors [name="${name}"]`).checkVisibility()
                  );
                """
            ),
            [True, False],
        )
        self.browser.screenshot("installed-theme-colors-panel")


class ContrastTest(BrowserTest):
    """Text in Firefox's own parts stands out from Hilal's colors. Each method returns the text's and what is behind it."""

    def link_in_message(self):
        return self.browser.js(
            """
              const box = gBrowser.getNotificationBox();
              const label = { label: "A message", priority: box.PRIORITY_INFO_LOW };
              const message = await box.appendNotification("test", label, [{ supportPage: "test" }]);
              const colors = [
                getComputedStyle(message.querySelector("a")).color,
                getComputedStyle(message).backgroundColor,
              ];
              message.remove();
              return colors;
            """
        )

    def hint_in_address_bar(self):
        self.browser.press("Accel+T")
        return self.browser.wait(
            """
              const { color, opacity } = getComputedStyle(gURLBar.inputField, "::placeholder");
              const behind = getComputedStyle(gURLBar.querySelector(".urlbar-background")).backgroundColor;
              return gURLBar.focused && !gURLBar.value && [`color-mix(in srgb, ${color} ${opacity * 100}%, #0000)`, behind];
            """
        )

    def button_on_warning(self):
        self.browser.js("gBrowser.selectedTab = gBrowser.addTrustedTab('about:blocked?e=malwareBlocked&u=x')")
        self.browser.wait("return gBrowser.selectedBrowser.documentURI?.spec.startsWith('about:blocked')")
        with self.browser.in_page():
            return self.browser.wait(
                """
                  const button = document.getElementById("seeDetailsButton");
                  return document.readyState == "complete" &&
                    [getComputedStyle(button).color, getComputedStyle(document.documentElement).backgroundColor];
                """
            )

    def test_light_and_dark(self):
        for dark in (0, 1):
            self.set_prefs({"ui.systemUsesDarkTheme": dark})
            self.browser.wait("return matchMedia('(prefers-color-scheme: dark)').matches == args[0]", dark)
            for text in (self.link_in_message, self.hint_in_address_bar, self.button_on_warning):
                with self.subTest(text.__name__, dark=dark):
                    contrast = self.browser.js(
                        """
                          const [text, behind] = args[0].map(color => InspectorUtils.colorToRGBA(color));
                          const mix = channel => text[channel] * text.a + behind[channel] * (1 - text.a);
                          const [low, high] = [["r", "g", "b"].map(mix), [behind.r, behind.g, behind.b]]
                            .map(color => InspectorUtils.relativeLuminance(...color.map(channel => channel / 255)))
                            .sort((a, b) => a - b);
                          return (high + 0.05) / (low + 0.05);
                        """,
                        text(),
                    )
                    self.assertGreater(contrast, 4.5)


class PagesTest(BrowserTest):
    """Pages of the browser itself wear the color of the window that they are in."""

    def hues(self, page):
        return self.browser.js(
            f"""
              const hue = root => root?.style.getPropertyValue("--hilal-hue");
              return [hue(document.documentElement), hue(({page})?.documentElement)];
            """
        )

    def test_sidebar_panels(self):
        for command in ("viewBookmarksSidebar", "viewHistorySidebar", "viewCustomizeSidebar", "viewTabsSidebar"):
            with self.subTest(command):
                self.browser.js("await SidebarController.show(args[0])", command)
                hue, panel_hue = self.hues("SidebarController.browser.contentDocument")
                self.assertTrue(hue)
                self.assertEqual(panel_hue, hue)
                # From a sheet of Hilal's
                self.assertTrue(
                    self.browser.js(
                        """
                          const { contentWindow } = SidebarController.browser;
                          const style = contentWindow.getComputedStyle(contentWindow.document.documentElement);
                          return style.getPropertyValue("--primary");
                        """
                    )
                )
                self.browser.screenshot(f"sidebar-{command}")
        self.browser.js("SidebarController.hide()")

    def test_pictures_of_empty_lists(self):
        self.browser.js("await SidebarController.show('viewTabsSidebar')")
        self.browser.wait(
            """
              const list = SidebarController.browser.contentDocument.querySelector("sidebar-syncedtabs");
              const picture = list?.shadowRoot?.querySelector("fxview-empty-state")?.shadowRoot?.querySelector("img");
              return picture && getComputedStyle(picture).fill != "rgb(0, 0, 0)";
            """
        )
        self.browser.js("SidebarController.hide()")
