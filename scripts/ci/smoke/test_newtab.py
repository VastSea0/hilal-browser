"""The new tab page, and the settings for it."""

import json

from .case import BrowserTest, NewProfileTest

SITES_PREF = "hilal.newtab.sites"


class NewTabPageTest(BrowserTest):
    def setUp(self):
        super().setUp()
        self.set_prefs({SITES_PREF: json.dumps([{"title": "Two", "url": self.site.url("/two")}])})
        self.open_page()

    def open_page(self, url="about:newtab"):
        self.browser.js("gBrowser.selectedTab = gBrowser.addTrustedTab(args[0])", url)
        self.wait_for_shortcuts(1)

    def page(self, source, *args):
        return self.browser.js("const page = gBrowser.contentDocument;" + source, *args)

    def wait(self, source, *args):
        self.browser.wait("const page = gBrowser.contentDocument;" + source, *args)

    def wait_for_shortcuts(self, count):
        self.wait("return page?.querySelectorAll('#shortcuts > li').length == args[0] + 1", count)

    def click(self, *targets):
        with self.browser.in_page():
            for target in targets:
                self.browser.click(target)

    def test_field_opens_addresses_and_searches(self):
        for text, address in {
            self.site.url("/two").removeprefix("http://"): self.site.url("/two"),
            "!gh hilal": "https://github.com/search?q=hilal",
        }.items():
            with self.subTest(text):
                self.open_page()
                self.click("#search input")
                self.browser.type(text)
                self.browser.press("Enter")
                self.browser.wait("return gBrowser.currentURI.spec.startsWith(args[0])", address)

    def test_buttons(self):
        self.click("#bookmarks")
        self.browser.wait("return SidebarController.isOpen && SidebarController.currentID == 'viewBookmarksSidebar'")
        self.click("#history")
        self.browser.wait("return SidebarController.isOpen && SidebarController.currentID == 'viewHistorySidebar'")
        self.browser.js("SidebarController.hide()")
        self.click("#downloads")
        self.browser.wait("return Services.wm.getMostRecentWindow('Places:Organizer')?.document.readyState == 'complete'")
        self.click("#settings")
        self.browser.wait("return gBrowser.currentURI.spec == 'about:preferences'")

    def test_shortcuts_are_the_same_everywhere(self):
        self.click("#add button")
        self.browser.type("Long")
        self.browser.press("Tab")
        self.browser.type(self.site.url("/long"))
        self.browser.screenshot("newtab-add-shortcut")
        self.browser.press("Enter")
        self.wait_for_shortcuts(2)

        self.browser.js("gBrowser.selectedTab = gBrowser.addTrustedTab('about:home')")
        self.wait_for_shortcuts(2)
        with self.browser.in_page():
            self.browser.hover("#shortcuts > li:first-child")
            self.browser.click("#shortcuts > li:first-child > button")
        self.wait("return page.activeElement.value == 'Two'")
        self.click("#remove")
        self.wait_for_shortcuts(1)
        self.click("#shortcuts > li:first-child a")
        self.browser.wait("return gBrowser.selectedTab.label == 'Long'")

    def test_double_clicks_count_once(self):
        self.set_prefs({SITES_PREF: json.dumps([{"title": "Slow", "url": self.site.url("/slow")}] * 5)})
        self.wait_for_shortcuts(5)
        with self.browser.in_page():
            # Next to where the dialog opens
            self.browser.click("#add button", count=2)
        self.browser.pause()
        self.wait("return page.querySelector('#editor').open")
        self.browser.press("Escape")
        self.wait("return !page.querySelector('#editor').checkVisibility()")
        with self.browser.in_page():
            self.browser.click("#shortcuts a", count=2)
        self.browser.wait("return gBrowser.selectedTab.label == 'Slow'")
        self.assertEqual(self.site.requests.count("/slow"), 1)

    def test_back_returns_to_it(self):
        self.click("#shortcuts a")
        self.browser.wait("return gBrowser.selectedTab.label == 'Two'")
        self.browser.click("#back-button")
        self.browser.wait("return gBrowser.currentURI.spec == 'about:newtab' && gURLBar.value == ''")
        self.wait_for_shortcuts(1)
        self.browser.click("#forward-button")
        self.browser.wait("return gBrowser.selectedTab.label == 'Two'")

    def test_it_belongs_to_the_window_that_its_tab_moves_to(self):
        self.open_other_window()
        hues = self.browser.js(
            """
              const { HilalWorkspaces } = ChromeUtils.importESModule(
                "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs"
              );
              const tab = gBrowser.selectedTab;
              otherWindow.gHilalWorkspaces.switchTo(
                HilalWorkspaces.add({ ...HilalWorkspaces.nextLook, name: "Work" })
              );
              // The other window would follow a normal tab to its workspace.
              gBrowser.pinTab(tab);
              otherWindow.gBrowser.adoptTab(tab, { tabIndex: 0, selectTab: true });
              return [document, otherWindow.document, otherWindow.gBrowser.contentDocument].map(
                ({ documentElement }) => documentElement.style.getPropertyValue("--hilal-hue")
              );
            """
        )
        self.assertNotEqual(hues[0], hues[1])
        self.assertEqual(hues[1], hues[2])
        address = self.site.url("/two")
        self.browser.js(
            """
              const form = otherWindow.gBrowser.contentDocument.getElementById("search");
              form.elements[0].value = args[0];
              form.requestSubmit();
            """,
            address,
        )
        self.browser.wait("return otherWindow.gBrowser.currentURI.spec == args[0]", address)

    def test_middle_click_opens_a_shortcut_in_the_background(self):
        with self.browser.in_page():
            self.browser.click("#shortcuts a", button=1)
        self.browser.wait("return gBrowser.tabs.at(-1).label == 'Two' && !gBrowser.tabs.at(-1).selected")

    def open_sheet(self):
        self.click("#customize")
        self.wait("return page.getElementById('sheet').open && !page.getAnimations({ subtree: true }).length")

    def test_customize(self):
        self.browser.screenshot("newtab")
        self.open_sheet()
        self.click("[name='hilal.newtab.chips']", "[value=sage]", "label:has([value='12'])")
        self.wait("return page.getElementById('period').textContent")
        self.wait("return page.defaultView.getComputedStyle(page.querySelector('nav')).display == 'none'")
        self.browser.wait("return Services.prefs.getStringPref('hilal.newtab.background') == 'sage'")
        self.browser.screenshot("newtab-customize")
        self.click("#defaults")
        self.wait("return page.querySelector('[value=none]').checked")
        self.wait("return page.defaultView.getComputedStyle(page.querySelector('nav')).display == 'flex'")
        self.assertTrue(self.page("return page.querySelector('[name=\"hilal.newtab.chips\"]').pressed"))
        self.browser.press("Escape")
        self.wait("return !page.getElementById('sheet').open")

    def test_background_image(self):
        self.open_sheet()
        # The window of the system in which the user chooses a file is out of reach.
        self.page(
            """
              const { OffscreenCanvas, DataTransfer, File, Event } = page.defaultView;
              const canvas = new OffscreenCanvas(3000, 600);
              const context = canvas.getContext("2d");
              context.fillStyle = "#2040c0";
              context.fillRect(0, 0, 3000, 600);
              const blob = await canvas.convertToBlob();
              const field = page.querySelector("[type=file]");
              const files = new DataTransfer();
              files.items.add(new File([blob], "blue.png", { type: blob.type }));
              field.files = files.files;
              field.dispatchEvent(new Event("input", { bubbles: true }));
            """
        )
        self.wait("return page.querySelector('[value=image]').checked")
        address, width = self.page(
            """
              const image = new page.defaultView.Image();
              image.src = page.defaultView.getComputedStyle(page.body).backgroundImage.slice(5, -2);
              await image.decode();
              return [image.src, image.naturalWidth];
            """
        )
        self.assertIn("/hilal-newtab/background-", address)
        self.assertEqual(width, 2560)
        self.browser.screenshot("newtab-image")

        # The picture's color becomes the workspace's.
        self.click("#image-colors input")
        self.browser.wait("return JSON.parse(Services.prefs.getStringPref('hilal.workspaces.data'))[0]?.color == '#2040c0'")
        self.click("#defaults")
        self.browser.wait("return !(await IOUtils.exists(PathUtils.join(PathUtils.profileDir, 'hilal-newtab')))")

    def test_nothing_moves_while_nothing_happens(self):
        self.wait("return !page.getAnimations({ subtree: true }).length")

    def test_clock_in_languages_written_from_the_right(self):
        hour, minute = self.page(
            """
              page.documentElement.dir = "rtl";
              return ["hour", "minute"].map(id => page.getElementById(id).getBoundingClientRect().x);
            """
        )
        self.assertLess(hour, minute)

    def test_new_tabs_can_be_blank(self):
        self.set_prefs({"browser.newtabpage.enabled": False})
        self.browser.press("Accel+T")
        self.wait("return page?.documentURI == 'about:newtab' && !page.getElementById('clock')")


class HomeSettingsTest(NewProfileTest):
    def test_home_page_and_link_to_the_page(self):
        self.browser.start()
        self.browser.js("gBrowser.selectedTab = gBrowser.addTrustedTab('about:preferences#home')")
        choice = """
          const page = gBrowser.contentDocument;
          const field = page.querySelector("setting-group[groupid=homepage]")
            ?.querySelector("setting-control#setting-control-homepageNewWindows moz-select");
        """
        self.browser.wait(choice + "return field?.value == 'home'")
        self.browser.screenshot("settings-home")
        self.assertEqual(
            self.browser.js(
                """
                  const { AboutNewTab } = ChromeUtils.importESModule("resource:///modules/AboutNewTab.sys.mjs");
                  return [...AboutNewTab.activityStream.store.feeds.keys()].sort();
                """
            ),
            ["feeds.prefs", "feeds.system.topsites"],
        )
        with self.browser.in_page():
            self.browser.click("setting-group[groupid=home] moz-box-link")
        self.browser.wait(
            """
              const { contentDocument: page, currentURI } = gBrowser;
              return currentURI.spec == "about:home" && page.getElementById("sheet")?.open;
            """
        )
