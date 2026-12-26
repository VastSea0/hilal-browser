/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/* global CONFIG_PANES */

// eslint-disable-next-line import/no-unassigned-import
import "chrome://browser/content/preferences/config/tabs-browsing.mjs";
import { Preferences } from "chrome://global/content/preferences/Preferences.mjs";
import { SettingGroupManager } from "chrome://browser/content/preferences/config/SettingGroupManager.mjs";

const { OPEN_NEWWINDOW, OPEN_NEWTAB, OPEN_NEWTAB_AFTER_CURRENT } =
  Ci.nsIBrowserDOMWindow;

Preferences.addAll([
  { id: "hilal.peek.enabled", type: "bool" },
  { id: "hilal.tabs.archiveAfter", type: "string" },
  { id: "hilal.toolbar.autohide", type: "bool" },
  { id: "hilal.toolbar.inSidebar", type: "bool" },
]);

// Firefox knows two layouts. In Hilal's third, the toolbar is in the sidebar.
Preferences.addSetting({
  id: "hilalToolbarInSidebar",
  pref: "hilal.toolbar.inSidebar",
});
Preferences.addSetting({
  id: "hilalLayout",
  pref: "sidebar.verticalTabs",
  deps: ["hilalToolbarInSidebar"],
  get: (hasVerticalTabs, { hilalToolbarInSidebar }) => {
    if (!hasVerticalTabs) {
      return "horizontal";
    }
    return hilalToolbarInSidebar.value ? "sidebar" : "vertical";
  },
  set: (layout, { hilalToolbarInSidebar }) => {
    hilalToolbarInSidebar.value = layout == "sidebar";
    return layout != "horizontal";
  },
});
Preferences.addSetting({
  id: "hilalHideToolbar",
  pref: "hilal.toolbar.autohide",
  deps: ["hilalLayout"],
  visible: ({ hilalLayout }) => hilalLayout.value != "sidebar",
});
Preferences.addSetting({
  id: "hilalLinksFromApps",
  pref: "browser.link.open_newwindow.override.external",
  get: String,
  set: Number,
});
Preferences.addSetting({ id: "hilalPeek", pref: "hilal.peek.enabled" });
Preferences.addSetting({ id: "hilalArchive", pref: "hilal.tabs.archiveAfter" });

const layout = SettingGroupManager.get("browserLayout");
const [horizontal, vertical] = layout.items[0].options;
layout.items = [
  {
    id: "hilalLayout",
    control: "moz-visual-picker",
    options: [
      { ...vertical, value: "vertical" },
      {
        value: "sidebar",
        l10nId: "hilal-settings-layout-sidebar",
        controlAttrs: {
          class: "setting-chooser-item",
          imagesrc:
            "chrome://browser/content/hilal/settings/layout-sidebar.svg",
        },
      },
      { ...horizontal, value: "horizontal" },
    ],
  },
  { id: "hilalHideToolbar", l10nId: "hilal-settings-hide-toolbar" },
];

const [opening, interaction, , closing] = SettingGroupManager.get("tabs").items;
opening.items = opening.items.filter(
  ({ id }) => id != "openAppLinksNextToActiveTab"
);
opening.items.push({
  id: "hilalLinksFromApps",
  l10nId: "hilal-settings-links-from-apps",
  control: "moz-select",
  options: [
    {
      value: String(OPEN_NEWWINDOW),
      l10nId: "hilal-settings-links-from-apps-window",
    },
    {
      value: String(OPEN_NEWTAB),
      l10nId: "hilal-settings-links-from-apps-tab",
    },
    {
      value: String(OPEN_NEWTAB_AFTER_CURRENT),
      l10nId: "hilal-settings-links-from-apps-next",
    },
  ],
});
interaction.items.push({ id: "hilalPeek", l10nId: "hilal-settings-peek" });
closing.items.push({
  id: "hilalArchive",
  l10nId: "hilal-settings-archive",
  control: "moz-select",
  options: ["off", "12h", "24h", "7d"].map(value => ({
    value,
    l10nId: `hilal-settings-archive-${value}`,
  })),
});

// They were about add-ons and features that Mozilla recommends.
CONFIG_PANES.tabsBrowsing.groupIds = CONFIG_PANES.tabsBrowsing.groupIds.filter(
  id => id != "recommendations"
);
