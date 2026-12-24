"""The first start of a new profile."""

import unittest

from .browser import Browser
from .case import BrowserTest

CHOICES = """
  const { SearchService } = ChromeUtils.importESModule(
    "moz-src:///toolkit/components/search/SearchService.sys.mjs"
  );
  const { HilalTheme } = ChromeUtils.importESModule(
    "moz-src:///browser/components/hilal/HilalTheme.sys.mjs"
  );
  return {
    theme: HilalTheme.mode,
    verticalTabs: Services.prefs.getBoolPref("sidebar.verticalTabs"),
    toolbarInSidebar: Services.prefs.getBoolPref("hilal.toolbar.inSidebar"),
    level: Services.prefs.getStringPref("hilal.privacy.level"),
    engine: (await SearchService.getDefault()).id,
    workspaces: JSON.parse(Services.prefs.getStringPref("hilal.workspaces.data")).map(({ name }) => name),
  };
"""


class WelcomeTest(unittest.TestCase):
    def setUp(self):
        shared = BrowserTest.browser
        # Without the preferences that keep the welcome away from the other tests.
        self.browser = Browser(shared.binary, shared.out, {"remote.prefs.recommended": False})
        del self.browser.prefs["browser.startup.homepage_override.mstone"]
        self.addCleanup(self.browser.kill)
        self.browser.start()
        self.wait_for_step("start")

    def wait_for_step(self, step):
        self.browser.wait(
            """
              const { contentDocument: page, currentURI } = gBrowser;
              return currentURI.spec == "about:welcome" && page.readyState == "complete"
                && page.querySelector("section:not([hidden])")?.id == args[0]
                && !page.activeViewTransition;
            """,
            step,
        )

    def click(self, *targets):
        with self.browser.in_page():
            for target in targets:
                self.browser.click(target)

    def restart(self):
        """The welcome is for the first start only."""
        self.browser.restart()
        self.browser.wait("return gBrowser.selectedTab.label && !gBrowser.selectedTab.hasAttribute('busy')")
        self.assertNotIn(
            "about:welcome", self.browser.js("return gBrowser.tabs.map(tab => tab.linkedBrowser.currentURI.spec)")
        )

    def test_choices(self):
        self.browser.press("Enter")
        self.wait_for_step("look")
        # Everything in one column comes first, and the window shows each look at once.
        toolbar_is_in_sidebar = "return document.getElementById('nav-bar').clientWidth < 400"
        self.browser.wait(toolbar_is_in_sidebar)
        self.click("[value=horizontal]", "[value=dark]")
        self.browser.wait("return gBrowser.tabContainer.getAttribute('orient') == 'horizontal'")
        self.browser.wait("return matchMedia('(prefers-color-scheme: dark)').matches")
        self.click("[value=sidebar]")
        self.browser.wait(toolbar_is_in_sidebar)
        self.click("#next")
        self.wait_for_step("privacy")
        self.click("[value=strict]", "[value=bing]", "#next")
        self.wait_for_step("ready")
        self.click("#back")
        self.wait_for_step("privacy")
        self.click("#next")
        self.wait_for_step("ready")
        self.click("#next")
        self.browser.wait("return gBrowser.currentURI.spec == 'about:home'")
        choices = {
            "theme": "dark",
            "verticalTabs": True,
            "toolbarInSidebar": True,
            "level": "strict",
            "engine": "bing",
            "workspaces": ["Personal", "Work", "Social"],
        }
        self.assertEqual(self.browser.js(CHOICES), choices)
        self.restart()
        self.assertEqual(self.browser.js(CHOICES), choices)

    def test_skip(self):
        before = self.browser.js(CHOICES)
        self.click("#skip")
        self.browser.wait("return gBrowser.currentURI.spec == 'about:home'")
        self.assertEqual(self.browser.js(CHOICES), before)
        self.restart()

    def test_arc_users_can_import_first(self):
        self.browser.js(
            """
              const { MigrationUtils } = ChromeUtils.importESModule(
                "resource:///modules/MigrationUtils.sys.mjs"
              );
              MigrationUtils.migratorExists = () => true;
              MigrationUtils.getMigrator = async () => ({});
              gBrowser.reload();
            """
        )
        self.wait_for_step("start")
        self.click("[type=submit]")
        self.wait_for_step("arc")
        self.click("#arc button")
        self.browser.wait("return gBrowser.contentDocument.getElementById('import').open")
        self.browser.press("Escape")
        self.browser.wait("return !gBrowser.contentDocument.getElementById('import').open")
        self.click("#next")
        self.wait_for_step("look")
