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
import "chrome://browser/content/hilal/settings/privacy.mjs";
import "chrome://browser/content/hilal/settings/search.mjs";
import "chrome://browser/content/hilal/settings/tabs-browsing.mjs";
import "chrome://browser/content/hilal/settings/workspaces.mjs";

import "chrome://browser/content/preferences/config/about-firefox.mjs";
import "chrome://browser/content/preferences/config/accessibility.mjs";
import { Preferences } from "chrome://global/content/preferences/Preferences.mjs";
import { SettingGroupManager } from "chrome://browser/content/preferences/config/SettingGroupManager.mjs";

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

// Hilal sends no data that one could turn off here.
CONFIG_PANES.permissionsData.groupIds = ["permissions"];
