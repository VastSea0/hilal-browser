"""What Hilal adds to the address bar."""

from .case import BrowserTest


class CopyLinkTest(BrowserTest):
    def test_button_copies_the_link(self):
        self.open_tab("/two")
        self.browser.click("#hilal-copy-link-button")
        self.browser.wait("return document.querySelector('#confirmation-hint')?.state == 'open'")
        self.assertEqual(self.browser.js("return navigator.clipboard.readText()"), self.site.url("/two"))


class CommandBarTest(BrowserTest):
    IS_OPEN = "return gURLBar.hasAttribute('hilal-command-bar') && gURLBar.focused"

    def setUp(self):
        super().setUp()
        self.set_prefs({"hilal.newtab.mode": "commandbar"})
        self.open_tab("/long")
        self.count = self.tab_count()

    def tab_count(self):
        return self.browser.js("return gBrowser.tabs.length")

    def open_bar(self):
        self.browser.press("Accel+T")
        self.browser.wait(self.IS_OPEN)

    def assert_closed_without_change(self):
        self.browser.wait("return !gURLBar.hasAttribute('hilal-command-bar') && gURLBar.value.endsWith('/long')")
        self.assertEqual(self.tab_count(), self.count)

    def test_new_tab_shortcut_and_button_open_it_in_the_middle(self):
        for name, open_bar in {
            "shortcut": self.open_bar,
            "button": lambda: self.browser.click("#hilal-new-tab-button"),
        }.items():
            with self.subTest(name):
                open_bar()
                self.browser.wait(self.IS_OPEN)
                self.assertEqual(self.browser.js("return gURLBar.value"), "")
                self.browser.screenshot(f"command-bar-{name}")
                left, right, width = self.browser.js(
                    "const { left, right } = gURLBar.getBoundingClientRect(); return [left, right, innerWidth]"
                )
                self.assertAlmostEqual(left, width - right, delta=1)
                self.browser.press("Escape")
                self.assert_closed_without_change()

    def test_address_opens_in_a_new_tab(self):
        self.open_bar()
        self.browser.type(self.site.url("/two"))
        self.browser.press("Enter")
        self.browser.wait("return gBrowser.selectedTab.label == 'Two'")
        self.assertEqual(self.tab_count(), self.count + 1)
        self.assertFalse(self.browser.js("return gURLBar.hasAttribute('hilal-command-bar')"))
        self.assertTrue(self.browser.js("return gURLBar.value.endsWith('/two')"))

    def test_click_next_to_it_closes_it(self):
        self.open_bar()
        self.browser.type("something")
        self.browser.click("#tabbrowser-tabpanels", y=200)
        self.assert_closed_without_change()

    def test_new_tab_page_opens_without_it(self):
        self.set_prefs({"hilal.newtab.mode": "page"})
        self.browser.press("Accel+T")
        self.browser.wait("return gBrowser.currentURI.spec == 'about:newtab'")
        self.assertFalse(self.browser.js("return gURLBar.hasAttribute('hilal-command-bar')"))


class WorkspaceActionsTest(BrowserTest):
    def search(self, text):
        self.browser.press("Accel+L")
        # The page gets the keys first.
        self.browser.wait("return gURLBar.focused")
        self.browser.type(text)

    def test_name_of_a_workspace_switches_to_it(self):
        workspace = self.browser.js(
            """
              const { HilalWorkspaces } = ChromeUtils.importESModule(
                "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs"
              );
              return HilalWorkspaces.add({ ...HilalWorkspaces.nextLook, name: "Garden plans" });
            """
        )
        self.search("garden")
        button = ".urlbarView-action-btn[data-action^=hilal-workspace]"
        self.browser.wait("return document.querySelector(args[0])?.textContent.includes('Garden plans')", button)
        self.browser.click(button)
        self.browser.wait("return gHilalWorkspaces.active.id == args[0]", workspace)
        self.search("garden")
        self.browser.wait("return gURLBar.view.isOpen")
        self.assertFalse(self.browser.js("return !!document.querySelector(args[0])", button))
