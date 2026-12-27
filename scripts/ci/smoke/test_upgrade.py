"""The first start with a profile from Hilal 0.5.0 or older."""

import json

from .case import NewProfileTest

# With a button of uBlock Origin next to the address bar
TOOLBARS = {
    "placements": {
        "widget-overflow-fixed-list": [],
        "unified-extensions-area": [],
        "nav-bar": [
            "back-button",
            "forward-button",
            "stop-reload-button",
            "customizableui-special-spring1",
            "vertical-spacer",
            "urlbar-container",
            "customizableui-special-spring2",
            "downloads-button",
            "fxa-toolbar-menu-button",
            "reset-pbm-toolbar-button",
            "ublock0_raymondhill_net-browser-action",
            "unified-extensions-button",
        ],
        "toolbar-menubar": ["menubar-items"],
        "TabsToolbar": ["firefox-view-button", "tabbrowser-tabs", "new-tab-button", "alltabs-button"],
        "vertical-tabs": [],
        "PersonalToolbar": ["personal-bookmarks"],
    },
    "seen": ["reset-pbm-toolbar-button", "ublock0_raymondhill_net-browser-action", "developer-button"],
    "dirtyAreaCache": ["unified-extensions-area", "nav-bar", "vertical-tabs"],
    "currentVersion": 24,
    "newElementCount": 2,
}

WORKSPACES = [
    {"id": "default", "name": "Home", "emoji": "\U0001f3e0", "color": "blue", "containerId": 0},
    {"id": "ws-1", "name": "Work", "emoji": "\U0001f4bc", "color": "orange", "containerId": 0},
]


class UpgradeTest(NewProfileTest):
    def start(self, prefs):
        del self.browser.prefs["browser.startup.homepage_override.mstone"]
        prefs = {"hilal.welcome-screen.seen": True, **prefs}
        (self.browser.profile / "prefs.js").write_text(
            "".join(f"user_pref({json.dumps(name)}, {json.dumps(value)});\n" for name, value in prefs.items())
        )
        self.browser.start()
        self.assertEqual(
            self.browser.js("return gBrowser.tabs.map(tab => tab.linkedBrowser.currentURI.spec)"), ["about:home"]
        )

    def test_tabs_at_the_top(self):
        self.start(
            {
                "hilal.tabs.layoutMode": "horizontal",
                "hilal.compact.enabled": True,
                "hilal.compact.hide_toolbox": True,
                "hilal.links.external": "tab",
                "layout.css.prefers-color-scheme.content-override": 0,
            }
        )
        self.assertEqual(self.browser.js("return gBrowser.tabContainer.getAttribute('orient')"), "horizontal")
        self.assertTrue(self.browser.js("return Services.prefs.getBoolPref('hilal.toolbar.autohide')"))
        self.assertEqual(
            self.browser.js("return Services.prefs.getIntPref('browser.link.open_newwindow.override.external')"), 3
        )
        self.browser.wait("return matchMedia('(prefers-color-scheme: dark)').matches")

    def test_everything_in_the_sidebar(self):
        self.start(
            {
                "hilal.tabs.layoutMode": "vertical",
                "hilal.toolbar.position": "sidebar",
                "hilal.sidebar.width": 300,
            }
        )
        self.browser.wait(
            """
              const width = id => Math.round(document.getElementById(id).getBoundingClientRect().width);
              return width("sidebar-container") == 300 && width("nav-bar") <= 300;
            """
        )

    def test_hidden_sidebar(self):
        self.start({"hilal.tabs.layoutMode": "dual", "hilal.compact.enabled": True})
        self.assertEqual(self.browser.js("return gBrowser.tabContainer.getAttribute('orient')"), "vertical")
        self.browser.wait("return !SidebarController.getUIState().launcherVisible")

    def check_toolbars(self, tab_strip):
        """The user's buttons are where they were, and Hilal's are among them."""
        buttons, tabs = self.browser.js("return ['nav-bar', 'TabsToolbar'].map(CustomizableUI.getWidgetIdsInArea)")
        self.assertEqual(
            buttons,
            [
                "sidebar-button",
                "back-button",
                "forward-button",
                "stop-reload-button",
                "customizableui-special-spring1",
                "vertical-spacer",
                "hilal-workspaces-button",
                "urlbar-container",
                "customizableui-special-spring2",
                "hilal-colors-button",
                "downloads-button",
                "fxa-toolbar-menu-button",
                "reset-pbm-toolbar-button",
                "ublock0_raymondhill_net-browser-action",
                "unified-extensions-button",
            ],
        )
        self.assertEqual(tabs, tab_strip)

    def test_own_toolbar(self):
        self.start({"browser.uiCustomization.state": json.dumps(TOOLBARS)})
        self.check_toolbars([])

    def test_own_toolbar_and_tabs_at_the_top(self):
        self.start({"browser.uiCustomization.state": json.dumps(TOOLBARS), "hilal.tabs.layoutMode": "horizontal"})
        self.check_toolbars(["tabbrowser-tabs", "new-tab-button"])

    def test_tracking_protection(self):
        """Old versions kept Firefox from using it."""
        self.start(
            {
                "browser.contentblocking.category": "custom",
                "privacy.firstparty.isolate": True,
                "privacy.trackingprotection.allow_list.baseline.enabled": False,
            }
        )
        self.assertEqual(
            self.browser.js(
                """
                  return [
                    Services.prefs.getStringPref("browser.contentblocking.category"),
                    ...["trackingprotection.enabled", "trackingprotection.allow_list.baseline.enabled", "firstparty.isolate"]
                      .map(name => Services.prefs.getBoolPref(`privacy.${name}`)),
                  ];
                """
            ),
            ["strict", True, True, False],
        )

    def test_workspaces(self):
        self.start({"hilal.workspaces.data": json.dumps(WORKSPACES)})
        workspaces = self.browser.js("return JSON.parse(Services.prefs.getStringPref('hilal.workspaces.data'))")
        self.assertEqual([workspace["name"] for workspace in workspaces], ["Home", "Work"])
        self.assertTrue(all(workspace["shape"] for workspace in workspaces))

    def test_damaged_workspaces(self):
        """What cannot be read must not keep the window from working."""
        damaged = [None, {"id": "a", "name": "A"}, {**WORKSPACES[1], "color": "no color"}]
        self.start({"hilal.workspaces.data": json.dumps(damaged)})
        self.assertEqual(
            self.browser.js(
                """
                  return [...document.querySelectorAll("#hilal-workspaces > .hilal-workspace-emoji")]
                    .map(button => button.tooltipText);
                """
            ),
            ["A", "Work"],
        )

    def test_own_bangs(self):
        bangs = [
            {"trigger": "!story", "search": "https://news.example/find?q={query}", "home": "https://news.example"},
            {"trigger": "old", "search": "not an address"},
        ]
        self.start({"hilal.bangs.custom": json.dumps(bangs)})
        self.browser.wait("return !Services.prefs.prefHasUserValue('hilal.bangs.custom')")
        name, address = self.browser.js(
            """
              const { SearchService } = ChromeUtils.importESModule(
                "moz-src:///toolkit/components/search/SearchService.sys.mjs"
              );
              const engine = await SearchService.getEngineByAlias("!story");
              return [engine.name, engine.getSubmission("red kite").uri.spec];
            """
        )
        self.assertEqual(name, "news.example (!story)")
        self.assertEqual(address, "https://news.example/find?q=red+kite")

    def test_new_tab_page(self):
        self.start({"hilal.newtab.background": "color", "hilal.newtab.background.color": "sand"})
        self.assertEqual(self.browser.js("return Services.prefs.getStringPref('hilal.newtab.background')"), "sand")
