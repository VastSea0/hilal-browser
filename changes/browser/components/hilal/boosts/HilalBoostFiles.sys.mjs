/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { HilalBoosts } from "moz-src:///browser/components/hilal/boosts/HilalBoosts.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  DownloadPaths: "resource://gre/modules/DownloadPaths.sys.mjs",
});

const { modeOpen, modeSave, returnCancel } = Ci.nsIFilePicker;

// Resolves to the path that the user chose, or to null.
async function pickPath(win, mode, title, name) {
  const picker = Cc["@mozilla.org/filepicker;1"].createInstance(
    Ci.nsIFilePicker
  );
  picker.init(
    win.browsingContext,
    await win.document.l10n.formatValue(title),
    mode
  );
  picker.appendFilter("JSON", "*.json");
  picker.defaultExtension = "json";
  picker.defaultString = name;
  const result = await new Promise(resolve => picker.open(resolve));
  return result == returnCancel ? null : picker.file.path;
}

/** Boosts as files, which hold the values of one Boost as JSON. */
export const HilalBoostFiles = {
  // Resolves to the values of a new Boost, or to null if the user cancels.
  async load(win) {
    const path = await pickPath(win, modeOpen, "hilal-boost-import-title", "");
    if (!path) {
      return null;
    }
    const values = await IOUtils.readJSON(path);
    if (!Object.keys(HilalBoosts.DEFAULTS).some(name => name in values)) {
      throw new Error(`There is no Boost in ${path}`);
    }
    return HilalBoosts.fromOutside(values);
  },

  async save(win, boost) {
    const name = lazy.DownloadPaths.sanitize(boost.boostName);
    const path = await pickPath(
      win,
      modeSave,
      "hilal-boost-export-title",
      `${name}.json`
    );
    if (path) {
      await IOUtils.writeJSON(path, { ...boost, id: undefined });
    }
  },
};
