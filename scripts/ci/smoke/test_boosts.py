"""Boosts: what the user changed about the look of a site."""

import json
import struct

from .browser import wait_for
from .case import BrowserTest, NewProfileTest

BOOSTS = """
  const { HilalBoosts } = ChromeUtils.importESModule(
    "moz-src:///browser/components/hilal/boosts/HilalBoosts.sys.mjs"
  );
  await HilalBoosts.ready;
"""
DOMAIN = "127.0.0.1"
CARD = ".hilal-boost-editor"
NAME = f"{CARD} [name=boostName]"

RED_PIXEL = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC"

# Things to boost, 100 pixels wide and high
PAGE = f"""<title>Garden</title>
  <style>
    body {{ margin: 0; background: white; font: 16px serif }}
    body > * {{ position: absolute; top: 0; width: 100px; height: 100px }}
    .bed {{ top: 200px; height: 50px; background: yellow }}
  </style>
  <div id=red style="left: 100px; background: red"></div>
  <img style="left: 200px" src="data:image/png;base64,{RED_PIXEL}">
  <img style="left: 300px" src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'><rect width='100%25' height='100%25' fill='red'/></svg>">
  <a id=link href=/two style="left: 0; top: 100px">A link</a>
  <iframe style="left: 100px; top: 100px" srcdoc="An advertisement"></iframe>
  <div class=bed style="left: 0">Tulips</div>
  <div class=bed style="left: 100px">Roses</div>
  <div class=bed style="left: 200px">Daisies</div>"""

# Which fonts work in a document
USABLE_FONTS = """
  const text = document.createElement("span");
  text.textContent = "Tulips";
  document.body.append(text);
  const range = document.createRange();
  range.selectNode(text);
  const usable = args[0].filter(name => {
    text.style.fontFamily = `"${name}"`;
    return InspectorUtils.getUsedFontFaces(range)[0].CSSFamilyName == name;
  });
  text.remove();
  return usable;
"""


class BoostTest(BrowserTest):
    def setUp(self):
        super().setUp()
        self.addCleanup(
            self.browser.js,
            BOOSTS + "HilalBoosts.list(args[0]).forEach(({ id }) => HilalBoosts.remove(args[0], id))",
            DOMAIN,
        )
        self.site.pages["/garden"] = PAGE
        self.open_tab("/garden")

    def add_boost(self, name="Calm", **values):
        values["boostName"] = name
        return self.browser.js(BOOSTS + "return HilalBoosts.add(args[0], args[1])", DOMAIN, values)

    def boost(self):
        """The Boost that the site uses."""
        return self.browser.js(BOOSTS + "return HilalBoosts.active(args[0])", DOMAIN)

    def wait_for_boost(self, condition):
        script = f"const boost = HilalBoosts.active(args[0]); return boost && ({condition}) && boost"
        return self.browser.wait(BOOSTS + script, DOMAIN)

    def open_editor(self):
        self.browser.click("#hilal-boosts-button")
        self.wait_for_editor()

    def open_panel(self):
        self.browser.click("#hilal-boosts-button")
        self.browser.wait("return document.querySelector('#customizationui-widget-panel')?.state == 'open'")

    def open_editor_of(self, name):
        self.open_panel()
        toggles = "[...document.querySelectorAll('#hilal-boosts-list moz-toggle')]"
        self.browser.click(f"return {toggles}.find(toggle => toggle.label == '{name}').nextElementSibling")
        self.wait_for_editor()

    def choose_in_menu(self, value):
        self.browser.click(f"{CARD} [value=menu]")
        self.browser.wait(f"return document.querySelector('{CARD} menupopup').state == 'open'")
        self.browser.js(
            "const item = document.querySelector(args[0]); item.parentNode.activateItem(item)",
            f"{CARD} menuitem[value={value}]",
        )

    def wait_for_hint(self, message):
        self.browser.wait("return document.querySelector('#confirmation-hint')?.state == 'open'")
        text = "return document.querySelector('#confirmation-hint-message').dataset.l10nId"
        self.assertEqual(self.browser.js(text), message)

    def wait_for_editor(self):
        self.browser.wait(f"return document.querySelector('{CARD}')?.getAnimations().length == 0")

    def is_visible(self, selector):
        with self.browser.in_page():
            return self.browser.js("return document.querySelector(args[0]).checkVisibility()", selector)

    def wait_for_page(self, script):
        with self.browser.in_page():
            return self.browser.wait(script)

    def color_of_page(self, x, y):
        left, top = self.browser.js(
            "const { x, y } = gBrowser.selectedBrowser.getBoundingClientRect(); return [x, y]"
        )
        return self.browser.color_at(left + x, top + y)[:3]


class BoostsButtonTest(BoostTest):
    def test_button_is_there_for_web_sites(self):
        visible = "return document.querySelector('#hilal-boosts-button').checkVisibility()"
        self.assertTrue(self.browser.js(visible))
        self.set_prefs({"hilal.boosts.enabled": False})
        self.assertFalse(self.browser.js(visible))
        self.set_prefs({"hilal.boosts.enabled": True})
        self.assertTrue(self.browser.js(visible))
        self.browser.js("gBrowser.selectedTab = gBrowser.addTrustedTab('about:license')")
        self.browser.wait("return !document.querySelector('#hilal-boosts-button').checkVisibility()")

    def test_double_click_opens_one_editor(self):
        self.browser.js(
            "const button = document.querySelector('#hilal-boosts-button'); button.click(); button.click()"
        )
        self.wait_for_editor()
        self.browser.click(f"{CARD} [value=close]")
        self.browser.wait(f"return !document.querySelector('{CARD}')")

    def test_panel_turns_boosts_on_and_off(self):
        calm = self.add_boost("Calm", enableColorBoost=True)
        night = self.add_boost("Night", nightOnly=True)
        self.open_panel()
        self.browser.screenshot("boosts-panel")
        for number, boost in enumerate([calm, night], 1):
            self.browser.flip(f"#hilal-boosts-list moz-toggle:nth-of-type({number})")
            self.assertEqual(self.boost()["id"], boost)
            pressed = "return [...document.querySelectorAll('#hilal-boosts-list [pressed]')]"
            self.assertEqual(self.browser.js(f"{pressed}.map(toggle => toggle.value)"), [boost])
        active = "return document.querySelector('#hilal-boosts-button').hasAttribute('active')"
        self.assertTrue(self.browser.js(active))
        self.browser.flip("#hilal-boosts-list moz-toggle:nth-of-type(2)")
        self.assertIsNone(self.boost())
        self.browser.click("#hilal-boosts-list button")
        self.wait_for_editor()
        self.assertEqual(self.boost()["id"], calm)

    def test_panel_closes_when_the_site_changes(self):
        self.add_boost()
        self.open_panel()
        with self.browser.in_page():
            self.browser.js("location.href = args[0]", self.site.url(host="localhost"))
        self.browser.wait("return document.querySelector('#customizationui-widget-panel')?.state != 'open'")


class BoostLookTest(BoostTest):
    def test_page_that_comes_back(self):
        """A page that is left gets the last change of its Boost when it comes back."""
        style = "getComputedStyle(document.querySelector('#link')).textTransform"
        boost = self.add_boost(textCaseOverride="uppercase")
        self.wait_for_page(f"return {style} == 'uppercase'")
        with self.browser.in_page():
            self.browser.js("window.isOld = true")
        self.browser.js("window.left = gBrowser.selectedBrowser.browsingContext.currentWindowGlobal")
        with self.browser.in_page():
            self.browser.click("#link")
        self.browser.wait("return gBrowser.contentTitle == 'Two'")
        self.browser.js(
            BOOSTS + "HilalBoosts.change(args[0], args[1], args[2]); left.getActor('HilalBoosts').update()",
            DOMAIN,
            boost,
            {"textCaseOverride": "lowercase"},
        )
        self.browser.js("gBrowser.goBack()")
        self.browser.wait("return gBrowser.contentTitle == 'Garden'")
        self.wait_for_page(f"return {style} == 'lowercase'")
        with self.browser.in_page():
            self.assertTrue(self.browser.js("return window.isOld"), "The page has loaded again")

    def test_colors(self):
        self.assertEqual(self.color_of_page(50, 50), [255, 255, 255])
        self.add_boost(
            enableColorBoost=True,
            dotAngleDeg=120,
            secondaryDotAngleDegDelta=0,
            saturation=0,
            contrast=0,
        )
        for x in (50, 150, 350):
            red, green, blue = self.color_of_page(x, 50)
            self.assertGreater(green, red + 30, f"The color at {x}")
            self.assertGreater(green, blue + 30, f"The color at {x}")
        self.assertEqual(self.color_of_page(250, 50), [255, 0, 0], "The picture has changed")
        with self.browser.in_page():
            color = self.browser.js(
                "return getComputedStyle(document.querySelector('#red')).backgroundColor"
            )
        self.assertEqual(color, "rgb(255, 0, 0)", "The page notices")

    def test_smart_invert(self):
        self.add_boost(smartInvert=True)
        self.assertLess(max(self.color_of_page(50, 50)), 60)
        self.assertEqual(self.color_of_page(250, 50), [255, 0, 0], "The picture has changed")

    def test_only_in_dark_mode(self):
        self.add_boost(nightOnly=True, customCSS="#link { display: none }")
        self.assertTrue(self.is_visible("#link"))
        self.set_prefs({"ui.systemUsesDarkTheme": 1})
        self.wait_for_page("return !document.querySelector('#link').checkVisibility()")

    def test_turning_boosts_off_covers_open_pages(self):
        self.add_boost(sizeOverride=1.5, customCSS="#link { display: none }")
        self.wait_for_page("return !document.querySelector('#link').checkVisibility()")
        self.browser.wait("return ZoomManager.zoom == 1.5")
        self.set_prefs({"hilal.boosts.enabled": False})
        self.wait_for_page("return document.querySelector('#link').checkVisibility()")
        self.browser.wait("return ZoomManager.zoom == 1")
        self.set_prefs({"hilal.boosts.enabled": True})
        self.wait_for_page("return !document.querySelector('#link').checkVisibility()")
        self.browser.wait("return ZoomManager.zoom == 1.5")

    def test_new_pages_look_boosted_from_the_start(self):
        self.add_boost(customCSS="#link { display: none }")
        look = "document.title = document.querySelector('#link').checkVisibility()"
        self.site.pages["/garden"] = f"{PAGE}<script>{look}</script>"
        self.browser.js("gBrowser.reload()")
        self.browser.wait("return gBrowser.contentTitle == 'false'")


BEDS = "[...document.querySelectorAll('.bed')]"


class BoostEditorTest(BoostTest):
    def test_first_change_makes_a_boost(self):
        self.open_editor()
        self.assertIsNone(self.boost())
        self.browser.draw(f"{CARD} .wheel", (0, -20), (30, -20), (40, 0))
        boost = self.wait_for_boost("boost.enableColorBoost")
        # The middle of the wheel can lie between two pixels.
        self.assertAlmostEqual(boost["dotAngleDeg"], 90, delta=1)
        self.assertLess(boost["saturation"], 0.3)
        self.browser.press("Right")
        # The keys turn it to multiples of five.
        self.wait_for_boost("boost.dotAngleDeg == 95")
        self.browser.screenshot("boost-editor")

        self.browser.click(NAME)
        self.browser.press("Accel+A")
        self.browser.type("Sun")
        self.wait_for_boost("boost.boostName == 'Sun'")
        self.browser.press("Escape")
        self.browser.wait(f"return !document.querySelector('{CARD}')")
        self.assertTrue(self.browser.js("return document.activeElement == gBrowser.selectedBrowser"))

    def test_text(self):
        style = "return getComputedStyle(document.querySelector('#link'))"
        self.open_editor()
        self.browser.click(f"{CARD} .hilal-segments > :nth-child(3)")
        self.wait_for_page(f"{style}.textTransform == 'uppercase'")
        self.browser.js("document.querySelector(args[0]).focus()", f"{CARD} select")
        self.browser.type("mono")
        self.wait_for_page(f"{style}.fontFamily == 'monospace'")
        self.browser.js("document.querySelector(args[0]).focus()", f"{CARD} [name=sizeOverride]")
        self.browser.press("Right", "Right")
        self.browser.wait("return ZoomManager.zoom.toFixed(2) == '1.10'")
        self.choose_in_menu("reset")
        self.browser.wait("return ZoomManager.zoom == 1")
        self.wait_for_page(f"{style}.textTransform == 'none'")

    def usable_fonts(self, fonts):
        with self.browser.in_page():
            return self.browser.js(USABLE_FONTS, fonts, sandbox="system")

    def test_font_of_the_user(self):
        """Firefox hides fonts from pages that do not come with the system."""
        fonts = self.browser.js("""
          const enumerator = Cc["@mozilla.org/gfx/fontenumerator;1"];
          return enumerator.getService(Ci.nsIFontEnumerator).EnumerateAllFontsAsync();
        """)
        fonts = self.browser.js(USABLE_FONTS, fonts)
        hidden = sorted(set(fonts) - set(self.usable_fonts(fonts)))
        if not hidden:
            self.skipTest("Every font here comes with the system")
        [font, *_] = hidden
        boost = self.add_boost(fontFamily=font)
        has_font = "getComputedStyle(document.querySelector('#link')).fontFamily.includes('sans-serif')"
        self.wait_for_page(f"return {has_font}")
        self.assertEqual(self.usable_fonts([font]), [font])
        self.browser.screenshot("boost-font")
        self.open_tab("/garden")
        self.assertEqual(self.usable_fonts([font]), [font])

        self.browser.js(BOOSTS + "HilalBoosts.remove(args[0], args[1])", DOMAIN, boost)
        self.wait_for_page(f"return !{has_font}")
        self.assertEqual(self.usable_fonts([font]), [])

    def pick(self, name):
        button = f"{CARD} .{name} [value=pick]"
        self.browser.click(button)
        self.browser.wait(f"return document.querySelector('{button}').ariaPressed == 'true'")
        # The page has got the question.
        with self.browser.in_page():
            self.browser.wait("return getComputedStyle(document.body).cursor == 'crosshair'")

    def test_zap(self):
        self.open_editor()
        self.pick("zap")
        with self.browser.in_page():
            self.browser.click("iframe")
            self.browser.wait("return !document.querySelector('iframe').checkVisibility()")
            self.browser.wait("return getComputedStyle(document.body).cursor == 'crosshair'")
            self.browser.click(".bed", modifier="Shift")
            self.browser.wait(f"return !({BEDS}.some(bed => bed.checkVisibility()))")
            self.browser.wait("return getComputedStyle(document.body).cursor == 'crosshair'")
            self.browser.click("#link")
            self.browser.wait("return !document.querySelector('#link').checkVisibility()")
        self.browser.press("Escape")
        self.browser.wait(f"return document.querySelector('{CARD} .zap [value=pick]').ariaPressed == 'false'")
        self.assertEqual(self.browser.js("return gBrowser.contentTitle"), "Garden", "The link was followed")
        self.assertEqual(self.boost()["zapSelectors"], ["body > iframe:nth-child(5)", "div.bed", "#link"])
        self.browser.screenshot("boost-zap")

        # While the pointer is on a button in the list, the page shows what it stands for.
        self.browser.hover(f"{CARD} .zap .picked > :nth-child(3)")
        self.wait_for_page("return document.querySelector('#link').checkVisibility()")
        self.browser.hover(f"{CARD} .site")
        self.wait_for_page("return !document.querySelector('#link').checkVisibility()")
        self.browser.click(f"{CARD} .zap .picked > :nth-child(2)")
        self.wait_for_page("return document.querySelector('.bed').checkVisibility()")
        self.assertEqual(self.boost()["zapSelectors"], ["body > iframe:nth-child(5)", "#link"])

    def test_focus(self):
        self.open_editor()
        self.pick("focus")
        with self.browser.in_page():
            self.browser.click(".bed")
            self.browser.wait("return !document.querySelector('#link').checkVisibility()")
            beds = self.browser.js(f"return {BEDS}.map(bed => bed.checkVisibility())")
            self.assertEqual(beds, [True, False, False])
        self.browser.screenshot("boost-focus")
        self.browser.click(f"{CARD} .focus .picked > button")
        self.wait_for_page("return document.querySelector('#link').checkVisibility()")

    def test_style_sheet(self):
        self.open_editor()
        self.browser.click(f"{CARD} [value=code]")
        self.browser.wait(f"return document.activeElement == document.querySelector('{CARD} iframe')")
        self.browser.type("a { visibility: hidden }")
        self.wait_for_page(
            "return getComputedStyle(document.querySelector('#link')).visibility == 'hidden'"
        )
        self.browser.screenshot("boost-code")

    def test_card_closes_when_the_tab_leaves_the_site(self):
        load = """
          gBrowser.selectedBrowser.loadURI(Services.io.newURI(args[0]), {
            triggeringPrincipal: document.nodePrincipal,
          });
        """
        self.open_editor()
        self.browser.js(load, self.site.url("/two"))
        self.browser.wait("return gBrowser.contentTitle == 'Two'")
        self.assertTrue(self.browser.js(f"return !!document.querySelector('{CARD}')"))
        self.browser.js(load, self.site.url("/two", "localhost"))
        self.browser.wait(f"return !document.querySelector('{CARD}')")

    def test_delete(self):
        self.add_boost("Calm")
        self.open_editor_of("Calm")
        self.choose_in_menu("delete")
        self.assertIn("Calm", self.browser.accept_question())
        self.browser.wait(f"return !document.querySelector('{CARD}')")
        self.assertIsNone(self.boost())


class BoostFileTest(BoostTest):
    def setUp(self):
        super().setUp()
        self.file = self.browser.profile / "Boost.json"
        self.addCleanup(self.file.unlink, missing_ok=True)

    def choose(self, item):
        """Chooses something in the menu that asks for a file, and answers with the test's own.

        The dialog belongs to the system, where the test cannot click."""
        self.browser.js(
            """
              const { FileUtils } = ChromeUtils.importESModule("resource://gre/modules/FileUtils.sys.mjs");
              const registrar = Components.manager.QueryInterface(Ci.nsIComponentRegistrar);
              const contract = "@mozilla.org/filepicker;1";
              const original = registrar.contractIDToCID(contract);
              const id = Services.uuid.generateUUID();
              const factory = {
                createInstance: iid =>
                  ({
                    QueryInterface: ChromeUtils.generateQI(["nsIFilePicker"]),
                    init() {},
                    appendFilter() {},
                    open(callback) {
                      registrar.unregisterFactory(id, factory);
                      registrar.registerFactory(original, "", contract, null);
                      callback.done(Ci.nsIFilePicker.returnReplace);
                    },
                    file: new FileUtils.File(args[0]),
                  }).QueryInterface(iid),
              };
              registrar.registerFactory(id, "", contract, factory);
            """,
            str(self.file),
        )
        self.choose_in_menu(item)

    def test_export_and_import(self):
        self.add_boost("Calm", dotAngleDeg=200, zapSelectors=["#link"])
        self.file.write_text("Something old")
        self.open_editor_of("Calm")
        self.choose("export")
        wait_for(lambda: "Calm" in self.file.read_text(), lambda _: "Nothing was written")
        values = json.loads(self.file.read_text())
        self.assertEqual((values["dotAngleDeg"], values["zapSelectors"]), (200, ["#link"]))

        values |= {"boostName": "Calm 2", "contrast": 7, "fontFamily": ["x"]}
        self.file.write_text(json.dumps(values))
        self.choose("import")
        boost = self.wait_for_boost("boost.boostName == 'Calm 2'")
        self.assertEqual(boost["dotAngleDeg"], 200)
        self.assertEqual((boost["contrast"], boost["fontFamily"]), (1, ""))
        self.assertEqual(self.browser.js("return document.querySelector(args[0]).value", NAME), "Calm 2")

        self.file.write_text('{"something": "else"}')
        self.choose("import")
        self.wait_for_hint("hilal-boost-import-failed")


class SharedBoostTest(BoostTest):
    ID = "ABCD-EFGH-JKMN-PQRS"

    def setUp(self):
        super().setUp()
        self.set_prefs({"hilal.share.base-url": self.site.url("")})

    def share(self, **values):
        shared = {"type": "boost", "name": "Evening", "domain": DOMAIN, "boostData": values}
        self.site.pages[f"/boost/{self.ID}"] = "<title>Shared</title>"
        self.site.pages[f"/api/boosts/{self.ID}"] = (
            "application/json",
            json.dumps({"name": "", "data": {"version": "1", "shared": shared}}).encode(),
        )
        self.open_tab(f"/boost/{self.ID}")

    def test_shared_boost_is_offered(self):
        self.share(customCSS="#link { visibility: hidden }")
        self.browser.wait("return PopupNotifications.panel.state == 'open'")
        self.browser.screenshot("boost-shared")
        self.assertIsNone(self.boost())
        self.browser.click("return PopupNotifications.panel.firstElementChild.button")
        boost = self.wait_for_boost("boost.boostName == 'Evening'")
        self.assertEqual(boost["customCSS"], "#link { visibility: hidden }")
        self.browser.wait("return gBrowser.currentURI.spec == args[0]", f"https://{DOMAIN}/")

    def test_shared_boost_cannot_do_more_than_change_looks(self):
        spy = self.site.url("/spy")
        self.share(
            customCSS=f"""
              @import '{spy}';
              a {{ color: red; background: url({spy}) }}
              b {{ background: u\\72l('{spy}') }}
            """,
            zapSelectors=["#link", "p { } * { color: blue } p", 5, "b))"],
            fontFamily='x"; } * { color: blue',
            textCaseOverride="none; } * { color: blue",
        )
        self.browser.wait("return PopupNotifications.panel.state == 'open'")
        self.browser.click("return PopupNotifications.panel.firstElementChild.button")
        boost = self.wait_for_boost("boost.boostName == 'Evening'")
        self.assertEqual(boost["zapSelectors"], ["#link"])
        self.assertNotIn("spy", boost["customCSS"])
        self.assertIn("color: red", boost["customCSS"])
        self.open_tab("/garden")
        with self.browser.in_page():
            color = self.browser.js("return getComputedStyle(document.querySelector('.bed')).color")
        self.assertEqual(color, "rgb(0, 0, 0)")

    def test_broken_link(self):
        self.open_tab(f"/boost/{self.ID}")
        self.wait_for_hint("hilal-shared-boost-failed")

    def test_copy_link(self):
        self.add_boost("Calm", dotAngleDeg=200)
        answer = json.dumps({"webUrl": f"/boost/{self.ID}"}).encode()
        self.site.pages["/api/boosts"] = ("application/json", answer)
        self.open_editor_of("Calm")
        self.browser.click(f"{CARD} [value=share]")
        self.browser.click(f"{CARD} .share input")
        self.browser.type("Ada")
        self.browser.screenshot("boost-share")
        self.browser.click(f"{CARD} [value=copy]")
        self.wait_for_hint("hilal-boost-link-copied")
        copied = self.browser.js("return navigator.clipboard.readText()")
        self.assertEqual(copied, self.site.url(f"/boost/{self.ID}"))
        shared = json.loads(self.site.posted)["shared"]
        self.assertEqual((shared["name"], shared["domain"]), ("Calm", DOMAIN))
        self.assertEqual(shared["author"], "Ada")
        self.assertEqual(shared["boostData"]["dotAngleDeg"], 200)
        self.assertTrue(shared["preview"].startswith("data:image/jpeg;base64,"))


class OldBoostTest(NewProfileTest):
    def test_boosts_of_older_versions(self):
        """Hilal 0.5 stored numbers as text, style sheets in files of their own, and Boosts that
        nobody had changed."""
        calm = {"boostName": "Calm", "changeWasMade": True, "contrast": "0.4", "dotDistance": 1}
        empty = {"boostName": "Empty", "changeWasMade": False}
        entries = {"calm": {"boostData": calm}, "empty": {"boostData": empty}}
        data = json.dumps({DOMAIN: {"activeBoostId": "calm", "boostEntries": entries}}).encode()
        # LZ4 without any compression
        rest = len(data) - 15
        block = b"\xf0" + b"\xff" * (rest // 255) + bytes([rest % 255]) + data
        (self.browser.profile / "hilal-boosts.jsonlz4").write_bytes(
            b"mozLz40\0" + struct.pack("<I", len(data)) + block
        )
        folder = self.browser.profile / "hilal-boosts"
        folder.mkdir()
        (folder / "calm.css").write_text("#link { display: none }")

        self.browser.start()
        for _ in range(2):
            [boost] = self.browser.js(BOOSTS + "return HilalBoosts.list(args[0])", DOMAIN)
            self.assertEqual((boost["boostName"], boost["contrast"]), ("Calm", 0.4))
            self.assertEqual(boost["customCSS"], "#link { display: none }")
            self.assertNotIn("dotDistance", boost)
            self.assertFalse(folder.exists())
            self.browser.restart()
