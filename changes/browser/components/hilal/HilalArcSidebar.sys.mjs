/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Reads Arc's sidebar (Spaces, pinned tabs, folders and Favorites) from
// StorableSidebar.json. Arc keeps none of these in Chromium's Bookmarks file,
// so the Chromium migrator alone would import almost nothing. The format is
// undocumented; the layout below follows what open source Arc exporters
// found in real files.

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserWindowTracker: "resource:///modules/BrowserWindowTracker.sys.mjs",
  MigrationUtils: "resource:///modules/MigrationUtils.sys.mjs",
  PlacesUtils: "resource://gre/modules/PlacesUtils.sys.mjs",
});

const OPEN_SPACES_PREF = "hilal.migration.arc.openSpaces";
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

function isImportableURL(url) {
  if (typeof url !== "string" || !URL.canParse(url)) {
    return false;
  }
  return IMPORTABLE_PROTOCOLS.has(new URL(url).protocol);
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
      const url = data.tab.savedURL;
      if (isImportableURL(url)) {
        nodes.push({ url, title: item.title || data.tab.savedTitle || url });
      }
    } else if (data.list) {
      const children = buildNodes(item.childrenIds, items, depth + 1);
      if (children.length) {
        nodes.push({ title: item.title || "Folder", children });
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

  const spaces = [];
  for (const space of objectsOf(container.spaces)) {
    const rootId = pinnedContainerId(space);
    const root = rootId ? items.get(rootId) : null;
    spaces.push({
      title: typeof space.title === "string" ? space.title.trim() : "",
      emoji: spaceEmoji(space),
      color: spaceColor(space),
      profileId: profileIdOf(space.profile),
      nodes: root ? buildNodes(root.childrenIds, items) : [],
    });
  }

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

function openInHilal(spaces, favorites) {
  if (!Services.prefs.getBoolPref(OPEN_SPACES_PREF, true)) {
    return;
  }
  const win = lazy.BrowserWindowTracker.getTopWindow({ private: false });
  const count = win?.gHilalWorkspaces?.importArcSpaces({ spaces, favorites });
  if (count) {
    Services.obs.notifyObservers(null, "hilal-arc-spaces-imported", String(count));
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
    await lazy.MigrationUtils.insertManyBookmarksWrapper(toBookmarks(missing), parent.guid);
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
        const children = [];
        if (favorites.length) {
          children.push({ title: "Favorites", children: favorites });
        }
        spaces.forEach((space, index) => {
          children.push({
            title: space.title || `Space ${index + 1}`,
            children: space.nodes,
          });
        });
        const bookmarks = lazy.PlacesUtils.bookmarks;
        const title = profile === "Default" ? "Arc" : `Arc (${profile})`;
        const matches = await bookmarks.search({ title });
        const folder = matches.find(item => item.type === bookmarks.TYPE_FOLDER &&
          item.parentGuid === bookmarks.toolbarGuid && item.title === title);
        if (folder) {
          await mergeBookmarks(await lazy.PlacesUtils.promiseBookmarksTree(folder.guid), children);
        } else {
          await lazy.MigrationUtils.insertManyBookmarksWrapper(
            toBookmarks([{ title, children }]), bookmarks.toolbarGuid
          );
        }
        openInHilal(spaces, favorites);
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
