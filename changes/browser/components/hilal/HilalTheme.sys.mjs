/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The accent color of every browser window.
 *
 * theme/tokens.css works out all of Hilal's colors from the accent's hue and
 * chroma. They are set here on the window, and shared with the pages that wear
 * the window's colors (HilalThemeChild).
 *
 * A window's own accent is the color of its workspace, or one color for the
 * whole browser. The page that is open can replace it, with the color of its
 * Boost or, with hilal.theme.followSite, with its own.
 *
 * "hilal-theme-changed" is sent with the window as its subject when the
 * window's own accent changes and when the window turns light or dark.
 */

import { HilalColors } from "moz-src:///browser/components/hilal/HilalColors.sys.mjs";
import { PrivateBrowsingUtils } from "resource://gre/modules/PrivateBrowsingUtils.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  AddonManager: "resource://gre/modules/AddonManager.sys.mjs",
  BuiltInThemes: "resource:///modules/BuiltInThemes.sys.mjs",
});

const MODES = {
  system: "default-theme@mozilla.org",
  light: "firefox-compact-light@mozilla.org",
  dark: "firefox-compact-dark@mozilla.org",
};

const PREF_BRANCHES = ["hilal.theme.", "hilal.workspaces."];
const PRIVATE_ACCENT = "#8000d7";

const themes = new Map();

// What pages ask for, by their window global: { boost, site }.
const pageAccents = new WeakMap();

class WindowTheme {
  #privateAccent = PRIVATE_ACCENT;
  #shown = null;
  #hue = 0;

  constructor(win) {
    this.win = win;
    this.id = win.docShell.outerWindowID;
    this.isPrivate = PrivateBrowsingUtils.isWindowPrivate(win);
    this.darkScheme = win.matchMedia("(prefers-color-scheme: dark)");
    this.darkScheme.addEventListener("change", () => this.#notify());
    this.accent = this.#ownAccent();
    this.#show();
  }

  set privateAccent(color) {
    this.#privateAccent = color;
    this.update();
  }

  get pageAccent() {
    const page = this.win.gBrowser?.selectedBrowser.browsingContext?.currentWindowGlobal;
    const { boost, site } = pageAccents.get(page) ?? {};
    return boost ?? (Services.prefs.getBoolPref("hilal.theme.followSite") ? site : null);
  }

  update() {
    const accent = this.#ownAccent();
    const changed = accent != this.accent;
    this.accent = accent;
    this.#show();
    if (changed) {
      this.#notify();
    }
  }

  #ownAccent() {
    if (this.isPrivate) {
      return this.#privateAccent;
    }
    if (HilalTheme.usesWorkspaceColors) {
      return workspaceColor(this.win);
    }
    return HilalColors.toHex(Services.prefs.getStringPref("hilal.theme.globalAccentColor"));
  }

  #show() {
    const color = this.pageAccent ?? this.accent;
    if (color == this.#shown) {
      return;
    }
    this.#shown = color;
    const { chroma, hue } = HilalColors.toOklch(color);
    // The frame's color changes gradually, the short way around the wheel.
    this.#hue = hue + 360 * Math.round((this.#hue - hue) / 360);
    const numbers = { hue: this.#hue.toFixed(1), chroma: chroma.toFixed(3) };
    const { style } = this.win.document.documentElement;
    style.setProperty("--hilal-hue", numbers.hue);
    style.setProperty("--hilal-chroma", numbers.chroma);
    Services.ppmm.sharedData.set(`hilal-theme/${this.id}`, numbers);
    // A page that opens right now has to start in the right colors.
    Services.ppmm.sharedData.flush();
  }

  #notify() {
    Services.obs.notifyObservers(this.win, "hilal-theme-changed");
  }
}

function workspaceColor(win) {
  let workspaces = [];
  try {
    workspaces = JSON.parse(Services.prefs.getStringPref("hilal.workspaces.data"));
  } catch {
    // Not valid JSON. HilalWorkspaces starts over then.
  }
  const id =
    win.gHilalWorkspaces?._activeId || Services.prefs.getStringPref("hilal.workspaces.active");
  const workspace = workspaces.find(w => w.id == id) ?? workspaces[0];
  return HilalColors.toHex(HilalColors.normalize(workspace?.color) ?? HilalColors.DEFAULT);
}

export const HilalTheme = {
  init() {
    for (const branch of PREF_BRANCHES) {
      Services.prefs.addObserver(branch, this);
    }
  },

  observe() {
    for (const theme of themes.values()) {
      theme.update();
    }
  },

  // Runs before the window is first laid out, so it opens in its colors.
  initWindow(win) {
    themes.set(win, new WindowTheme(win));
  },

  uninitWindow(win) {
    Services.ppmm.sharedData.delete(`hilal-theme/${themes.get(win).id}`);
    themes.delete(win);
  },

  /**
   * Another workspace or another page is showing.
   *
   * @param {Window} win A browser window.
   */
  update(win) {
    themes.get(win)?.update();
  },

  get usesWorkspaceColors() {
    return (
      Services.prefs.getStringPref("hilal.theme.accentMode") != "global" &&
      Services.prefs.getBoolPref("hilal.workspaces.enabled")
    );
  },

  /**
   * @param {Window} win The window a page is in, which may not be a browser's.
   * @returns {string} Its own accent as "#rrggbb", whatever the page asks for.
   */
  accentOf(win) {
    return themes.get(win)?.accent ?? HilalColors.toHex(HilalColors.DEFAULT);
  },

  /**
   * @param {Window} win A browser window.
   * @returns {?string} The accent it takes from the page that is open.
   */
  pageAccentOf(win) {
    return themes.get(win).pageAccent;
  },

  /**
   * @returns {?string} "system", "light" or "dark", which are three of
   *   Firefox's own themes, or null while another theme is on.
   */
  get mode() {
    const id = Services.prefs.getStringPref("extensions.activeThemeID", MODES.system);
    return Object.keys(MODES).find(mode => MODES[mode] == id) ?? null;
  },

  async setMode(mode) {
    // Until the browser is idle, only the theme in use is installed.
    await lazy.BuiltInThemes.ensureBuiltInThemes();
    const theme = await lazy.AddonManager.getAddonByID(MODES[mode]);
    await theme.enable();
  },

  /**
   * @param {Window} win The window a page is in, which may not be a browser's.
   * @returns {boolean} Whether it is dark right now.
   */
  isDark(win) {
    return themes.get(win)?.darkScheme.matches ?? false;
  },

  /**
   * Gives a window's workspace, or the whole browser, a new accent. A private
   * window keeps it to itself.
   *
   * @param {Window} win A browser window.
   * @param {string} color A color as HilalColors stores it.
   */
  setAccent(win, color) {
    win.gHilalGlass.onAccentPicked();
    const theme = themes.get(win);
    if (theme.isPrivate) {
      theme.privateAccent = HilalColors.toHex(color);
    } else if (this.usesWorkspaceColors) {
      win.gHilalWorkspaces.setActiveColor(color);
    } else {
      Services.prefs.setStringPref("hilal.theme.globalAccentColor", HilalColors.toHex(color));
    }
  },

  /**
   * @param {WindowGlobalParent} page
   * @param {"boost"|"site"} source Whether its Boost or the page itself asks.
   * @param {?string} color "#rrggbb", or null for none.
   */
  setPageAccent(page, source, color) {
    pageAccents.set(page, { ...pageAccents.get(page), [source]: color });
    this.update(page.browsingContext.topChromeWindow);
  },
};
