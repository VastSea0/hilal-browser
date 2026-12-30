"""Hilal's options in Settings."""

import itertools
import json

from .case import BrowserTest

DIALOG = "document.getElementById('hilal-workspace-dialog')"


class SettingsTest(BrowserTest):
    def open(self, name):
        self.browser.js("openPreferences(args[0])", name)
        self.wait_for_page(name)

    def wait_for_page(self, name):
        self.wait(
            """
              const controls = page?.querySelectorAll(`#mainPrefPane > [data-category=${args[0]}] setting-control`) ?? [];
              return [...controls].some(control => control.checkVisibility());
            """,
            name,
        )

    def page(self, source, *args):
        return self.browser.js("const page = gBrowser.contentDocument;" + source, *args)

    def wait(self, source, *args):
        return self.browser.wait("const page = gBrowser.contentDocument;" + source, *args)

    def click(self, setting, value=None):
        """Clicks a control, or one of its choices."""
        with self.browser.in_page():
            # A new layout of the window moves the page.
            self.browser.pause()
            self.browser.click(
                f"""return (value => {{
                      const control = document.querySelector("#setting-control-{setting} > *");
                      const target = value ? [...control.children].find(choice => choice.value == value) : control;
                      return target.shadowRoot.querySelector("input") ?? target;
                    }})({json.dumps(value)})"""
            )

    def choose(self, setting, value):
        """Makes a choice for which the system opens a list or a window."""
        self.page(
            """
              const [setting, value] = args;
              const { controlEl } = page.getElementById(`setting-control-${setting}`);
              controlEl.value = value;
              controlEl.dispatchEvent(new page.defaultView.Event("change", { bubbles: true }));
            """,
            setting,
            value,
        )

    def wait_for_setting(self, setting, visible=True):
        self.wait(
            "return !!page.getElementById(`setting-control-${args[0]}`)?.checkVisibility() == args[1]", setting, visible
        )

    def wait_for_pref(self, name, value):
        self.addCleanup(self.browser.js, "Services.prefs.clearUserPref(args[0])", name)
        self.browser.wait(
            """
              const { PREF_BOOL, PREF_INT } = Services.prefs;
              const kind = { [PREF_BOOL]: "Bool", [PREF_INT]: "Int" }[Services.prefs.getPrefType(args[0])] ?? "String";
              return Services.prefs[`get${kind}Pref`](args[0]) === args[1];
            """,
            name,
            value,
        )

    def test_every_page_opens_with_all_of_its_texts(self):
        self.open("paneHome")
        names = self.page(
            """
              const buttons = [...page.querySelectorAll("#categories [view]")];
              return buttons.filter(button => button.checkVisibility()).map(button => button.getAttribute("view"));
            """
        )
        self.assertIn("paneWorkspaces", names)
        for name in names:
            with self.subTest(name):
                with self.browser.in_page():
                    self.browser.click(f"#categories [view={name}]")
                self.wait_for_page(name)
                self.wait("return !page.getAnimations().length")
                self.browser.screenshot(f"settings-{name}")
        missing = self.page(
            """
              const elements = [...page.querySelectorAll("[data-l10n-id]")];
              const messages = await page.l10n.formatMessages(elements.map(element => page.l10n.getAttributes(element)));
              return elements.filter((_, index) => !messages[index]).map(element => element.dataset.l10nId);
            """
        )
        self.assertEqual(missing, [])

    def test_search(self):
        for setting, text in {
            "hilalLevel": "hilal-settings-level-extreme",
            "hilalPeek": "hilal-settings-peek",
            "hilalAddWorkspace": "hilal-settings-workspace-add",
        }.items():
            with self.subTest(setting):
                self.open("paneHome")
                label = self.page(
                    """
                      const [{ attributes }] = await page.l10n.formatMessages(args);
                      return attributes.find(({ name }) => name == "label").value;
                    """,
                    text,
                )
                with self.browser.in_page():
                    self.browser.click("#searchInput")
                self.browser.type(label)
                self.wait_for_setting(setting)

    def test_options(self):
        for name, setting, choice, pref, value in [
            ("paneOverview", "hilalLayoutOverview", "sidebar", "hilal.toolbar.inSidebar", True),
            ("paneOverview", "hilalLevelOverview", "strict", "hilal.privacy.level", "strict"),
            ("paneAppearance", "hilalFollowSite", None, "hilal.theme.followSite", True),
            ("paneAppearance", "hilalGlass", "clear", "hilal.glass.mode", "clear"),
            ("paneAppearance", "hilalAutomaticBoosts", "all", "hilal.boosts.auto.mode", "all"),
            ("paneAppearance", "hilalDarkenPages", None, "hilal.boosts.auto.darken", False),
            ("paneAppearance", "hilalIcon", "green", "hilal.icon.color", "green"),
            ("paneAppearance", "hilalIconFollowsAccent", None, "hilal.icon.mode", "auto"),
            ("paneHome", "hilalCommandBar", None, "hilal.newtab.mode", "commandbar"),
            ("panePrivacy", "hilalLevel", "strict", "hilal.privacy.level", "strict"),
            ("paneTabsBrowsing", "hilalLayout", "sidebar", "hilal.toolbar.inSidebar", True),
            ("paneTabsBrowsing", "hilalLayout", "horizontal", "sidebar.verticalTabs", False),
            ("paneTabsBrowsing", "hilalHideToolbar", None, "hilal.toolbar.autohide", True),
            ("paneTabsBrowsing", "hilalDensity", "1", "browser.uidensity", 1),
            ("paneTabsBrowsing", "hilalPeek", None, "hilal.peek.enabled", False),
            ("paneWorkspaces", "hilalSharePinnedTabs", None, "hilal.workspaces.pinned.public", False),
            ("paneWorkspaces", "hilalShareTabGroups", None, "hilal.workspaces.groups.public", True),
        ]:
            with self.subTest(setting, choice=choice):
                self.open(name)
                self.click(setting, choice)
                self.wait_for_pref(pref, value)
        for setting, pref, choice, value in [
            ("hilalLinksFromApps", "browser.link.open_newwindow.override.external", "3", 3),
            ("hilalArchive", "hilal.tabs.archiveAfter", "24h", "24h"),
        ]:
            with self.subTest(setting):
                self.open("paneTabsBrowsing")
                self.choose(setting, choice)
                self.wait_for_pref(pref, value)

    def test_settings_open_with_the_overview(self):
        self.browser.js("openPreferences()")
        self.wait_for_page("paneOverview")
        self.click("hilalOverviewWorkspaces")
        self.wait_for_page("paneWorkspaces")
        self.open("paneOverview")
        self.click("hilalOverviewImport")
        self.wait("return page.getElementById('migrationWizardDialog')?.open")

    def test_the_toolbar_editor_opens_from_settings(self):
        self.open("paneOverview")
        self.click("hilalOverviewToolbar")
        self.browser.wait("return document.documentElement.hasAttribute('customizing')")
        self.browser.js("gCustomizeMode.exit()")
        self.browser.wait("return !document.documentElement.hasAttribute('customizing')")

    def test_rows_are_connected(self):
        """The rows of a group are as wide as each other and 2 px apart; the first and the last one are rounder."""
        self.open("paneTabsBrowsing")
        rows = self.page(
            """
              const group = page.querySelector("setting-group[groupid=browserLayout]");
              const rows = [...group.querySelectorAll("setting-control")].filter(row => row.checkVisibility());
              return rows.map(row => {
                const { left, right, top, bottom } = row.firstElementChild.getBoundingClientRect();
                const { borderTopLeftRadius, borderBottomLeftRadius } = page.defaultView.getComputedStyle(row.firstElementChild);
                return { left, right, top, bottom, start: borderTopLeftRadius, end: borderBottomLeftRadius };
              });
            """
        )
        self.assertGreater(len(rows), 2)
        self.assertEqual(len({(row["left"], row["right"]) for row in rows}), 1, rows)
        for row, following in itertools.pairwise(rows):
            self.assertAlmostEqual(following["top"] - row["bottom"], 2, delta=0.5)
            self.assertEqual((row["end"], following["start"]), ("6px", "6px"))
        self.assertEqual((rows[0]["start"], rows[-1]["end"]), ("20px", "20px"))

    def test_the_link_to_the_keyboard_shortcuts(self):
        self.open("paneAccessibility")
        self.click("hilalShortcuts")
        self.browser.wait("return gBrowser.currentURI.spec == 'about:keyboard' && !gBrowser.selectedTab.hasAttribute('busy')")
        self.browser.screenshot("keyboard-shortcuts")

    def test_providers_of_dns_over_https(self):
        """Firefox only has some to choose from when it knows the country, which Hilal does not look up."""
        self.open("paneDnsOverHttps")
        self.wait(
            """
              const { controlEl } = page.getElementById("setting-control-dohProviderSelect");
              return [...controlEl.children].map(({ label }) => label).join() == "Cloudflare (Default),NextDNS,Custom";
            """
        )

    def test_translation_is_available_and_ai_is_not(self):
        translation = "Services.prefs.setBoolPref('browser.translations.enable', args[0])"
        # Marionette switches it off.
        self.browser.js(translation, True)
        self.addCleanup(self.browser.js, translation, False)
        self.open("paneAi")
        shown = self.page(
            """
              const controls = [...page.querySelectorAll("moz-select[id^=aiControl]")];
              return Object.fromEntries(controls.map(control => [control.id, control.value]));
            """
        )
        self.assertEqual(shown.pop("aiControlTranslationsSelect"), "available")
        self.assertEqual(set(shown.values()), {"blocked"})

    def test_theme_and_accent_color(self):
        self.addCleanup(
            self.browser.js,
            "ChromeUtils.importESModule('moz-src:///browser/components/hilal/HilalTheme.sys.mjs').HilalTheme.setMode('system')",
        )
        self.open("paneAppearance")
        self.click("hilalThemeMode", "dark")
        self.browser.wait("return matchMedia('(prefers-color-scheme: dark)').matches")

        color = "return getComputedStyle(document.documentElement).getPropertyValue('--primary')"
        blue, green = self.page("return [1, 3].map(index => page.querySelectorAll('#hilalAccent > *')[index].value)")
        before = self.browser.js(color)
        self.click("hilalAccent", blue)
        self.browser.wait(f"{color} != args[0]", before)
        self.assertEqual(self.browser.js("return gHilalWorkspaces.active.color"), "blue")

        self.click("hilalAccentMode", "global")
        self.wait_for_pref("hilal.theme.accentMode", "global")
        self.click("hilalAccent", green)
        self.wait_for_pref("hilal.theme.globalAccentColor", green)
        self.assertEqual(self.browser.js("return gHilalWorkspaces.active.color"), "blue")
        self.choose("hilalOwnAccent", "#336699")
        self.wait_for_pref("hilal.theme.globalAccentColor", "#336699")

    def wait_for_workspaces(self, *names):
        self.wait(
            """
              const items = [...page.querySelectorAll("#hilalWorkspaceList > moz-box-item")];
              return items.map(item => item.label).join() == args.join();
            """,
            *names,
        )

    def act(self, position, action):
        with self.browser.in_page():
            self.browser.click(f"#hilalWorkspaceList > :nth-child({position}) [action={action}]")

    def test_workspaces(self):
        self.open("paneWorkspaces")
        self.wait_for_workspaces("Default")
        self.click("hilalAddWorkspace")
        self.browser.wait(f"return {DIALOG}.open")
        self.browser.type("Work")
        self.browser.press("Enter")
        self.wait_for_workspaces("Default", "Work")
        self.assertEqual(self.browser.js("return gHilalWorkspaces.active.name"), "Default")

        self.act(2, "edit")
        self.browser.wait(f"return {DIALOG}.open")
        self.browser.type("Studies")
        self.browser.press("Enter")
        self.wait_for_workspaces("Default", "Studies")

        with self.browser.in_page():
            self.browser.click("#hilalWorkspaceList > :nth-child(2)")
        self.browser.press("Control+Shift+Up")
        self.wait_for_workspaces("Studies", "Default")

        self.act(1, "delete")
        self.assertIn("Studies", self.browser.accept_question())
        self.wait_for_workspaces("Default")

        self.click("hilalWorkspaces")
        self.wait_for_pref("hilal.workspaces.enabled", False)
        self.wait_for_setting("hilalWorkspaceList", visible=False)
