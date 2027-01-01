/* Any copyright is dedicated to the Public Domain.
 * http://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { AppConstants } = ChromeUtils.importESModule(
  "resource://gre/modules/AppConstants.sys.mjs"
);
const { FileUtils } = ChromeUtils.importESModule(
  "resource://gre/modules/FileUtils.sys.mjs"
);
const { PlacesUtils } = ChromeUtils.importESModule(
  "resource://gre/modules/PlacesUtils.sys.mjs"
);
const { Sqlite } = ChromeUtils.importESModule(
  "resource://gre/modules/Sqlite.sys.mjs"
);
const { Subprocess } = ChromeUtils.importESModule(
  "resource://gre/modules/Subprocess.sys.mjs"
);

do_get_profile();

const { MigrationUtils } = ChromeUtils.importESModule(
  "resource:///modules/MigrationUtils.sys.mjs"
);
const { ZenProfileMigrator } = ChromeUtils.importESModule(
  "moz-src:///browser/components/hilal/ZenProfileMigrator.sys.mjs"
);

const { bookmarks } = PlacesUtils;
const { BOOKMARKS, HISTORY, PASSWORDS } = MigrationUtils.resourceTypes;
const ADDED = new Date(2024, 1, 2);

let home;

// The migrator never sees the real home folder.
add_setup(async () => {
  home = await IOUtils.createUniqueDirectory(PathUtils.tempDir, "zen-test");
  const { dirsvc } = Services;
  const originals = new Map();
  for (const key of ["Home", "AppData", "ULibDir"]) {
    if (dirsvc.has(key)) {
      originals.set(key, dirsvc.get(key, Ci.nsIFile));
      dirsvc.undefine(key);
    }
    dirsvc.set(key, new FileUtils.File(home));
  }
  const config = Services.env.get("XDG_CONFIG_HOME");
  Services.env.set("XDG_CONFIG_HOME", "");
  registerCleanupFunction(async () => {
    Services.env.set("XDG_CONFIG_HOME", config);
    for (const key of ["Home", "AppData", "ULibDir"]) {
      dirsvc.undefine(key);
      if (originals.has(key)) {
        dirsvc.set(key, originals.get(key));
      }
    }
    await IOUtils.remove(home, { recursive: true });
  });
});

function zenFolder() {
  switch (AppConstants.platform) {
    case "win":
      return PathUtils.join(home, "zen");
    case "macosx":
      return PathUtils.join(home, "Application Support", "zen");
  }
  return PathUtils.join(home, ".config", "zen");
}

async function reset() {
  await IOUtils.remove(home, { recursive: true });
  await IOUtils.makeDirectory(home);
  await bookmarks.eraseEverything();
}

const ini = (...profiles) =>
  profiles
    .map(({ name, path, relative = 1 }, i) =>
      [
        `[Profile${i}]`,
        `Name=${name}`,
        `IsRelative=${relative}`,
        `Path=${path}`,
      ]
        .join("\n")
        .concat("\n")
    )
    .join("\n") + "\n[General]\nVersion=2\n";

// Makes a small places.sqlite, and leaves it open if asked to.
async function makeDatabase(profile, keepOpen = false) {
  await IOUtils.makeDirectory(profile);
  const db = await Sqlite.openConnection({
    path: PathUtils.join(profile, "places.sqlite"),
  });
  await db.execute("PRAGMA journal_mode = WAL");
  await db.execute(
    "CREATE TABLE moz_places (id INTEGER PRIMARY KEY, url TEXT, future TEXT)"
  );
  await db.execute(
    `CREATE TABLE moz_bookmarks (id INTEGER PRIMARY KEY, type INTEGER,
     fk INTEGER, parent INTEGER, position INTEGER, title TEXT,
     dateAdded INTEGER, lastModified INTEGER, guid TEXT, future TEXT)`
  );
  let id = 0;
  const add = async (
    parent,
    position,
    { type = 1, title = null, url, guid }
  ) => {
    id++;
    if (url) {
      await db.execute("INSERT INTO moz_places (id, url) VALUES (?, ?)", [
        id,
        url,
      ]);
    }
    await db.execute(
      `INSERT INTO moz_bookmarks (id, type, fk, parent, position, title, dateAdded, guid)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        type,
        url ? id : null,
        parent,
        position,
        title,
        PlacesUtils.toPRTime(ADDED),
        guid ?? `zen_item_${String(id).padStart(3, "0")}`,
      ]
    );
    return id;
  };
  const root = await add(0, 0, { type: 2, guid: "root________" });
  const roots = {};
  for (const guid of [
    "menu________",
    "toolbar_____",
    "tags________",
    "unfiled_____",
    "mobile______",
  ]) {
    roots[guid] = await add(root, 0, { type: 2, title: guid, guid });
  }
  if (!keepOpen) {
    await db.close();
  }
  return { db, add, roots };
}

// A profile with folders, a separator and things that cannot be imported.
async function makeProfile(folder, name = "Default", path = "abc.Default") {
  const profile = PathUtils.join(folder, path);
  const { db, add, roots } = await makeDatabase(profile, true);
  const toolbar = roots.toolbar_____;
  // Out of order, as Places' rows can be.
  await add(toolbar, 3, { url: "https://last.example/" });
  const work = await add(toolbar, 0, { type: 2, title: "Work" });
  const docs = await add(work, 1, { type: 2, title: "Docs" });
  await add(work, 0, { title: "Mail", url: "https://mail.example/" });
  await add(docs, 0, { title: "Türkçe", url: "https://docs.example/ş" });
  await add(toolbar, 1, { type: 3 });
  await add(toolbar, 2, { type: 2, title: "Empty" });
  await add(toolbar, 4, { title: "Recent", url: "place:sort=8" });
  await add(roots.menu________, 0, { title: "M", url: "https://m.example/" });
  await add(roots.unfiled_____, 0, { title: "O", url: "https://o.example/" });
  const tag = await add(roots.tags________, 0, { type: 2, title: "tag" });
  await add(tag, 0, { url: "https://tagged.example/" });
  await db.close();
  await IOUtils.writeUTF8(
    PathUtils.join(folder, "profiles.ini"),
    ini({ name, path })
  );
  return profile;
}

async function outline(guid) {
  const read = ({ typeCode, title, uri, children }) => {
    if (typeCode == bookmarks.TYPE_FOLDER) {
      return { [title]: (children ?? []).map(read) };
    }
    return typeCode == bookmarks.TYPE_SEPARATOR ? "---" : [title ?? "", uri];
  };
  const { children } = await PlacesUtils.promiseBookmarksTree(guid);
  return (children ?? []).map(read);
}

const TOOLBAR = [
  {
    Work: [
      ["Mail", "https://mail.example/"],
      { Docs: [["Türkçe", "https://docs.example/%C5%9F"]] },
    ],
  },
  "---",
  { Empty: [] },
  ["", "https://last.example/"],
];

async function migrate(profile, types = BOOKMARKS) {
  const migrator = new ZenProfileMigrator();
  return new Promise((resolve, reject) => {
    migrator
      .migrate(types, null, profile, (type, success) =>
        resolve(Boolean(success))
      )
      .catch(reject);
  });
}

const sources = () => new ZenProfileMigrator().getSourceProfiles();

async function temporaryCopies() {
  const children = await IOUtils.getChildren(PathUtils.tempDir);
  return children.filter(path =>
    PathUtils.filename(path).startsWith("hilal-zen")
  );
}

add_task(async function test_registered() {
  Assert.ok(MigrationUtils.migratorExists("zen"));
  Assert.ok(new ZenProfileMigrator().enabled, "The wizard shows it");
});

add_task(async function test_no_profile() {
  await reset();
  Assert.deepEqual(await sources(), [], "Zen is not installed");
  Assert.ok(!(await new ZenProfileMigrator().isSourceAvailable()));

  const folder = zenFolder();
  await IOUtils.makeDirectory(PathUtils.join(folder, "empty"));
  await IOUtils.writeUTF8(
    PathUtils.join(folder, "profiles.ini"),
    ini({ name: "Empty", path: "empty" }, { name: "Gone", path: "gone" })
  );
  Assert.deepEqual(await sources(), [], "No profile has bookmarks");
  Assert.ok(!(await new ZenProfileMigrator().isSourceAvailable()));
});

add_task(async function test_folders() {
  const flatpak = [".var", "app", "app.zen_browser.zen"];
  const folders = [zenFolder()];
  if (AppConstants.platform == "linux") {
    folders.push(
      PathUtils.join(home, ".zen"),
      PathUtils.join(home, ...flatpak, "config", "zen"),
      PathUtils.join(home, ...flatpak, ".zen"),
      PathUtils.join(home, ...flatpak, "zen")
    );
  }
  for (const folder of folders) {
    await reset();
    const id = await makeProfile(folder);
    Assert.deepEqual(await sources(), [{ id, name: "Default" }], folder);
  }

  if (AppConstants.platform == "linux") {
    await reset();
    const config = PathUtils.join(home, "elsewhere");
    Services.env.set("XDG_CONFIG_HOME", config);
    const id = await makeProfile(PathUtils.join(config, "zen"));
    Assert.deepEqual(await sources(), [{ id, name: "Default" }]);
    Services.env.set("XDG_CONFIG_HOME", "");
  }
});

add_task(async function test_profiles() {
  await reset();
  const folder = zenFolder();
  const relative = PathUtils.join(folder, "Profiles", "one");
  const absolute = PathUtils.join(home, "two");
  await makeDatabase(relative);
  await makeDatabase(absolute);
  await IOUtils.writeUTF8(
    PathUtils.join(folder, "profiles.ini"),
    "[Install123]\nDefault=Profiles/one\nLocked=1\n\n" +
      ini(
        { name: "Bir", path: "Profiles/one" },
        { name: "İki", path: absolute, relative: 0 },
        { name: "İki", path: absolute, relative: 0 }
      )
  );
  Assert.deepEqual(
    await sources(),
    [
      { id: relative, name: "Bir" },
      { id: absolute, name: "İki" },
    ],
    "Each profile is there once"
  );
});

add_task(
  { skip_if: () => AppConstants.platform != "linux" },
  async function test_linked_folder() {
    await reset();
    const id = await makeProfile(zenFolder());
    const link = new FileUtils.File(PathUtils.join(home, ".zen"));
    await Subprocess.call({
      command: await Subprocess.pathSearch("ln"),
      arguments: ["-s", zenFolder(), link.path],
    }).then(process => process.wait());
    Assert.ok(link.isSymlink());
    Assert.deepEqual(await sources(), [{ id, name: "Default" }]);
  }
);

add_task(async function test_last_used() {
  await reset();
  const lastUsed = () => new ZenProfileMigrator().getLastUsedDate();
  Assert.equal((await lastUsed()).getTime(), 0);
  const id = await makeProfile(zenFolder());
  const time = Date.now() + 60000;
  await IOUtils.setModificationTime(PathUtils.join(id, "places.sqlite"), time);
  Assert.equal((await lastUsed()).getTime(), time);
});

// The icon of the page itself, a favicon.ico for the site, and an SVG.
add_task(async function test_icons() {
  await reset();
  const id = await makeProfile(zenFolder());
  const png = Uint8Array.fromBase64(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
  );
  const svg = new TextEncoder().encode(
    '<svg xmlns="http://www.w3.org/2000/svg"/>'
  );
  const db = await Sqlite.openConnection({
    path: PathUtils.join(id, "favicons.sqlite"),
  });
  await db.execute(
    `CREATE TABLE moz_icons (id INTEGER PRIMARY KEY, icon_url TEXT,
     width INTEGER, root INTEGER, flags INTEGER, data BLOB)`
  );
  await db.execute(
    "CREATE TABLE moz_pages_w_icons (id INTEGER PRIMARY KEY, page_url TEXT)"
  );
  await db.execute(
    "CREATE TABLE moz_icons_to_pages (page_id INTEGER, icon_id INTEGER)"
  );
  for (const icon of [
    [1, "https://mail.example/small.png", 16, 0, 0, png],
    [2, "https://mail.example/icon.svg", 65535, 0, 0, svg],
    [3, "https://mail.example/rich.png", 65535, 0, 1, png],
    [4, "https://m.example/favicon.ico", 16, 1, 0, png],
    [5, "https://o.example/broken.png", 16, 0, 0, new Uint8Array([1])],
  ]) {
    await db.execute("INSERT INTO moz_icons VALUES (?, ?, ?, ?, ?, ?)", icon);
  }
  await db.execute(
    `INSERT INTO moz_pages_w_icons VALUES
     (1, 'https://mail.example/'), (2, 'https://o.example/')`
  );
  await db.execute(
    "INSERT INTO moz_icons_to_pages VALUES (1, 1), (1, 2), (1, 3), (2, 5)"
  );
  await db.close();

  Assert.ok(await migrate({ id }), "A broken icon is no error");
  const iconOf = async page =>
    (await PlacesUtils.favicons.getFaviconForPage(Services.io.newURI(page)))
      ?.uri.spec;
  Assert.equal(
    await iconOf("https://mail.example/"),
    "https://mail.example/icon.svg"
  );
  Assert.equal(
    await iconOf("https://m.example/"),
    "https://m.example/favicon.ico"
  );
  Assert.equal(await iconOf("https://last.example/"), undefined);
  Assert.deepEqual(await temporaryCopies(), [], "The copies are deleted");
});

add_task(async function test_broken_icons() {
  await reset();
  const id = await makeProfile(zenFolder());
  await IOUtils.writeUTF8(PathUtils.join(id, "favicons.sqlite"), "broken");
  Assert.ok(await migrate({ id }), "The bookmarks are still imported");
  Assert.deepEqual(await outline(bookmarks.toolbarGuid), TOOLBAR);
  Assert.deepEqual(await temporaryCopies(), [], "The copies are deleted");
});

add_task(async function test_import() {
  await reset();
  const id = await makeProfile(zenFolder());
  const database = PathUtils.join(id, "places.sqlite");
  const digest = await IOUtils.computeHexDigest(database, "sha256");
  const files = await IOUtils.getChildren(id);

  Assert.ok(await migrate({ id }), "The import succeeds");
  Assert.deepEqual(await outline(bookmarks.toolbarGuid), TOOLBAR);
  Assert.deepEqual(await outline(bookmarks.menuGuid), [
    ["M", "https://m.example/"],
  ]);
  Assert.deepEqual(await outline(bookmarks.unfiledGuid), [
    ["O", "https://o.example/"],
  ]);
  const mail = await bookmarks.fetch({ url: "https://mail.example/" });
  Assert.equal(mail.dateAdded.getTime(), ADDED.getTime(), "Dates are kept");

  Assert.equal(
    await IOUtils.computeHexDigest(database, "sha256"),
    digest,
    "Zen's database is the same"
  );
  Assert.deepEqual(await IOUtils.getChildren(id), files, "No new files");
  Assert.deepEqual(await temporaryCopies(), [], "The copy is deleted");

  Assert.ok(await migrate({ id }), "A second import succeeds");
  Assert.deepEqual(await outline(bookmarks.toolbarGuid), TOOLBAR);
  Assert.equal(MigrationUtils.getImportedCount("bookmarks"), 0);
});

add_task(async function test_keeps_existing_bookmarks() {
  await reset();
  await bookmarks.insertTree({
    guid: bookmarks.toolbarGuid,
    children: [
      { title: "Mine", url: "https://mine.example/" },
      {
        title: "Work",
        type: bookmarks.TYPE_FOLDER,
        children: [
          { title: "My mail", url: "https://mail.example/" },
          { title: "Notes", url: "https://notes.example/" },
        ],
      },
    ],
  });
  const before = [];
  for (const url of ["https://mine.example/", "https://notes.example/"]) {
    before.push(await bookmarks.fetch({ url }));
  }

  Assert.ok(await migrate({ id: await makeProfile(zenFolder()) }));
  Assert.deepEqual(await outline(bookmarks.toolbarGuid), [
    ["Mine", "https://mine.example/"],
    {
      Work: [
        ["My mail", "https://mail.example/"],
        ["Notes", "https://notes.example/"],
        ...TOOLBAR[0].Work,
      ],
    },
    ...TOOLBAR.slice(1),
  ]);
  for (const bookmark of before) {
    Assert.deepEqual(await bookmarks.fetch(bookmark.guid), bookmark);
  }
});

add_task(async function test_while_zen_runs() {
  await reset();
  const profile = PathUtils.join(zenFolder(), "open");
  const { db, add, roots } = await makeDatabase(profile, true);
  await db.execute("PRAGMA wal_checkpoint(TRUNCATE)");
  await db.execute("PRAGMA locking_mode = EXCLUSIVE");
  await add(roots.toolbar_____, 0, {
    title: "New",
    url: "https://new.example/",
  });
  const { size } = await IOUtils.stat(
    PathUtils.join(profile, "places.sqlite-wal")
  );
  Assert.greater(size, 0, "The bookmark is only in the write-ahead log");

  Assert.ok(await migrate({ id: profile }));
  Assert.deepEqual(await outline(bookmarks.toolbarGuid), [
    ["New", "https://new.example/"],
  ]);
  await db.close();
});

add_task(async function test_broken_database() {
  await reset();
  await bookmarks.insert({
    parentGuid: bookmarks.toolbarGuid,
    title: "Mine",
    url: "https://mine.example/",
  });
  const id = PathUtils.join(zenFolder(), "broken");
  await IOUtils.makeDirectory(id);
  await IOUtils.writeUTF8(
    PathUtils.join(id, "places.sqlite"),
    "not a database"
  );

  Assert.ok(!(await migrate({ id })), "The wizard shows an error");
  Assert.deepEqual(await outline(bookmarks.toolbarGuid), [
    ["Mine", "https://mine.example/"],
  ]);
  Assert.deepEqual(await temporaryCopies(), [], "The copy is deleted");
});

add_task(async function test_history() {
  await reset();
  await PlacesUtils.history.clear();
  const id = PathUtils.join(zenFolder(), "history");
  await IOUtils.makeDirectory(id);
  const db = await Sqlite.openConnection({
    path: PathUtils.join(id, "places.sqlite"),
  });
  await db.execute(
    `CREATE TABLE moz_places (id INTEGER PRIMARY KEY, url TEXT, title TEXT,
     hidden INTEGER, typed INTEGER, last_visit_date INTEGER)`
  );
  const day = 24 * 60 * 60 * 1000;
  const recent = new Date(Date.now() - day);
  const old = new Date(
    Date.now() - MigrationUtils.HISTORY_MAX_AGE_IN_MILLISECONDS - day
  );
  for (const [url, title, hidden, typed, date] of [
    ["https://typed.example/", "Typed", 0, 1, recent],
    ["https://link.example/", null, 0, 0, recent],
    ["https://hidden.example/", "Hidden", 1, 0, recent],
    ["https://old.example/", "Old", 0, 0, old],
    ["https://never.example/", "Only a bookmark", 0, 0, null],
    ["about:config", "Settings", 0, 1, recent],
  ]) {
    await db.execute(
      `INSERT INTO moz_places (url, title, hidden, typed, last_visit_date)
       VALUES (?, ?, ?, ?, ?)`,
      [url, title, hidden, typed, date && PlacesUtils.toPRTime(date)]
    );
  }
  await db.close();

  const mine = new Date(Date.now() - 2 * day);
  await PlacesUtils.history.insert({
    url: "https://link.example/",
    title: "Mine",
    visits: [{ date: mine }],
  });
  const fetch = url => PlacesUtils.history.fetch(url, { includeVisits: true });
  // The second import adds nothing.
  for (let i = 0; i < 2; i++) {
    Assert.ok(await migrate({ id }, HISTORY));
    const typed = await fetch("https://typed.example/");
    Assert.equal(typed.title, "Typed");
    Assert.deepEqual(typed.visits, [
      { date: recent, transition: PlacesUtils.history.TRANSITIONS.TYPED },
    ]);
    const link = await fetch("https://link.example/");
    Assert.deepEqual(
      link.visits.map(({ date }) => date.getTime()),
      [recent.getTime(), mine.getTime()],
      "Hilal's own visit is still there"
    );
    Assert.equal(link.title, "Mine");
    for (const name of ["hidden", "old", "never"]) {
      Assert.equal(await fetch(`https://${name}.example/`), null, name);
    }
  }
  Assert.deepEqual(await temporaryCopies(), [], "The copy is deleted");
});

const login = (hostname, [encryptedUsername, encryptedPassword], more) => ({
  hostname,
  httpRealm: null,
  formSubmitURL: hostname,
  usernameField: "user",
  passwordField: "pass",
  encryptedUsername,
  encryptedPassword,
  timeCreated: ADDED.getTime(),
  timeLastUsed: ADDED.getTime(),
  timePasswordChanged: ADDED.getTime(),
  timesUsed: 3,
  ...more,
});

// Cuts the initialization vector to one byte: SEQUENCE { key id, SEQUENCE {
// algorithm, vector }, data }, with lengths of one byte.
function withShortVector(encrypted) {
  const bytes = [...Uint8Array.fromBase64(encrypted)];
  const algorithm = 2 + 2 + bytes[3];
  const vector = algorithm + 2 + 2 + bytes[algorithm + 3];
  Assert.equal(bytes[vector + 1], 16);
  bytes.splice(vector + 2, 15);
  bytes[vector + 1] = 1;
  bytes[algorithm + 1] -= 15;
  bytes[1] -= 15;
  return new Uint8Array(bytes).toBase64();
}

// Makes a profile with a key that Hilal does not have. The key is made in
// Hilal's database, and deleted there once Zen has the copy.
async function makeLogins(password = "") {
  const id = PathUtils.join(zenFolder(), "logins");
  await makeDatabase(id);
  const sdr = Cc["@mozilla.org/security/sdr;1"].getService(
    Ci.nsISecretDecoderRing
  );
  const token = Cc["@mozilla.org/security/internalkeytoken;1"].createInstance(
    Ci.nsIPKCS11Token
  );
  token.reset();
  token.changePassword("", password);
  const encrypt = (mechanism, ...strings) => {
    Services.prefs.setIntPref("security.sdr.mechanism", mechanism);
    const encrypted = strings.map(text =>
      sdr.encryptString(
        new TextEncoder()
          .encode(text)
          .reduce((bytes, byte) => bytes + String.fromCharCode(byte), "")
      )
    );
    Services.prefs.clearUserPref("security.sdr.mechanism");
    return encrypted;
  };
  const aes = encrypt(1, "ayşe", "şifre 🌙");
  const des = encrypt(0, "old", "older password");
  await IOUtils.writeJSON(PathUtils.join(id, "logins.json"), {
    logins: [
      login("https://aes.example", aes),
      login("https://des.example", des, {
        formSubmitURL: null,
        httpRealm: "Realm",
      }),
      login("https://des.example", aes, {
        httpRealm: "Realm",
        formSubmitURL: null,
        encryptedUsername: des[0],
        timePasswordChanged: ADDED.getTime() - 1,
      }),
      login("https://broken.example", ["AAAA", "AAAA"]),
      login("https://short.example", [aes[0], withShortVector(aes[1])]),
      login("chrome://FirefoxAccounts", aes),
      {
        id: 5,
        guid: "{gone}",
        hostname: "https://gone.example",
        deleted: true,
      },
    ],
  });
  await IOUtils.copy(
    PathUtils.join(PathUtils.profileDir, "key4.db"),
    PathUtils.join(id, "key4.db")
  );
  token.reset();
  token.changePassword("", "");
  Assert.throws(() => sdr.decryptString(aes[0]), /./, "Hilal has no such key");
  return id;
}

async function savedLogins() {
  const logins = await Services.logins.getAllLogins();
  return logins
    .map(({ origin, httpRealm, username, password }) => [
      origin,
      httpRealm,
      username,
      password,
    ])
    .sort();
}

const LOGINS = [
  ["https://aes.example", null, "ayşe", "şifre 🌙"],
  ["https://des.example", "Realm", "old", "older password"],
];

add_task(async function test_passwords() {
  await reset();
  const id = await makeLogins();
  const key = PathUtils.join(id, "key4.db");
  const digest = await IOUtils.computeHexDigest(key, "sha256");
  for (let i = 0; i < 2; i++) {
    Assert.ok(await migrate({ id }, PASSWORDS));
    Assert.deepEqual(await savedLogins(), LOGINS);
  }
  const [saved] = await Services.logins.searchLoginsAsync({
    origin: "https://aes.example",
  });
  saved.QueryInterface(Ci.nsILoginMetaInfo);
  Assert.equal(saved.timeCreated, ADDED.getTime());
  Assert.equal(saved.formActionOrigin, "https://aes.example");
  Assert.equal(await IOUtils.computeHexDigest(key, "sha256"), digest);
  Assert.deepEqual(await temporaryCopies(), [], "The copy is deleted");

  const quoted = PathUtils.join(home, "O'Brien ş");
  await IOUtils.makeDirectory(quoted);
  await IOUtils.copy(key, PathUtils.join(quoted, "key4.db"));
  const file = await IOUtils.readJSON(PathUtils.join(id, "logins.json"));
  Assert.deepEqual(
    Cc["@hilalbrowser.com/login-decryptor;1"]
      .createInstance(Ci.nsIHilalLoginDecryptor)
      .decrypt(quoted, "", [file.logins[0].encryptedPassword, "AAAA"]),
    ["şifre 🌙", null]
  );

  await Services.logins.removeAllLoginsAsync();
  const mine = await Services.logins.addLoginAsync(
    Object.assign(
      Cc["@mozilla.org/login-manager/loginInfo;1"].createInstance(
        Ci.nsILoginInfo
      ),
      {
        origin: "https://aes.example",
        formActionOrigin: "https://aes.example",
        httpRealm: null,
        username: "ayşe",
        password: "newer",
        usernameField: "",
        passwordField: "",
      }
    )
  );
  Assert.ok(await migrate({ id }, PASSWORDS));
  Assert.equal(mine.password, "newer");
  Assert.deepEqual(
    await savedLogins(),
    [["https://aes.example", null, "ayşe", "newer"], LOGINS[1]],
    "A newer password in Hilal stays"
  );
  await Services.logins.removeAllLoginsAsync();
});

add_task(async function test_primary_password() {
  await reset();
  const answers = [];
  const questions = [];
  const { prompt } = Services;
  registerCleanupFunction(() => (Services.prompt = prompt));
  Services.prompt = {
    MODAL_TYPE_INTERNAL_WINDOW: prompt.MODAL_TYPE_INTERNAL_WINDOW,
    async asyncPromptPassword(context, type, title, question) {
      questions.push(question);
      const pass = answers.shift();
      const values = { ok: pass !== undefined, pass };
      return { getProperty: name => values[name] };
    },
  };
  const id = await makeLogins("correct horse");

  Assert.ok(!(await migrate({ id }, PASSWORDS)), "The question is canceled");
  Assert.deepEqual(await savedLogins(), []);

  answers.push("wrong", "correct horse");
  Assert.ok(await migrate({ id }, PASSWORDS));
  Assert.deepEqual(await savedLogins(), LOGINS);
  const first = "Enter the primary password of Zen Browser.";
  Assert.deepEqual(questions, [
    first,
    first,
    "That is not the primary password of Zen Browser. Try again.",
  ]);
  Assert.deepEqual(await temporaryCopies(), [], "The copy is deleted");
  await Services.logins.removeAllLoginsAsync();
  Services.prompt = prompt;
});

add_task(async function test_resources() {
  await reset();
  const types = async id =>
    (await new ZenProfileMigrator().getResources({ id })).map(
      ({ type }) => type
    );
  const id = await makeProfile(zenFolder());
  Assert.deepEqual(await types(id), [BOOKMARKS, HISTORY], "No logins");
  Assert.deepEqual(await types(await makeLogins()), [
    BOOKMARKS,
    HISTORY,
    PASSWORDS,
  ]);
});
