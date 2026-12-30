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
        self.browser.wait("return !gURLBar.hasAttribute('hilal-command-bar') && gURLBar.value.endsWith('/two')")

    def test_click_next_to_it_closes_it(self):
        self.open_bar()
        self.browser.type("something")
        self.browser.click("#tabbrowser-tabpanels", y=200)
        self.assert_closed_without_change()

    def test_it_takes_clicks_when_the_toolbars_are_hidden(self):
        self.set_prefs({"hilal.toolbar.autohide": True})
        self.browser.hover("#tabbrowser-tabbox")
        self.open_bar()
        self.browser.type(self.site.url("/two"))
        self.browser.wait("return gURLBar.view.isOpen && gURLBar.view.getResultAtIndex(0)")
        self.browser.pause()
        self.browser.click(".urlbarView-row")
        self.browser.wait("return gBrowser.selectedTab.label == 'Two'")

    def test_it_fades_in_and_out(self):
        self.set_prefs({"ui.prefersReducedMotion": 0})
        self.open_bar()
        self.browser.type("something")
        self.assertEqual(
            self.browser.js(
                """
                  gURLBar.inputField.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
                  return [gURLBar.getAnimations()[0]?.animationName, gURLBar.focused, gURLBar.value];
                """
            ),
            ["hilal-command-bar-close", False, "something"],
        )
        self.assert_closed_without_change()

    def test_it_can_be_opened_again_while_it_closes(self):
        self.set_prefs({"ui.prefersReducedMotion": 0})
        self.open_bar()
        self.browser.js(
            """
              gURLBar.inputField.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
              document.getElementById("cmd_newNavigatorTab").doCommand();
              await new Promise(resolve => setTimeout(resolve, 400));
            """
        )
        self.assertTrue(self.browser.js(self.IS_OPEN))
        self.assertEqual(self.browser.js("return getComputedStyle(gURLBar).opacity"), "1")

    def test_new_tab_page_opens_without_it(self):
        self.set_prefs({"hilal.newtab.mode": "page"})
        self.browser.press("Accel+T")
        self.browser.wait("return gBrowser.currentURI.spec == 'about:newtab'")
        self.assertFalse(self.browser.js("return gURLBar.hasAttribute('hilal-command-bar')"))


class AddressBarTest(BrowserTest):
    def type(self, text):
        self.browser.press("Accel+L")
        # The page gets the keys first.
        self.browser.wait("return gURLBar.focused")
        self.browser.type(text)


class BangsTest(AddressBarTest):
    def setUp(self):
        super().setUp()
        self.browser.js(
            """
              const { SearchService } = ChromeUtils.importESModule(
                "moz-src:///toolkit/components/search/SearchService.sys.mjs"
              );
              const [url, bangUrl] = args;
              const { USER } = SearchService.CHANGE_REASON;
              const engine = await SearchService.addUserEngine({ name: "Test", url });
              const story = await SearchService.addUserEngine({ name: "Stories", url: bangUrl, alias: "!story" });
              const before = await SearchService.getDefault();
              await SearchService.setDefault(engine, USER);
              window.removeEngines = async () => {
                await SearchService.setDefault(before, USER);
                await SearchService.removeEngine(engine, USER);
                await SearchService.removeEngine(story, USER);
              };
            """,
            self.site.url("/two?words={searchTerms}"),
            self.site.url("/long?words={searchTerms}"),
        )
        self.addCleanup(self.browser.js, "await removeEngines()")

    def rows(self):
        return self.browser.js("return gURLBar.view.visibleResults.map(({ payload }) => [payload.title, payload.url])")

    def test_own_bang_is_the_keyword_of_a_search_engine(self):
        for text, address in {
            "!story red kite": "/long?words=red+kite",
            "red kite !story": "/long?words=red+kite",
            "!important css": "/two?words=%21important+css",
        }.items():
            with self.subTest(text):
                self.open_tab("/")
                self.type(text)
                self.browser.press("Enter")
                self.browser.wait("return gBrowser.currentURI.spec == args[0]", self.site.url(address))

    def test_a_bang_shows_where_it_leads(self):
        search = "https://en.wikipedia.org/wiki/Special:Search?search=red%20kite"
        for text, expected in {
            "!w red kite": ["Wikipedia: red kite", search],
            "red kite !W": ["Wikipedia: red kite", search],
            "!w": ["Wikipedia (!w)", "https://www.wikipedia.org"],
        }.items():
            with self.subTest(text):
                self.type(text)
                self.browser.wait("return gURLBar.view.selectedResult?.payload.url == args[0]", expected[1])
                self.assertEqual(self.rows()[0], expected)

    def test_an_exclamation_mark_lists_the_bangs(self):
        self.type("!")
        self.browser.wait("return gURLBar.view.visibleResults.length > 5")
        self.assertEqual(self.rows()[1][0], "Stories (!story)")
        self.browser.screenshot("bangs")
        self.browser.press("Down")
        self.browser.press("Down")
        self.browser.type("red kite")
        self.browser.wait("return gURLBar.view.selectedResult?.payload.title == 'Google: red kite'")


class WorkspaceActionsTest(AddressBarTest):
    def test_name_of_a_workspace_switches_to_it(self):
        workspace = self.browser.js(
            """
              const { HilalWorkspaces } = ChromeUtils.importESModule(
                "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs"
              );
              return HilalWorkspaces.add({ ...HilalWorkspaces.nextLook, name: "Garden plans" });
            """
        )
        self.type("garden")
        button = ".urlbarView-action-btn[data-action^=hilal-workspace]"
        self.browser.wait("return document.querySelector(args[0])?.textContent.includes('Garden plans')", button)
        self.browser.click(button)
        self.browser.wait("return gHilalWorkspaces.active.id == args[0]", workspace)
        self.type("garden")
        self.browser.wait("return gURLBar.view.isOpen")
        self.assertFalse(self.browser.js("return !!document.querySelector(args[0])", button))
