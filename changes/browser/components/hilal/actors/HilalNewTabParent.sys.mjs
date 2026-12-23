/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Firefox ships large icons for popular sites with its own new tab page.
const TIPPYTOP_PATH = "chrome://activity-stream/content/data/content/tippytop/";
let gTippyTopIcons = null;

function getTippyTopIcons() {
  gTippyTopIcons ??= fetch(`${TIPPYTOP_PATH}top_sites.json`)
    .then(response => response.json())
    .then(sites => {
      const icons = new Map();
      for (const site of sites) {
        for (const domain of site.domains) {
          icons.set(domain, TIPPYTOP_PATH + site.image_url);
        }
      }
      return icons;
    })
    .catch(() => new Map());
  return gTippyTopIcons;
}

const BACKGROUND_COLORS = ["sage", "sky", "lavender", "rose", "sand", "slate"];

// What the page's Customize sheet may change. Settings > Home and startup
// shows the same prefs, with their defaults in Hilal's default prefs.
const SETTINGS = {
  background: {
    pref: "hilal.newtab.background",
    values: ["none", "tint", "color", "image"],
  },
  color: { pref: "hilal.newtab.background.color", values: BACKGROUND_COLORS },
  clockShapes: { pref: "hilal.newtab.clock.shapes", type: "bool" },
  clockFormat: {
    pref: "hilal.newtab.clock.format",
    values: ["auto", "12", "24"],
  },
  date: { pref: "hilal.newtab.date", type: "bool" },
  shortcuts: { pref: "hilal.newtab.shortcuts", type: "bool" },
  rows: { pref: "hilal.newtab.shortcuts.rows", type: "int", values: [1, 2] },
  chips: { pref: "hilal.newtab.chips", type: "bool" },
};
const IMAGE_PREF = "hilal.newtab.background.image";
const SEEDS_PREF = "hilal.newtab.background.seeds";
const IMAGE_FOLDER = "hilal-newtab";
// Large enough for a 5K screen's width, small enough to send to every page.
const IMAGE_MAX_SIZE = 2560;
const MAX_INPUT_BYTES = 32 * 1024 * 1024;
const MAX_INPUT_PIXELS = 64 * 1024 * 1024;
let imageOperation = Promise.resolve();
let cachedImage = null;

function queueImageOperation(task) {
  const operation = imageOperation.then(task);
  imageOperation = operation.catch(() => {});
  return operation;
}

function getSetting({ pref, type, values }) {
  if (type == "bool") {
    return Services.prefs.getBoolPref(pref, true);
  }
  const value =
    type == "int"
      ? Services.prefs.getIntPref(pref, values[values.length - 1])
      : Services.prefs.getStringPref(pref, values[0]);
  return values.includes(value) ? value : values[0];
}

function setSetting(name, value) {
  const setting = Object.hasOwn(SETTINGS, name) ? SETTINGS[name] : null;
  if (!setting) {
    return;
  }
  if (setting.type == "bool") {
    if (typeof value == "boolean") {
      Services.prefs.setBoolPref(setting.pref, value);
    }
  } else if (!setting.values.includes(value)) {
    // Anything else did not come from the sheet.
  } else if (setting.type == "int") {
    Services.prefs.setIntPref(setting.pref, value);
  } else {
    Services.prefs.setStringPref(setting.pref, value);
  }
}

function imageFolder() {
  return PathUtils.join(PathUtils.profileDir, IMAGE_FOLDER);
}

// The picked image's file name, only as Hilal writes it.
function imageName() {
  const name = Services.prefs.getStringPref(IMAGE_PREF, "");
  return /^background-(?:\d+|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})\.jpg$/i.test(name) ? name : "";
}

function seedColors() {
  return Services.prefs
    .getStringPref(SEEDS_PREF, "")
    .split(",")
    .filter(color => /^#[0-9a-f]{6}$/.test(color));
}

function toOklch(r, g, b) {
  const linear = c => {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [lr, lg, lb] = [linear(r), linear(g), linear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}

const toHex = rgb =>
  "#" + rgb.map(c => Math.round(c).toString(16).padStart(2, "0")).join("");

/**
 * Up to four seed colors for Material You, from a small sample of the
 * image: pixels are grouped by hue, and groups of vivid, mid-tone pixels win.
 * Grays only come out of an image without any color.
 *
 * @param {ImageData} pixels
 * @returns {string[]} "#rrggbb" colors, the strongest first.
 */
export function extractSeedColors({ data }) {
  const HUE_STEP = 15;
  const groups = new Map();
  const all = [0, 0, 0];
  let count = 0;
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    all[0] += r;
    all[1] += g;
    all[2] += b;
    count++;
    const [L, C, H] = toOklch(r, g, b);
    if (C < 0.04 || L < 0.25 || L > 0.92) {
      continue;
    }
    const weight = Math.min(C, 0.25) * (1 - Math.abs(L - 0.62));
    const key = Math.floor(H / HUE_STEP);
    const group = groups.get(key) ?? { key, n: 0, score: 0, rgb: [0, 0, 0] };
    group.n++;
    group.score += weight;
    group.rgb[0] += r * weight;
    group.rgb[1] += g * weight;
    group.rgb[2] += b * weight;
    groups.set(key, group);
  }
  const buckets = 360 / HUE_STEP;
  const chosen = [];
  for (const group of [...groups.values()].sort((a, b) => b.score - a.score)) {
    // Too few pixels to stand for the image, or too close to a chosen hue.
    if (group.n < count * 0.01) {
      continue;
    }
    const near = chosen.some(other => {
      const distance = Math.abs(other.key - group.key);
      return Math.min(distance, buckets - distance) < 2;
    });
    if (!near) {
      chosen.push(group);
    }
    if (chosen.length == 4) {
      break;
    }
  }
  if (!chosen.length) {
    return count ? [toHex(all.map(c => c / count))] : [];
  }
  return chosen.map(group => toHex(group.rgb.map(c => c / group.score)));
}

/**
 * Copies an image into the profile, scaled down and as a JPEG, and makes it
 * the new tab page's background. The copy is what the page shows, so the
 * original can move or go away.
 *
 * @param {Window} win A browser window, which decodes and scales the image.
 * @param {string} path The image file.
 */
export function importBackgroundImage(win, path) {
  return queueImageOperation(() => saveBackgroundImage(win, path));
}

async function saveBackgroundImage(win, path) {
  if ((await IOUtils.stat(path)).size > MAX_INPUT_BYTES) throw new Error("Image file too large");
  const bytes = await IOUtils.read(path, { maxBytes: MAX_INPUT_BYTES + 1 });
  if (bytes.length > MAX_INPUT_BYTES) throw new Error("Image file too large");
  const url = win.URL.createObjectURL(new win.Blob([bytes]));
  let data, seeds;
  try {
    const img = new win.Image();
    img.decoding = "async";
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error("Could not load image"));
      img.src = url;
    });
    if (!img.naturalWidth || !img.naturalHeight ||
        img.naturalWidth * img.naturalHeight > MAX_INPUT_PIXELS) {
      throw new Error("Image dimensions too large");
    }
    await img.decode();
    const scale = Math.min(
      1,
      IMAGE_MAX_SIZE / Math.max(img.naturalWidth, img.naturalHeight)
    );
    const canvas = win.document.createElementNS(
      "http://www.w3.org/1999/xhtml",
      "canvas"
    );
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const context = canvas.getContext("2d");
    // A JPEG has no transparency; see-through parts become a neutral gray.
    context.fillStyle = "#808080";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve =>
      canvas.toBlob(resolve, "image/jpeg", 0.9)
    );
    data = new Uint8Array(await blob.arrayBuffer());

    const sample = win.document.createElementNS(
      "http://www.w3.org/1999/xhtml",
      "canvas"
    );
    const sampleScale = 64 / Math.max(canvas.width, canvas.height);
    sample.width = Math.max(1, Math.round(canvas.width * sampleScale));
    sample.height = Math.max(1, Math.round(canvas.height * sampleScale));
    const sampleContext = sample.getContext("2d");
    sampleContext.drawImage(canvas, 0, 0, sample.width, sample.height);
    seeds = extractSeedColors(
      sampleContext.getImageData(0, 0, sample.width, sample.height)
    );
  } finally {
    win.URL.revokeObjectURL(url);
  }

  const folder = imageFolder();
  await IOUtils.makeDirectory(folder, { ignoreExisting: true });
  const oldName = imageName();
  const leaf = `background-${Services.uuid.generateUUID().toString().slice(1, -1)}.jpg`;
  const name = PathUtils.join(folder, leaf);
  try {
    await IOUtils.write(name, data, { tmpPath: name + ".tmp" });
    Services.prefs.setStringPref(SEEDS_PREF, seeds.join(","));
    Services.prefs.setStringPref(IMAGE_PREF, leaf);
    Services.prefs.setStringPref(SETTINGS.background.pref, "image");
    cachedImage = { name: leaf, bytes: Promise.resolve(data) };
  } catch (error) {
    await IOUtils.remove(name, { ignoreAbsent: true });
    throw error;
  }
  if (oldName && oldName !== leaf) {
    await IOUtils.remove(PathUtils.join(folder, oldName), { ignoreAbsent: true }).catch(console.error);
  }
}

// The image's color becomes the active workspace's, as when it is picked
// from the workspace's colors; with one color for everything, that one.
function useSeedColor(win, color) {
  if (!seedColors().includes(color)) {
    return;
  }
  win.gHilalGlass?.onAccentPicked?.();
  const mode = Services.prefs.getStringPref("hilal.theme.accentMode", "workspace");
  if (mode == "global") {
    Services.prefs.setStringPref("hilal.theme.globalAccentColor", color);
  } else {
    win.gHilalShell?.setWorkspaceAccent(color);
  }
}

async function pickBackgroundImage(win, isActive) {
  const picker = Cc["@mozilla.org/filepicker;1"].createInstance(
    Ci.nsIFilePicker
  );
  const title = await win.document.l10n.formatValue(
    "hilal-newtab-bg-choose-image"
  );
  if (!isActive()) {
    return false;
  }
  picker.init(win.browsingContext, title, Ci.nsIFilePicker.modeOpen);
  picker.appendFilters(Ci.nsIFilePicker.filterImages);
  const result = await new Promise(resolve => picker.open(resolve));
  if (result != Ci.nsIFilePicker.returnOK || !picker.file || !isActive()) {
    return false;
  }
  try {
    await importBackgroundImage(win, picker.file.path);
    return true;
  } catch (e) {
    console.error("Hilal could not use this image:", e);
    return false;
  }
}

export function resetSettings() {
  return queueImageOperation(async () => {
    cachedImage = null;
    for (const { pref } of Object.values(SETTINGS)) {
      Services.prefs.clearUserPref(pref);
    }
    Services.prefs.clearUserPref(IMAGE_PREF);
    Services.prefs.clearUserPref(SEEDS_PREF);
    await IOUtils.remove(imageFolder(), { recursive: true, ignoreAbsent: true });
  });
}

export class HilalNewTabParent extends JSWindowActorParent {
  async receiveMessage(message) {
    const context = this.browsingContext;
    const global = this.manager;
    if (!context || context.parent || !global?.isCurrentGlobal ||
        !["about:home", "about:newtab"].includes(global.documentURI?.spec.split(/[?#]/, 1)[0])) {
      return null;
    }

    switch (message.name) {
      case "GetSettings": {
        const settings = {};
        for (const [name, setting] of Object.entries(SETTINGS)) {
          settings[name] = getSetting(setting);
        }
        settings.image = imageName();
        settings.seeds = settings.image ? seedColors() : [];
        if (settings.background == "image" && !settings.image) {
          settings.background = "none";
        }
        return settings;
      }
      case "GetBackgroundImage": {
        const name = imageName();
        if (!name || name != message.data?.name) {
          return null;
        }
        try {
          if (getSetting(SETTINGS.background) !== "image") return null;
          if (cachedImage?.name !== name) {
            cachedImage = { name, bytes: IOUtils.read(PathUtils.join(imageFolder(), name)) };
          }
          return await cachedImage.bytes;
        } catch (e) {
          if (cachedImage?.name === name) cachedImage = null;
          return null;
        }
      }
    }

    const browser = context.embedderElement;
    const win = browser?.ownerDocument.defaultView;
    if (!win) {
      return null;
    }

    const isActive = () =>
      global.isCurrentGlobal && browser === win.gBrowser?.selectedBrowser;
    switch (message.name) {
      case "GetTheme": {
        // The page uses the same Material tokens as the browser chrome.
        const theme = win.MaterialYouTheme?.getThemeData() ?? {};
        const style = win.document.documentElement.style;
        const tokens = {};
        for (let i = 0; i < style.length; i++) {
          if (style[i].startsWith("--") && !style[i].startsWith("--md-sys-")) {
            tokens[style[i]] = style.getPropertyValue(style[i]);
          }
        }
        return { ...theme, tokens };
      }
      case "GetSiteIcons": {
        if (!Array.isArray(message.data?.urls)) {
          return null;
        }
        const icons = await getTippyTopIcons();
        const result = Object.create(null);
        for (const url of message.data.urls) {
          if (typeof url != "string") {
            continue;
          }
          const host = URL.parse(url)?.hostname.replace(/^www\./, "");
          if (icons.has(host)) {
            result[url] = icons.get(host);
          }
        }
        return result;
      }
    }
    if (!isActive()) {
      return null;
    }
    switch (message.name) {
      case "SetSetting":
        if (typeof message.data?.name == "string") {
          setSetting(message.data.name, message.data.value);
        }
        return null;
      case "ResetSettings":
        return resetSettings();
      case "PickImage":
        return pickBackgroundImage(win, isActive);
      case "UseSeedColor":
        useSeedColor(win, message.data?.color);
        return null;
      case "Navigate": {
        const input = message.data?.input;
        if (typeof input != "string" || !input.trim()) {
          return null;
        }
        // The page's chips open the browser's own panels and windows.
        const actions = {
          "hilal:bookmarks": () => win.SidebarController.show("viewBookmarksSidebar"),
          "hilal:history": () => win.SidebarController.show("viewHistorySidebar"),
          "hilal:downloads": () => win.document.getElementById("Tools:Downloads")?.doCommand(),
          "hilal:settings": () => win.openPreferences(),
          "hilal:settings-home": () => win.openPreferences("paneHome"),
        };
        if (Object.hasOwn(actions, input)) {
          actions[input]();
          return null;
        }
        win.gHilalShell?.navigate(input);
        return null;
      }
    }
    return null;
  }
}
