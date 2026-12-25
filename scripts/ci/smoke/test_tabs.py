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
