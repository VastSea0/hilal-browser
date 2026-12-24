"""The address bar's Boosts button, and Boosts that come with a link."""

import json

from .case import BrowserTest

MANAGER = """
  const { gHilalBoostsManager: manager } = ChromeUtils.importESModule(
    "moz-src:///browser/components/hilal/boosts/HilalBoostsManager.sys.mjs"
  );
"""
DOMAIN = "127.0.0.1"


class BoostsButtonTest(BrowserTest):
    def setUp(self):
        super().setUp()
        self.addCleanup(
            self.browser.js,
            MANAGER + "manager.loadBoostsFromStore(args[0])?.forEach(boost => manager.deleteBoost(boost))",
            DOMAIN,
        )
        self.open_tab("/two")

    def add_boost(self, name, **data):
        return self.browser.js(
            MANAGER
            + """
              const [domain, boostData] = args;
              const boost = manager.createNewBoost(domain);
              Object.assign(boost.boostEntry.boostData, boostData);
              manager.saveBoostToStore(boost);
              return boost.id;
            """,
            DOMAIN,
            {"boostName": name, "changeWasMade": True, **data},
        )

    def active_boost(self):
        return self.browser.js(MANAGER + "return manager.getActiveBoostId(args[0])", DOMAIN)

    def open_panel(self):
        self.browser.click("#hilal-boosts-button")
        self.browser.wait("return document.querySelector('#customizationui-widget-panel')?.state == 'open'")

    def wait_for_editor(self):
        self.browser.wait(
            """
              const editor = Services.wm.getMostRecentWindow(null);
              return editor.location.href.endsWith("hilal-boost-editor.xhtml") && editor.document.readyState == "complete";
            """
        )

    def test_button_is_there_for_web_sites(self):
        visible = "return document.querySelector('#hilal-boosts-button').checkVisibility()"
        self.assertTrue(self.browser.js(visible))
        self.set_prefs({"hilal.boosts.enabled": False})
        self.assertFalse(self.browser.js(visible))
        self.set_prefs({"hilal.boosts.enabled": True})
        self.assertTrue(self.browser.js(visible))
        self.browser.js("gBrowser.selectedTab = gBrowser.addTrustedTab('about:license')")
        self.browser.wait("return !document.querySelector('#hilal-boosts-button').checkVisibility()")

    def test_first_boost_opens_the_editor(self):
        self.browser.click("#hilal-boosts-button")
        self.wait_for_editor()

    def test_panel_turns_boosts_on_and_off(self):
        ids = [self.add_boost("Calm", enableColorBoost=True), self.add_boost("Night", nightOnly=True)]
        self.open_panel()
        self.browser.wait("return document.querySelector('#hilal-boosts-list moz-toggle')?.shadowRoot?.querySelector('button')")
        self.browser.screenshot("boosts-panel")
        for number, boost in enumerate(ids, 1):
            self.browser.click(f"#hilal-boosts-list moz-toggle:nth-of-type({number})", x=80)
            self.assertEqual(self.active_boost(), boost)
            self.assertEqual(
                self.browser.js("return [...document.querySelectorAll('#hilal-boosts-list [pressed]')].map(t => t.value)"),
                [boost],
            )
        self.assertTrue(self.browser.js("return document.querySelector('#hilal-boosts-button').hasAttribute('active')"))
        self.browser.click("#hilal-boosts-list moz-toggle:nth-of-type(2)", x=80)
        self.assertIsNone(self.active_boost())
        self.browser.click("#hilal-boosts-list button")
        self.wait_for_editor()
        self.assertEqual(self.active_boost(), ids[0])


class SharedBoostTest(BrowserTest):
    PATH = "/boost/ABCD-EFGH-JKMN-PQRS"

    def share(self, **shared):
        self.set_prefs({"hilal.share.base-url": self.site.url("")})
        self.site.pages[self.PATH] = "<title>Shared</title>"
        document = {"shared": {"type": "boost", "name": "Calm", "domain": "shared.example", "boostData": {}, **shared}}
        self.site.pages[self.PATH.replace("boost", "api/boosts")] = (
            "application/json",
            json.dumps({"name": "Someone", "data": document}).encode(),
        )

    def test_link_offers_the_boost_instead_of_the_page(self):
        self.share()
        self.browser.js("gBrowser.selectedTab = gBrowser.addTrustedTab(args[0])", self.site.url(self.PATH))
        dialog = "document.querySelector('#window-modal-dialog browser')?.contentDocument"
        self.browser.wait(f"return {dialog}?.location.href.endsWith('hilal-boost-receive.xhtml')")
        self.assertNotIn("Shared", self.browser.js("return gBrowser.tabs.map(tab => tab.label)"))
        self.browser.press("Escape")
        self.browser.wait("return !document.querySelector('#window-modal-dialog').open")

    def test_broken_link_shows_a_message(self):
        self.share(type="something else")
        self.browser.js("gBrowser.selectedTab = gBrowser.addTrustedTab(args[0])", self.site.url(self.PATH))
        self.browser.wait("return document.querySelector('#confirmation-hint')?.state == 'open'")
        self.assertEqual(self.browser.js("return gBrowser.selectedTab.label"), "Shared")
