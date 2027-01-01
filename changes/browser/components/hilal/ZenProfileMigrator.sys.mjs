/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { AppConstants } from "resource://gre/modules/AppConstants.sys.mjs";
import { MigrationUtils } from "resource:///modules/MigrationUtils.sys.mjs";
import { MigratorBase } from "resource:///modules/MigratorBase.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  FileUtils: "resource://gre/modules/FileUtils.sys.mjs",
  PlacesUtils: "resource://gre/modules/PlacesUtils.sys.mjs",
  Sqlite: "resource://gre/modules/Sqlite.sys.mjs",
});

const DATABASE = "places.sqlite";
const ICONS_DATABASE = "favicons.sqlite";
const LOGINS = "logins.json";
const LOGINS_KEY = "key4.db";
const COPY_ATTEMPTS = 5;

// Zen can be based on a newer Firefox than Hilal, so this names only columns
// that Places has always had.
const BOOKMARKS_QUERY = `
  SELECT b.id, b.parent, b.type, b.guid, b.title, b.dateAdded, p.url
  FROM moz_bookmarks b LEFT JOIN moz_places p ON p.id = b.fk
  ORDER BY b.parent, b.position`;

// The best icon of a page comes last. Rich icons are pictures for big tiles.
const PAGE_ICONS_QUERY = `
  SELECT p.page_url, i.id, i.icon_url
  FROM moz_pages_w_icons p
  JOIN moz_icons_to_pages ip ON ip.page_id = p.id
  JOIN moz_icons i ON i.id = ip.icon_id
  ORDER BY i.flags & 1 DESC, i.width`;

// The favicon.ico of a site, which is not linked to its pages.
const SITE_ICONS_QUERY = `
  SELECT id, icon_url FROM moz_icons WHERE root = 1 ORDER BY width`;

function folderOf(key, ...path) {
  return PathUtils.join(Services.dirsvc.get(key, Ci.nsIFile).path, ...path);
}

// Like the history of other browsers, this only has the last visit of a page.
const HISTORY_QUERY = `
  SELECT url, title, last_visit_date, typed
  FROM moz_places
  WHERE hidden = 0 AND last_visit_date > :oldest
  ORDER BY last_visit_date DESC LIMIT :limit`;

/** The folders that can have a profiles.ini of Zen. */
function zenFolders() {
  switch (AppConstants.platform) {
    case "win":
      return [folderOf("AppData", "zen")];
    case "macosx":
      return [folderOf("ULibDir", "Application Support", "zen")];
  }
  const config = Services.env.get("XDG_CONFIG_HOME");
  const flatpak = folderOf("Home", ".var", "app", "app.zen_browser.zen");
  return [
    PathUtils.isAbsolute(config)
      ? PathUtils.join(config, "zen")
      : folderOf("Home", ".config", "zen"),
    folderOf("Home", ".zen"),
    PathUtils.join(flatpak, "config", "zen"),
    PathUtils.join(flatpak, ".zen"),
    PathUtils.join(flatpak, "zen"),
  ];
}

async function profilesIn(folder) {
  const path = PathUtils.join(folder, "profiles.ini");
  if (!(await IOUtils.exists(path))) {
    return [];
  }
  const ini = Cc["@mozilla.org/xpcom/ini-parser-factory;1"]
    .getService(Ci.nsIINIParserFactory)
    .createINIParser(new lazy.FileUtils.File(path));
  const profiles = [];
  for (const section of ini.getSections()) {
    if (!/^Profile\d+$/.test(section)) {
      continue;
    }
    try {
      const value = ini.getString(section, "Path");
      const id =
        ini.getString(section, "IsRelative") == "1"
          ? PathUtils.joinRelative(
              folder,
              AppConstants.platform == "win"
                ? value.replaceAll("/", "\\")
                : value
            )
          : value;
      if (await IOUtils.exists(PathUtils.join(id, DATABASE))) {
        profiles.push({ id, name: ini.getString(section, "Name") });
      }
    } catch (e) {
      console.error(`Could not read ${section} of ${path}`, e);
    }
  }
  return profiles;
}

async function stateOf(path) {
  if (!(await IOUtils.exists(path))) {
    return "";
  }
  const { lastModified, size } = await IOUtils.stat(path);
  return `${lastModified} ${size}`;
}

/**
 * Copies files of a profile to a temporary folder that only the user can open.
 *
 * @param {string} profile The path of the profile.
 * @param {string[]} files Names of files, which do not have to exist.
 * @param {Function} read Gets the path of the folder, which is deleted after.
 * @returns {Promise<any>} What read returns.
 */
async function withCopy(profile, files, read) {
  const states = () =>
    Promise.all(files.map(name => stateOf(PathUtils.join(profile, name))));
  const folder = await IOUtils.createUniqueDirectory(
    PathUtils.tempDir,
    "hilal-zen",
    0o700
  );
  try {
    for (let attempt = 1; ; attempt++) {
      const before = await states();
      for (const [i, name] of files.entries()) {
        const copy = PathUtils.join(folder, name);
        await IOUtils.remove(copy, { ignoreAbsent: true });
        if (before[i]) {
          await IOUtils.copy(PathUtils.join(profile, name), copy);
        }
      }
      // The files only belong together if Zen wrote to none of them meanwhile.
      if ((await states()).join() == before.join()) {
        break;
      }
      if (attempt == COPY_ATTEMPTS) {
        throw new Error(`${files[0]} kept changing while it was copied`);
      }
    }
    return await read(folder);
  } finally {
    await IOUtils.remove(folder, { recursive: true });
  }
}

/**
 * Reads from a copy of a database. Zen locks the original while it runs, and
 * its latest changes are only in the write-ahead log, which
 * MigrationUtils.getRowsFromDBWithoutLocks ignores.
 *
 * @param {string} profile The path of the profile.
 * @param {string} database The name of the database.
 * @param {Function} read Gets the connection to the copy.
 * @returns {Promise<any>} What read returns.
 */
function readDatabase(profile, database, read) {
  return withCopy(profile, [database, `${database}-wal`], async folder => {
    const db = await lazy.Sqlite.openConnection({
      path: PathUtils.join(folder, database),
    });
    try {
      return await read(db);
    } finally {
      await db.close();
    }
  });
}

/**
 * Turns the rows into trees for Bookmarks.insertTree.
 *
 * @param {mozIStorageRow[]} rows
 * @returns {Map<string, object[]>} What is in each folder of Places' root, by
 *   the guid of the folder, which is the same in every profile.
 */
function treesOf(rows) {
  const { bookmarks } = lazy.PlacesUtils;
  const items = new Map();
  const childrenOf = new Map();
  for (const row of rows) {
    const [id, parent, type, guid, title, dateAdded, url] = [
      "id",
      "parent",
      "type",
      "guid",
      "title",
      "dateAdded",
      "url",
    ].map(name => row.getResultByName(name));
    const item = { type };
    if (dateAdded > 0) {
      item.dateAdded = lazy.PlacesUtils.toDate(dateAdded);
    }
    if (type == bookmarks.TYPE_FOLDER) {
      item.title = title ?? "";
      item.children = [];
      childrenOf.set(id, item.children);
    } else if (type == bookmarks.TYPE_BOOKMARK) {
      // The address of a smart bookmark can name folders by an id that is
      // only valid in its own profile.
      if (!URL.canParse(url) || url.startsWith("place:")) {
        continue;
      }
      item.title = title ?? "";
      item.url = url;
    } else if (type != bookmarks.TYPE_SEPARATOR) {
      continue;
    }
    items.set(id, { item, parent, guid });
  }

  const trees = new Map();
  for (const [id, { item, parent, guid }] of items) {
    if (bookmarks.userContentRoots.includes(guid)) {
      trees.set(guid, childrenOf.get(id));
    } else {
      childrenOf.get(parent)?.push(item);
    }
  }
  return trees;
}

/**
 * Adds what a folder does not have yet. Nothing in it is changed or removed,
 * and a second import adds nothing.
 *
 * @param {object} folder A folder from PlacesUtils.promiseBookmarksTree.
 * @param {object[]} items
 * @param {Set<string>} added Gets the addresses of the new bookmarks.
 */
async function merge(folder, items, added) {
  const key = (type, title, url) => JSON.stringify([type, title ?? "", url]);
  const existing = Map.groupBy(folder.children ?? [], child =>
    key(child.typeCode, child.title, child.uri)
  );
  const missing = [];
  for (const item of items) {
    const url = item.url && new URL(item.url).href;
    const match = existing.get(key(item.type, item.title, url))?.shift();
    if (!match) {
      missing.push(item);
    } else if (item.children) {
      await merge(match, item.children, added);
    }
  }
  if (missing.length) {
    const count = MigrationUtils.getImportedCount("bookmarks");
    await MigrationUtils.insertManyBookmarksWrapper(missing, folder.guid);
    // The wrapper only logs its errors.
    if (MigrationUtils.getImportedCount("bookmarks") == count) {
      throw new Error("Could not add the bookmarks from Zen");
    }
    const collect = ({ url, children }) => {
      if (url) {
        added.add(new URL(url).href);
      }
      children?.forEach(collect);
    };
    missing.forEach(collect);
  }
}

/**
 * Adds the icons of pages.
 *
 * @param {string} profile The path of the profile.
 * @param {Set<string>} pages
 */
async function importIcons(profile, pages) {
  if (
    !pages.size ||
    !(await IOUtils.exists(PathUtils.join(profile, ICONS_DATABASE)))
  ) {
    return;
  }
  await readDatabase(profile, ICONS_DATABASE, async db => {
    const iconsBy = async (query, keyOf) =>
      new Map(
        (await db.execute(query)).map(row => [
          keyOf(row),
          {
            id: row.getResultByName("id"),
            url: row.getResultByName("icon_url"),
          },
        ])
      );
    const ofPages = await iconsBy(PAGE_ICONS_QUERY, row =>
      row.getResultByName("page_url")
    );
    const ofSites = await iconsBy(
      SITE_ICONS_QUERY,
      row => URL.parse(row.getResultByName("icon_url"))?.host
    );
    for (const page of pages) {
      const { host } = new URL(page);
      const icon = ofPages.get(page) ?? (host && ofSites.get(host));
      if (!icon) {
        continue;
      }
      try {
        const [row] = await db.execute(
          "SELECT data FROM moz_icons WHERE id = ?",
          [icon.id]
        );
        const data = new Uint8Array(row.getResultByName("data")).toBase64();
        // Places finds out the real type from the data.
        await lazy.PlacesUtils.favicons.setFaviconForPage(
          Services.io.newURI(page),
          Services.io.newURI(icon.url),
          Services.io.newURI(`data:image/png;base64,${data}`)
        );
      } catch (e) {
        console.error("Could not add the icon of a bookmark", e);
      }
    }
  });
}

async function importBookmarks(profile) {
  const rows = await readDatabase(profile, DATABASE, db =>
    db.execute(BOOKMARKS_QUERY)
  );
  const added = new Set();
  for (const [guid, items] of treesOf(rows)) {
    const folder = await lazy.PlacesUtils.promiseBookmarksTree(guid);
    await merge(folder, items, added);
  }
  try {
    await importIcons(profile, added);
  } catch (e) {
    // The bookmarks are there, and get their icons when they are visited.
    console.error("Could not add the icons from Zen", e);
  }
}

async function importHistory(profile) {
  const { TRANSITIONS } = lazy.PlacesUtils.history;
  const oldest = Date.now() - MigrationUtils.HISTORY_MAX_AGE_IN_MILLISECONDS;
  const limit = Services.prefs.getIntPref(
    "browser.migrate.chrome.history.limit",
    0
  );
  const rows = await readDatabase(profile, DATABASE, db =>
    db.execute(HISTORY_QUERY, {
      oldest: lazy.PlacesUtils.toPRTime(new Date(oldest)),
      limit: limit || -1,
    })
  );
  const pages = [];
  for (const row of rows) {
    const url = URL.parse(row.getResultByName("url"));
    if (!/^https?:$/.test(url?.protocol)) {
      continue;
    }
    const date = lazy.PlacesUtils.toDate(
      row.getResultByName("last_visit_date")
    );
    // Places would add the same visit again in a second import.
    const known = await lazy.PlacesUtils.history.fetch(url, {
      includeVisits: true,
    });
    if (known?.visits.some(visit => visit.date.getTime() == date.getTime())) {
      continue;
    }
    pages.push({
      url,
      title: row.getResultByName("title"),
      visits: [
        {
          date,
          transition: row.getResultByName("typed")
            ? TRANSITIONS.TYPED
            : TRANSITIONS.LINK,
        },
      ],
    });
  }
  if (pages.length) {
    await MigrationUtils.insertVisitsWrapper(pages);
  }
}

// The saved logins of websites in Zen's logins.json, still encrypted.
function loginsIn(file) {
  return (file.logins ?? []).filter(
    // Others are internal, like the keys of Zen's account for sync. What was
    // deleted can stay in the file until the next sync.
    login =>
      !login.deleted &&
      login.encryptedPassword &&
      /^(https?|ftp):/.test(login.hostname)
  );
}

/**
 * Decrypts strings from logins.json, and asks for Zen's primary password if it
 * has one.
 *
 * @param {string} folder Has Zen's key4.db.
 * @param {string[]} encrypted
 * @returns {Promise<(string|null)[]>} null for what could not be decrypted.
 */
async function decrypt(folder, encrypted) {
  const decryptor = Cc["@hilalbrowser.com/login-decryptor;1"].createInstance(
    Ci.nsIHilalLoginDecryptor
  );
  for (let password = ""; ; ) {
    try {
      return decryptor.decrypt(folder, password, encrypted);
    } catch (e) {
      if (e.result != Cr.NS_ERROR_NOT_AVAILABLE) {
        throw e;
      }
    }
    const { prompt } = Services;
    const [title, question] = await new Localization([
      "browser/hilal.ftl",
    ]).formatValues([
      "hilal-zen-password-title",
      password ? "hilal-zen-password-wrong" : "hilal-zen-password-message",
    ]);
    const answer = await prompt.asyncPromptPassword(
      Services.wm.getMostRecentBrowserWindow()?.browsingContext,
      prompt.MODAL_TYPE_INTERNAL_WINDOW,
      title,
      question,
      ""
    );
    if (!answer.getProperty("ok")) {
      throw new Error("Zen's primary password was not entered");
    }
    password = answer.getProperty("pass");
  }
}

async function importPasswords(profile) {
  const [logins, strings] = await withCopy(
    profile,
    [LOGINS_KEY, LOGINS],
    async folder => {
      const found = loginsIn(
        await IOUtils.readJSON(PathUtils.join(folder, LOGINS))
      );
      const encrypted = found.flatMap(login => [
        login.encryptedUsername,
        login.encryptedPassword,
      ]);
      return [found, await decrypt(folder, encrypted)];
    }
  );
  const decrypted = [];
  for (const [i, login] of logins.entries()) {
    const [username, password] = strings.slice(i * 2, i * 2 + 2);
    if (username === null || password === null) {
      console.error("Could not decrypt a login from Zen");
      continue;
    }
    decrypted.push({
      username,
      password,
      origin: login.hostname,
      formActionOrigin: login.formSubmitURL,
      httpRealm: login.httpRealm,
      usernameElement: login.usernameField,
      passwordElement: login.passwordField,
      timeCreated: login.timeCreated,
      timeLastUsed: login.timeLastUsed,
      timePasswordChanged: login.timePasswordChanged,
      timesUsed: login.timesUsed,
    });
  }
  if (decrypted.length) {
    // Of two logins with the same user name, only the first is added.
    decrypted.sort((a, b) => b.timePasswordChanged - a.timePasswordChanged);
    await MigrationUtils.insertLoginsWrapper(decrypted);
  } else if (logins.length) {
    throw new Error("Could not decrypt the logins from Zen");
  }
}

async function hasPasswords(profile) {
  try {
    const path = PathUtils.join(profile, LOGINS);
    return (
      (await IOUtils.exists(PathUtils.join(profile, LOGINS_KEY))) &&
      (await IOUtils.exists(path)) &&
      !!loginsIn(await IOUtils.readJSON(path)).length
    );
  } catch (e) {
    console.error("Could not read the logins of Zen", e);
    return false;
  }
}

/**
 * Imports bookmarks, history and passwords from Zen. Zen is based on Firefox,
 * but Firefox's own migrator only replaces the data of a new profile.
 */
export class ZenProfileMigrator extends MigratorBase {
  static get key() {
    return "zen";
  }

  static get displayNameL10nID() {
    return "migration-wizard-migrator-display-name-zen";
  }

  static get brandImage() {
    return "chrome://browser/content/hilal/brands/zen.png";
  }

  async getSourceProfiles() {
    const profiles = new Map();
    for (const folder of zenFolders()) {
      try {
        for (const profile of await profilesIn(folder)) {
          // One folder can be a link to another.
          const file = new lazy.FileUtils.File(profile.id);
          file.normalize();
          if (!profiles.has(file.path)) {
            profiles.set(file.path, profile);
          }
        }
      } catch (e) {
        console.error(`Could not read the profiles in ${folder}`, e);
      }
    }
    return [...profiles.values()].sort((a, b) => a.name.localeCompare(b.name));
  }

  async getLastUsedDate() {
    const dates = [0];
    for (const { id } of await this.getSourceProfiles()) {
      for (const name of [DATABASE, `${DATABASE}-wal`]) {
        const path = PathUtils.join(id, name);
        const info = await IOUtils.stat(path).catch(() => null);
        dates.push(info?.lastModified ?? 0);
      }
    }
    return new Date(Math.max(...dates));
  }

  async getResources(profile) {
    if (!profile) {
      return [];
    }
    const { BOOKMARKS, HISTORY, PASSWORDS } = MigrationUtils.resourceTypes;
    const resource = (type, run) => ({
      type,
      migrate(callback) {
        run(profile.id).then(
          () => callback(true),
          e => {
            console.error(e);
            callback(false);
          }
        );
      },
    });
    const resources = [
      resource(BOOKMARKS, importBookmarks),
      resource(HISTORY, importHistory),
    ];
    if (await hasPasswords(profile.id)) {
      resources.push(resource(PASSWORDS, importPasswords));
    }
    return resources;
  }
}
