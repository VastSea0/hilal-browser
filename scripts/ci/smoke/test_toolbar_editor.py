""""Customize Toolbar"."""

from .case import BrowserTest

COLUMN = {"hilal.toolbar.inSidebar": True}
TABS_AT_THE_TOP = {"sidebar.verticalTabs": False}


class ToolbarEditorTest(BrowserTest):
    def setUp(self):
        super().setUp()
        self.addCleanup(self.browser.js, "CustomizableUI.reset()")
        self.addCleanup(self.close)

    def open(self):
        self.browser.js(
            """
              const ready = new Promise(resolve =>
                gNavToolbox.addEventListener("customizationready", resolve, { once: true })
              );
              gCustomizeMode.enter();
              await ready;
            """
        )

    def close(self):
        self.browser.js("gCustomizeMode.exit()")
        self.browser.wait("return !CustomizationHandler.isCustomizing() && !CustomizationHandler.isExitingCustomizeMode")

    def show(self, tab):
        self.browser.click(f"[name=hilal-editor-tab][value={tab}]")

    def toolbar(self):
        """The buttons in the toolbar that the user can see, and the springs."""
        return self.browser.js(
            """
              return CustomizableUI.getWidgetIdsInArea("nav-bar")
                .map(id => id.replace(/customizableui-special-(spring)\\d+/, "$1"))
                .filter(id => id != "vertical-spacer");
            """
        )

    def is_in_toolbar(self, id):
        self.browser.wait("return CustomizableUI.getPlacementOfWidget(args[0])?.area == 'nav-bar'", id)

    def is_not_in_toolbar(self, id):
        self.browser.wait("return CustomizableUI.getPlacementOfWidget(args[0])?.area != 'nav-bar'", id)

    def test_buttons_can_be_dragged(self):
        self.need_mouse()
        for prefs in ({}, COLUMN, TABS_AT_THE_TOP):
            with self.subTest(prefs):
                self.set_prefs(prefs)
                self.open()
                self.browser.drag_with_mouse("#wrapper-home-button", "#wrapper-hilal-colors-button", x=-8)
                self.is_in_toolbar("home-button")
                buttons = self.toolbar()
                self.assertEqual(buttons.index("home-button") + 1, buttons.index("hilal-colors-button"))
                self.browser.screenshot("-".join(["toolbar-editor", *prefs]))
                # Below the buttons that are not in use
                self.browser.drag_with_mouse("#wrapper-home-button", "#hilal-editor-extensions")
                self.is_not_in_toolbar("home-button")
                self.close()

    def test_buttons_in_the_column_do_not_run_away_from_the_mouse(self):
        self.need_mouse()
        self.set_prefs(COLUMN)
        self.open()
        places = """
          return [...document.querySelectorAll("#nav-bar-customization-target > toolbarpaletteitem")]
            .filter(item => item.checkVisibility())
            .map(item => [item.id, item.firstElementChild.getBoundingClientRect().x, item.getBoundingClientRect().y]);
        """
        before = self.browser.js(places)
        self.browser.point_with_mouse("#wrapper-home-button")
        self.browser.mouse.press()
        marked = []
        for x in (8, -8, 8, -8):
            self.browser.point_with_mouse("#wrapper-downloads-button", x=x)
            self.browser.mouse.linger()
            marked.append(self.browser.js("return document.querySelector('#nav-bar [dragover]')?.getAttribute('dragover')"))
        during = self.browser.js(places)
        self.browser.screenshot("toolbar-editor-drag")
        self.browser.mouse.release()
        self.assertEqual(marked, ["after", "before", "after", "before"])
        self.assertEqual(during, before)
        self.is_in_toolbar("home-button")

    def test_a_click_adds_and_removes_a_button(self):
        self.open()
        self.browser.click("#wrapper-home-button")
        self.is_in_toolbar("home-button")
        self.browser.hover("#wrapper-home-button")
        self.browser.wait("return document.getElementById('hilal-editor-remove').matches(':popover-open')")
        self.browser.click("#hilal-editor-remove")
        self.is_not_in_toolbar("home-button")
        self.browser.hover("#wrapper-back-button")
        self.assertFalse(
            self.browser.js("return document.getElementById('hilal-editor-remove').matches(':popover-open')"),
            "The button to go back cannot be removed",
        )

    def test_the_keyboard_is_enough(self):
        focused = "return document.activeElement.id"
        self.open()
        self.browser.js("document.getElementById('wrapper-home-button').focus()")
        self.browser.press("Enter")
        self.is_in_toolbar("home-button")
        self.browser.wait("return document.activeElement.closest('#customization-palette')")
        self.browser.js("document.getElementById('wrapper-home-button').focus()")
        before = self.toolbar().index("home-button")
        self.browser.press("Alt+Left")
        self.assertEqual(self.toolbar().index("home-button"), before - 1)
        self.browser.press("Alt+Right")
        self.assertEqual(self.toolbar().index("home-button"), before)
        self.assertEqual(self.browser.js(focused), "wrapper-home-button")
        self.browser.press("Delete")
        self.is_not_in_toolbar("home-button")
        self.browser.wait("return document.activeElement.closest('#nav-bar')")

    def test_ready_made_toolbars(self):
        self.open()
        self.show("layout")
        chosen = "return document.querySelector('[name=hilal-editor-preset]:checked')?.value"
        # It has to follow Firefox's own list.
        self.assertEqual(self.browser.js(chosen), "default")
        default = self.toolbar()
        for preset in ("minimal", "classic", "full"):
            self.browser.click(f"[name=hilal-editor-preset][value={preset}]")
            self.browser.wait(f"return (() => {{ {chosen} }})() == args[0]", preset)
            self.assertNotEqual(self.toolbar(), default)
            self.browser.screenshot(f"toolbar-{preset}")
            self.assertIn("unified-extensions-button", self.toolbar())
        self.browser.click("[name=hilal-editor-preset][value=default]")
        self.assertEqual(sorted(self.toolbar()), sorted(default))

    def test_the_window_changes_while_it_is_edited(self):
        self.open()
        self.show("layout")
        for layout, prefs in (
            ("sidebar", [True, True]),
            ("horizontal", [False, False]),
            ("vertical", [True, False]),
        ):
            self.browser.click(f"[name=hilal-editor-window][value={layout}]")
            self.browser.wait(
                """
                  const read = name => Services.prefs.getBoolPref(name);
                  return read("sidebar.verticalTabs") == args[0] && read("hilal.toolbar.inSidebar") == args[1];
                """,
                *prefs,
            )
            self.browser.wait("return document.getElementById('hilal-editor-done').checkVisibility()")
            self.assertTrue(self.browser.js("return CustomizationHandler.isCustomizing()"))
        self.show("look")
        height = "return document.getElementById('urlbar').getBoundingClientRect().height"
        normal = self.browser.js(height)
        self.browser.click("[name='browser.uidensity'][value='1']")
        self.browser.wait(f"return (() => {{ {height} }})() < args[0]", normal)
        self.browser.click("[name='browser.uidensity'][value='2']")
        self.browser.wait(f"return (() => {{ {height} }})() > args[0]", normal)
        self.browser.click("[name=hilal-editor-address][value=wide]")
        self.assertNotIn("spring", self.toolbar())
        self.browser.wait(
            """
              const [bar, button] = ["urlbar", "hilal-colors-button"].map(id => document.getElementById(id).getBoundingClientRect());
              return button.left - bar.right < 20;
            """
        )
        # On Windows and macOS, one is left to drag the window with.
        self.assertFalse(
            self.browser.js(
                """
                  return [...document.querySelectorAll("#nav-bar toolbarspring")]
                    .some(spring => spring.checkVisibility({ visibilityProperty: true }));
                """
            )
        )
        self.browser.flip('[name="hilal.addressbar.copyLink"]')
        self.browser.wait("return !Services.prefs.getBoolPref('hilal.addressbar.copyLink')")
        self.show("sidebar")
        self.browser.flip("#hilal-editor-tools [value=viewCPMSidebar]")
        self.browser.wait("return Services.prefs.getStringPref('sidebar.main.tools').includes('passwords')")
        self.browser.screenshot("toolbar-editor-sidebar")
        self.browser.click("[name=hilal-editor-side][value=right]")
        self.browser.wait("return document.getElementById('sidebar-container').hasAttribute('sidebar-positionend')")
        # All of it goes back.
        self.browser.click("#hilal-editor-cancel")
        self.browser.wait("return !CustomizationHandler.isCustomizing()")
        self.assertEqual(self.toolbar().count("spring"), 2)
        self.assertEqual(self.browser.js(height), normal)
        self.assertEqual(
            self.browser.js(
                """
                  return ["browser.uidensity", "hilal.addressbar.copyLink", "sidebar.main.tools",
                    "sidebar.position_start"].filter(name => Services.prefs.prefHasUserValue(name));
                """
            ),
            [],
        )

    def test_it_always_starts_with_the_buttons(self):
        toggles = "return document.querySelectorAll('#customization-container moz-toggle').length"
        self.open()
        count = self.browser.js(toggles)
        self.show("sidebar")
        self.browser.click("#hilal-editor-done")
        self.browser.wait("return !CustomizationHandler.isCustomizing()")
        self.open()
        self.assertTrue(self.browser.js("return document.getElementById('hilal-editor-items').checkVisibility()"))
        self.assertEqual(self.browser.js(toggles), count)

    def test_the_defaults_and_back(self):
        self.browser.js("CustomizableUI.addWidgetToArea('home-button', 'nav-bar')")
        self.set_prefs({"hilal.addressbar.boosts": False})
        self.open()
        self.browser.click("#hilal-editor-reset")
        self.browser.wait("return !document.getElementById('hilal-editor-undo').hidden")
        self.browser.wait("return !gCustomizeMode.resetting")
        self.is_not_in_toolbar("home-button")
        self.assertTrue(self.browser.js("return Services.prefs.getBoolPref('hilal.addressbar.boosts')"))
        self.browser.screenshot("toolbar-editor-defaults")
        self.browser.click("#hilal-editor-undo")
        self.is_in_toolbar("home-button")
        self.assertFalse(self.browser.js("return Services.prefs.getBoolPref('hilal.addressbar.boosts')"))
        self.browser.click("#hilal-editor-done")
        self.browser.wait("return !CustomizationHandler.isCustomizing()")
        self.is_in_toolbar("home-button")

    def test_leaving_in_the_middle_of_a_reset(self):
        # Two clicks at the same time left the window in this mode forever.
        self.open()
        self.browser.js("gCustomizeMode.reset(); gCustomizeMode.undoReset(); gCustomizeMode.exit()")
        self.browser.wait("return !CustomizationHandler.isCustomizing()")

    def test_another_tab_ends_it(self):
        self.browser.js("gBrowser.addTrustedTab('about:blank', { inBackground: true })")
        self.open()
        self.browser.click(".tabbrowser-tab:not([selected])")
        self.browser.wait("return !CustomizationHandler.isCustomizing()")
        self.browser.wait("return !document.getElementById('customization-container').checkVisibility()")
        self.assertTrue(self.browser.js("return document.getElementById('tabbrowser-tabbox').checkVisibility({ visibilityProperty: true })"))
