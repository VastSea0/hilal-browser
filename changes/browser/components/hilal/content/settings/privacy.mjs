/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/* global CONFIG_PANES */

import { Preferences } from "chrome://global/content/preferences/Preferences.mjs";
import { SettingGroupManager } from "chrome://browser/content/preferences/config/SettingGroupManager.mjs";

Preferences.addAll([{ id: "hilal.privacy.level", type: "string" }]);
Preferences.addSetting({ id: "hilalLevel", pref: "hilal.privacy.level" });

SettingGroupManager.registerGroups({
  hilalLevel: {
    l10nId: "hilal-settings-level",
    headingLevel: 2,
    iconSrc: "chrome://browser/skin/preferences/category-privacy-security.svg",
    items: [
      {
        id: "hilalLevel",
        control: "moz-radio-group",
        options: [
          { value: "standard", l10nId: "hilal-settings-level-standard" },
          { value: "strict", l10nId: "hilal-settings-level-strict" },
          { value: "extreme", l10nId: "hilal-settings-level-extreme" },
        ],
      },
    ],
  },
});

CONFIG_PANES.privacy.groupIds.unshift("hilalLevel");
