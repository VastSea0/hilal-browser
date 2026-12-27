"""Tabs, workspaces and logins after a restart and after a crash."""

from unittest.mock import ANY

from .case import NewProfileTest


class SessionTest(NewProfileTest):
    def open_tabs(self):
        """Fills two workspaces. A site knows the user by another name in each."""
        self.browser.start()
        self.open_tab("/two")
        self.browser.js("gBrowser.pinTab(gBrowser.selectedTab)")
        self.open_tab("/long")
        self.browser.js("gBrowser.addTabGroup([gBrowser.selectedTab], { label: 'Trip' })")
        self.open_tab("/account#Ada")
        self.browser.js(
            """
              const { HilalWorkspaces } = ChromeUtils.importESModule(
                "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs"
              );
              window.work = HilalWorkspaces.add({ ...HilalWorkspaces.nextLook, name: "Work" });
              gHilalWorkspaces.switchTo(work);
            """
        )
        # A tab is only saved once it has a page.
        self.browser.wait("return gBrowser.selectedBrowser.browsingContext.sessionHistory?.count")
        self.open_tab("/account#Bob")

    def assert_tabs_are_back(self):
        self.browser.wait("return gBrowser.selectedTab.label == 'name=Bob'")
        self.assertEqual(self.browser.js("return gHilalWorkspaces.active.name"), "Work")
        # The tab in the middle is the workspace's first one.
        self.assertEqual(self.tabs(), ["Two", ANY, "name=Bob"])
        self.open_tab("/account")
        self.assertEqual(self.browser.js("return gBrowser.selectedTab.label"), "name=Bob")

        self.browser.js("gHilalWorkspaces.switchTo('default')")
        self.browser.wait("return gBrowser.selectedTab.label == 'name=Ada'")
        self.assertEqual(self.tabs()[0], "Two")
        self.assertEqual(self.tabs()[-2:], ["Long", "name=Ada"])
        self.assertEqual(
            self.browser.js("return [gBrowser.tabs[0].pinned, gBrowser.tabs.find(tab => tab.label == 'Long').group.label]"),
            [True, "Trip"],
        )
        self.open_tab("/account")
        self.assertEqual(self.browser.js("return gBrowser.selectedTab.label"), "name=Ada")

    def tabs(self):
        return self.browser.js("return gBrowser.visibleTabs.map(tab => tab.label)")

    def test_restart(self):
        self.open_tabs()
        self.browser.restart()
        self.assert_tabs_are_back()

    def test_crash(self):
        self.open_tabs()
        self.browser.js(
            """
              const secret = OpenBrowserWindow({ private: true });
              await new Promise(resolve => secret.addEventListener("load", resolve, { once: true }));
              const tab = secret.gBrowser.addTrustedTab(args[0]);
              while (tab.label != "Script") {
                await new Promise(resolve => setTimeout(resolve, 50));
              }
              const { TabStateFlusher } = ChromeUtils.importESModule(
                "resource:///modules/sessionstore/TabStateFlusher.sys.mjs"
              );
              const { SessionSaver } = ChromeUtils.importESModule(
                "resource:///modules/sessionstore/SessionSaver.sys.mjs"
              );
              await Promise.all([window, secret].map(win => TabStateFlusher.flushWindow(win)));
              // Both of these happen by themselves after a moment.
              await SessionSaver.run();
              Services.prefs.savePrefFile(null);
              // It does not wait until the file is written.
              const prefs = PathUtils.join(PathUtils.profileDir, "prefs.js");
              while (!(await IOUtils.readUTF8(prefs)).includes("Work")) {
                await new Promise(resolve => setTimeout(resolve, 50));
              }
            """,
            self.site.url("/script"),
        )
        self.browser.kill()
        self.browser.start()
        self.assert_tabs_are_back()
        self.assertEqual(
            self.browser.js(
                """
                  return [...Services.wm.getEnumerator("navigator:browser")].flatMap(win =>
                    win.gBrowser.tabs.filter(tab => tab.label == "Script")
                  ).length;
                """
            ),
            0,
        )
