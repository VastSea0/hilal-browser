"""The parts of the browser window: toolbar, sidebar, menus, and how they are arranged."""

import sys
import unittest

from .case import BrowserTest

IS_MAC = sys.platform == "darwin"

BOX = """
  const element = document.querySelector(args[0]);
  const read = () => {
    if (!element?.checkVisibility({ visibilityProperty: true, opacityProperty: true })) {
      return null;
    }
    const { left, top, right, bottom } = element.getBoundingClientRect();
    return right > 0 && bottom > 0 && left < innerWidth && top < innerHeight ? { left, top, right, bottom } : null;
  };
  let before;
  let box = read();
  do {
    before = box;
    await new Promise(resolve => setTimeout(resolve, 100));
    box = read();
  } while (JSON.stringify(before) != JSON.stringify(box));
  return box;
"""

COLUMN = {"hilal.toolbar.inSidebar": True}
TABS_AT_THE_TOP = {"sidebar.verticalTabs": False}


class WindowTest(BrowserTest):
    def box(self, selector):
        """Where an element comes to rest, or None if the user cannot see it."""
        return self.browser.js(BOX, selector)

    def wait_until_hidden(self, selector):
        self.browser.wait(f"return !(await (async () => {{ {BOX} }})())", selector)

    def test_nothing_covers_or_cuts_off_the_main_controls(self):
        for prefs in ({}, COLUMN, TABS_AT_THE_TOP):
            with self.subTest(prefs):
                self.set_prefs(prefs)
                self.browser.screenshot(f"window{'-'.join(['', *prefs])}")
                hidden = self.browser.js(
                    """
                      const selectors = [
                        "#back-button", "#forward-button", "#reload-button", "#urlbar", "#sidebar-button",
                        "#unified-extensions-button", "#PanelUI-menu-button", ".tabbrowser-tab[selected]",
                      ];
                      return selectors.filter(selector => {
                        const element = document.querySelector(selector);
                        const { left, top, width, height } = element.getBoundingClientRect();
                        return !document.elementsFromPoint(left + width / 2, top + height / 2)
                          .slice(0, 6).some(e => element.contains(e));
                      });
                    """
                )
                self.assertEqual(hidden, [])

    def test_a_hidden_sidebar_waits_at_the_edge(self):
        for prefs in ({}, COLUMN):
            with self.subTest(prefs):
                self.set_prefs(prefs)
                sidebar = self.box("#sidebar-container")
                page = self.box("#tabbrowser-tabbox")
                self.browser.click("#sidebar-button")
                self.browser.hover("#tabbrowser-tabbox")
                self.wait_until_hidden("#sidebar-container")
                wide = self.box("#tabbrowser-tabbox")
                self.assertLess(wide["left"], page["left"])

                edge = self.browser.js("return 1 - Math.floor(innerWidth / 2)")
                self.browser.hover("#browser", x=edge)
                self.browser.wait("return document.getElementById('sidebar-container').getBoundingClientRect().left == 0")
                self.browser.screenshot(f"sidebar-over-the-page{'-'.join(['', *prefs])}")
                self.assertEqual(self.box("#tabbrowser-tabbox"), wide)

                self.browser.click("#sidebar-button")
                self.browser.hover("#tabbrowser-tabbox")
                self.assertEqual(self.box("#sidebar-container"), sidebar)
                self.assertEqual(self.box("#tabbrowser-tabbox"), page)

    @unittest.skipIf(IS_MAC, "On macOS, toolbars stay in full screen")
    def test_full_screen_leaves_only_the_page(self):
        for prefs in ({}, COLUMN, TABS_AT_THE_TOP):
            with self.subTest(prefs):
                self.set_prefs(prefs)
                self.browser.press("F11")
                self.browser.hover("#tabbrowser-tabbox")
                self.browser.wait(
                    """
                      const { left, top, right, bottom } = document.getElementById("tabbrowser-tabbox").getBoundingClientRect();
                      return window.fullScreen && !left && !top && right == innerWidth && bottom == innerHeight;
                    """
                )
                self.wait_until_hidden("#sidebar-container")
                self.wait_until_hidden("#back-button")

                if prefs != TABS_AT_THE_TOP:
                    self.browser.hover("#tabbrowser-tabbox", x=self.browser.js("return 1 - Math.floor(innerWidth / 2)"))
                    self.browser.wait(
                        "return document.getElementById('sidebar-container').getBoundingClientRect().left == 0"
                    )
                if prefs != COLUMN:
                    self.browser.hover("#tabbrowser-tabbox", y=self.browser.js("return -Math.floor(innerHeight / 2)"))
                self.browser.wait("return document.getElementById('back-button').getBoundingClientRect().top >= 0")
                self.browser.screenshot(f"full-screen{'-'.join(['', *prefs])}")
                self.browser.press("F11")
                self.browser.wait("return !window.fullScreen")
                self.assertIsNotNone(self.box("#back-button"))
