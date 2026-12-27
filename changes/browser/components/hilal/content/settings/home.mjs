/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { Preferences } from "chrome://global/content/preferences/Preferences.mjs";
import { SettingGroupManager } from "chrome://browser/content/preferences/config/SettingGroupManager.mjs";

const { AboutPreferences } = ChromeUtils.importESModule(
  // eslint-disable-next-line mozilla/no-newtab-refs-outside-newtab
  "resource://newtab/lib/AboutPreferences.sys.mjs"
);
const { Management } = ChromeUtils.importESModule(
  "resource://gre/modules/Extension.sys.mjs"
);

Preferences.addAll([{ id: "hilal.newtab.mode", type: "string" }]);
Preferences.addSetting({
  id: "hilalCommandBar",
  pref: "hilal.newtab.mode",
  get: mode => mode == "commandbar",
  set: usesBar => (usesBar ? "commandbar" : "page"),
});
Preferences.addSetting({ id: "hilalCustomizeNewTab" });

/**
 * Firefox's own new tab page adds the groups of the Home settings. Hilal's does
 * it for the home page, and has its other choices on the page itself.
 */
class HomeSettings extends AboutPreferences {
  _setupHomeGroup() {
    return {
      inProgress: true,
      headingLevel: 2,
      iconSrc: "chrome://browser/skin/home.svg",
      l10nId: "hilal-settings-newtab",
      items: [
        {
          id: "hilalCustomizeNewTab",
          control: "moz-box-link",
          controlAttrs: { href: "about:home#customize" },
          iconSrc: "chrome://browser/skin/customize.svg",
          l10nId: "hilal-settings-newtab-customize",
        },
      ],
    };
  }
}
// Add-ons can take over the home page. Their API tells it only once it is loaded.
Management.asyncLoadSettingsModules();
new HomeSettings().observe(window);

const homepage = SettingGroupManager.get("homepage");
const newTabs = homepage.items.findIndex(({ id }) => id == "homepageNewTabs");
homepage.items.splice(newTabs + 1, 0, {
  id: "hilalCommandBar",
  l10nId: "hilal-settings-command-bar",
});
