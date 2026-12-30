/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * What a browser window needs besides its style sheets in content/window: the
 * commands that are not about workspaces, the menu of closed tabs and the
 * address bar's button that copies the link.
 */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserUtils: "resource://gre/modules/BrowserUtils.sys.mjs",
  HilalToolbarEditor:
    "moz-src:///browser/components/hilal/HilalToolbarEditor.sys.mjs",
  RecentlyClosedTabsAndWindowsMenuUtils:
    "resource:///modules/sessionstore/RecentlyClosedTabsAndWindowsMenuUtils.sys.mjs",
});

// The style sheets follow these.
const AUTOHIDE_PREF = "hilal.toolbar.autohide";
const IN_SIDEBAR_PREF = "hilal.toolbar.inSidebar";

const isOn = pref => Services.prefs.getBoolPref(pref);
const toggle = pref => Services.prefs.setBoolPref(pref, !isOn(pref));

/** All of this for one browser window. */
class BrowserWindow {
  #win;
  #barPopups = new Set();

  constructor(win) {
    const { document } = win;
    this.#win = win;
    for (const id of ["hilalCommandSet", "hilalKeyset"]) {
      document.getElementById(id).addEventListener("command", this);
    }
    document
      .getElementById("hilal-copy-link-button")
      .addEventListener("command", this);
    document
      .getElementById("hilal-closed-tabs-button")
      .addEventListener("keypress", this);
    for (const type of [
      "MacFullscreenMenubarRevealUpdate",
      "mousedown",
      "popupshowing",
      "popupshown",
      "popuphidden",
    ]) {
      win.addEventListener(type, this, true);
    }
    for (const command of document.getElementById("hilalCommandSet").children) {
      command.toggleAttribute("disabled", !win.toolbar.visible);
    }
    win.gNavToolbox.addEventListener(
      "beforecustomization",
      () => new lazy.HilalToolbarEditor(win),
      { once: true }
    );
    this.#watchToolbar();
  }

  /**
   * Firefox only looks for buttons that do not fit when the window changes its
   * size. In the sidebar, the toolbar is so narrow that one more button counts.
   */
  #watchToolbar() {
    const { document, gBrowserInit, ResizeObserver } = this.#win;
    const toolbar = document.getElementById("nav-bar");
    const observer = new ResizeObserver(() => {
      if (gBrowserInit.delayedStartupFinished) {
        toolbar.overflowable?.handleEvent(new UIEvent("resize"));
      }
    });
    observer.observe(toolbar);
    for (const button of document.getElementById("nav-bar-customization-target")
      .children) {
      observer.observe(button);
    }
  }

  handleEvent(event) {
    const { type, target } = event;
    switch (type) {
      case "command":
        this.#command(target);
        break;
      case "keypress":
        // For buttons in the toolbars, Firefox does this.
        target.open ||= event.key == "Enter" || event.key == " ";
        break;
      case "MacFullscreenMenubarRevealUpdate":
        // As much of the window as the menu bar covers in full screen
        this.#win.document.documentElement.style.setProperty(
          "--hilal-menu-bar",
          `${event.detail}px`
        );
        break;
      case "mousedown":
        this.#keepFocus(target);
        break;
      case "popupshowing":
        this.#prepare(event);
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
    return (
      this.#win.CustomizableUI.verticalTabsEnabled && isOn(IN_SIDEBAR_PREF)
    );
  }

  #command(target) {
    const { SidebarController } = this.#win;
    switch (target.id) {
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
      case "hilal-copy-link-button":
        this.#copyLink(target);
        break;
    }
  }

  // As in the toolbars, a click on a button leaves the keyboard in the page.
  #keepFocus(target) {
    const button = target.closest?.(
      ".hilal-icon-button, .hilal-workspace-emoji"
    );
    if (button) {
      button.style.MozUserFocus = "ignore";
      this.#win.setTimeout(() => (button.style.MozUserFocus = ""));
    }
  }

  #copyLink(button) {
    const { ConfirmationHint, gBrowser, gURLBar } = this.#win;
    const { displaySpec } = gURLBar.makeURIReadable(gBrowser.currentURI);
    lazy.BrowserUtils.copyLink(displaySpec, gBrowser.contentTitle);
    ConfirmationHint.show(button, "hilal-link-copied");
  }

  #openTabGroup() {
    const { BROWSER_NEW_TAB_URL, gBrowser, gURLBar } = this.#win;
    const tab = gBrowser.addTrustedTab(BROWSER_NEW_TAB_URL);
    gBrowser.selectedTab = tab;
    // Firefox asks for the name of the group, then the keyboard returns here.
    gURLBar.focus();
    gBrowser.addTabGroup([tab], { insertBefore: tab, isUserTriggered: true });
  }

  #prepare(event) {
    const { CustomizableUI, document, nsContextMenu } = this.#win;
    switch (event.target.id) {
      case "contentAreaContextMenu":
        // A page that is still loading does not say what is under the pointer.
        // Firefox would show all items of the menu.
        if (!nsContextMenu.contentData) {
          event.preventDefault();
          event.stopPropagation();
        }
        break;
      case "hilal-closed-tabs-popup":
        this.#fillClosedTabs(event.target);
        break;
      case "menu_viewPopup":
      case "toolbar-context-menu": {
        const sidebar = document.getElementById("sidebar-container");
        const hideToolbars = document.getElementById(
          "Hilal:ToggleHiddenToolbars"
        );
        const toolbarInSidebar = document.getElementById(
          "Hilal:ToggleToolbarInSidebar"
        );
        hideToolbars.toggleAttribute(
          "checked",
          this.#isToolbarInSidebar ? sidebar.hidden : isOn(AUTOHIDE_PREF)
        );
        toolbarInSidebar.toggleAttribute("checked", isOn(IN_SIDEBAR_PREF));
        toolbarInSidebar.toggleAttribute(
          "hidden",
          !CustomizableUI.verticalTabsEnabled
        );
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
    // A popup that is removed while it is open sends no event.
    const isOpen = [...this.#barPopups].some(popup => popup.state != "closed");
    this.#win.document.documentElement.toggleAttribute(
      "hilal-bar-popup",
      isOpen
    );
  }
}

export const HilalWindow = {
  initWindow(win) {
    new BrowserWindow(win);
  },
};
