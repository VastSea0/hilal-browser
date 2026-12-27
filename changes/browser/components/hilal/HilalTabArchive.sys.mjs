/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserWindowTracker: "resource:///modules/BrowserWindowTracker.sys.mjs",
  setInterval: "resource://gre/modules/Timer.sys.mjs",
});

const AGE_PREF = "hilal.tabs.archiveAfter";
const HOUR = 60 * 60 * 1000;
const AGES = { "12h": 12 * HOUR, "24h": 24 * HOUR, "7d": 7 * 24 * HOUR };
const CHECK_INTERVAL = HOUR / 6;

const isInUse = tab =>
  tab.selected ||
  tab.multiselected ||
  tab.pinned ||
  tab.group ||
  tab.splitview ||
  tab.soundPlaying ||
  tab.closing;

export const HilalTabArchive = {
  init() {
    this.closeOldTabs();
    lazy.setInterval(() => this.closeOldTabs(), CHECK_INTERVAL);
  },

  /**
   * Closes the tabs that nobody has looked at for as long as the user chose in
   * Settings. The menu of closed tabs has them, with what was typed in them.
   */
  closeOldTabs() {
    const age = AGES[Services.prefs.getStringPref(AGE_PREF)];
    if (!age) {
      return;
    }
    for (const { gBrowser } of lazy.BrowserWindowTracker.orderedWindows) {
      const oldTabs = gBrowser.tabs.filter(
        tab => !isInUse(tab) && Date.now() - tab.lastAccessed > age
      );
      gBrowser.removeTabs(oldTabs, {
        animate: false,
        skipPermitUnload: true,
        suppressWarnAboutClosingWindow: true,
      });
    }
  },
};
