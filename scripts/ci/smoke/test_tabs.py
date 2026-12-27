"""Tabs, apart from workspaces."""

from .case import BrowserTest


class TabsTest(BrowserTest):
    def test_a_copy_of_a_new_tab_can_be_copied(self):
        """Firefox crashes here if the new tab was still loading as it was copied."""
        copy = "gBrowser.duplicateTab(gBrowser.selectedTab, true, { inBackground: false });"
        self.browser.js(f"BrowserCommands.openTab(); {copy}")
        self.browser.wait("return !gBrowser.selectedTab.hasAttribute('busy')")
        self.browser.js(copy)
        self.browser.wait("return gBrowser.tabs.length == 4 && !gBrowser.selectedTab.hasAttribute('busy')")

    def test_the_layout_changes_with_a_split_view(self):
        self.open_tab("/two")
        self.browser.js("window.first = lastTab")
        self.open_tab("/long")
        self.browser.js("gBrowser.addTabSplitView([first, lastTab], { insertBefore: first })")
        for vertical in (False, True):
            self.set_prefs({"sidebar.verticalTabs": vertical})
            labels = self.browser.js("return gBrowser.visibleTabs.map(tab => tab.label)")
            self.assertEqual(labels[1:], ["Two", "Long"])

    def test_a_split_view_in_the_background_moves_to_a_new_window(self):
        """Firefox loses both pages here."""
        self.open_tab("/two")
        self.browser.js("window.first = lastTab")
        self.open_tab("/long")
        self.browser.js("gBrowser.addTabSplitView([first, lastTab], { insertBefore: first })")
        self.open_tab("/")
        self.browser.js("window.otherWindow = gBrowser.replaceTabWithWindow(first)")
        self.browser.wait("return otherWindow.gBrowserInit?.delayedStartupFinished")
        self.browser.wait(
            """
              const pages = otherWindow.gBrowser.tabs.map(
                tab => tab.linkedBrowser.browsingContext.currentWindowGlobal
              );
              return pages.map(page => page?.documentTitle).join() == "Two,Long";
            """
        )

    def test_a_new_group_asks_for_its_name_and_then_for_an_address(self):
        self.browser.click("#hilal-new-tab-group-button")
        self.browser.wait("return document.activeElement.id == 'tab-group-name'")
        self.browser.type("Trip")
        self.browser.press("Enter")
        self.browser.wait("return document.activeElement == gURLBar.inputField")
        self.assertEqual(self.browser.js("return gBrowser.selectedTab.group.label"), "Trip")

    def test_the_keyboard_opens_the_menu_of_closed_tabs(self):
        self.open_tab("/two")
        self.browser.press("Accel+W")
        self.browser.js("document.getElementById('hilal-closed-tabs-button').focus()")
        self.browser.press("Enter")
        self.browser.wait("return document.getElementById('hilal-closed-tabs-popup').state == 'open'")
        # In the menu, macOS only takes keys from a real keyboard.
        self.browser.js(
            "const menu = document.getElementById('hilal-closed-tabs-popup'); menu.activateItem(menu.firstElementChild)"
        )
        self.browser.wait("return gBrowser.selectedTab.label == 'Two'")


class DragTest(BrowserTest):
    def setUp(self):
        super().setUp()
        self.open_tab("/two")
        self.open_tab("/long")
        self.open_tab("/")

    def titles(self):
        return self.browser.js("return gBrowser.visibleTabs.map(tab => tab.label).slice(1)")

    def test_a_dragged_tab_stays_under_the_mouse(self):
        for prefs in ({}, {"hilal.toolbar.inSidebar": True}, {"sidebar.verticalTabs": False}):
            with self.subTest(prefs=prefs):
                self.set_prefs(prefs)
                self.browser.js("gBrowser.moveTabToEnd(lastTab)")
                self.browser.pause()
                self.browser.js(
                    """
                      const look = ({ clientX, clientY }) => {
                        const { left, top, right, bottom } = lastTab.getBoundingClientRect();
                        window.isUnderMouse = left < clientX && clientX < right && top < clientY && clientY < bottom;
                      };
                      addEventListener("dragover", look, { once: true, mozSystemGroup: true });
                    """
                )
                self.browser.drag(".tabbrowser-tab[selected]", ".tabbrowser-tab[label=Two]")
                self.assertTrue(self.browser.js("return isUnderMouse"))
                self.browser.wait("return !lastTab.hasAttribute('dragtarget')")
                self.assertEqual(self.titles(), ["Home", "Two", "Long"])

    def test_a_group_changes_places(self):
        self.browser.js("gBrowser.addTabGroup([gBrowser.tabs[1]], { label: 'Trip' })")
        self.browser.pause()
        self.browser.drag("tab-group .tab-group-label", ".tabbrowser-tab[selected]", y=12)
        self.browser.wait("return gBrowser.tabs.at(-1).label == 'Two'")
        self.assertEqual(self.titles(), ["Long", "Home", "Two"])

    def test_tabs_can_be_dragged_with_a_real_mouse(self):
        """On Linux, Firefox takes the picture of a dragged tab to stay below and to the right of
        where the drag began, and to be the target there."""
        self.need_mouse()
        self.browser.drag_with_mouse(".tabbrowser-tab[label=Two]", ".tabbrowser-tab[label=Home]", x=60, y=12)
        self.browser.wait("return gBrowser.tabs.at(-1).label == 'Two'")
        self.browser.drag_with_mouse(".tabbrowser-tab[label=Two]", ".tabbrowser-tab[label=Long]", x=60, y=-12)
        self.browser.wait("return gBrowser.tabs[1].label == 'Two'")
        self.browser.js("gBrowser.pinTab(gBrowser.tabs[1])")
        self.browser.pause()
        self.browser.drag_with_mouse(".tabbrowser-tab[pinned]", ".tabbrowser-tab[label=Long]", x=60)
        self.browser.wait("return !gBrowser.pinnedTabCount")


class TabArchiveTest(BrowserTest):
    def test_old_tabs_close_unless_they_are_in_use(self):
        self.set_prefs({"hilal.tabs.archiveAfter": "12h"})
        left = self.browser.js(
            """
              const { HilalTabArchive } = ChromeUtils.importESModule(
                "moz-src:///browser/components/hilal/HilalTabArchive.sys.mjs"
              );
              const add = name => {
                const tab = gBrowser.addTrustedTab(`about:blank#${name}`);
                tab.name = name;
                return tab;
              };
              const hour = 60 * 60 * 1000;
              const [old, recent, pinned, grouped] = ["old", "recent", "pinned", "grouped"].map(add);
              gBrowser.pinTab(pinned);
              gBrowser.addTabGroup([grouped]);
              [old, pinned, grouped, gBrowser.selectedTab].forEach(tab => tab.updateLastAccessed(Date.now() - 13 * hour));
              recent.updateLastAccessed(Date.now() - 11 * hour);
              HilalTabArchive.closeOldTabs();
              return gBrowser.tabs.map(({ name, selected }) => name ?? (selected ? "selected" : "other"));
            """
        )
        self.assertCountEqual(left, ["selected", "recent", "pinned", "grouped"])
