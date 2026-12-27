/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// eslint-disable-next-line import/no-unassigned-import
import "chrome://browser/content/preferences/config/search.mjs";
import { Preferences } from "chrome://global/content/preferences/Preferences.mjs";
import { SettingGroupManager } from "chrome://browser/content/preferences/config/SettingGroupManager.mjs";

Preferences.addSetting({ id: "hilalBangs" });
SettingGroupManager.get("searchShortcuts").items.push({
  id: "hilalBangs",
  l10nId: "hilal-settings-bangs",
  control: "moz-box-item",
});
