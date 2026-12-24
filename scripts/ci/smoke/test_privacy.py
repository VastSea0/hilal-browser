"""The protection levels, and private windows."""

from .case import BrowserTest


class ProtectionLevelTest(BrowserTest):
    def set_level(self, level):
        self.set_prefs({"hilal.privacy.level": level})

    def is_in_history(self, path):
        return self.browser.js(
            """
              const { PlacesUtils } = ChromeUtils.importESModule("resource://gre/modules/PlacesUtils.sys.mjs");
              return !!(await PlacesUtils.history.fetch(args[0]));
            """,
            self.site.url(path),
        )

    def test_every_level_has_strict_tracking_protection(self):
        for level in ("standard", "strict", "extreme"):
            with self.subTest(level):
                self.set_level(level)
                self.assertEqual(
                    self.browser.js(
                        """
                          return [
                            Services.prefs.getStringPref("browser.contentblocking.category"),
                            Services.prefs.getBoolPref("privacy.trackingprotection.enabled"),
                          ];
                        """
                    ),
                    ["strict", True],
                )

    def test_the_highest_level_runs_no_scripts_and_keeps_no_history(self):
        self.set_level("extreme")
        self.open_tab("/script?1")
        self.assertEqual(self.browser.js("return gBrowser.selectedTab.label"), "No script")
        self.set_level("standard")
        self.open_tab("/script?2")
        self.assertEqual(self.browser.js("return gBrowser.selectedTab.label"), "Script")
        while not self.is_in_history("/script?2"):
            pass
        self.assertFalse(self.is_in_history("/script?1"))


class PrivateWindowTest(BrowserTest):
    def test_it_has_no_workspaces(self):
        workspaces = "return Services.prefs.getStringPref('hilal.workspaces.data')"
        before = self.browser.js(workspaces)
        self.browser.press("Accel+Shift+P")
        self.browser.wait(
            """
              const win = Services.wm.getMostRecentWindow("navigator:browser");
              return win != window && win.gBrowser?.currentURI?.spec == "about:privatebrowsing";
            """
        )
        self.assertEqual(
            self.browser.js(
                """
                  const { document } = Services.wm.getMostRecentWindow("navigator:browser");
                  return ["hilal-workspaces", "hilal-new-tab-button"].map(id => document.getElementById(id).checkVisibility());
                """
            ),
            [False, True],
        )
        self.browser.js("Services.wm.getMostRecentWindow('navigator:browser').close()")
        self.assertEqual(self.browser.js(workspaces), before)
