/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { getWindow } from "chrome://browser/content/hilal/settings/common.mjs";
import { Preferences } from "chrome://global/content/preferences/Preferences.mjs";
import { SettingGroupManager } from "chrome://browser/content/preferences/config/SettingGroupManager.mjs";
import { SettingPaneManager } from "chrome://browser/content/preferences/config/SettingPaneManager.mjs";

const { HilalWorkspaceDialog } = ChromeUtils.importESModule(
  "moz-src:///browser/components/hilal/workspaces/HilalWorkspaceDialog.sys.mjs"
);
const { HilalShapes } = ChromeUtils.importESModule(
  "moz-src:///browser/components/hilal/workspaces/HilalShapes.sys.mjs"
);
const { HilalWorkspaces } = ChromeUtils.importESModule(
  "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs"
);

Preferences.addAll([
  { id: "hilal.workspaces.enabled", type: "bool" },
  { id: "hilal.workspaces.groups.public", type: "bool" },
  { id: "hilal.workspaces.pinned.public", type: "bool" },
]);
Preferences.addSetting({
  id: "hilalWorkspaces",
  pref: "hilal.workspaces.enabled",
});
Preferences.addSetting({
  id: "hilalSharePinnedTabs",
  pref: "hilal.workspaces.pinned.public",
});
Preferences.addSetting({
  id: "hilalShareTabGroups",
  pref: "hilal.workspaces.groups.public",
});

const whileEnabled = {
  deps: ["hilalWorkspaces"],
  visible: ({ hilalWorkspaces }) => hilalWorkspaces.value,
};
Preferences.addSetting({
  id: "hilalAddWorkspace",
  ...whileEnabled,
  onUserClick: () => HilalWorkspaceDialog.show(getWindow(), { stay: true }),
});
Preferences.addSetting({
  id: "hilalWorkspaceList",
  ...whileEnabled,
  setup(emitChange) {
    Services.obs.addObserver(emitChange, HilalWorkspaces.TOPIC);
    return () => Services.obs.removeObserver(emitChange, HilalWorkspaces.TOPIC);
  },
  getControlConfig: config => ({
    ...config,
    options: HilalWorkspaces.list.map((workspace, _index, list) => ({
      key: workspace.id,
      control: "moz-box-item",
      controlAttrs: { label: workspace.name },
      options: [
        {
          control: "span",
          controlAttrs: {
            class: "hilal-workspace-emoji",
            slot: "actions-start",
            style: HilalShapes.toStyle(workspace),
            ".textContent": workspace.emoji,
          },
        },
        ...["edit", "delete"].map(action => ({
          control: "moz-button",
          iconSrc: `chrome://global/skin/icons/${action == "edit" ? "edit-outline" : action}.svg`,
          l10nId: `hilal-settings-workspace-${action}`,
          l10nArgs: { name: workspace.name },
          disabled: action == "delete" && list.length == 1,
          controlAttrs: { slot: "actions", action, value: workspace.id },
        })),
      ],
    })),
  }),
  onUserClick({ target }) {
    const id = target.getAttribute("value");
    switch (target.getAttribute("action")) {
      case "edit":
        HilalWorkspaceDialog.show(getWindow(), { id });
        break;
      case "delete":
        HilalWorkspaceDialog.confirmDelete(getWindow(), id);
    }
  },
  onUserReorder({ detail }) {
    HilalWorkspaces.move(
      HilalWorkspaces.list[detail.draggedIndex].id,
      detail.insertAt
    );
  },
});

SettingGroupManager.registerGroups({
  hilalWorkspaces: {
    items: [
      {
        id: "hilalWorkspaces",
        l10nId: "hilal-settings-workspaces-enabled",
        items: [
          {
            id: "hilalSharePinnedTabs",
            l10nId: "hilal-settings-workspaces-pinned-tabs",
          },
          {
            id: "hilalShareTabGroups",
            l10nId: "hilal-settings-workspaces-tab-groups",
          },
        ],
      },
      {
        id: "hilalWorkspaceList",
        control: "moz-box-group",
        controlAttrs: { type: "reorderable-list" },
      },
      {
        id: "hilalAddWorkspace",
        l10nId: "hilal-settings-workspace-add",
        control: "moz-button",
        iconSrc: "chrome://global/skin/icons/plus.svg",
      },
    ],
  },
});

SettingPaneManager.registerPane("workspaces", {
  l10nId: "hilal-settings-workspaces",
  iconSrc: "chrome://browser/content/hilal/icons/workspaces.svg",
  groupIds: ["hilalWorkspaces"],
});
