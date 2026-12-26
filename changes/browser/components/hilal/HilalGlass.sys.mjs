/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * What the glass window material needs besides its style sheet,
 * content/window/glass.css. docs/GLASS.md describes both.
 */

import { AppConstants } from "resource://gre/modules/AppConstants.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserWindowTracker: "resource:///modules/BrowserWindowTracker.sys.mjs",
});

const PREF_BRANCH = "hilal.glass.";

const NEW_TAB_PAGES = ["about:home", "about:newtab"];

const isOn = () => Services.prefs.getStringPref("hilal.glass.mode") != "off";

// The default branch leaves nothing behind in the profile.
const setDefault = (pref, value) =>
  Services.prefs.getDefaultBranch("").setBoolPref(pref, value);

function updateMica() {
  if (AppConstants.platform == "win") {
    setDefault("widget.windows.mica", isOn());
  }
}

export const HilalGlass = {
  init() {
    Services.prefs.addObserver(PREF_BRANCH, this);
    updateMica();
    // Panels that have been open are not made for a change of this pref.
    if (AppConstants.isPlatformAndVersionAtLeast("macosx", "25")) {
      setDefault("widget.macos.native-popovers", isOn());
    }
  },

  observe() {
    updateMica();
    for (const win of lazy.BrowserWindowTracker.orderedWindows) {
      this.initWindow(win);
      this.updatePage(win, win.gBrowser.currentURI);
    }
  },

  initWindow(win) {
    const opacity = Services.prefs.getIntPref("hilal.glass.opacity");
    win.document.documentElement.style.setProperty(
      "--hilal-glass-opacity",
      `${opacity}%`
    );
  },

  /**
   * Shows the window's glass through the new tab page. Firefox makes a tab
   * opaque whenever its address changes.
   *
   * @param {Window} win A browser window.
   * @param {?nsIURI} uri The address of its selected tab.
   */
  updatePage(win, uri) {
    win.gBrowser.selectedBrowser.toggleAttribute(
      "transparent",
      isOn() && NEW_TAB_PAGES.includes(uri?.specIgnoringRef)
    );
  },
};
