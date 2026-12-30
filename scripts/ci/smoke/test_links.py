"""Peek, and the small window for links from other apps."""

from .case import BrowserTest


class PeekTest(BrowserTest):
    def open_peek(self):
        self.open_tab("/")
        with self.browser.in_page():
            self.browser.click("#link", modifier="Alt")
        self.browser.wait("return gBrowser.selectedTab.label == 'Two' && !gBrowser.selectedTab.hasAttribute('busy')")

    def tabs(self):
        return self.browser.js("return gBrowser.tabs.map(tab => tab.label)")

    def test_alt_click_opens_a_link_in_a_card_over_the_page(self):
        self.open_peek()
        page, card = self.browser.js(
            """
              const [page, card] = gBrowser.selectedTab.splitview.tabs.map(tab =>
                document.getElementById(tab.linkedPanel)
              );
              await Promise.all(card.getAnimations().map(({ finished }) => finished));
              return [page, card].map(panel => panel.getBoundingClientRect().toJSON());
            """
        )
        self.browser.screenshot("peek")
        self.assertGreater(card["left"], page["left"])
        self.assertLess(card["right"], page["right"])
        self.assertGreater(card["width"], page["width"] * 0.7)

    def test_the_menu_of_a_link_opens_it_too(self):
        self.open_tab("/")
        with self.browser.in_page():
            self.browser.click("#link", button=2)
        self.browser.wait("return document.getElementById('contentAreaContextMenu').state == 'open'")
        self.browser.js("const item = document.getElementById('context-hilal-peek'); item.parentNode.activateItem(item)")
        self.browser.wait("return gBrowser.selectedTab.label == 'Two' && !!gBrowser.selectedTab.splitview")

    def test_the_menu_of_a_page_has_no_double_lines(self):
        self.open_tab("/")
        for target in ("#link", "body"):
            with self.subTest(target):
                with self.browser.in_page():
                    self.browser.click(target, button=2)
                self.browser.wait("return document.getElementById('contentAreaContextMenu').state == 'open'")
                names = self.browser.js(
                    """
                      const menu = document.getElementById("contentAreaContextMenu");
                      const names = [...menu.children].filter(item => item.checkVisibility()).map(item => item.localName);
                      menu.hidePopup();
                      return names;
                    """
                )
                self.assertNotIn("menuseparator menuseparator", " ".join(names))

    def test_peek_closes_in_three_ways(self):
        for name, close in {
            "button": lambda: self.browser.click("#hilal-peek-close"),
            "Escape": lambda: self.browser.press("Escape"),
            "page": lambda: self.browser.click(
                "#tabbrowser-tabpanels", x=self.browser.js("return 8 - Math.floor(gBrowser.tabpanels.clientWidth / 2)")
            ),
        }.items():
            with self.subTest(name):
                self.open_peek()
                close()
                self.browser.wait("return gBrowser.selectedTab.label == 'Home' && !gBrowser.selectedTab.splitview")
                self.assertNotIn("Two", self.tabs())
                self.browser.wait("return !document.getElementById('hilal-peek-controls').checkVisibility()")

    def test_peek_becomes_a_tab_or_a_split_view(self):
        self.open_peek()
        self.browser.click("#hilal-peek-expand")
        self.browser.wait("return !gBrowser.selectedTab.splitview")
        self.assertEqual(self.browser.js("return gBrowser.selectedTab.label"), "Two")
        self.open_peek()
        self.browser.click("#hilal-peek-split")
        self.assertEqual(
            self.browser.js("return gBrowser.selectedTab.splitview.tabs.map(tab => tab.label)"), ["Home", "Two"]
        )
        self.assertFalse(self.browser.js("return !!document.querySelector('[hilal-peek]')"))

    def test_peek_does_not_move_the_tab_in_its_folder(self):
        self.open_tab("/")
        parts = """
          const tab = gBrowser.tabGroups[0].tabs[0];
          return [".tab-background", ".tab-label", ".tab-group-line"].map(part =>
            Math.round(tab.querySelector(part).getBoundingClientRect().left)
          );
        """
        self.browser.js("gBrowser.addTabGroup([gBrowser.selectedTab], { label: 'Trip' })")
        before = self.browser.js(parts)
        with self.browser.in_page():
            self.browser.click("#link", modifier="Alt")
        self.browser.wait("return !!gBrowser.selectedTab.splitview")
        self.assertEqual(self.browser.js(parts), before)

    def test_another_tab_closes_peek(self):
        self.open_tab("/long")
        self.open_peek()
        self.browser.click("return gBrowser.tabs.find(tab => tab.label == 'Long')")
        self.browser.wait("return !gBrowser.tabs.some(tab => tab.label == 'Two')")
        self.assertEqual(self.browser.js("return gBrowser.selectedTab.label"), "Long")


class LinksFromOtherAppsTest(BrowserTest):
    def open_link(self, path):
        """Does what Firefox does with a link from another app."""
        self.browser.js(
            """
              const { nsDefaultCommandLineHandler } = ChromeUtils.importESModule(
                "resource:///modules/BrowserContentHandler.sys.mjs"
              );
              const line = Cu.createCommandLine(["-url", args[0]], null, Ci.nsICommandLine.STATE_REMOTE_EXPLICIT);
              new nsDefaultCommandLineHandler().handle(line);
            """,
            self.site.url(path),
        )

    def test_a_link_opens_in_a_small_window_that_can_become_a_tab(self):
        self.open_link("/two")
        size, buttons = self.browser.wait(
            """
              const small = Services.wm.getMostRecentWindow("navigator:browser");
              if (small == window || small.gBrowser?.selectedTab.label != "Two") {
                return null;
              }
              const visible = [...small.document.querySelectorAll("#nav-bar toolbarbutton")].filter(button =>
                button.checkVisibility()
              );
              return [[small.outerWidth, small.outerHeight], visible.map(button => button.id)];
            """
        )
        self.assertIn("hilal-open-as-tab-button", buttons)
        self.assertLess(size[0], self.browser.js("return screen.availWidth"))
        self.browser.js(
            "Services.wm.getMostRecentWindow('navigator:browser').document.getElementById('hilal-open-as-tab-button').click()"
        )
        self.browser.wait("return gBrowser.selectedTab.label == 'Two'")
        self.browser.wait("return [...Services.wm.getEnumerator('navigator:browser')].length == 1")
        self.assertEqual(self.site.requests.count("/two"), 1)

    def test_normal_windows_do_not_get_its_size(self):
        stored = """
          const store = name => Services.xulStore.getValue("chrome://browser/content/browser.xhtml", "main-window", name);
          return ["width", "height", "screenX", "screenY"].map(store);
        """
        before = self.browser.js(stored)
        self.open_link("/two")
        self.browser.wait(
            """
              const small = Services.wm.getMostRecentWindow("navigator:browser");
              return small != window && small.gBrowser?.selectedTab.label == "Two";
            """
        )
        self.assertEqual(self.browser.js(stored), before)

    def test_links_can_open_in_tabs(self):
        self.set_prefs({"browser.link.open_newwindow.override.external": 3})
        self.open_link("/two")
        self.browser.wait("return gBrowser.selectedTab.label == 'Two'")
