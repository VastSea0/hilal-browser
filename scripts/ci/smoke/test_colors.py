"""The colors button of the toolbar and its panel."""

from .case import BrowserTest

ACCENT = """
  const { HilalTheme } = ChromeUtils.importESModule("moz-src:///browser/components/hilal/HilalTheme.sys.mjs");
  return HilalTheme.accentOf(window);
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

    def test_automatic_boost_of_a_site(self):
        self.set_prefs({"hilal.boosts.auto.mode": "off", "hilal.boosts.auto.excluded": "other.example"})
        self.open_tab("/two")
        self.open_panel()
        self.choose("hilal.boosts.auto.mode", "all")
        self.browser.wait("return document.querySelector('#hilal-colors-this-site').checkVisibility()")
        for excluded in ("other.example,127.0.0.1", "other.example"):
            self.browser.click("#hilal-colors-this-site", x=140)
            self.assertEqual(self.pref("hilal.boosts.auto.excluded"), excluded)

    def test_keyboard(self):
        """Tab goes from one group of choices to the next, and the arrow keys choose."""
        focus = "return document.activeElement[args[0]]"
        self.browser.press("Accel+L", "Tab")
        self.assertEqual(self.browser.js(focus, "id"), "hilal-colors-button")
        self.browser.press("Enter")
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
