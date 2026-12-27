"""The parts of the browser window: toolbar, sidebar, menus, and how they are arranged."""

import sys
import time
import unittest

from .browser import wait_for
from .case import BrowserTest, NewProfileTest

IS_MAC = sys.platform == "darwin"
IS_WINDOWS = sys.platform == "win32"

BOX = """
  const element = document.querySelector(args[0]);
  const read = () => {
    if (!element?.checkVisibility({ visibilityProperty: true, opacityProperty: true })) {
      return null;
    }
    const { left, top, right, bottom } = element.getBoundingClientRect();
    return right > 0 && bottom > 0 && left < innerWidth && top < innerHeight ? { left, top, right, bottom } : null;
  };
  const ends = animation =>
    animation.playState == "running" && animation.effect.getComputedTiming().endTime < Infinity;
  let before;
  let box = read();
  do {
    before = box;
    await new Promise(resolve => setTimeout(resolve, 100));
    await Promise.allSettled(document.getAnimations().filter(ends).map(({ finished }) => finished));
    box = read();
  } while (JSON.stringify(before) != JSON.stringify(box));
  return box;
"""

PAGE_FILLS_THE_SCREEN = """
  const { left, top, right, bottom } = document.getElementById("tabbrowser-tabbox").getBoundingClientRect();
  return window.fullScreen && !left && !top && right == innerWidth && bottom == innerHeight;
"""

COLUMN = {"hilal.toolbar.inSidebar": True}
TABS_AT_THE_TOP = {"sidebar.verticalTabs": False}


class WindowTest(BrowserTest):
    def box(self, selector):
        """Where an element comes to rest, or None if the user cannot see it."""
        return self.browser.js(BOX, selector)

    def wait_until_hidden(self, selector):
        self.browser.wait(f"return !(await (async () => {{ {BOX} }})())", selector)

    def hidden(self, *selectors):
        """Those that are not in the window, or that something covers."""
        return self.browser.js(
            """
              const isOnTop = element => {
                const { left, top, width, height } = element.getBoundingClientRect();
                return document.elementsFromPoint(left + width / 2, top + height / 2)
                  .slice(0, 6).some(found => element.contains(found));
              };
              return args.filter(selector => ![...document.querySelectorAll(selector)].some(isOnTop));
            """,
            *selectors,
        )

    def test_nothing_covers_or_cuts_off_the_main_controls(self):
        always = ["#back-button", "#reload-button", "#urlbar", "#PanelUI-menu-button", ".tabbrowser-tab[selected]"]
        with_room = ["#forward-button", "#sidebar-button", "#unified-extensions-button"]
        if not IS_MAC and self.browser.js("return document.documentElement.hasAttribute('customtitlebar')"):
            always.append(".titlebar-close")
            # GNOME shows only the button that closes the window.
            if IS_WINDOWS or self.browser.js("return matchMedia('(-moz-gtk-csd-minimize-button)').matches"):
                always.append(".titlebar-min")
        size = self.browser.js("return [outerWidth, outerHeight]")
        self.addCleanup(self.browser.js, "resizeTo(...args)", *size)
        for prefs in ({}, COLUMN, TABS_AT_THE_TOP):
            for name, (width, height), controls in (("window", size, always + with_room), ("small", (0, 450), always)):
                with self.subTest(name, **prefs):
                    self.set_prefs(prefs)
                    self.browser.js(
                        """
                          resizeTo(...args);
                          for (let width = 0; width != outerWidth; ) {
                            width = outerWidth;
                            await new Promise(resolve => setTimeout(resolve, 300));
                          }
                        """,
                        width,
                        height,
                    )
                    self.browser.screenshot("-".join([name, *prefs]))
                    self.assertEqual(self.hidden(*controls), [])

    def test_every_button_has_a_name(self):
        for prefs in ({}, COLUMN, TABS_AT_THE_TOP):
            with self.subTest(prefs):
                self.set_prefs(prefs)
                self.assertEqual(
                    self.browser.js(
                        """
                          return [...document.querySelectorAll("toolbarbutton, button, [role=button]")]
                            .filter(button => button.checkVisibility({ visibilityProperty: true }))
                            .filter(button => !(button.label || button.tooltipText || button.ariaLabel || button.title ||
                              button.textContent.trim() || button.ariaLabelledByElements?.length))
                            .map(button => button.id || button.className);
                        """
                    ),
                    [],
                )

    def test_the_sidebar_can_be_resized(self):
        for prefs in ({}, COLUMN):
            with self.subTest(prefs):
                self.set_prefs(prefs)
                before = self.box("#sidebar-container")
                self.browser.draw("#sidebar-launcher-splitter", (0, 0), (30, 0), (60, 0))
                after = self.box("#sidebar-container")
                self.assertAlmostEqual(after["right"], before["right"] + 60, delta=10)
                if prefs == COLUMN:
                    self.assertLessEqual(self.box("#urlbar-container")["right"], after["right"])
                self.browser.draw("#sidebar-launcher-splitter", (0, 0), (-30, 0), (-60, 0))
                self.assertAlmostEqual(self.box("#sidebar-container")["right"], before["right"], delta=10)

    def test_the_narrowest_column_has_room_for_its_buttons(self):
        self.set_prefs(COLUMN)
        self.browser.draw("#sidebar-launcher-splitter", (0, 0), (-30, 0), (-90, 0))
        downloads = "document.getElementById('downloads-button').hidden"
        self.addCleanup(self.browser.js, f"{downloads} = true")
        self.browser.js(f"{downloads} = false")
        # The toolbar starts where the sidebar's own buttons end.
        self.browser.wait(
            """
              const left = id => document.getElementById(id).getBoundingClientRect().left;
              return left("sidebar-button") >= left("nav-bar");
            """
        )
        self.assertEqual(self.hidden("#downloads-button", "#unified-extensions-button", "#PanelUI-menu-button"), [])

    @unittest.skipIf(IS_MAC, "On macOS, the menu bar is not in the window")
    def test_alt_shows_the_menu_bar(self):
        height = "document.getElementById('toolbar-menubar').getBoundingClientRect().height"
        # The page sees the key first.
        self.open_tab("/two")
        with self.browser.in_page():
            self.browser.click("body")
        for prefs in ({}, COLUMN, TABS_AT_THE_TOP):
            with self.subTest(prefs):
                self.set_prefs(prefs)
                self.browser.press("Alt")
                self.browser.wait(f"return {height} > 10")
                self.browser.screenshot(f"menu-bar{'-'.join(['', *prefs])}")
                self.assertEqual(self.hidden("#file-menu", "#helpMenu"), [])
                self.browser.press("Escape")
                self.browser.wait(f"return !{height}")

    def test_the_file_menu_can_close_the_window(self):
        self.open_other_window()
        self.browser.js("window.menuItem = otherWindow.document.getElementById('menu_closeWindow')")
        self.assertFalse(self.browser.js("return menuItem.hidden"))
        self.browser.js("menuItem.doCommand()")
        self.browser.wait("return otherWindow.closed")

    def test_the_toolbar_can_be_customized(self):
        button = "return CustomizableUI.getPlacementOfWidget('home-button')?.area"
        is_open = "return CustomizationHandler.isCustomizing()"
        self.addCleanup(self.browser.js, "CustomizableUI.reset()")
        self.browser.js("CustomizableUI.addWidgetToArea('home-button', 'nav-bar'); gCustomizeMode.enter()")
        self.browser.wait(is_open)
        self.browser.click("#customization-reset-button")
        self.browser.wait("return !document.getElementById('customization-undo-reset-button').hidden")
        self.assertIsNone(self.browser.js(button))
        self.browser.wait("return !gCustomizeMode.resetting")
        # Two clicks at the same time left the window in this mode forever.
        self.browser.js(
            """
              for (const name of ["undo-reset", "reset"]) {
                document.getElementById(`customization-${name}-button`).click();
              }
            """
        )
        self.browser.wait("return !gCustomizeMode.resetting")
        self.assertEqual(self.browser.js(button), "nav-bar")
        self.browser.click("#customization-done-button")
        self.browser.wait(f"return !(() => {{ {is_open} }})()")

    def test_a_question_from_a_page_shows_next_to_its_address(self):
        for prefs in ({}, COLUMN, TABS_AT_THE_TOP):
            with self.subTest(prefs):
                self.set_prefs(prefs)
                self.open_tab("/questions")
                with self.browser.in_page():
                    self.browser.click("#ask")
                self.browser.wait("return PopupNotifications.panel.state == 'open'")
                self.assertTrue(self.browser.js("return PopupNotifications.panel.anchorNode.checkVisibility()"))
                self.assertEqual(self.browser.js("return gBrowser.selectedTab.label"), "Questions")
                self.browser.js("PopupNotifications.panel.hidePopup()")

    def test_the_print_dialog_is_not_cut_off(self):
        """Firefox lets dialogs of a page overlap the toolbar, but here the page is a card."""
        self.open_tab("/long")
        self.browser.press("Accel+P")
        self.browser.wait("return document.querySelector(args[0])?.clientHeight > 300", ".dialogBox[sizeto=available]")
        dialog, page = self.box(".dialogBox[sizeto=available]"), self.box("#tabbrowser-tabbox")
        self.browser.screenshot("print-dialog")
        self.browser.press("Escape")
        self.browser.wait("return !document.querySelector(args[0])", ".dialogBox[sizeto=available]")
        self.assertGreater(dialog["top"], page["top"])
        self.assertLess(dialog["bottom"], page["bottom"])

    def test_a_page_that_is_still_loading_has_no_menu(self):
        # Such a page does not handle the click.
        state = self.browser.js(
            """
              const click = new PointerEvent("contextmenu", { bubbles: true, cancelable: true, button: 2 });
              gBrowser.selectedBrowser.dispatchEvent(click);
              return document.getElementById("contentAreaContextMenu").state;
            """
        )
        self.assertEqual(state, "closed")

    def test_report_broken_site_opens_a_page_and_closes_the_menu(self):
        """Firefox shows a form in the menu, but its reports are telemetry."""
        page = self.site.url("/two")  # instead of webcompat.com
        self.set_prefs({"ui.new-webcompat-reporter.new-report-endpoint": page})
        self.open_tab()
        self.browser.click("#PanelUI-menu-button")
        self.browser.wait("return document.querySelector('#appMenu-popup').state == 'open'")
        self.browser.click("#appMenu-report-broken-site-button")
        self.browser.wait("return gBrowser.currentURI.spec == args[0]", page)
        self.browser.wait("return document.querySelector('#appMenu-popup').state == 'closed'")

    def test_popups_of_pages_have_an_address_and_a_menu(self):
        self.open_tab("/questions")
        with self.browser.in_page():
            self.browser.click("#popup")
        shown = self.browser.wait(
            """
              const popup = Services.wm.getMostRecentWindow("navigator:browser");
              const isVisible = id => popup.document.getElementById(id).checkVisibility();
              return popup.gBrowser?.selectedTab.label == "Two" &&
                Object.fromEntries(["urlbar", "PanelUI-menu-button", "back-button", "sidebar-container"].map(id => [id, isVisible(id)]));
            """
        )
        self.assertEqual(
            shown, {"urlbar": True, "PanelUI-menu-button": True, "back-button": False, "sidebar-container": False}
        )

        # When the tabs move, only the window with the tabs changes.
        for vertical in (False, True):
            self.set_prefs({"sidebar.verticalTabs": vertical})
            shown = self.browser.wait(
                """
                  const windows = [window, Services.wm.getMostRecentWindow("navigator:browser")];
                  const shown = windows.map(win => win.document.getElementById("sidebar-container").checkVisibility());
                  return shown[0] == args[0] && shown;
                """,
                vertical,
            )
            self.assertEqual(shown, [vertical, False])

    def test_a_closed_window_leaves_the_memory(self):
        self.browser.js(
            """
              const win = OpenBrowserWindow();
              await new Promise(resolve => win.addEventListener("load", resolve, { once: true }));
              while (!win.gBrowserInit.delayedStartupFinished) {
                await new Promise(resolve => setTimeout(resolve, 50));
              }
              window.closedWindow = Cu.getWeakReference(win);
              win.close();
            """
        )
        self.browser.wait(
            """
              // Marionette remembers the window of every page.
              const { windowManager } = ChromeUtils.importESModule(
                "chrome://remote/content/shared/WindowManager.sys.mjs"
              );
              windowManager.stopTracking();
              windowManager.startTracking();
              // Compiled scripts remember objects of the windows they ran for. This drops them.
              await new Promise(resolve => Cu.schedulePreciseShrinkingGC(resolve));
              Cu.forceCC();
              return !closedWindow.get();
            """,
            timeout=30,
        )

    def test_a_hidden_sidebar_waits_at_the_edge(self):
        for prefs in ({}, COLUMN):
            with self.subTest(prefs):
                self.set_prefs(prefs)
                self.browser.pause()
                sidebar = self.box("#sidebar-container")
                page = self.box("#tabbrowser-tabbox")
                self.browser.click("#sidebar-button")
                self.browser.hover("#tabbrowser-tabbox")
                self.wait_until_hidden("#sidebar-container")
                wide = self.box("#tabbrowser-tabbox")
                self.assertLess(wide["left"], page["left"])

                edge = self.browser.js("return 1 - Math.floor(innerWidth / 2)")
                self.browser.hover("#browser", x=edge)
                self.browser.wait(
                    "return document.getElementById('sidebar-container').getBoundingClientRect().left == 0"
                )
                self.browser.screenshot(f"sidebar-over-the-page{'-'.join(['', *prefs])}")
                self.assertEqual(self.box("#tabbrowser-tabbox"), wide)

                self.browser.click("#sidebar-button")
                self.browser.hover("#tabbrowser-tabbox")
                self.assertEqual(self.box("#sidebar-container"), sidebar)
                self.assertEqual(self.box("#tabbrowser-tabbox"), page)

    def test_hidden_toolbars_come_back_for_the_address(self):
        for prefs in ({}, TABS_AT_THE_TOP):
            with self.subTest(prefs):
                self.set_prefs({**prefs, "hilal.toolbar.autohide": True})
                self.open_tab("/two")
                self.browser.hover("#tabbrowser-tabbox")
                self.wait_until_hidden("#urlbar")
                # The mouse reaches the page where the address was.
                self.assertEqual(self.hidden("#urlbar"), ["#urlbar"])
                self.browser.press("Accel+L")
                self.browser.wait("return document.getElementById('urlbar').getBoundingClientRect().top >= 0")
                self.browser.screenshot(f"toolbars-over-the-page{'-'.join(['', *prefs])}")
                self.browser.click("#tabbrowser-tabbox")
                self.wait_until_hidden("#urlbar")

    def test_hidden_toolbars_come_to_a_real_mouse_at_the_edge(self):
        self.need_mouse()
        for prefs in ({}, TABS_AT_THE_TOP):
            with self.subTest(prefs):
                self.set_prefs({**prefs, "hilal.toolbar.autohide": True})
                self.browser.point_with_mouse("#tabbrowser-tabbox")
                self.wait_until_hidden("#urlbar")
                strip = "return document.getElementById('navigator-toolbox').getBoundingClientRect()"
                self.browser.point_with_mouse("#navigator-toolbox", y=self.browser.js(f"{strip}.height / 2 - 3"))
                self.browser.wait(f"{strip}.top == 0")
                self.browser.point_with_mouse("#tabbrowser-tabbox")
                self.wait_until_hidden("#urlbar")

    def test_the_bookmarks_toolbar_fits_every_layout(self):
        places = 'const { PlacesUtils } = ChromeUtils.importESModule("resource://gre/modules/PlacesUtils.sys.mjs");'
        self.browser.js(
            places
            + """
              for (let i = 1; i < 6; i++) {
                await PlacesUtils.bookmarks.insert({
                  parentGuid: PlacesUtils.bookmarks.toolbarGuid,
                  title: `Bookmark ${i}`,
                  url: `https://example.org/${i}`,
                });
              }
            """
        )
        self.addCleanup(self.browser.js, places + "await PlacesUtils.bookmarks.eraseEverything()")
        self.addCleanup(self.browser.press, "Accel+Shift+B")
        self.browser.press("Accel+Shift+B")
        for name, prefs, fits in (
            ("column", COLUMN, False),
            ("sidebar", {"hilal.toolbar.inSidebar": False}, True),
            ("top", TABS_AT_THE_TOP, True),
        ):
            with self.subTest(name):
                self.set_prefs(prefs)
                # The button that lists those for which there is no room
                self.browser.wait("return document.getElementById('PlacesChevron').checkVisibility() != args[0]", fits)
                self.browser.screenshot(f"bookmarks-{name}")
                self.assertEqual(self.hidden("#PlacesToolbarItems > :first-child", "#back-button", "#urlbar"), [])

    @unittest.skipIf(IS_MAC, "On macOS, toolbars stay in full screen")
    def test_full_screen_leaves_only_the_page(self):
        for prefs in ({}, COLUMN, TABS_AT_THE_TOP):
            with self.subTest(prefs):
                self.set_prefs(prefs)
                self.browser.press("F11")
                self.browser.hover("#tabbrowser-tabbox")
                self.browser.wait(PAGE_FILLS_THE_SCREEN)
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

    @unittest.skipIf(IS_MAC, "On macOS, toolbars stay in full screen")
    def test_the_layout_can_change_in_full_screen(self):
        self.set_prefs({**COLUMN, "sidebar.visibility": "always-show"})
        self.browser.press("F11")
        self.browser.hover("#tabbrowser-tabbox")
        self.browser.wait(PAGE_FILLS_THE_SCREEN)
        # This folds the sidebar to icons, and the toolbar moves to the top.
        self.browser.press("Accel+Alt+M")
        self.browser.wait(
            "return !document.getElementById('sidebar-container').hasAttribute('sidebar-launcher-expanded')"
        )
        for prefs in ({}, {"hilal.toolbar.inSidebar": False}, TABS_AT_THE_TOP, {"sidebar.verticalTabs": True}):
            with self.subTest(prefs):
                self.set_prefs(prefs)
                self.browser.wait(PAGE_FILLS_THE_SCREEN)
                self.wait_until_hidden("#back-button")
                self.wait_until_hidden("#urlbar")
        self.browser.press("F11")
        self.browser.wait("return !window.fullScreen")

    def move_menu_bar(self, shown):
        """In full screen, macOS slides it over the window when the mouse touches the upper edge."""
        if not IS_MAC or not self.browser.mouse:
            self.browser.js(
                "dispatchEvent(new CustomEvent('MacFullscreenMenubarRevealUpdate', { detail: args[0] }))",
                60 if shown else 0,
            )
            return
        self.browser.point_with_mouse("body", y=self.browser.js("return -innerHeight / 2") if shown else 0)
        time.sleep(1)

    def test_toolbars_make_way_for_the_menu_bar_of_macos(self):
        top = "return document.getElementById('back-button').getBoundingClientRect().top"

        def menu_bar_comes():
            # macOS ignores the mouse while it still enlarges the window.
            self.move_menu_bar(False)
            self.move_menu_bar(True)
            return self.browser.js(f"{top} > 30")

        hidden_toolbars = {"hilal.toolbar.inSidebar": False, "hilal.toolbar.autohide": True}
        for prefs in ({}, COLUMN, hidden_toolbars, TABS_AT_THE_TOP):
            with self.subTest(prefs):
                self.set_prefs({**prefs, "browser.fullscreen.autohide": False})
                self.browser.js("window.fullScreen = true")
                self.browser.wait("return window.fullScreen")
                wait_for(menu_bar_comes, lambda _: "The toolbars stay under the menu bar", timeout=30)
                toolbox = self.box("#navigator-toolbox")
                self.browser.screenshot(f"menu-bar{'-'.join(['', *prefs])}")
                controls = ["#back-button", "#urlbar", "#PanelUI-menu-button"]
                if prefs == COLUMN:
                    controls.append(".tabbrowser-tab[selected]")
                self.assertEqual(self.hidden(*controls), [])
                # The toolbars bring the color of the frame along.
                colors = zip(self.browser.color_at(2, 2), self.browser.color_at(2, toolbox["top"] + 4))
                self.assertLess(sum(abs(above - below) for above, below in colors), 30)

                self.move_menu_bar(False)
                self.browser.wait(f"{top} < 30")
                self.browser.js("window.fullScreen = false")
                self.browser.wait("return !window.fullScreen")


@unittest.skipIf(IS_MAC, "On macOS, toolbars stay in full screen")
class KioskTest(NewProfileTest):
    def test_only_the_page_is_there(self):
        self.browser.command.append("--kiosk")
        for prefs in ({}, COLUMN):
            with self.subTest(prefs):
                self.browser.prefs.update(prefs)
                self.browser.start()
                self.browser.wait(PAGE_FILLS_THE_SCREEN)
                for part in ("#sidebar-container", "#urlbar"):
                    self.assertIsNone(self.browser.js(BOX, part))
                self.browser.quit()
