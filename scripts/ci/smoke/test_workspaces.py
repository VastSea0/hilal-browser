"""Workspaces: their tabs and containers, and the ways to switch, change and delete them."""

from .case import BrowserTest

DIALOG = "document.getElementById('hilal-workspace-dialog')"


class WorkspacesTest(BrowserTest):
    def create(self, name):
        self.browser.click("#hilal-new-workspace-button")
        self.browser.wait(f"return {DIALOG}.open")
        self.browser.type(name)
        self.browser.press("Enter")
        self.wait_for_workspace(name)

    def wait_for_workspace(self, name):
        self.browser.wait("return document.getElementById('hilal-tabs-label').textContent == args[0]", name)

    def names(self):
        return self.browser.js("return [...document.querySelectorAll('#hilal-workspaces > .hilal-workspace-emoji')].map(b => b.tooltipText)")

    def tabs(self):
        """The titles of the tabs that show."""
        return self.browser.js("return gBrowser.visibleTabs.map(tab => tab.label)")

    def selected(self):
        return self.browser.js("return gBrowser.selectedTab.label")

    def button(self, name):
        return f"#hilal-workspaces > [tooltiptext='{name}']"

    def choose(self, workspace, item):
        """Chooses an item from the menu of a workspace."""
        self.browser.click(self.button(workspace), button=2)
        self.browser.wait("return document.getElementById('hilal-workspace-context-menu').state == 'open'")
        self.browser.js(
            """
              const item = document.getElementById(`hilal-context-${args[0]}`);
              if (item.disabled) {
                throw new Error("The item is disabled");
              }
              item.parentNode.activateItem(item);
            """,
            item,
        )

    def test_a_new_workspace_starts_with_a_tab_in_its_own_container(self):
        self.open_tab("/two")
        self.browser.js("gBrowser.selectedBrowser.focus()")
        self.create("Work")
        self.browser.wait("return gBrowser.selectedTab.label == 'New Tab'")
        self.browser.wait("return document.activeElement == gURLBar.inputField")
        self.assertEqual(self.tabs(), ["New Tab"])
        container, own = self.browser.js(
            "return [gBrowser.selectedTab.userContextId, gHilalWorkspaces.active.containerId]"
        )
        self.assertGreater(container, 0)
        self.assertEqual(container, own)

    def test_a_workspace_needs_a_name(self):
        self.browser.click("#hilal-new-workspace-button")
        self.browser.wait(f"return {DIALOG}.open")
        self.browser.press("Enter")
        self.browser.type("  ")
        self.browser.press("Enter")
        self.assertTrue(self.browser.js(f"return {DIALOG}.open"))
        self.browser.type("Work")
        self.browser.press("Enter")
        self.wait_for_workspace("Work")

    def test_a_click_leaves_the_keyboard_in_the_page(self):
        is_in_page = "return document.activeElement == gBrowser.selectedBrowser"
        self.browser.js("gBrowser.selectedBrowser.focus()")
        self.browser.click(self.button("Default"))
        self.assertTrue(self.browser.js(is_in_page))
        self.browser.click("#hilal-new-workspace-button")
        self.browser.wait(f"return {DIALOG}.open")
        self.browser.press("Escape")
        self.browser.wait(is_in_page)

    def test_switching_shows_the_other_tabs_and_selects_the_last_used(self):
        self.open_tab("/")
        self.open_tab("/two")
        self.create("Work")
        self.open_tab("/long")
        self.browser.click(self.button("Default"))
        self.wait_for_workspace("Default")
        self.assertIn("Home", self.tabs())
        self.assertNotIn("Long", self.tabs())
        self.assertEqual(self.selected(), "Two")
        self.browser.click(self.button("Work"))
        self.wait_for_workspace("Work")
        self.assertNotIn("Home", self.tabs())
        self.assertEqual(self.selected(), "Long")

    def test_switching_loads_no_page_again(self):
        self.open_tab("/two")
        self.create("Work")
        self.open_tab("/long")
        self.site.requests.clear()
        for name in ["Default", "Work"] * 3:
            self.browser.press("Accel+Alt+PageDown")
            self.wait_for_workspace(name)
        self.assertEqual(self.site.requests, [])

    def test_keys_switch_between_workspaces(self):
        self.create("Work")
        self.create("Play")
        for keys, name in (
            ("Accel+Alt+PageUp", "Work"),
            ("Accel+Alt+PageUp", "Default"),
            ("Accel+Alt+PageUp", "Play"),
            ("Accel+Alt+PageDown", "Default"),
        ):
            with self.subTest(keys=keys):
                self.browser.press(keys)
                self.wait_for_workspace(name)

    def test_a_swipe_over_the_sidebar_switches_once(self):
        self.create("Work")
        self.create("Play")
        self.browser.click(self.button("Default"))
        # These events happen at once, however long the browser needs to handle one.
        self.browser.js(
            """
              const target = document.getElementById("hilal-tabs-heading");
              const step = { deltaX: 40, bubbles: true, cancelable: true };
              const events = Array.from({ length: 6 }, () => new WheelEvent("wheel", step));
              events.forEach(event => target.dispatchEvent(event));
            """
        )
        self.wait_for_workspace("Work")

    def test_links_stay_in_the_workspace_of_their_page(self):
        self.create("Work")
        self.open_tab("/")
        with self.browser.in_page():
            self.browser.click("#blank")
        self.browser.wait("return gBrowser.selectedTab.label == 'Two'")
        self.assertTrue(
            self.browser.js("return gBrowser.selectedTab.userContextId == gHilalWorkspaces.active.containerId")
        )

    def test_links_from_other_apps_open_in_the_current_workspace_once(self):
        self.create("Work")
        self.site.requests.clear()
        self.browser.js(
            """
              const { nsIBrowserDOMWindow } = Ci;
              window.browserDOMWindow.openURI(
                Services.io.newURI(args[0]),
                null,
                nsIBrowserDOMWindow.OPEN_NEWTAB,
                nsIBrowserDOMWindow.OPEN_EXTERNAL,
                Services.scriptSecurityManager.getSystemPrincipal()
              );
            """,
            self.site.url("/two"),
        )
        self.browser.wait("return gBrowser.selectedTab.label == 'Two'")
        self.wait_for_workspace("Work")
        self.assertTrue(
            self.browser.js("return gBrowser.selectedTab.userContextId == gHilalWorkspaces.active.containerId")
        )
        self.assertEqual(self.site.requests.count("/two"), 1)

    def test_closing_the_last_tab_of_a_workspace_keeps_the_others(self):
        self.open_tab("/two")
        self.create("Work")
        self.browser.press("Accel+W")
        self.browser.wait("return gBrowser.selectedTab.label == 'New Tab' && gBrowser.tabs.length == 3")
        self.wait_for_workspace("Work")
        self.browser.click(self.button("Default"))
        self.assertEqual(self.selected(), "Two")

    def test_closing_duplicate_tabs_leaves_the_other_workspaces_alone(self):
        # Unlike those of the workspaces, Firefox's own containers can be in all of them.
        for _ in range(2):
            self.open_tab("/two", userContextId=1)
        self.create("Work")
        for _ in range(2):
            self.open_tab("/two", userContextId=1)
        self.browser.click(".tabbrowser-tab[selected]", button=2)
        self.browser.wait("return document.getElementById('tabContextMenu').state == 'open'")
        self.browser.js(
            "const item = document.getElementById('context_closeDuplicateTabs'); item.parentNode.activateItem(item)"
        )
        self.browser.wait("return gBrowser.visibleTabs.filter(tab => tab.label == 'Two').length == 1")
        self.assertEqual(self.browser.js("return gBrowser.getAllDuplicateTabsToClose().length"), 0)
        self.browser.click(self.button("Default"))
        self.wait_for_workspace("Default")
        self.assertEqual(self.tabs().count("Two"), 2)

    def test_a_workspace_can_be_changed(self):
        self.create("Work")
        self.choose("Work", "edit")
        self.browser.wait(f"return {DIALOG}.open")
        self.browser.type("Studies")
        self.browser.click("#hilal-workspace-dialog [name=color][value=green]")
        self.browser.click("#hilal-workspace-dialog [name=shape][value=heart]")
        self.browser.click("#hilal-workspace-save")
        self.wait_for_workspace("Studies")
        workspace = self.browser.js("return gHilalWorkspaces.active")
        self.assertEqual((workspace["color"], workspace["shape"]), ("green", "heart"))

    def test_every_shape_has_a_picture(self):
        missing = self.browser.js(
            """
              const { HilalShapes } = ChromeUtils.importESModule(
                "moz-src:///browser/components/hilal/workspaces/HilalShapes.sys.mjs"
              );
              const missing = [];
              for (const shape of HilalShapes.ALL) {
                await fetch(HilalShapes.toImage(shape).slice(5, -2)).catch(() => missing.push(shape));
              }
              return missing;
            """
        )
        self.assertEqual(missing, [])

    def test_a_shape_can_be_drawn(self):
        self.browser.click("#hilal-new-workspace-button")
        self.browser.wait(f"return {DIALOG}.open")
        self.browser.type("Drawn")
        self.browser.click("#hilal-workspace-draw")
        # A line is no shape.
        self.browser.draw("#hilal-workspace-pad > svg", (-40, 0), (40, 0))
        self.assertTrue(self.browser.js("return !!document.querySelector('#hilal-workspace-pad:not([drawn])')"))
        self.browser.draw("#hilal-workspace-pad > svg", (-40, -40), (40, -40), (40, 40), (-40, 40), (-40, -30))
        self.assertTrue(self.browser.js("return !!document.querySelector('#hilal-workspace-pad[drawn]')"))
        self.browser.screenshot("workspace-dialog")
        self.browser.click("#hilal-workspace-save")
        self.wait_for_workspace("Drawn")
        self.assertTrue(self.browser.js("return gHilalWorkspaces.active.shape").startswith("path:"))

    def test_the_dialog_can_be_left_without_changes(self):
        self.browser.click("#hilal-new-workspace-button", count=2)
        self.browser.wait(f"return {DIALOG}.open")
        self.browser.click("#hilal-workspace-name")
        self.browser.type("Work")
        self.browser.click("#hilal-workspace-dialog [command=close]:not([hidden])")
        self.browser.wait(f"return !{DIALOG}.open")
        self.assertEqual(self.names(), ["Default"])

    def test_a_deleted_workspace_leaves_its_tabs_to_another_one(self):
        self.create("Work")
        self.open_tab("/two")
        container = self.browser.js("return gHilalWorkspaces.activeContainerId")
        self.choose("Work", "delete")
        self.assertIn("Work", self.browser.accept_question())
        self.browser.wait("return document.querySelectorAll('#hilal-workspaces > .hilal-workspace-emoji').length == 1")
        self.wait_for_workspace("Default")
        self.browser.wait("return gBrowser.visibleTabs.some(tab => tab.label == 'Two')")
        self.assertFalse(
            self.browser.js(
                """
                  const { ContextualIdentityService } = ChromeUtils.importESModule(
                    "resource://gre/modules/ContextualIdentityService.sys.mjs"
                  );
                  return !!ContextualIdentityService.getPublicIdentityFromId(args[0]);
                """,
                container,
            )
        )

    def test_a_tab_moves_to_another_workspace_by_menu_and_by_mouse(self):
        self.create("Work")
        self.browser.click(self.button("Default"))
        self.open_tab("/two")
        self.browser.js("gBrowser.pinTab(gBrowser.selectedTab)")
        self.open_tab("/long")
        self.choose("Work", "move-tab")
        self.wait_for_workspace("Work")
        self.browser.wait("return gBrowser.selectedTab.label == 'Long'")
        self.browser.click(self.button("Default"))
        self.open_tab("/")
        self.browser.drag(".tabbrowser-tab[selected]", self.button("Work"))
        self.wait_for_workspace("Work")
        self.browser.wait("return gBrowser.visibleTabs.some(tab => tab.label == 'Home')")

    def test_the_last_tab_of_a_workspace_moves_to_a_new_window(self):
        """The window stays for the tabs of the other workspaces."""
        self.open_tab("/two")
        self.create("Work")
        self.browser.js("gBrowser.replaceTabWithWindow(gBrowser.selectedTab)")
        self.browser.wait(
            "return [...Services.wm.getEnumerator('navigator:browser')].filter(win => win.gHilalWorkspaces?.active.name == 'Work').length == 2"
        )
        self.browser.click(self.button("Default"))
        self.wait_for_workspace("Default")
        self.assertIn("Two", self.tabs())

    def test_the_name_of_the_workspace_has_its_menu(self):
        menu = "return document.getElementById(args[0]).state == 'open'"
        # The sidebar remembers what was clicked before.
        for target, name in (
            (".tabbrowser-tab[selected]", "tabContextMenu"),
            ("#hilal-tabs-label", "hilal-workspace-context-menu"),
        ):
            self.browser.click(target, button=2)
            self.browser.wait(menu, name)
            self.assertFalse(self.browser.js(menu, "sidebar-context-menu"))
            self.browser.js("document.getElementById(args[0]).hidePopup()", name)
            self.browser.wait("return document.getElementById(args[0]).state == 'closed'", name)

    def test_a_group_moves_to_another_workspace_by_mouse(self):
        self.open_tab("/two")
        self.browser.js("gBrowser.addTabGroup([gBrowser.selectedTab], { label: 'Trip' })")
        self.open_tab("/")
        self.create("Work")
        self.browser.click(self.button("Default"))
        self.wait_for_workspace("Default")
        self.browser.drag("tab-group .tab-group-label", self.button("Work"))
        self.browser.wait("return !gBrowser.visibleTabs.some(tab => tab.label == 'Two')")
        self.browser.click(self.button("Work"))
        self.browser.wait("return gBrowser.visibleTabs.some(tab => tab.label == 'Two' && tab.group.label == 'Trip')")

    def test_a_closed_tab_comes_back_in_its_workspace(self):
        self.create("Work")
        self.open_tab("/two")
        self.browser.press("Accel+W")
        self.browser.wait("return !gBrowser.tabs.some(tab => tab.label == 'Two')")
        self.browser.click(self.button("Default"))
        self.wait_for_workspace("Default")
        self.browser.press("Accel+Shift+T")
        self.wait_for_workspace("Work")
        self.browser.wait("return gBrowser.selectedTab.label == 'Two'")

    def test_workspaces_change_places(self):
        self.create("Work")
        self.create("Play")
        self.choose("Play", "move-left")
        self.browser.wait("return document.querySelector('#hilal-workspaces > :nth-child(2)').tooltipText == 'Play'")
        self.browser.drag(self.button("Work"), self.button("Default"))
        self.browser.wait("return document.querySelector('#hilal-workspaces > :nth-child(1)').tooltipText == 'Work'")
        self.assertEqual(self.names(), ["Work", "Default", "Play"])

    def test_a_collapsed_group_stays_collapsed(self):
        self.open_tab("/two")
        self.browser.js("gBrowser.addTabGroup([gBrowser.selectedTab], { label: 'Trip' })")
        self.open_tab("/")
        self.browser.js("gBrowser.tabGroups[0].collapsed = true")
        self.create("Work")
        self.browser.click(self.button("Default"))
        self.wait_for_workspace("Default")
        self.assertTrue(self.browser.js("return gBrowser.tabGroups[0].collapsed"))

    def test_a_saved_group_comes_back_with_all_of_its_tabs(self):
        self.open_tab("/two")
        self.browser.js("window.group = gBrowser.addTabGroup([lastTab], { label: 'Trip' })")
        self.open_tab("/long")
        self.browser.js("group.addTabs([lastTab])")
        self.create("Work")
        self.browser.js("await group.saveAndClose()")
        self.browser.click(self.button("Default"))
        self.wait_for_workspace("Default")
        self.browser.js("SessionStore.openSavedTabGroup(SessionStore.savedGroups[0].id, window)")
        self.browser.wait("return ['Two', 'Long'].every(label => gBrowser.visibleTabs.some(tab => tab.label == label))")

    def test_a_saved_group_shows_only_the_tabs_of_the_workspace(self):
        """It has tabs of two workspaces if groups were shared once."""
        self.set_prefs({"hilal.workspaces.groups.public": True})
        self.open_tab("/two")
        self.browser.js("window.other = lastTab")
        self.create("Work")
        self.open_tab("/long")
        self.browser.js(
            """
              const { TabStateFlusher } = ChromeUtils.importESModule(
                "resource:///modules/sessionstore/TabStateFlusher.sys.mjs"
              );
              const group = gBrowser.addTabGroup([lastTab, other]);
              await TabStateFlusher.flushWindow(window);
              await group.saveAndClose();
            """
        )
        self.set_prefs({"hilal.workspaces.groups.public": False})
        self.browser.js("SessionStore.openSavedTabGroup(SessionStore.savedGroups[0].id, window)")
        self.browser.wait("return gBrowser.selectedTab.label == 'Long'")
        self.assertEqual(self.tabs(), ["New Tab", "Long"])

    def test_a_split_view_shows_as_a_whole(self):
        """With shared groups, one half can belong to another workspace."""
        self.set_prefs({"hilal.workspaces.groups.public": True})
        self.open_tab("/two")
        self.browser.js("window.shared = lastTab; gBrowser.addTabGroup([lastTab])")
        self.create("Work")
        self.open_tab("/long")
        self.browser.js("gBrowser.addTabSplitView([shared, lastTab], { insertBefore: lastTab })")
        self.assertEqual(self.tabs(), ["New Tab", "Two", "Long"])
        self.browser.js("lastTab.splitview.unsplitTabs()")
        self.browser.wait("return shared.hidden")
        self.assertEqual(self.tabs(), ["New Tab", "Long"])

    def test_an_unpinned_tab_shows_in_its_own_workspace(self):
        self.open_tab("/two")
        self.browser.js("gBrowser.pinTab(lastTab)")
        self.create("Work")
        self.browser.click("#pinned-tabs-container .tabbrowser-tab")
        self.browser.js("gBrowser.unpinTab(lastTab)")
        self.wait_for_workspace("Default")
        self.assertEqual(self.selected(), "Two")

    def test_pinned_tabs_show_everywhere_or_only_in_their_workspace(self):
        self.open_tab("/two")
        self.browser.js("gBrowser.pinTab(gBrowser.selectedTab)")
        self.create("Work")
        self.assertEqual(self.tabs(), ["Two", "New Tab"])
        self.set_prefs({"hilal.workspaces.pinned.public": False})
        self.browser.wait("return !gBrowser.visibleTabs.some(tab => tab.label == 'Two')")
        self.browser.click(self.button("Default"))
        self.browser.wait("return gBrowser.tabs[0].label == 'Two' && gBrowser.tabs[0].pinned")

    def test_without_workspaces_every_tab_shows(self):
        self.open_tab("/two")
        self.create("Work")
        self.open_tab("/long")
        self.set_prefs({"hilal.workspaces.enabled": False})
        self.browser.wait("return document.getElementById('hilal-workspaces').checkVisibility() == false")
        self.assertLessEqual({"Two", "Long"}, set(self.tabs()))
        self.browser.press("Accel+Alt+PageDown")
        self.assertEqual(self.selected(), "Long")

    def test_every_window_has_its_own_workspace(self):
        self.create("Work")
        self.open_other_window()
        self.assertEqual(self.browser.js("return otherWindow.gHilalWorkspaces.active.name"), "Work")
        self.browser.js("otherWindow.gHilalWorkspaces.switchTo('default')")
        self.assertEqual(self.browser.js("return gHilalWorkspaces.active.name"), "Work")

    def test_a_window_follows_what_comes_from_another_one(self):
        """A page cannot change its container, so its tab stays in its workspace."""
        page = "return gBrowser.selectedBrowser.browsingContext.currentWindowGlobal?.documentTitle == args[0]"
        self.open_other_window()
        self.browser.js(
            """
              const [group, single] = args.map(url => otherWindow.gBrowser.addTrustedTab(url));
              Object.assign(window, { group: otherWindow.gBrowser.addTabGroup([group]), single });
            """,
            self.site.url("/two"),
            self.site.url("/long"),
        )
        self.browser.wait("return ![single, ...group.tabs].some(tab => tab.hasAttribute('busy'))")
        self.create("Work")
        self.browser.js("gBrowser.adoptTab(single, { selectTab: true })")
        self.wait_for_workspace("Default")
        self.browser.wait(page, "Long")
        self.browser.click(self.button("Work"))
        self.wait_for_workspace("Work")
        self.browser.js("gBrowser.adoptTabGroup(group)")
        self.wait_for_workspace("Default")
        self.browser.js("gBrowser.selectedTab = gBrowser.tabGroups[0].tabs[0]")
        self.browser.wait(page, "Two")
