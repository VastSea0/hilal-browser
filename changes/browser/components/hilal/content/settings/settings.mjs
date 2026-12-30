/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * Hilal's part of Settings. Each module changes one page of Firefox's: it adds
 * groups to the page's list in CONFIG_PANES, or settings to one of Firefox's
 * groups. The names of Hilal's settings and groups start with "hilal".
 */

/* global CONFIG_PANES */
/* eslint-disable import/no-unassigned-import */

import "chrome://browser/content/hilal/settings/appearance.mjs";
import "chrome://browser/content/hilal/settings/home.mjs";
import "chrome://browser/content/hilal/settings/overview.mjs";
import "chrome://browser/content/hilal/settings/privacy.mjs";
import "chrome://browser/content/hilal/settings/search.mjs";
import "chrome://browser/content/hilal/settings/tabs-browsing.mjs";
import "chrome://browser/content/hilal/settings/workspaces.mjs";

import "chrome://global/content/elements/moz-checkbox.mjs";
import "chrome://global/content/elements/moz-select.mjs";
import "chrome://global/content/elements/moz-toggle.mjs";
import "chrome://browser/content/preferences/config/about-firefox.mjs";
import "chrome://browser/content/preferences/config/accessibility.mjs";
import { Preferences } from "chrome://global/content/preferences/Preferences.mjs";
import { SettingGroupManager } from "chrome://browser/content/preferences/config/SettingGroupManager.mjs";

// Switches and menus are at the end of their row.
for (const tag of ["moz-checkbox", "moz-select", "moz-toggle"]) {
  customElements.get(tag).inputLayout = "inline-end";
}

// These two have no label next to them, only the title of their group.
for (const [group, id] of [
  ["defaultEngine", "defaultEngineNormal"],
  ["zoom", "defaultZoom"],
]) {
  const select = SettingGroupManager.get(group).items.find(
    item => item.id == id
  );
  select.controlAttrs = { inputlayout: "block" };
}

Preferences.addSetting({ id: "hilalShortcuts" });
SettingGroupManager.get("keyboardAndScrolling").items.push({
  id: "hilalShortcuts",
  l10nId: "hilal-settings-shortcuts-link",
  control: "moz-box-link",
  controlAttrs: { href: "about:keyboard" },
});

const [helpLinks] = SettingGroupManager.get("support").items;
helpLinks.items.find(({ id }) => id == "supportShareIdeas").controlAttrs.href =
  Services.urlFormatter.formatURLPref("app.feedback.baseURL");

// The first page has it.
for (const pane of [CONFIG_PANES.home, CONFIG_PANES.sync]) {
  pane.groupIds = pane.groupIds.filter(id => !id.startsWith("defaultBrowser"));
}

// Hilal sends no data that one could turn off here.
CONFIG_PANES.permissionsData.groupIds = ["permissions"];
