/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * What a browser window needs besides its style sheets in content/window: the
 * commands that are not about workspaces, and the menu of closed tabs.
 */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  RecentlyClosedTabsAndWindowsMenuUtils:
    "resource:///modules/sessionstore/RecentlyClosedTabsAndWindowsMenuUtils.sys.mjs",
});

// The style sheets follow these.
const AUTOHIDE_PREF = "hilal.toolbar.autohide";
const IN_SIDEBAR_PREF = "hilal.toolbar.inSidebar";

const isOn = pref => Services.prefs.getBoolPref(pref);
const toggle = pref => Services.prefs.setBoolPref(pref, !isOn(pref));

class BrowserWindow {
  #win;
  #barPopups = new Set();

  constructor(win) {
    const { document } = win;
    this.#win = win;
    for (const id of ["hilalCommandSet", "hilalKeyset"]) {
      document.getElementById(id).addEventListener("command", this);
    }
    for (const type of ["popupshowing", "popupshown", "popuphidden"]) {
      win.addEventListener(type, this);
    }
    for (const command of document.getElementById("hilalCommandSet").children) {
      command.toggleAttribute("disabled", !win.toolbar.visible);
    }
  }

  handleEvent({ type, target }) {
    switch (type) {
      case "command":
        this.#command(target.id);
        break;
      case "popupshowing":
        this.#prepare(target);
        break;
      case "popupshown":
        this.#trackPopup(target);
        break;
      case "popuphidden":
        this.#barPopups.delete(target);
        this.#keepBarsOpen();
        break;
    }
  }

  get #isToolbarInSidebar() {
    return this.#win.CustomizableUI.verticalTabsEnabled && isOn(IN_SIDEBAR_PREF);
  }

  #command(id) {
    const { SidebarController } = this.#win;
    switch (id) {
      case "Hilal:NewTabGroup":
        this.#openTabGroup();
        break;
      case "Hilal:ToggleHiddenToolbars":
        if (this.#isToolbarInSidebar) {
          SidebarController.handleToolbarButtonClick();
        } else {
          toggle(AUTOHIDE_PREF);
        }
        break;
      case "Hilal:ToggleToolbarInSidebar":
        toggle(IN_SIDEBAR_PREF);
        break;
      case "key_hilalToggleSidebar":
        SidebarController.handleToolbarButtonClick();
        break;
    }
  }

  #openTabGroup() {
    const { BROWSER_NEW_TAB_URL, gBrowser } = this.#win;
    const tab = gBrowser.addTrustedTab(BROWSER_NEW_TAB_URL);
    gBrowser.addTabGroup([tab], { insertBefore: tab, isUserTriggered: true });
    gBrowser.selectedTab = tab;
  }

  #prepare(popup) {
    const { CustomizableUI, document } = this.#win;
    switch (popup.id) {
      case "hilal-closed-tabs-popup":
        this.#fillClosedTabs(popup);
        break;
      case "menu_viewPopup":
      case "toolbar-context-menu": {
        const sidebar = document.getElementById("sidebar-container");
        const hideToolbars = document.getElementById("Hilal:ToggleHiddenToolbars");
        const toolbarInSidebar = document.getElementById("Hilal:ToggleToolbarInSidebar");
        hideToolbars.toggleAttribute(
          "checked",
          this.#isToolbarInSidebar ? sidebar.hidden : isOn(AUTOHIDE_PREF)
        );
        toolbarInSidebar.toggleAttribute("checked", isOn(IN_SIDEBAR_PREF));
        toolbarInSidebar.toggleAttribute("hidden", !CustomizableUI.verticalTabsEnabled);
        break;
      }
    }
  }

  #fillClosedTabs(popup) {
    const { document } = this.#win;
    const items = lazy.RecentlyClosedTabsAndWindowsMenuUtils.getTabsFragment(
      this.#win,
      "menuitem"
    );
    if (!items.childElementCount) {
      const empty = document.createXULElement("menuitem");
      empty.setAttribute("disabled", "true");
      document.l10n.setAttributes(empty, "places-empty-bookmarks-folder");
      items.append(empty);
    }
    popup.replaceChildren(items);
  }

  // A sidebar or toolbars that hide by themselves wait for their menus to
  // close: see autohide.css.
  #trackPopup(popup) {
    const opener = popup.triggerNode ?? popup.anchorNode;
    const { host = opener } = opener?.getRootNode() ?? {};
    if (host?.closest("#navigator-toolbox, #sidebar-container")) {
      this.#barPopups.add(popup);
      this.#keepBarsOpen();
    }
  }

  #keepBarsOpen() {
    this.#win.document.documentElement.toggleAttribute(
      "hilal-bar-popup",
      this.#barPopups.size
    );
  }
}

export const HilalWindow = {
  initWindow(win) {
    new BrowserWindow(win);
  },
};
