/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The first page: what a new user looks for, gathered from the other pages.
 */

import { Preferences } from "chrome://global/content/preferences/Preferences.mjs";
import { SettingGroupManager } from "chrome://browser/content/preferences/config/SettingGroupManager.mjs";
import { SettingPaneManager } from "chrome://browser/content/preferences/config/SettingPaneManager.mjs";
import { accentSwatches } from "chrome://browser/content/hilal/settings/appearance.mjs";
import {
  getWindow,
  segments,
} from "chrome://browser/content/hilal/settings/common.mjs";
import { layoutPicker } from "chrome://browser/content/hilal/settings/tabs-browsing.mjs";

/**
 * Shows a setting of another page here too. No two elements of the document may
 * have the same ID, so it gets a second one.
 *
 * @param {object} item The setting's entry in the items of a group.
 * @returns {object} The entry for this page.
 */
function alsoHere(item) {
  const id = `${item.id}Overview`;
  Preferences.addSetting({
    id,
    deps: [item.id],
    get: (_, deps) => deps[item.id].value,
    set: (value, deps) => {
      deps[item.id].value = value;
    },
    getControlConfig: (config, deps) => deps[item.id].getControlConfig(config),
  });
  return { ...item, id };
}

Preferences.addSetting({
  id: "hilalOverviewToolbar",
  onUserClick: () => getWindow().gCustomizeMode.enter(),
});
Preferences.addSetting({
  id: "hilalOverviewImport",
  onUserClick: () => window.gMainPane.showMigrationWizardDialog(),
});
Preferences.addSetting({
  id: "hilalOverviewWorkspaces",
  onUserClick: () => window.gotoPref("paneWorkspaces"),
});
Preferences.addSetting({ id: "hilalOverviewNewTab" });
Preferences.addSetting({ id: "hilalOverviewShortcuts" });

SettingGroupManager.registerGroups({
  hilalDefaultBrowser: window.createDefaultBrowserConfig({
    includeIsDefaultPane: false,
    hiddenFromSearch: true,
  }),
  hilalOverviewLook: {
    l10nId: "hilal-settings-overview-look",
    headingLevel: 2,
    hiddenFromSearch: true,
    items: [
      alsoHere(layoutPicker),
      alsoHere(
        segments("hilalThemeMode", "hilal-settings-theme-mode", [
          ["system", "hilal-welcome-theme-system"],
          ["light", "hilal-welcome-theme-light"],
          ["dark", "hilal-welcome-theme-dark"],
        ])
      ),
      alsoHere(accentSwatches),
      {
        id: "hilalOverviewToolbar",
        l10nId: "hilal-settings-customize-toolbar",
        iconSrc: "chrome://browser/skin/customize.svg",
        control: "moz-box-button",
      },
    ],
  },
  hilalOverviewPrivacy: {
    l10nId: "hilal-settings-overview-privacy",
    headingLevel: 2,
    hiddenFromSearch: true,
    items: [
      alsoHere(
        segments("hilalLevel", "hilal-settings-overview-level", [
          ["standard", "hilal-welcome-privacy-standard"],
          ["strict", "hilal-welcome-privacy-strict"],
          ["extreme", "hilal-welcome-privacy-extreme"],
        ])
      ),
    ],
  },
  hilalOverviewMore: {
    l10nId: "hilal-settings-overview-more",
    headingLevel: 2,
    hiddenFromSearch: true,
    items: [
      {
        id: "hilalOverviewWorkspaces",
        l10nId: "hilal-settings-overview-workspaces",
        iconSrc: "chrome://browser/content/hilal/icons/workspaces.svg",
        control: "moz-box-button",
      },
      {
        id: "hilalOverviewNewTab",
        l10nId: "hilal-settings-newtab-customize",
        iconSrc: "chrome://browser/skin/home.svg",
        control: "moz-box-link",
        controlAttrs: { href: "about:home#customize" },
      },
      {
        id: "hilalOverviewShortcuts",
        l10nId: "hilal-settings-shortcuts-link",
        iconSrc: "chrome://browser/content/hilal/icons/keyboard.svg",
        control: "moz-box-link",
        controlAttrs: { href: "about:keyboard" },
      },
      {
        id: "hilalOverviewImport",
        l10nId: "hilal-settings-overview-import",
        iconSrc: "chrome://browser/skin/import.svg",
        control: "moz-box-button",
      },
    ],
  },
});

SettingPaneManager.registerPane("overview", {
  l10nId: "hilal-settings-overview",
  iconSrc: "chrome://browser/content/hilal/icons/settings.svg",
  groupIds: [
    "hilalDefaultBrowser",
    "hilalOverviewLook",
    "hilalOverviewPrivacy",
    "hilalOverviewMore",
  ],
});
