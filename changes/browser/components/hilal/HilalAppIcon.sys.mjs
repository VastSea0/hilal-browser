/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The color of the app icon: one the user picked, or with hilal.icon.mode
 * "auto" the one closest to the accent of the window.
 *
 * On Linux and Windows every window has an icon of its own; on macOS there is
 * the one in the Dock.
 */

import { AppConstants } from "resource://gre/modules/AppConstants.sys.mjs";
import { HilalColors } from "moz-src:///browser/components/hilal/HilalColors.sys.mjs";
import { HilalTheme } from "moz-src:///browser/components/hilal/HilalTheme.sys.mjs";

async function setDockIcon(color) {
  const dock = Cc["@mozilla.org/widget/macdocksupport;1"].getService(
    Ci.nsIMacDockSupport
  );
  if (color == "default") {
    dock.setApplicationIcon(null);
    return;
  }
  const response = await fetch(
    `chrome://branding/content/logos/macos-${color}.png`
  );
  const image = Cc["@mozilla.org/image/tools;1"]
    .getService(Ci.imgITools)
    .decodeImageFromArrayBuffer(await response.arrayBuffer(), "image/png");
  dock.setApplicationIcon(image);
}

function setWindowIcon(win, color) {
  win.docShell.treeOwner
    .QueryInterface(Ci.nsIInterfaceRequestor)
    .getInterface(Ci.nsIAppWindow)
    .setIcon(color == "default" ? "default" : `hilal-${color}`);
}

export const HilalAppIcon = {
  COLORS: ["default", ...HilalColors.NAMES],

  init() {
    Services.prefs.addObserver("hilal.icon.", this);
    Services.obs.addObserver(this, "hilal-theme-changed");
  },

  observe(subject, topic) {
    if (topic == "hilal-theme-changed") {
      this.update(subject);
      return;
    }
    for (const win of Services.wm.getEnumerator("navigator:browser")) {
      this.update(win);
    }
  },

  initWindow(win) {
    this.update(win);
    if (AppConstants.platform == "macosx") {
      win.addEventListener("activate", () => this.update(win));
    }
  },

  /**
   * @param {Window} win A browser window.
   * @returns {string} The color its icon should have, one of COLORS.
   */
  colorFor(win) {
    if (Services.prefs.getStringPref("hilal.icon.mode") == "auto") {
      return HilalColors.closestName(HilalTheme.accentOf(win)) ?? "default";
    }
    const color = Services.prefs.getStringPref("hilal.icon.color");
    return this.COLORS.includes(color) ? color : "default";
  },

  update(win) {
    const color = this.colorFor(win);
    if (AppConstants.platform == "macosx") {
      setDockIcon(color);
    } else {
      setWindowIcon(win, color);
    }
  },
};
