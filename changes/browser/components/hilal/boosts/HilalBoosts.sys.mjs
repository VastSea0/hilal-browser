/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Adapted from Zen Browser's Boosts (src/zen/boosts in
// https://github.com/zen-browser/desktop), also under the MPL 2.0.

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  JSONFile: "resource://gre/modules/JSONFile.sys.mjs",
});

XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "enabled",
  "hilal.boosts.enabled",
  true,
  () => {
    for (const [domain, { activeBoostId, boostEntries }] of Object.entries(
      file?.data ?? {}
    )) {
      const size =
        boostEntries[activeBoostId]?.boostData.sizeOverride ??
        DEFAULTS.sizeOverride;
      if (size != DEFAULTS.sizeOverride) {
        setZoom(domain, lazy.enabled ? size : DEFAULTS.sizeOverride);
      }
    }
    Services.obs.notifyObservers(null, TOPIC);
  }
);

const FILE = "hilal-boosts.jsonlz4";
const TOPIC = "hilal-boosts-changed";
const ZOOM_PREF = "browser.content.full-zoom";

// A new Boost. Files and links with Boosts have the same fields.
const DEFAULTS = {
  boostName: "",

  // Colors move toward a tint, whose hue is an angle on the color wheel. Light
  // colors take the hue that is so many degrees further.
  enableColorBoost: false,
  dotAngleDeg: 132,
  secondaryDotAngleDegDelta: 55,
  // 0 for a vivid tint, 1 for a gray one
  saturation: 0.5,
  brightness: 0.5,
  // 0 for the strongest tint, 1 for none
  contrast: 0.75,
  // The hue of the browser's accent in place of the Boost's own
  autoTheme: false,
  // The other way around: the browser takes the hue for its accent
  tintBrowser: false,

  smartInvert: false,
  nightOnly: false,

  fontFamily: "",
  textCaseOverride: "none",
  sizeOverride: 1,

  zapSelectors: [],
  focusSelectors: [],
  customCSS: "",
};

const RANGES = {
  saturation: [0, 1],
  brightness: [0, 1],
  contrast: [0, 1],
  sizeOverride: [0.3, 5],
};

// The file: { [domain]: { activeBoostId, boostEntries: { [id]: { boostData } } } }
let file;
let loading;

async function load() {
  const { profileDir } = PathUtils;
  file = new lazy.JSONFile({
    path: PathUtils.join(profileDir, FILE),
    compression: "lz4",
  });
  await file.load();

  // Hilal 0.5 stored Boosts before anything was changed in them, and their
  // CSS in files of its own.
  const folder = PathUtils.join(profileDir, "hilal-boosts");
  let isOld = false;
  for (const { boostEntries } of Object.values(file.data)) {
    for (const [id, entry] of Object.entries(boostEntries)) {
      const { changeWasMade } = entry.boostData;
      isOld ||= changeWasMade !== undefined;
      if (changeWasMade === false) {
        delete boostEntries[id];
      } else if (changeWasMade) {
        const customCSS = await IOUtils.readUTF8(
          PathUtils.join(folder, `${id}.css`)
        ).catch(() => "");
        entry.boostData = clean({ ...entry.boostData, customCSS });
      }
    }
  }
  if (isOld) {
    await file._save();
    await IOUtils.remove(folder, { recursive: true, ignoreAbsent: true });
  }
}

// Makes a Boost out of values from anywhere. What is missing or of the wrong
// kind gets its default.
function clean(values) {
  const boost = {};
  for (const [name, normal] of Object.entries(DEFAULTS)) {
    const value = values?.[name];
    if (Array.isArray(normal)) {
      boost[name] = Array.isArray(value) ? value.filter(isSelector) : normal;
    } else if (typeof normal == "number") {
      boost[name] = cleanNumber(name, value);
    } else {
      boost[name] = typeof value == typeof normal ? value : normal;
    }
  }
  return boost;
}

function cleanNumber(name, value) {
  // Hilal 0.5 stored what sliders were set to as strings.
  const number = parseFloat(value);
  if (!Number.isFinite(number)) {
    return DEFAULTS[name];
  }
  const [min, max] = RANGES[name] ?? [-Infinity, Infinity];
  return Math.min(Math.max(number, min), max);
}

function* tokensOf(css) {
  const parser = new InspectorCSSParser(css);
  for (let token; (token = parser.nextToken()); ) {
    yield token;
  }
}

// Selectors become a part of a style sheet as they are. With one of these they
// could bring rules of their own, or break those after them.
const NOT_IN_SELECTORS = [
  "AtKeyword",
  "BadString",
  "BadUrl",
  "CloseCurlyBracket",
  "Comment",
  "CurlyBracketBlock",
  "Semicolon",
];

function isSelector(value) {
  return (
    typeof value == "string" &&
    CSS.supports(`selector(:not(${value}))`) &&
    !tokensOf(value).some(({ tokenType }) =>
      NOT_IN_SELECTORS.includes(tokenType)
    )
  );
}

const LOADING_FUNCTIONS = [
  "image",
  "image-set",
  "-webkit-image-set",
  "src",
  "url",
];

// The style sheets of Boosts have more rights than those of a page. One from
// somebody else must not load anything: together with selectors for what the
// user typed, that would send it to them.
function withoutLoads(css) {
  let safe = "";
  let isImport = false;
  // How many brackets are open, from the one of a loading function on
  let depth = 0;
  for (const { tokenType, text, value } of tokensOf(css)) {
    if (isImport) {
      isImport = tokenType != "Semicolon";
    } else if (depth) {
      if (["Function", "ParenthesisBlock"].includes(tokenType)) {
        depth++;
      } else if (tokenType == "CloseParenthesis") {
        depth--;
      }
    } else if (tokenType == "AtKeyword" && value.toLowerCase() == "import") {
      isImport = true;
    } else if (
      tokenType == "Function" &&
      LOADING_FUNCTIONS.includes(value.toLowerCase())
    ) {
      depth = 1;
      safe += "none";
    } else if (["UnquotedUrl", "BadUrl"].includes(tokenType)) {
      safe += "none";
    } else {
      safe += text;
    }
  }
  return safe;
}

// Firefox remembers the zoom of every site. The size of a Boost is just that.
function setZoom(domain, size) {
  const contentPrefs = Cc["@mozilla.org/content-pref/service;1"].getService(
    Ci.nsIContentPrefService2
  );
  // Private windows have a memory of their own.
  for (const context of [null, Cu.createPrivateLoadContext()]) {
    if (size == DEFAULTS.sizeOverride) {
      contentPrefs.removeByDomainAndName(domain, ZOOM_PREF, context);
    } else {
      contentPrefs.set(domain, ZOOM_PREF, size, context);
    }
  }
}

function update(domain, change) {
  const sizeInUse = () => (HilalBoosts.active(domain) ?? DEFAULTS).sizeOverride;
  const size = sizeInUse();
  const site = (file.data[domain] ??= {
    activeBoostId: null,
    boostEntries: {},
  });
  change(site);
  if (!Object.keys(site.boostEntries).length) {
    delete file.data[domain];
  }
  file.saveSoon();
  if (sizeInUse() != size) {
    setZoom(domain, sizeInUse());
  }
  Services.obs.notifyObservers(null, TOPIC, domain);
}

/**
 * What the user changed about the looks of sites. A site can have several
 * Boosts, and uses one of them at a time.
 */
export const HilalBoosts = {
  /**
   * Sent after every change with the domain, and without one when the Boosts
   * have been read or were turned on or off.
   */
  TOPIC,
  DEFAULTS,

  get enabled() {
    return lazy.enabled;
  },

  /** Fulfilled when the Boosts have been read. Until then there are none. */
  get ready() {
    loading ??= load().then(() => Services.obs.notifyObservers(null, TOPIC));
    return loading;
  },

  // The domains that use a Boost as a Set, or null if they are not read yet.
  get sites() {
    const data = file?.data;
    return data
      ? new Set(Object.keys(data).filter(domain => this.active(domain)))
      : null;
  },

  // The Boosts of a site, each with its id.
  list(domain) {
    const { boostEntries } = file?.data[domain] ?? {};
    return Object.entries(boostEntries ?? {}).map(([id, { boostData }]) => ({
      ...boostData,
      id,
    }));
  },

  get(domain, id) {
    return this.list(domain).find(boost => boost.id == id) ?? null;
  },

  // The Boost that the site uses, or null.
  active(domain) {
    return lazy.enabled
      ? this.get(domain, file?.data[domain]?.activeBoostId)
      : null;
  },

  // The site uses the Boost with this id from now on, or none if it is null.
  activate(domain, id) {
    update(domain, site => (site.activeBoostId = id));
  },

  // The site uses the new Boost from now on. Returns its id.
  add(domain, values) {
    const id = Services.uuid.generateUUID().toString().slice(1, -1);
    update(domain, site => {
      site.boostEntries[id] = { boostData: { ...DEFAULTS, ...values } };
      site.activeBoostId = id;
    });
    return id;
  },

  // Changes some values of a Boost, which the site uses from then on.
  change(domain, id, values) {
    update(domain, site => {
      Object.assign(site.boostEntries[id].boostData, values);
      site.activeBoostId = id;
    });
  },

  remove(domain, id) {
    update(domain, ({ boostEntries }) => delete boostEntries[id]);
  },

  // Makes safe values for `add` out of what came in a file or a link.
  fromOutside(values) {
    const boost = clean(values);
    return { ...boost, customCSS: withoutLoads(boost.customCSS) };
  },

  isSelector,
};
