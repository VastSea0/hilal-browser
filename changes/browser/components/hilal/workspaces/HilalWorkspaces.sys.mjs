/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The list of workspaces. It is the same in all windows and is kept in the
 * pref hilal.workspaces.data.
 *
 * A workspace is { id, name, emoji, color, shape, containerId }. Its container
 * keeps its cookies and logins apart, and is made when it is first needed. The
 * default workspace of a new profile has none: its containerId is 0.
 *
 * "hilal-workspaces-changed" is sent when the list or one of the settings
 * below changes, and with a window as its subject when that window switches to
 * another workspace.
 */

import { HilalColors } from "moz-src:///browser/components/hilal/HilalColors.sys.mjs";
import { HilalShapes } from "moz-src:///browser/components/hilal/workspaces/HilalShapes.sys.mjs";
import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  ContextualIdentityService:
    "resource://gre/modules/ContextualIdentityService.sys.mjs",
});

const DATA_PREF = "hilal.workspaces.data";
const LAST_ACTIVE_PREF = "hilal.workspaces.active";
const TOPIC = "hilal-workspaces-changed";
const DEFAULT_ID = "default";

const notify = () => Services.obs.notifyObservers(null, TOPIC);

XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "list",
  DATA_PREF,
  "",
  notify,
  parse
);
XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "enabled",
  "hilal.workspaces.enabled",
  true,
  notify
);
XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "sharesPinnedTabs",
  "hilal.workspaces.pinned.public",
  true,
  notify
);
XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "sharesTabGroups",
  "hilal.workspaces.groups.public",
  false,
  notify
);

function parse(data) {
  let list = [];
  try {
    list = JSON.parse(data || "[]").filter(workspace => workspace?.id);
  } catch (error) {
    console.error("The list of workspaces is damaged and starts over.", error);
  }
  return list.length ? list : [defaultWorkspace()];
}

function defaultWorkspace() {
  const l10n = new Localization(["browser/hilal.ftl"], true);
  return {
    id: DEFAULT_ID,
    name: l10n.formatValueSync("hilal-newtab-default-workspace"),
    emoji: "\u{1F5C2}\u{FE0F}",
    color: HilalColors.DEFAULT,
    shape: HilalShapes.DEFAULTS[0],
    containerId: 0,
  };
}

function save(list) {
  Services.prefs.setStringPref(DATA_PREF, JSON.stringify(list));
}

// What Firefox calls the container in its menus and Settings.
function describeContainer({ name, emoji, color }) {
  return [
    `${emoji} ${name}`,
    "circle",
    HilalColors.closestName(color) ?? HilalColors.DEFAULT,
  ];
}

export const HilalWorkspaces = {
  TOPIC,

  /** Whether the user has workspaces turned on. */
  get enabled() {
    return lazy.enabled;
  },

  /** Whether pinned tabs show in every workspace. */
  get sharesPinnedTabs() {
    return lazy.sharesPinnedTabs;
  },

  /** Whether tab groups show in every workspace. */
  get sharesTabGroups() {
    return lazy.sharesTabGroups;
  },

  /** The workspaces in the user's order. There is always one. */
  get list() {
    return lazy.list;
  },

  get(id) {
    return this.list.find(workspace => workspace.id == id);
  },

  /** The workspace that a window switched to last, for new windows. */
  get lastActive() {
    return (
      this.get(Services.prefs.getStringPref(LAST_ACTIVE_PREF, "")) ??
      this.list[0]
    );
  },

  set lastActive(id) {
    Services.prefs.setStringPref(LAST_ACTIVE_PREF, id);
  },

  /**
   * @param {{name: string, emoji: string, color: string, shape: string}} look
   * @returns {string} The new workspace's id.
   */
  add(look) {
    const id = `ws-${Services.uuid.generateUUID().toString().slice(1, -1)}`;
    save([...this.list, { id, ...look, containerId: 0 }]);
    return id;
  },

  /**
   * What the dialog for a new workspace starts with: a color and a shape that
   * the others do not have yet.
   */
  get nextLook() {
    const unused = (choices, key) =>
      choices.find(choice =>
        this.list.every(workspace => workspace[key] != choice)
      ) ?? choices[this.list.length % choices.length];
    return {
      name: "",
      emoji: "\u{1F4BC}",
      color: unused(HilalColors.NAMES, "color"),
      shape: unused(HilalShapes.DEFAULTS, "shape"),
    };
  },

  change(id, changes) {
    const list = this.list.map(workspace =>
      workspace.id == id ? { ...workspace, ...changes } : workspace
    );
    save(list);
    const { containerId, ...workspace } = this.get(id);
    if (containerId) {
      lazy.ContextualIdentityService.update(
        containerId,
        ...describeContainer(workspace)
      );
    }
  },

  /**
   * @param {string} id
   * @param {number} index Its new place in the list.
   */
  move(id, index) {
    const list = this.list.filter(workspace => workspace.id != id);
    save(list.toSpliced(index, 0, this.get(id)));
  },

  /**
   * Deletes a workspace with its cookies and site data, and closes the tabs
   * that are still in its container.
   *
   * @param {string} id
   */
  async remove(id) {
    const { containerId } = this.get(id);
    if (containerId) {
      await lazy.ContextualIdentityService.closeContainerTabs(containerId);
      lazy.ContextualIdentityService.remove(containerId);
    }
    save(this.list.filter(workspace => workspace.id != id));
  },

  /**
   * @param {string} id
   * @returns {number} The userContextId for the workspace's tabs.
   */
  containerOf(id) {
    const workspace = this.get(id);
    const { containerId } = workspace;
    if (
      (id == DEFAULT_ID && !containerId) ||
      lazy.ContextualIdentityService.getPublicIdentityFromId(containerId)
    ) {
      return containerId;
    }
    // Not made yet, or the user deleted it in Settings.
    const { userContextId } = lazy.ContextualIdentityService.create(
      ...describeContainer(workspace)
    );
    this.change(id, { containerId: userContextId });
    return userContextId;
  },

  /**
   * @param {number} userContextId
   * @returns {?object} The workspace whose own container this is.
   */
  withContainer(userContextId) {
    return this.list.find(
      ({ id, containerId }) =>
        containerId == userContextId && (containerId || id == DEFAULT_ID)
    );
  },
};
