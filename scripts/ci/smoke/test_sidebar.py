"""The sidebar: how things in it line up, and how they move."""

import itertools
import sys

from .case import BrowserTest

COLUMN = {"hilal.toolbar.inSidebar": True}
# Normal, compact and touch
DENSITIES = (0, 1, 2)
FRAMES = """
  const page = document.getElementById("tabbrowser-tabbox");
  const parts = args[0].map(id => document.getElementById(id));
  const left = element => element.getBoundingClientRect().left;
  const distances = parts.map(part => left(page) - left(part));
  SidebarController.handleToolbarButtonClick();
  const frames = [];
  do {
    await new Promise(requestAnimationFrame);
    frames.push(parts.map((part, i) => Math.abs(left(page) - left(part) - distances[i])));
  } while (page.getAnimations().length);
  return frames.flat();
"""


class SidebarTest(BrowserTest):
    def set_layout(self, prefs):
        self.set_prefs(prefs)
        self.browser.wait(
            """
              const { right } = document.getElementById("urlbar").getBoundingClientRect();
              const sidebar = document.getElementById("sidebar-container").getBoundingClientRect();
              const button = document.getElementById("sidebar-button").getBoundingClientRect();
              return args[0] ? right < sidebar.right && button.bottom > innerHeight - 60 : right > sidebar.right && button.top < 60;
            """,
            prefs == COLUMN,
        )

    def center(self, selector):
        """How far the middle of an element is from the side of the sidebar"""
        return self.browser.js(
            """
              const sidebar = document.getElementById("sidebar-container");
              const root = args[0].startsWith("moz-button") ? sidebar.querySelector("sidebar-main").shadowRoot : document;
              const { left, width } = root.querySelector(args[0]).getBoundingClientRect();
              return left + width / 2 - sidebar.getBoundingClientRect().left;
            """,
            selector,
        )

    def test_everything_is_in_line_with_the_icons_of_the_tabs(self):
        self.browser.js("gBrowser.addTabGroup([gBrowser.addTrustedTab('about:blank')], { label: 'Folder' })")
        self.open_tab()
        for prefs, density in itertools.product(({}, COLUMN), DENSITIES):
            with self.subTest(prefs, density=density):
                self.set_prefs({"browser.uidensity": density})
                self.set_layout(prefs)
                width = self.browser.js("return document.getElementById('sidebar-container').clientWidth")
                icon = self.center(".tabbrowser-tab[selected] .tab-icon-image")
                parts = ["#hilal-workspaces > .hilal-workspace-emoji", "moz-button"]
                # The buttons of the window are on this side on macOS.
                if sys.platform != "darwin":
                    first = "#back-button" if prefs == COLUMN else "#sidebar-button"
                    parts.append(f"{first} > .toolbarbutton-badge-stack, {first} > .toolbarbutton-icon")
                for part in parts:
                    self.assertAlmostEqual(self.center(part), icon, delta=1, msg=part)
                # The icon of a folder is a background, 18 pixels wide.
                folder = self.browser.js(
                    """
                      const label = document.querySelector("tab-group .tab-group-label");
                      const { left } = document.getElementById("sidebar-container").getBoundingClientRect();
                      return label.getBoundingClientRect().left - left + parseFloat(getComputedStyle(label).backgroundPositionX) + 9;
                    """
                )
                self.assertAlmostEqual(folder, icon, delta=1)
                end = self.center(".tabbrowser-tab[selected] .tab-close-button")
                self.assertAlmostEqual(width - end, icon, delta=2)
                parts = ["#hilal-new-tab-button"]
                if prefs == COLUMN:
                    parts.append("#PanelUI-menu-button")
                    gap = self.browser.js(
                        """
                          const [bar, label] = ["urlbar", "hilal-tabs-label"].map(id => document.getElementById(id).getBoundingClientRect());
                          return label.top - bar.bottom;
                        """
                    )
                    self.assertGreater(gap, 8)
                for part in parts:
                    self.assertAlmostEqual(self.center(part), end, delta=1, msg=part)

    def test_the_page_and_the_sidebar_slide_together(self):
        self.set_prefs({"ui.prefersReducedMotion": 0})
        for prefs in ({}, COLUMN):
            with self.subTest(prefs):
                self.set_layout(prefs)
                parts = ["sidebar-container", *(["navigator-toolbox", "urlbar"] if prefs == COLUMN else [])]
                for _ in ("hides", "shows"):
                    distances = self.browser.js(FRAMES, parts)
                    # Without an animation there is one frame. A busy computer draws few.
                    self.assertGreater(len(distances), len(parts))
                    # The page has a margin when it is alone.
                    self.assertLess(max(distances), 12)

    def test_its_button_hides_it_from_below_the_mouse(self):
        self.need_mouse()
        self.set_prefs({"ui.prefersReducedMotion": 0})
        self.set_layout(COLUMN)
        self.addCleanup(self.browser.js, "SidebarController.handleToolbarButtonClick()")
        self.browser.point_with_mouse("#sidebar-button")
        self.browser.wait("return document.getElementById('navigator-toolbox').matches(':hover')")
        self.browser.mouse.press()
        self.browser.mouse.release()
        self.browser.wait("return document.getElementById('sidebar-container').hidden")
        self.browser.wait("return getComputedStyle(document.getElementById('sidebar-container')).opacity == 0")
        self.browser.wait("return !document.documentElement.hasAttribute('hilal-sidebar-slides')")
        self.browser.pause()
        self.assertEqual(self.browser.js("return getComputedStyle(document.getElementById('urlbar')).opacity"), "0")
        self.browser.point_with_mouse("#tabbrowser-tabbox")

    def test_folders_and_tabs_move(self):
        self.set_prefs({"ui.prefersReducedMotion": 0})
        self.browser.js(
            """
              const add = () => gBrowser.addTrustedTab("about:blank", { inBackground: true });
              window.folder = gBrowser.addTabGroup([add(), add()], { label: "Folder" });
              window.below = add();
              window.rowTop = () => below.getBoundingClientRect().top;
              window.settle = () => Promise.all(gBrowser.tabContainer.getAnimations({ subtree: true }).map(a => a.finished));
            """
        )
        self.browser.wait("return !gBrowser.tabContainer.getAnimations({ subtree: true }).length")
        open_, moving, closed = self.browser.js(
            """
              const open = rowTop();
              folder.collapsed = true;
              const moving = rowTop();
              await settle();
              await new Promise(requestAnimationFrame);
              return [open, moving, rowTop()];
            """
        )
        self.assertAlmostEqual(moving, open_, delta=8)
        self.assertLess(closed, open_ - 60)
        self.browser.js("folder.collapsed = false")
        self.browser.wait("return rowTop() == args[0]", open_)
        self.browser.js("gBrowser.removeTab(folder.tabs[0], { animate: true })")
        self.browser.wait("return rowTop() < args[0] - 30 && !below.getAnimations().length", open_)
