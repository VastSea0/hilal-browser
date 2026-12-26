"""Spaces, pinned tabs, folders and Favorites from Arc."""

from .case import BrowserTest


def tab(name):
    data = {"tab": {"savedURL": f"https://arc.example/{name}", "savedTitle": name}}
    return [name, {"id": name, "childrenIds": [], "data": data}]


def folder(name, *children, **data):
    return [name, {"id": name, "title": name, "childrenIds": children, "data": data or {"itemContainer": {}}}]


def space(name, pinned, profile, **more):
    marked = [{"unpinned": {}}, "nothing", {"pinned": {}}, pinned]
    return [name, {"id": name, "title": name, "profile": profile, "newContainerIDs": marked, **more}]


DEFAULT = {"default": True}
OTHER = {"custom": {"_0": {"directoryBasename": "Profile 1"}}}

# The parts of Arc's StorableSidebar.json that Hilal reads
SIDEBAR = {
    "sidebar": {
        "containers": [
            {"global": {}},
            {
                "spaces": [
                    *space("Travel", "travel", DEFAULT, customInfo={"iconType": {"emoji_v2": "\U0001f680"}}),
                    *space("Office", "office", OTHER),
                ],
                "topAppsContainerIDs": [DEFAULT, "favorites"],
                "items": [
                    *folder("travel", "map", "Hotels"),
                    *folder("Hotels", "river", "harbor", list={}),
                    *folder("office", "mail"),
                    *folder("favorites", "music"),
                    *(entry for name in ("map", "river", "harbor", "mail", "music") for entry in tab(name)),
                ],
            },
        ]
    }
}

IMPORT = """
  const { getArcSidebarResource } = ChromeUtils.importESModule(
    "moz-src:///browser/components/hilal/HilalArcSidebar.sys.mjs"
  );
  const { PlacesUtils } = ChromeUtils.importESModule("resource://gre/modules/PlacesUtils.sys.mjs");
  const arc = PathUtils.join(PathUtils.tempDir, `hilal-arc-${Services.uuid.generateUUID()}`, "Arc");
  const userData = PathUtils.join(arc, "User Data");
  await IOUtils.makeDirectory(userData);
  await IOUtils.writeJSON(PathUtils.join(arc, "StorableSidebar.json"), args[0]);
  const resource = await getArcSidebarResource(userData, "Default");
  const done = await new Promise(resolve => resource.migrate(resolve));
  await IOUtils.remove(PathUtils.parent(arc), { recursive: true });

  const toolbar = await PlacesUtils.promiseBookmarksTree(PlacesUtils.bookmarks.toolbarGuid);
  const outline = ({ title, children }) => children ? { [title]: children.map(outline) } : title;
  const { HilalWorkspaces } = ChromeUtils.importESModule(
    "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs"
  );
  return {
    done,
    bookmarks: toolbar.children.filter(({ title }) => title == "Arc").map(outline),
    workspaces: HilalWorkspaces.list.map(({ name, emoji }) => name + emoji).slice(1),
    tabs: gBrowser.tabs.filter(tab => tab.linkedBrowser.currentURI.spec.includes("arc.example")).map(tab => [
      tab.label,
      tab.pinned ? "pinned" : gHilalWorkspaces.of(tab).name,
      tab.userContextId == HilalWorkspaces.containerOf(gHilalWorkspaces.of(tab).id),
      tab.linkedPanel ? "loaded" : "asleep",
    ]),
  };
"""


class ArcImportTest(BrowserTest):
    def test_spaces_become_workspaces(self):
        self.addCleanup(
            self.browser.js,
            """
              const { PlacesUtils } = ChromeUtils.importESModule("resource://gre/modules/PlacesUtils.sys.mjs");
              for (const { guid } of await PlacesUtils.bookmarks.search({ title: "Arc" })) {
                await PlacesUtils.bookmarks.remove(guid);
              }
              // Firefox shows the toolbar that got the bookmarks.
              Services.prefs.clearUserPref("browser.toolbars.bookmarks.visibility");
            """,
        )
        imported = {
            "done": True,
            "bookmarks": [{"Arc": [{"Favorites": ["music"]}, {"Travel": ["map", {"Hotels": ["river", "harbor"]}]}]}],
            "workspaces": ["Travel\U0001f680"],
            "tabs": [
                ["music", "pinned", True, "asleep"],
                ["map", "Travel", True, "asleep"],
                ["river", "Travel", True, "asleep"],
                ["harbor", "Travel", True, "asleep"],
            ],
        }
        self.assertEqual(self.browser.js(IMPORT, SIDEBAR), imported)
        # A second import adds nothing.
        self.assertEqual(self.browser.js(IMPORT, SIDEBAR), imported)
