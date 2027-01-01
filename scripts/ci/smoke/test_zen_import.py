"""Bookmarks and history from Zen, through the import dialog of Settings."""

import sqlite3
import sys
from pathlib import Path

from .case import NewProfileTest

BOOKMARKS = """
  const { PlacesUtils } = ChromeUtils.importESModule("resource://gre/modules/PlacesUtils.sys.mjs");
  const outline = ({ title, children }) => children ? { [title]: children.map(outline) } : title;
  const toolbar = await PlacesUtils.promiseBookmarksTree(PlacesUtils.bookmarks.toolbarGuid);
  return toolbar.children?.map(outline) ?? [];
"""

# The wizard's list of browsers is outside of its shadow root while it is open.
WIZARD = """
  const page = gBrowser.contentDocument;
  const wizard = page.querySelector("#migrationWizardDialog migration-wizard");
  const root = wizard?.openOrClosedShadowRoot;
  const find = selector => page.querySelector(selector) ?? root?.querySelector(selector);
  const view = find("#wizard-deck")?.getAttribute("selected-view");
"""


def make_profile(folder):
    """The parts of a Zen profile that Hilal reads."""
    profile = folder / "test.Default"
    profile.mkdir(parents=True)
    (folder / "profiles.ini").write_text("[Profile0]\nName=Default\nIsRelative=1\nPath=test.Default\n")
    db = sqlite3.connect(profile / "places.sqlite")
    db.executescript("""
      CREATE TABLE moz_places (
        id INTEGER PRIMARY KEY, url TEXT, title TEXT, hidden INTEGER DEFAULT 0,
        typed INTEGER DEFAULT 0, last_visit_date INTEGER
      );
      CREATE TABLE moz_bookmarks (
        id INTEGER PRIMARY KEY, type INTEGER, fk INTEGER, parent INTEGER,
        position INTEGER, title TEXT, dateAdded INTEGER, guid TEXT
      );
      INSERT INTO moz_places (id, url, last_visit_date) VALUES
        (1, 'https://zen.example/river', strftime('%s') * 1000000),
        (2, 'https://zen.example/harbor', NULL);
      INSERT INTO moz_bookmarks VALUES
        (1, 2, NULL, 0, 0, '', 1700000000000000, 'root________'),
        (2, 2, NULL, 1, 0, 'toolbar', 1700000000000000, 'toolbar_____'),
        (3, 2, NULL, 2, 0, 'Hotels', 1700000000000000, 'zenfolder001'),
        (4, 1, 1, 3, 0, 'river', 1700000000000000, 'zenbookmark1'),
        (5, 1, 2, 2, 1, 'harbor', 1700000000000000, 'zenbookmark2');
    """)
    db.close()


class ZenImportTest(NewProfileTest):
    def setUp(self):
        super().setUp()
        if sys.platform != "linux":
            self.skipTest("Only Linux takes the folder of the user from the environment")
        if self.package_manager:
            self.skipTest("Flatpak finds neither Hilal in another home folder nor Zen from its sandbox")
        # Never the profiles of whoever runs the test.
        self.home = Path(self.browser.folder.name) / "home"
        self.home.mkdir()
        self.browser.environment["HOME"] = str(self.home)
        self.browser.environment.pop("XDG_CONFIG_HOME", None)

    def wizard(self, source, *args):
        return self.browser.js(WIZARD + source, *args)

    def wait(self, source, *args):
        return self.browser.wait(WIZARD + source, *args, timeout=30)

    def open_wizard(self):
        """Opens the import dialog and returns the browsers in it."""
        self.browser.start()
        self.browser.js("openPreferences('general-migrate')")
        self.wait("return view && view != 'page-loading'")
        return self.wizard("""
          const list = find("panel-list");
          return [...(list?.querySelectorAll("panel-item") ?? [])].map(item => item.getAttribute("key"));
        """)

    def test_no_profile(self):
        self.assertNotIn("zen", self.open_wizard())

    def test_import(self):
        make_profile(self.home / ".config/zen")
        self.assertIn("zen", self.open_wizard())
        self.browser.js("""
          const { PlacesUtils } = ChromeUtils.importESModule("resource://gre/modules/PlacesUtils.sys.mjs");
          const { bookmarks } = PlacesUtils;
          await bookmarks.eraseEverything();
          await bookmarks.insert({ parentGuid: bookmarks.toolbarGuid, title: "mine", url: "https://mine.example/" });
        """)
        self.wizard("find('panel-item[key=zen]').click()")
        self.wait("return find('#migrator-name').textContent == 'Zen Browser'")
        self.assertTrue(
            self.wizard("""
              const url = find(".migrator-icon").style.content;
              const image = new Image();
              image.src = url.slice(5, -2);
              await image.decode();
              return image.src.endsWith("/zen.png") && image.naturalWidth > 0;
            """)
        )
        self.assertEqual(
            self.wizard("""
              return [...root.querySelectorAll(".resource-type-label")]
                .filter(label => !label.hidden)
                .map(label => label.dataset.resourceType);
            """),
            ["BOOKMARKS", "HISTORY"],
        )
        self.browser.pause()
        self.browser.screenshot("zen-import-selected")
        self.wizard("find('#import').click()")
        self.wait("return view == 'page-progress' && find('.done-button').checkVisibility()")
        self.browser.pause()
        self.browser.screenshot("zen-import-done")
        self.assertEqual(self.browser.js(BOOKMARKS), ["mine", {"Hotels": ["river"]}, "harbor"])
        self.assertTrue(
            self.browser.js("""
              const { PlacesUtils } = ChromeUtils.importESModule("resource://gre/modules/PlacesUtils.sys.mjs");
              return PlacesUtils.history.hasVisits("https://zen.example/river");
            """)
        )
