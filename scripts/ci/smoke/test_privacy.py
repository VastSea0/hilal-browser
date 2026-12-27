"""The protection levels, and private windows."""

from .case import BrowserTest

IS_IN_HISTORY = """
  const { PlacesUtils } = ChromeUtils.importESModule("resource://gre/modules/PlacesUtils.sys.mjs");
  return !!(await PlacesUtils.history.fetch(args[0]));
"""


class ProtectionLevelTest(BrowserTest):
    def set_level(self, level):
        self.set_prefs({"hilal.privacy.level": level})

    def test_every_level_has_strict_tracking_protection(self):
        """And the exceptions for sites that break, which Firefox turns off in old profiles."""
        for level in ("standard", "strict", "extreme"):
            with self.subTest(level):
                self.set_level(level)
                self.assertEqual(
                    self.browser.js(
                        """
                          // As in a new profile.
                          Services.prefs.clearUserPref("privacy.trackingprotection.allow_list.hasMigratedCategoryPrefs");
                          Cc["@mozilla.org/url-classifier/exception-list-service;1"]
                            .getService(Ci.nsIUrlClassifierExceptionListService)
                            .maybeMigrateCategoryPrefs();
                          const isOn = name => Services.prefs.getBoolPref(`privacy.trackingprotection.${name}`);
                          return [
                            Services.prefs.getStringPref("browser.contentblocking.category"),
                            isOn("enabled"),
                            isOn("allow_list.baseline.enabled"),
                            isOn("allow_list.convenience.enabled"),
                          ];
                        """
                    ),
                    ["strict", True, True, level == "standard"],
                )

    def test_the_highest_level_runs_no_scripts_and_keeps_no_history(self):
        self.set_level("extreme")
        self.open_tab("/script?1")
        self.assertEqual(self.browser.js("return gBrowser.selectedTab.label"), "No script")
        self.set_level("standard")
        self.open_tab("/script?2")
        self.assertEqual(self.browser.js("return gBrowser.selectedTab.label"), "Script")
        self.browser.wait(IS_IN_HISTORY, self.site.url("/script?2"))
        self.assertFalse(self.browser.js(IS_IN_HISTORY, self.site.url("/script?1")))

    def test_the_highest_level_hides_the_size_of_the_window(self):
        self.open_tab("/two")
        size = "const { width, height } = gBrowser.selectedBrowser.getBoundingClientRect(); return [width, height]"
        before = self.browser.js(size)
        self.set_level("extreme")
        self.open_tab("/two")
        self.browser.wait(size.replace("return [width, height]", "return !(width % 50) && !(height % 50)"))
        self.browser.screenshot("size-hidden")
        self.set_level("standard")
        self.open_tab("/two")
        self.browser.wait(size.replace("return [width, height]", "return width == args[0] && height == args[1]"), *before)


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
