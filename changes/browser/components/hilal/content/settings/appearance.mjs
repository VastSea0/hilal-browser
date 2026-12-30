/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/* global CONFIG_PANES */

// eslint-disable-next-line import/no-unassigned-import
import "chrome://browser/content/preferences/config/appearance.mjs";
import { Preferences } from "chrome://global/content/preferences/Preferences.mjs";
import {
  getWindow,
  segments,
} from "chrome://browser/content/hilal/settings/common.mjs";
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
]);

Preferences.addSetting({
  id: "hilalThemeMode",
  pref: "extensions.activeThemeID",
  get: () => HilalTheme.mode,
  set: mode => HilalTheme.setMode(mode),
  getControlConfig: config => ({
    ...config,
    l10nId: HilalTheme.mode
      ? "hilal-settings-theme-mode"
      : "hilal-settings-theme-mode-installed",
  }),
});
Preferences.addSetting({
  id: "hilalAccentMode",
  pref: "hilal.theme.accentMode",
  deps: ["hilalWorkspaces"],
  visible: ({ hilalWorkspaces }) => hilalWorkspaces.value,
});
// The color of the workspace that Settings is open in, or of the whole browser.
const accent = {
  setup(emitChange) {
    Services.obs.addObserver(emitChange, "hilal-theme-changed");
    return () => Services.obs.removeObserver(emitChange, "hilal-theme-changed");
  },
  get: () => HilalTheme.accentOf(getWindow()),
  set: color => HilalTheme.setAccent(getWindow(), HilalColors.normalize(color)),
};
Preferences.addSetting({
  id: "hilalAccent",
  ...accent,
  getControlConfig: config => ({
    ...config,
    l10nId: HilalTheme.usesWorkspaceColors
      ? "hilal-settings-accent-of-workspace"
      : "hilal-settings-accent",
    l10nArgs: { name: getWindow().gHilalWorkspaces.active.name },
  }),
});
Preferences.addSetting({ id: "hilalOwnAccent", ...accent });
Preferences.addSetting({
  id: "hilalFollowSite",
  pref: "hilal.theme.followSite",
});
Preferences.addSetting({
  id: "hilalGlass",
  pref: "hilal.glass.mode",
  deps: ["hilalThemeMode"],
  // An installed theme colors the whole frame.
  visible: ({ hilalThemeMode }) => !!hilalThemeMode.value,
});

export const accentSwatches = {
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
};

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
  segments("hilalAccentMode", "hilal-settings-accent-mode", [
    ["workspace", "hilal-settings-accent-mode-workspace"],
    ["global", "hilal-settings-accent-mode-global"],
  ]),
  accentSwatches,
  {
    id: "hilalOwnAccent",
    l10nId: "hilal-settings-accent-own",
    control: "moz-input-color",
  },
  { id: "hilalFollowSite", l10nId: "hilal-colors-follow-site" },
  segments("hilalGlass", "hilal-settings-glass", [
    ["off", "hilal-glass-panel-off"],
    ["glass", "hilal-glass-panel-glass"],
    ["clear", "hilal-glass-panel-clear"],
  ])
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
