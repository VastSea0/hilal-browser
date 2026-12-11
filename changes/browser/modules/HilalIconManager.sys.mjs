/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { AppConstants } from "resource://gre/modules/AppConstants.sys.mjs";

const PREF_MODE = "hilal.icon.mode";
const PREF_COLOR = "hilal.icon.color";

export const ICON_VARIANTS = [
  { id: "default", hex: "#3284d9", label: "Hilal" },
  { id: "purple", hex: "#9c27b0", label: "Purple" },
  { id: "blue", hex: "#1e88e5", label: "Blue" },
  { id: "turquoise", hex: "#00897b", label: "Teal" },
  { id: "green", hex: "#43a047", label: "Green" },
  { id: "yellow", hex: "#ffb300", label: "Yellow" },
  { id: "orange", hex: "#fb8c00", label: "Orange" },
  { id: "red", hex: "#e53935", label: "Red" },
  { id: "pink", hex: "#e91e63", label: "Pink" },
];

const VARIANT_IDS = new Set(ICON_VARIANTS.map(v => v.id));
const COLOR_ANCHORS = ICON_VARIANTS.filter(v => v.id !== "default");
const EXACT_HEX_MAP = {
  "#af51f5": "purple",
  "#37adff": "blue",
  "#00c79a": "turquoise",
  "#51cd00": "green",
  "#ffcb00": "yellow",
  "#ff9f00": "orange",
  "#ff613d": "red",
  "#ff4bda": "pink",
};

function hexToRgb(hex) {
  if (!hex || typeof hex !== "string") {
    return null;
  }
  let clean = hex.trim();
  if (clean.startsWith("#")) {
    clean = clean.slice(1);
  }
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map(c => c + c)
      .join("");
  }
  if (clean.length !== 6) {
    return null;
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) {
    return null;
  }
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToOklab(r, g, b) {
  const toLinear = c => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

const ANCHOR_LABS = COLOR_ANCHORS.map(anchor => {
  const [r, g, b] = hexToRgb(anchor.hex);
  return { id: anchor.id, lab: rgbToOklab(r, g, b) };
});

export function colorIdForAccent(accent) {
  if (!accent || typeof accent !== "string") {
    return "default";
  }
  const key = accent.trim().toLowerCase();
  if (VARIANT_IDS.has(key)) {
    return key;
  }
  if (EXACT_HEX_MAP[key]) {
    return EXACT_HEX_MAP[key];
  }
  const rgb = hexToRgb(key);
  if (!rgb) {
    return "default";
  }
  const target = rgbToOklab(rgb[0], rgb[1], rgb[2]);
  const chroma = Math.hypot(target.a, target.b);
  if (chroma < 0.03) {
    return "default";
  }
  // Compare normalized chroma direction (hue) with a light weight on lightness
  // so vibrant/pastel Material accents map to their natural color family.
  const targetA = target.a / chroma;
  const targetB = target.b / chroma;
  let bestId = "default";
  let bestDist = Infinity;
  for (const anchor of ANCHOR_LABS) {
    const aChroma = Math.hypot(anchor.lab.a, anchor.lab.b);
    const dHueA = targetA - anchor.lab.a / aChroma;
    const dHueB = targetB - anchor.lab.b / aChroma;
    const dL = (target.L - anchor.lab.L) * 0.35;
    const dist = dHueA * dHueA + dHueB * dHueB + dL * dL;
    if (dist < bestDist) {
      bestDist = dist;
      bestId = anchor.id;
    }
  }
  return bestId;
}

class IconManager {
  #initialized = false;
  #lastAppliedColor = null;
  #macImageCache = new Map();
  #macPending = null;

  init() {
    if (this.#initialized) {
      return;
    }
    this.#initialized = true;
    Services.prefs.addObserver(PREF_MODE, this);
    Services.prefs.addObserver(PREF_COLOR, this);
    Services.obs.addObserver(this, "hilal-accent-changed");
    Services.obs.addObserver(this, "quit-application");
  }

  observe(subject, topic, data) {
    if (topic === "quit-application") {
      Services.prefs.removeObserver(PREF_MODE, this);
      Services.prefs.removeObserver(PREF_COLOR, this);
      Services.obs.removeObserver(this, "hilal-accent-changed");
      Services.obs.removeObserver(this, "quit-application");
      this.#macImageCache.clear();
      return;
    }
    if (topic === "hilal-accent-changed") {
      if (this.getMode() !== "auto") {
        return;
      }
      const win = subject?.wrappedJSObject || subject;
      this.syncAll(win);
      return;
    }
    if (topic === "nsPref:changed" && (data === PREF_MODE || data === PREF_COLOR)) {
      this.syncAll();
    }
  }

  getMode() {
    const mode = Services.prefs.getStringPref(PREF_MODE, "manual");
    return mode === "auto" ? "auto" : "manual";
  }

  getManualColor() {
    const color = Services.prefs.getStringPref(PREF_COLOR, "default");
    return VARIANT_IDS.has(color) ? color : "default";
  }

  resolveEffectiveColorId(sourceWindow = null) {
    if (this.getMode() === "manual") {
      return this.getManualColor();
    }
    const win =
      sourceWindow ||
      Services.wm.getMostRecentBrowserWindow?.() ||
      Services.wm.getMostRecentWindow("navigator:browser");
    let accent = null;
    try {
      accent = win?.MaterialYouTheme?.getEffectiveColor?.() || null;
    } catch (e) {}
    if (!accent) {
      try {
        accent = Services.ppmm?.sharedData?.get("hilal:activeTheme")?.accent || null;
      } catch (e) {}
    }
    if (!accent) {
      accent = Services.prefs.getStringPref("hilal.theme.globalAccentColor", "#af51f5");
    }
    return colorIdForAccent(accent);
  }

  onWindowReady(win) {
    this.init();
    const colorId = this.resolveEffectiveColorId(win);
    this.#applyToWindow(win, colorId);
    if (AppConstants.platform === "macosx" && colorId !== this.#lastAppliedColor) {
      this.#lastAppliedColor = colorId;
      this.#applyMacDockIcon(colorId);
    }
  }

  syncAll(sourceWindow = null) {
    this.init();
    const colorId = this.resolveEffectiveColorId(sourceWindow);
    this.#lastAppliedColor = colorId;

    const windows = Services.wm.getEnumerator("navigator:browser");
    while (windows.hasMoreElements()) {
      const win = windows.getNext();
      if (!win.closed) {
        this.#applyToWindow(win, colorId);
      }
    }

    if (AppConstants.platform === "macosx") {
      this.#applyMacDockIcon(colorId);
    }
  }

  #applyToWindow(win, colorId) {
    if (AppConstants.platform !== "win" && AppConstants.platform !== "linux") {
      return;
    }
    try {
      const appWin = win.docShell.treeOwner
        .QueryInterface(Ci.nsIInterfaceRequestor)
        .getInterface(Ci.nsIAppWindow);
      const spec = colorId === "default" ? "default" : `hilal-${colorId}`;
      appWin.setIcon(spec);
    } catch (e) {}
  }

  async #applyMacDockIcon(colorId) {
    this.#macPending = colorId;
    try {
      const dockSupport = Cc["@mozilla.org/widget/macdocksupport;1"].getService(
        Ci.nsIMacDockSupport
      );
      if (colorId === "default") {
        dockSupport.setApplicationIcon(null);
        return;
      }
      let img = this.#macImageCache.get(colorId);
      if (!img) {
        const res = await fetch(`chrome://branding/content/logos/macos-${colorId}.png`);
        if (!res.ok) {
          return;
        }
        const buf = await res.arrayBuffer();
        const imgTools = Cc["@mozilla.org/image/tools;1"].getService(Ci.imgITools);
        img = imgTools.decodeImageFromArrayBuffer(buf, "image/png");
        this.#macImageCache.set(colorId, img);
      }
      if (this.#macPending === colorId) {
        dockSupport.setApplicationIcon(img);
      }
    } catch (e) {
      console.warn("HilalIconManager: failed to update macOS Dock icon:", e);
    }
  }
}

export const HilalIconManager = new IconManager();
