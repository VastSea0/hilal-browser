/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/* global CONFIG_PANES */

// eslint-disable-next-line import/no-unassigned-import
import "chrome://browser/content/preferences/config/appearance.mjs";
import { Preferences } from "chrome://global/content/preferences/Preferences.mjs";
import { SettingGroupManager } from "chrome://browser/content/preferences/config/SettingGroupManager.mjs";

const { HilalAppIcon } = ChromeUtils.importESModule(
  "moz-src:///browser/components/hilal/HilalAppIcon.sys.mjs"
);
const { HilalColors } = ChromeUtils.importESModule(
  "moz-src:///browser/components/hilal/HilalColors.sys.mjs"
);
const { HilalTheme } = ChromeUtils.importESModule(
  "moz-src:///browser/components/hilal/HilalTheme.sys.mjs"
);

Preferences.addAll([
  { id: "extensions.activeThemeID", type: "string" },
  { id: "hilal.boosts.auto.darken", type: "bool" },
  { id: "hilal.boosts.auto.mode", type: "string" },
  { id: "hilal.glass.mode", type: "string" },
  { id: "hilal.icon.color", type: "string" },
  { id: "hilal.icon.mode", type: "string" },
  { id: "hilal.theme.accentMode", type: "string" },
  { id: "hilal.theme.followSite", type: "bool" },
  { id: "hilal.theme.globalAccentColor", type: "string" },
]);

Preferences.addSetting({
  id: "hilalThemeMode",
  pref: "extensions.activeThemeID",
  get: () => HilalTheme.mode,
  set: mode => HilalTheme.setMode(mode),
});
Preferences.addSetting({
  id: "hilalAccentMode",
  pref: "hilal.theme.accentMode",
  deps: ["hilalWorkspaces"],
  visible: ({ hilalWorkspaces }) => hilalWorkspaces.value,
});
for (const id of ["hilalAccent", "hilalOwnAccent"]) {
  Preferences.addSetting({
    id,
    pref: "hilal.theme.globalAccentColor",
    deps: ["hilalAccentMode"],
    visible: () => !HilalTheme.usesWorkspaceColors,
  });
}
Preferences.addSetting({
  id: "hilalFollowSite",
  pref: "hilal.theme.followSite",
});
Preferences.addSetting({ id: "hilalGlass", pref: "hilal.glass.mode" });

SettingGroupManager.get("browserTheme").items.unshift(
  {
    id: "hilalThemeMode",
    l10nId: "hilal-settings-theme-mode",
    control: "moz-visual-picker",
    options: [
      { value: "system", l10nId: "hilal-settings-theme-mode-system" },
      { value: "light", l10nId: "hilal-settings-theme-mode-light" },
      { value: "dark", l10nId: "hilal-settings-theme-mode-dark" },
    ].map(option => ({
      ...option,
      controlAttrs: {
        class: "setting-chooser-item",
        imagesrc: `chrome://browser/content/hilal/settings/theme.svg#${option.value}`,
      },
    })),
  },
  {
    id: "hilalAccentMode",
    l10nId: "hilal-settings-accent-mode",
    control: "moz-radio-group",
    options: [
      { value: "workspace", l10nId: "hilal-settings-accent-mode-workspace" },
      { value: "global", l10nId: "hilal-settings-accent-mode-global" },
    ],
  },
  {
    id: "hilalAccent",
    l10nId: "hilal-settings-accent",
    control: "moz-visual-picker",
    options: HilalColors.choices.map(color => ({
      value: color.hex,
      l10nId: "hilal-color-choice",
      l10nArgs: { name: color.name },
      controlAttrs: {
        class: "hilal-swatch",
        style: `--hilal-swatch: ${color.hex}`,
      },
    })),
  },
  {
    id: "hilalOwnAccent",
    l10nId: "hilal-settings-accent-own",
    control: "moz-input-color",
  },
  { id: "hilalFollowSite", l10nId: "hilal-colors-follow-site" },
  {
    id: "hilalGlass",
    l10nId: "hilal-settings-glass",
    control: "moz-radio-group",
    options: [
      { value: "off", l10nId: "hilal-settings-glass-off" },
      { value: "glass", l10nId: "hilal-settings-glass-glass" },
      { value: "clear", l10nId: "hilal-settings-glass-clear" },
    ],
  }
);

Preferences.addSetting({
  id: "hilalAutomaticBoosts",
  pref: "hilal.boosts.auto.mode",
});
Preferences.addSetting({
  id: "hilalDarkenPages",
  pref: "hilal.boosts.auto.darken",
  deps: ["hilalAutomaticBoosts"],
  disabled: ({ hilalAutomaticBoosts }) => hilalAutomaticBoosts.value == "off",
});

Preferences.addSetting({
  id: "hilalIconFollowsAccent",
  pref: "hilal.icon.mode",
  get: mode => mode == "auto",
  set: follows => (follows ? "auto" : "manual"),
});
Preferences.addSetting({
  id: "hilalIcon",
  pref: "hilal.icon.color",
  deps: ["hilalIconFollowsAccent"],
  visible: ({ hilalIconFollowsAccent }) => !hilalIconFollowsAccent.value,
});

SettingGroupManager.registerGroups({
  hilalBoosts: {
    l10nId: "hilal-settings-automatic-boosts",
    headingLevel: 2,
    iconSrc: "chrome://browser/content/hilal/icons/boost.svg",
    items: [
      {
        id: "hilalAutomaticBoosts",
        control: "moz-radio-group",
        options: [
          { value: "off", l10nId: "hilal-settings-automatic-boosts-off" },
          {
            value: "compatible",
            l10nId: "hilal-settings-automatic-boosts-compatible",
          },
          { value: "all", l10nId: "hilal-settings-automatic-boosts-all" },
        ],
      },
      { id: "hilalDarkenPages", l10nId: "hilal-colors-darken-pages" },
    ],
  },
  hilalIcon: {
    l10nId: "hilal-settings-icon",
    headingLevel: 2,
    iconSrc: "chrome://browser/content/hilal/icons/palette.svg",
    items: [
      {
        id: "hilalIconFollowsAccent",
        l10nId: "hilal-settings-icon-follows-accent",
      },
      {
        id: "hilalIcon",
        control: "moz-visual-picker",
        options: HilalAppIcon.COLORS.map(color => ({
          value: color,
          l10nId: "hilal-settings-icon-choice",
          l10nArgs: { name: color },
          controlAttrs: {
            class: "hilal-icon",
            imagesrc: `chrome://branding/content/logos/logo-${color}.png`,
          },
        })),
      },
    ],
  },
});

CONFIG_PANES.appearance.groupIds = [
  "browserTheme",
  "appearance",
  "hilalBoosts",
  "hilalIcon",
  "relatedSettings",
];
