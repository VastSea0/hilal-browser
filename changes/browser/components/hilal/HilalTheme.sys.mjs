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
import { HilalWorkspaces } from "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs";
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

const PRIVATE_ACCENT = "#8000d7";

const themes = new Map();

let builtInThemes;
let modeChange = Promise.resolve();

/**
 * Firefox does this once the browser is idle. If that happened while the user
 * chooses a theme, the second installation would undo the choice.
 */
function installBuiltInThemes() {
  builtInThemes ??= lazy.BuiltInThemes.ensureBuiltInThemes();
  return builtInThemes;
}

// What pages ask for, by their window global: { boost, site }.
const pageAccents = new WeakMap();

/** The colors of one browser window. */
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
    this.#show(this.#ownAccent());
  }

  set privateAccent(color) {
    this.#privateAccent = color;
    this.update();
  }

  get pageAccent() {
    // The window may be opening right now and have no tab yet.
    const page =
      this.win.gBrowser?.selectedBrowser?.browsingContext?.currentWindowGlobal;
    const { boost, site } = pageAccents.get(page) ?? {};
    return (
      boost ??
      (Services.prefs.getBoolPref("hilal.theme.followSite") ? site : null)
    );
  }

  update() {
    const { accent } = this;
    this.#show(this.#ownAccent());
    if (this.accent != accent) {
      this.#notify();
    }
  }

  #ownAccent() {
    if (this.isPrivate) {
      return this.#privateAccent;
    }
    if (HilalTheme.usesWorkspaceColors) {
      const { color } =
        this.win.gHilalWorkspaces?.active ?? HilalWorkspaces.lastActive;
      return HilalColors.toHex(color);
    }
    return HilalColors.toHex(
      Services.prefs.getStringPref("hilal.theme.globalAccentColor")
    );
  }

  #show(accent) {
    const color = this.pageAccent ?? accent;
    if (color == this.#shown && accent == this.accent) {
      return;
    }
    this.#shown = color;
    this.accent = accent;
    const { chroma, hue } = HilalColors.toOklch(color);
    // The frame's color changes gradually, the short way around the wheel.
    this.#hue = hue + 360 * Math.round((this.#hue - hue) / 360);
    const theme = {
      accent,
      hue: this.#hue.toFixed(1),
      chroma: chroma.toFixed(3),
    };
    const { style } = this.win.document.documentElement;
    style.setProperty("--hilal-hue", theme.hue);
    style.setProperty("--hilal-chroma", theme.chroma);
    Services.ppmm.sharedData.set(`hilal-theme/${this.id}`, theme);
    // A page that opens right now has to start in the right colors.
    Services.ppmm.sharedData.flush();
  }

  #notify() {
    Services.obs.notifyObservers(this.win, "hilal-theme-changed");
  }
}

export const HilalTheme = {
  init() {
    Services.prefs.addObserver("hilal.theme.", this);
    Services.obs.addObserver(this, HilalWorkspaces.TOPIC);
    installBuiltInThemes();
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
      HilalWorkspaces.enabled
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
    const id = Services.prefs.getStringPref(
      "extensions.activeThemeID",
      MODES.system
    );
    return Object.keys(MODES).find(mode => MODES[mode] == id) ?? null;
  },

  /**
   * Firefox ends up without a theme when one is switched on while another is
   * still starting.
   *
   * @param {string} mode "system", "light" or "dark".
   * @returns {Promise} Resolves when the windows show it.
   */
  setMode(mode) {
    const change = async () => {
      await installBuiltInThemes();
      const all = await lazy.AddonManager.getAddonsByTypes(["theme"]);
      await Promise.allSettled(all.map(theme => theme.startupPromise));
      await all.find(({ id }) => id == MODES[mode]).enable();
    };
    modeChange = modeChange.then(change, change);
    return modeChange;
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
    const theme = themes.get(win);
    if (theme.isPrivate) {
      theme.privateAccent = HilalColors.toHex(color);
    } else if (this.usesWorkspaceColors) {
      HilalWorkspaces.change(win.gHilalWorkspaces.active.id, { color });
    } else {
      Services.prefs.setStringPref(
        "hilal.theme.globalAccentColor",
        HilalColors.toHex(color)
      );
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
