/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { HilalTheme } from "moz-src:///browser/components/hilal/HilalTheme.sys.mjs";

const VERSION_PREF = "hilal.migration.version";

// What a profile from an older Hilal needs once, in order. Only add at the
// end: the pref counts the steps a profile has been through.
const STEPS = [
  // Light and dark are Firefox's own themes now, not a setting for websites
  // that Hilal's window followed.
  function useFirefoxThemes() {
    const pref = "layout.css.prefers-color-scheme.content-override";
    if (Services.prefs.prefHasUserValue(pref)) {
      HilalTheme.setMode(["dark", "light"][Services.prefs.getIntPref(pref)] ?? "system");
      Services.prefs.clearUserPref(pref);
    }
  },
];

export const HilalMigration = {
  run() {
    for (const step of STEPS.slice(Services.prefs.getIntPref(VERSION_PREF, 0))) {
      step();
    }
    Services.prefs.setIntPref(VERSION_PREF, STEPS.length);
  },
};
