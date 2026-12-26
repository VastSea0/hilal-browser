/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The tabs of one browser window: which workspace each is in, and which of
 * them show. Every normal window has one of these as window.gHilalWorkspaces.
 * Private windows and popups have no workspaces.
 *
 * A tab is in the workspace that owns its container. In a container that no
 * workspace owns, such as one from the menu of the new tab button, it is in
 * the workspace where it was opened.
 */

import { HilalWorkspaces } from "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs";
import { PrivateBrowsingUtils } from "resource://gre/modules/PrivateBrowsingUtils.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  SessionStore: "resource:///modules/sessionstore/SessionStore.sys.mjs",
  TabStateFlusher: "resource:///modules/sessionstore/TabStateFlusher.sys.mjs",
});

// Kept with the tab in the session.
const WORKSPACE_VALUE = "hilalWorkspace";
const PINNED_VALUE = "hilalWorkspacePinned";

const HIDDEN_BY = "hilal-workspace";

const TAB_EVENTS = [
  "SplitViewRemoved",
  "SplitViewTabChange",
  "SSTabRestoring",
  "TabGroupCreate",
  "TabGrouped",
  "TabOpen",
  "TabPinned",
  "TabSelect",
  "TabUngrouped",
  "TabUnpinned",
];

const tabValue = (tab, key) => lazy.SessionStore.getCustomTabValue(tab, key);
const isHiddenByUs = tab =>
  tab.hidden && tabValue(tab, "hiddenBy") == HIDDEN_BY;

/** The tabs of one browser window. */
class WorkspaceTabs {
  #win;
  #activeId = HilalWorkspaces.lastActive.id;

  constructor(win) {
    this.#win = win;
  }

  start() {
    const { selectedTab, tabContainer } = this.#win.gBrowser;
    for (const type of TAB_EVENTS) {
      tabContainer.addEventListener(type, this);
    }
    this.#win.addEventListener("SSWindowRestored", this);
    Services.obs.addObserver(this, HilalWorkspaces.TOPIC);
    this.#place(selectedTab);
    this.#follow(selectedTab);
  }

  stop() {
    Services.obs.removeObserver(this, HilalWorkspaces.TOPIC);
  }

  /** The workspace that shows in this window. */
  get active() {
    return HilalWorkspaces.get(this.#activeId) ?? HilalWorkspaces.list[0];
  }

  /** The container for new tabs. */
  get activeContainerId() {
    return HilalWorkspaces.enabled
      ? HilalWorkspaces.containerOf(this.active.id)
      : 0;
  }

  /** Whether the window is not empty yet when its last visible tab closes. */
  get hasTabsElsewhere() {
    return this.#win.gBrowser.openTabs.some(isHiddenByUs);
  }

  // The workspace that a tab is in.
  of(tab) {
    return (
      HilalWorkspaces.withContainer(tab.userContextId) ??
      HilalWorkspaces.get(tabValue(tab, WORKSPACE_VALUE)) ??
      this.active
    );
  }

  switchTo(id) {
    if (id == this.active.id) {
      return;
    }
    const { BROWSER_NEW_TAB_URL, gBrowser } = this.#win;
    gBrowser.clearMultiSelectedTabs();
    this.#activate(id);
    const [lastUsed] = gBrowser.openTabs
      .filter(
        tab => this.of(tab).id == id && (!tab.hidden || isHiddenByUs(tab))
      )
      .sort((a, b) => b.lastAccessed - a.lastAccessed);
    if (!lastUsed || !this.#belongsHere(gBrowser.selectedTab)) {
      gBrowser.selectedTab =
        lastUsed ??
        gBrowser.addTrustedTab(BROWSER_NEW_TAB_URL, { focusUrlBar: true });
    }
    this.#update();
  }

  /** @param {1|-1} direction To the next or to the previous workspace. */
  step(direction) {
    const { list } = HilalWorkspaces;
    const index = list.findIndex(({ id }) => id == this.active.id) + direction;
    this.switchTo(list.at(index % list.length).id);
  }

  /**
   * Puts a tab into another workspace. A page cannot change its container, so a
   * tab that is in its workspace's own one opens again with its history.
   *
   * @param {MozTabbrowserTab} tab
   * @param {string} id
   * @param {object} [options]
   * @param {boolean} [options.copy=false] Leave the tab where it is.
   * @returns {Promise<?MozTabbrowserTab>} The tab that is in the workspace now,
   *   null if the user closed the old one meanwhile.
   */
  async moveTab(tab, id, { copy = false } = {}) {
    if (!tab.isOpen) {
      return null;
    }
    const { gBrowser } = this.#win;
    const follow = tab.selected && !copy;
    const staysInContainer = !HilalWorkspaces.withContainer(tab.userContextId);
    let moved = tab;
    if (copy || !staysInContainer) {
      await lazy.TabStateFlusher.flush(tab.linkedBrowser);
      if (!tab.isOpen) {
        return null;
      }
      const state = {
        ...JSON.parse(lazy.SessionStore.getTabState(tab)),
        groupId: null,
        hidden: false,
        splitViewId: null,
        // The page's sessionStorage may hold a login.
        storage: null,
        userContextId: staysInContainer
          ? tab.userContextId
          : HilalWorkspaces.containerOf(id),
      };
      moved = gBrowser.addTrustedTab("about:blank", {
        skipLoad: true,
        userContextId: state.userContextId,
      });
      lazy.SessionStore.setTabState(moved, state);
    } else {
      // A new tab would not be in them either.
      tab.splitview?.unsplitTabs();
      gBrowser.ungroupTab(tab);
    }
    lazy.SessionStore.setCustomTabValue(moved, WORKSPACE_VALUE, id);
    if (follow) {
      gBrowser.selectedTab = moved;
      this.#follow(moved);
    } else {
      this.#show(moved);
    }
    if (moved != tab && !copy) {
      gBrowser.removeTab(tab);
    }
    return moved;
  }

  // Like moveTab, for a tab group with all of its tabs.
  async moveGroup({ color, label, tabs }, id) {
    const moved = [];
    for (const tab of tabs) {
      moved.push(await this.moveTab(tab, id));
    }
    const open = moved.filter(tab => tab?.isOpen);
    if (open.length) {
      this.#win.gBrowser.addTabGroup(open, { color, label });
    }
  }

  // Moves everything out of a workspace before it is deleted.
  async empty(id, targetId) {
    const { gBrowser } = this.#win;
    const isInside = tab => this.of(tab).id == id;
    for (const group of gBrowser.tabGroups.filter(({ tabs }) =>
      tabs.every(isInside)
    )) {
      await this.moveGroup(group, targetId);
    }
    for (const tab of gBrowser.openTabs.filter(isInside)) {
      await this.moveTab(tab, targetId);
    }
    if (this.active.id == id) {
      this.switchTo(targetId);
    }
  }

  handleEvent({ type, target, detail }) {
    switch (type) {
      case "SSTabRestoring":
      case "TabOpen":
        this.#place(target);
        break;
      case "TabGroupCreate":
        // It gets its tabs right after this, from another window or as they
        // were when it was saved.
        Services.tm.dispatchToMainThread(() => {
          if (detail.isAdoptingGroup) {
            this.#followGroup(target);
          }
          this.#update();
        });
        break;
      case "TabGrouped":
      case "TabUngrouped":
        // A new tab can be in a group before it is open.
        if (detail.linkedBrowser) {
          this.#show(detail);
        }
        break;
      case "TabPinned":
      case "TabUnpinned":
        this.#show(target);
        break;
      case "TabSelect":
        this.#follow(target);
        break;
      case "SplitViewRemoved":
      case "SplitViewTabChange":
      case "SSWindowRestored":
        this.#follow(this.#win.gBrowser.selectedTab);
        this.#update();
        break;
    }
  }

  observe(subject) {
    if (!subject) {
      this.#follow(this.#win.gBrowser.selectedTab);
      this.#update();
    }
  }

  #activate(id) {
    this.#activeId = id;
    HilalWorkspaces.lastActive = id;
    Services.obs.notifyObservers(this.#win, HilalWorkspaces.TOPIC);
  }

  // The selected tab decides which workspace shows. Firefox View is a tab too,
  // but not an open one.
  #follow(tab) {
    if (tab.isOpen && !this.#belongsHere(tab)) {
      this.#activate(this.of(tab).id);
      this.#update();
    }
  }

  #followGroup({ tabs: [tab] }) {
    if (tab && !this.#belongsHere(tab)) {
      this.switchTo(this.of(tab).id);
    }
  }

  #belongsHere(tab) {
    if (
      !HilalWorkspaces.enabled ||
      (HilalWorkspaces.sharesPinnedTabs && tab.pinned) ||
      (HilalWorkspaces.sharesTabGroups && tab.group)
    ) {
      return true;
    }
    // A split view shows as a whole. Shared groups let the user make one with
    // a tab from another workspace.
    const tabs = tab.splitview?.tabs ?? [tab];
    return tabs.some(part => this.of(part).id == this.active.id);
  }

  // Remembers where a tab in a container of the user's own was opened. Only
  // those show Firefox's mark for containers: see tabs.css.
  #place(tab) {
    const isInOwn = !!HilalWorkspaces.withContainer(tab.userContextId);
    tab.toggleAttribute("hilal-workspace-container", isInOwn);
    if (!isInOwn && !tabValue(tab, WORKSPACE_VALUE)) {
      lazy.SessionStore.setCustomTabValue(tab, WORKSPACE_VALUE, this.active.id);
    }
    this.#show(tab);
  }

  #show(tab) {
    const { gBrowser } = this.#win;
    // Firefox does not hide the selected tab.
    if (tab.selected) {
      this.#follow(tab);
    }
    if (!this.#belongsHere(tab)) {
      // Firefox only hides tabs that are not pinned.
      if (tab.pinned) {
        lazy.SessionStore.setCustomTabValue(tab, PINNED_VALUE, "true");
        gBrowser.unpinTab(tab);
      }
      gBrowser.hideTab(tab, HIDDEN_BY);
    } else {
      if (isHiddenByUs(tab)) {
        gBrowser.showTab(tab);
      }
      if (tabValue(tab, PINNED_VALUE)) {
        lazy.SessionStore.deleteCustomTabValue(tab, PINNED_VALUE);
        gBrowser.pinTab(tab);
      }
    }
  }

  #update() {
    const { gBrowser } = this.#win;
    // No tab is open while Firefox moves the tab strip to another toolbar.
    if (!gBrowser.tabContainer.isConnected) {
      return;
    }
    const { openTabs } = gBrowser;
    // Unpinned tabs go in front of the others, and pinned tabs behind them, so
    // this keeps them in order.
    openTabs
      .filter(tab => !this.#belongsHere(tab))
      .reverse()
      .forEach(tab => this.#show(tab));
    openTabs
      .filter(tab => this.#belongsHere(tab))
      .forEach(tab => this.#show(tab));
  }
}

export const HilalWorkspaceTabs = {
  // Runs before the window has tabs: the first one opens in a workspace too.
  initWindow(win) {
    if (win.toolbar.visible && !PrivateBrowsingUtils.isWindowPrivate(win)) {
      win.gHilalWorkspaces = new WorkspaceTabs(win);
    }
  },

  startWindow(win) {
    win.gHilalWorkspaces?.start();
  },

  uninitWindow(win) {
    win.gHilalWorkspaces?.stop();
  },

  /**
   * Deletes a workspace. Its tabs move to the first of the others.
   *
   * @param {string} id
   */
  async removeWorkspace(id) {
    const target = HilalWorkspaces.list.find(workspace => workspace.id != id);
    for (const { gHilalWorkspaces } of Services.wm.getEnumerator(
      "navigator:browser"
    )) {
      await gHilalWorkspaces?.empty(id, target.id);
    }
    await HilalWorkspaces.remove(id);
  },
};
