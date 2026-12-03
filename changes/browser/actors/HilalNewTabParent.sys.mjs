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
const IMAGE_FOLDER = "hilal-newtab";
// Large enough for a 5K screen's width, small enough to send to every page.
const IMAGE_MAX_SIZE = 2560;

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
    Services.prefs.setBoolPref(setting.pref, !!value);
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
  return /^background-\d+\.jpg$/.test(name) ? name : "";
}

/**
 * Copies an image into the profile, scaled down and as a JPEG, and makes it
 * the new tab page's background. The copy is what the page shows, so the
 * original can move or go away.
 *
 * @param {Window} win A browser window, which decodes and scales the image.
 * @param {string} path The image file.
 */
export async function importBackgroundImage(win, path) {
  const bytes = await IOUtils.read(path);
  const url = win.URL.createObjectURL(new win.Blob([bytes]));
  let data;
  try {
    const img = new win.Image();
    img.src = url;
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
  } finally {
    win.URL.revokeObjectURL(url);
  }

  const folder = imageFolder();
  await IOUtils.makeDirectory(folder, { ignoreExisting: true });
  for (const old of await IOUtils.getChildren(folder)) {
    await IOUtils.remove(old, { ignoreAbsent: true });
  }
  // A new name each time, so pages that hold the old image notice.
  const name = `background-${Date.now()}.jpg`;
  await IOUtils.write(PathUtils.join(folder, name), data);
  Services.prefs.setStringPref(IMAGE_PREF, name);
  Services.prefs.setStringPref(SETTINGS.background.pref, "image");
}

async function pickBackgroundImage(win) {
  const picker = Cc["@mozilla.org/filepicker;1"].createInstance(
    Ci.nsIFilePicker
  );
  const title = await win.document.l10n.formatValue(
    "hilal-newtab-bg-choose-image"
  );
  picker.init(win.browsingContext, title, Ci.nsIFilePicker.modeOpen);
  picker.appendFilters(Ci.nsIFilePicker.filterImages);
  const result = await new Promise(resolve => picker.open(resolve));
  if (result != Ci.nsIFilePicker.returnOK || !picker.file) {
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

function resetSettings() {
  for (const { pref } of Object.values(SETTINGS)) {
    Services.prefs.clearUserPref(pref);
  }
  Services.prefs.clearUserPref(IMAGE_PREF);
  IOUtils.remove(imageFolder(), { recursive: true, ignoreAbsent: true }).catch(
    console.error
  );
}

export class HilalNewTabParent extends JSWindowActorParent {
  async receiveMessage(message) {
    // These do not depend on the window showing the page.
    switch (message.name) {
      case "GetSettings": {
        const settings = {};
        for (const [name, setting] of Object.entries(SETTINGS)) {
          settings[name] = getSetting(setting);
        }
        settings.image = imageName();
        if (settings.background == "image" && !settings.image) {
          settings.background = "none";
        }
        return settings;
      }
      case "GetBackgroundImage": {
        const name = imageName();
        if (!name || name != message.data.name) {
          return null;
        }
        try {
          return await IOUtils.read(PathUtils.join(imageFolder(), name));
        } catch (e) {
          return null;
        }
      }
      case "SetSetting":
        setSetting(message.data.name, message.data.value);
        return null;
      case "ResetSettings":
        resetSettings();
        return null;
    }

    const browser = this.browsingContext.top.embedderElement;
    const win = browser?.ownerDocument.defaultView;
    if (!win) {
      return null;
    }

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
        const icons = await getTippyTopIcons();
        const result = {};
        for (const url of message.data.urls) {
          const host = URL.parse(url)?.hostname.replace(/^www\./, "");
          if (icons.has(host)) {
            result[url] = icons.get(host);
          }
        }
        return result;
      }
      case "PickImage":
        return pickBackgroundImage(win);
      case "Navigate": {
        const input = message.data.input;
        // The page's chips open the browser's own panels and windows.
        const actions = {
          "hilal:bookmarks": () => win.SidebarController.show("viewBookmarksSidebar"),
          "hilal:history": () => win.SidebarController.show("viewHistorySidebar"),
          "hilal:downloads": () => win.document.getElementById("Tools:Downloads")?.doCommand(),
          "hilal:settings": () => win.openPreferences(),
          "hilal:settings-home": () => win.openPreferences("paneHome"),
        };
        if (actions[input]) {
          actions[input]();
          return null;
        }
        // The shell loads into the selected tab, which is the one the user
        // typed in unless the tab was switched in the meantime.
        if (win.gBrowser.selectedBrowser == browser) {
          win.gHilalShell?.navigate(input);
        }
        return null;
      }
    }
    return null;
  }
}
