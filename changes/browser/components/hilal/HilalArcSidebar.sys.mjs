/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Reads Arc's sidebar (Spaces, pinned tabs, folders and Favorites) from
// StorableSidebar.json. Arc keeps none of these in Chromium's Bookmarks file,
// so the Chromium migrator alone would import almost nothing. The format is
// undocumented; the layout below follows what open source Arc exporters
// found in real files.

import { HilalWorkspaces } from "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserWindowTracker: "resource:///modules/BrowserWindowTracker.sys.mjs",
  MigrationUtils: "resource:///modules/MigrationUtils.sys.mjs",
  PlacesUtils: "resource://gre/modules/PlacesUtils.sys.mjs",
});

ChromeUtils.defineLazyGetter(
  lazy,
  "l10n",
  () => new Localization(["browser/hilal.ftl"], true)
);

const MAX_TABS = 300;
const MAX_DEPTH = 16;
const IMPORTABLE_PROTOCOLS = new Set(["http:", "https:", "file:", "ftp:"]);

// "spaces" and "items" are flat arrays that alternate an id string and the
// object it names.
function objectsOf(list) {
  return Array.isArray(list)
    ? list.filter(entry => entry && typeof entry === "object")
    : [];
}

function markerName(marker) {
  if (typeof marker === "string") {
    return marker;
  }
  if (marker && typeof marker === "object") {
    if ("pinned" in marker) {
      return "pinned";
    }
    if ("unpinned" in marker) {
      return "unpinned";
    }
  }
  return "";
}

// A marker precedes each container id, and Arc does not keep them in a fixed
// order, so the pinned root is found by its marker.
function pinnedContainerId(space) {
  for (const key of ["newContainerIDs", "containerIDs"]) {
    const list = space[key];
    if (!Array.isArray(list)) {
      continue;
    }
    for (let i = 0; i + 1 < list.length; i++) {
      if (markerName(list[i]) === "pinned" && typeof list[i + 1] === "string") {
        return list[i + 1];
      }
    }
  }
  return null;
}

// Arc names a profile either { default: true } or by its Chromium folder.
function profileIdOf(ref) {
  if (!ref || typeof ref !== "object" || ref.default) {
    return "Default";
  }
  return ref.custom?._0?.directoryBasename || "Default";
}

function importableURL(address) {
  const url = typeof address === "string" ? URL.parse(address) : null;
  return url && IMPORTABLE_PROTOCOLS.has(url.protocol) ? url.href : null;
}

function spaceEmoji(space) {
  const iconType = space.customInfo?.iconType;
  const emoji = iconType?.emoji_v2 ?? iconType?.emoji;
  return typeof emoji === "string" ? emoji : "";
}

// Colors are extended sRGB floats, so they can fall outside 0..1.
function spaceColor(space) {
  const theme = space.customInfo?.windowTheme;
  const color =
    theme?.background?.single?._0?.style?.color?._0?.blendedSingleColor?._0
      ?.color ?? theme?.primaryColorPalette?.midTone;
  if (!color || typeof color.red !== "number") {
    return null;
  }
  const channel = value =>
    Math.round(Math.min(1, Math.max(0, Number(value) || 0)) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${channel(color.red)}${channel(color.green)}${channel(color.blue)}`;
}

// Returns [{ url, title }] for tabs and [{ title, children }] for folders.
function buildNodes(ids, items, depth = 0) {
  const nodes = [];
  if (!Array.isArray(ids) || depth > MAX_DEPTH) {
    return nodes;
  }
  for (const id of ids) {
    const item = items.get(id);
    const data = item?.data;
    if (!data) {
      continue;
    }
    if (data.tab) {
      const url = importableURL(data.tab.savedURL);
      if (url) {
        nodes.push({ url, title: item.title || data.tab.savedTitle || url });
      }
    } else if (data.list) {
      const children = buildNodes(item.childrenIds, items, depth + 1);
      if (children.length) {
        const title =
          item.title || lazy.l10n.formatValueSync("hilal-arc-folder");
        nodes.push({ title, children });
      }
    } else {
      // Split views and nested containers hold tabs; keep the tabs.
      nodes.push(...buildNodes(item.childrenIds, items, depth + 1));
    }
  }
  return nodes;
}

function sidebarCandidates(userDataPath) {
  const arcDir = PathUtils.parent(userDataPath);
  const candidates = [PathUtils.join(arcDir, "StorableSidebar.json")];
  // The Microsoft Store build splits its data between LocalCache\Local and
  // LocalCache\Roaming.
  const localCache = PathUtils.parent(PathUtils.parent(arcDir));
  if (localCache && PathUtils.filename(localCache) === "LocalCache") {
    candidates.push(
      PathUtils.join(localCache, "Roaming", "Arc", "StorableSidebar.json")
    );
  }
  return candidates;
}

/**
 * @param {string} userDataPath Arc's Chromium "User Data" folder.
 * @returns {Promise<?{spaces: object[], favorites: Map<string, object[]>}>}
 */
export async function readArcSidebar(userDataPath) {
  let json = null;
  for (const path of sidebarCandidates(userDataPath)) {
    if (await IOUtils.exists(path)) {
      json = await IOUtils.readJSON(path);
      break;
    }
  }
  if (!json) {
    return null;
  }

  // Some files carry an almost empty stub container before the real one.
  const containers = objectsOf(json.sidebar?.containers).filter(container =>
    Array.isArray(container.spaces)
  );
  if (!containers.length) {
    return null;
  }
  const container = containers.reduce((best, candidate) =>
    (candidate.items?.length || 0) > (best.items?.length || 0)
      ? candidate
      : best
  );

  const items = new Map();
  for (const item of objectsOf(container.items)) {
    if (typeof item.id === "string") {
      items.set(item.id, item);
    }
  }

  const spaces = objectsOf(container.spaces).map((space, index) => {
    const title = typeof space.title === "string" ? space.title.trim() : "";
    return {
      title:
        title ||
        lazy.l10n.formatValueSync("hilal-arc-space", { number: index + 1 }),
      emoji: spaceEmoji(space),
      color: spaceColor(space),
      profileId: profileIdOf(space.profile),
      nodes: buildNodes(
        items.get(pinnedContainerId(space))?.childrenIds,
        items
      ),
    };
  });

  const favorites = new Map();
  const topApps = container.topAppsContainerIDs;
  if (Array.isArray(topApps)) {
    for (let i = 0; i + 1 < topApps.length; i += 2) {
      const root = items.get(topApps[i + 1]);
      if (root) {
        favorites.set(
          profileIdOf(topApps[i]),
          buildNodes(root.childrenIds, items)
        );
      }
    }
  }

  return { spaces, favorites };
}

function toBookmarks(nodes) {
  return nodes.map(node =>
    node.children
      ? {
          type: lazy.PlacesUtils.bookmarks.TYPE_FOLDER,
          title: node.title,
          children: toBookmarks(node.children),
        }
      : { url: node.url, title: node.title }
  );
}

const tabsIn = nodes =>
  nodes.flatMap(node => (node.children ? tabsIn(node.children) : [node]));

// Every Space becomes a workspace with its pinned tabs, and Favorites become
// pinned tabs. A tab loads when it is first selected, and one that is open in
// its workspace already does not open again.
function openInWindow({ gBrowser, gHilalWorkspaces }, spaces, favorites) {
  let room = MAX_TABS;
  const open = (nodes, id) => {
    const urls = new Set(
      gBrowser.openTabs
        .filter(tab => gHilalWorkspaces.of(tab).id == id)
        .map(tab => tab.linkedBrowser.currentURI.spec)
    );
    const tabs = [];
    for (const { url, title } of tabsIn(nodes)) {
      if (!room || urls.has(url)) {
        continue;
      }
      room--;
      urls.add(url);
      tabs.push(
        gBrowser.addTrustedTab(url, {
          createLazyBrowser: true,
          lazyTabTitle: title,
          inBackground: true,
          skipAnimation: true,
          userContextId: HilalWorkspaces.containerOf(id),
        })
      );
    }
    return tabs;
  };

  for (const tab of open(favorites, gHilalWorkspaces.active.id)) {
    gBrowser.pinTab(tab);
  }
  for (const { title, emoji, color, nodes } of spaces) {
    const look = { ...HilalWorkspaces.nextLook, name: title };
    if (emoji) {
      look.emoji = emoji;
    }
    if (color) {
      look.color = color;
    }
    const known = HilalWorkspaces.list.find(({ name }) => name == title);
    open(nodes, known?.id ?? HilalWorkspaces.add(look));
  }
}

// Keep a user's existing bookmarks and add only the unmatched siblings.
// Consume matches so repeated titles and URLs retain their original multiplicity.
async function mergeBookmarks(parent, nodes) {
  const siblings = new Map();
  const key = (title, url) => JSON.stringify([title, url]);
  for (const entry of parent.children || []) {
    const id = key(entry.title, entry.uri || null);
    if (!siblings.has(id)) {
      siblings.set(id, []);
    }
    siblings.get(id).push(entry);
  }
  const missing = [];
  for (const node of nodes) {
    const match = siblings.get(key(node.title, node.url || null))?.pop();
    if (!match) {
      missing.push(node);
    } else if (node.children) {
      await mergeBookmarks(match, node.children);
    }
  }
  if (missing.length) {
    await lazy.MigrationUtils.insertManyBookmarksWrapper(
      toBookmarks(missing),
      parent.guid
    );
  }
}

/**
 * A bookmarks resource that saves the sidebar under an "Arc" toolbar folder
 * and opens each Space as a Hilal workspace.
 *
 * @param {string} userDataPath Arc's Chromium "User Data" folder.
 * @param {string} profileId The Chromium profile folder being imported.
 */
export async function getArcSidebarResource(userDataPath, profileId) {
  let sidebar = null;
  try {
    sidebar = await readArcSidebar(userDataPath);
  } catch (e) {
    console.error("Could not read Arc's sidebar", e);
  }
  if (!sidebar) {
    return null;
  }

  const profile = profileId || "Default";
  const spaces = sidebar.spaces.filter(
    space => space.profileId === profile && space.nodes.length
  );
  const favorites = sidebar.favorites.get(profile) || [];
  if (!spaces.length && !favorites.length) {
    return null;
  }

  return {
    type: lazy.MigrationUtils.resourceTypes.BOOKMARKS,

    migrate(aCallback) {
      (async () => {
        const children = spaces.map(({ title, nodes }) => ({
          title,
          children: nodes,
        }));
        if (favorites.length) {
          const title = lazy.l10n.formatValueSync("hilal-arc-favorites");
          children.unshift({ title, children: favorites });
        }
        const bookmarks = lazy.PlacesUtils.bookmarks;
        const title = profile === "Default" ? "Arc" : `Arc (${profile})`;
        const matches = await bookmarks.search({ title });
        const folder = matches.find(
          item =>
            item.type === bookmarks.TYPE_FOLDER &&
            item.parentGuid === bookmarks.toolbarGuid &&
            item.title === title
        );
        if (folder) {
          await mergeBookmarks(
            await lazy.PlacesUtils.promiseBookmarksTree(folder.guid),
            children
          );
        } else {
          await lazy.MigrationUtils.insertManyBookmarksWrapper(
            toBookmarks([{ title, children }]),
            bookmarks.toolbarGuid
          );
        }
        const win = lazy.BrowserWindowTracker.getTopWindow({ private: false });
        if (win && HilalWorkspaces.enabled) {
          openInWindow(win, spaces, favorites);
        }
      })().then(
        () => aCallback(true),
        e => {
          console.error(e);
          aCallback(false);
        }
      );
    },
  };
}
