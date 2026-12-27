/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { HilalShapes } from "moz-src:///browser/components/hilal/workspaces/HilalShapes.sys.mjs";
import { HilalTheme } from "moz-src:///browser/components/hilal/HilalTheme.sys.mjs";
import { HilalWorkspaces } from "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  CustomizableUI:
    "moz-src:///browser/components/customizableui/CustomizableUI.sys.mjs",
  SearchService: "moz-src:///toolkit/components/search/SearchService.sys.mjs",
});

const VERSION_PREF = "hilal.migration.version";

// Calls a function when a topic is sent for the first time.
function once(topic, callback) {
  Services.obs.addObserver(function observer(subject) {
    Services.obs.removeObserver(observer, topic);
    callback(subject);
  }, topic);
}

/**
 * Firefox's toolbars were hidden, so all that the user changed there is which
 * extensions have a button next to the address bar. Hilal's own buttons are
 * missing, and those of the tab strip have moved in with vertical tabs.
 */
function arrangeToolbars() {
  for (const [button, neighbor] of [
    ["hilal-workspaces-button", "urlbar-container"],
    ["hilal-colors-button", "downloads-button"],
  ]) {
    const place = lazy.CustomizableUI.getPlacementOfWidget(neighbor);
    lazy.CustomizableUI.addWidgetToArea(
      button,
      lazy.CustomizableUI.AREA_NAVBAR,
      place?.position
    );
  }
  for (const button of [
    "firefox-view-button",
    "new-tab-button",
    "alltabs-button",
  ]) {
    lazy.CustomizableUI.removeWidgetFromArea(button);
  }
  // Tabs at the top get the default buttons.
  Services.prefs.clearUserPref("browser.uiCustomization.horizontalTabstrip");
}

// What a profile from an older Hilal needs once, in order. Only add at the
// end: the pref counts the steps a profile has been through.
const STEPS = [
  // Light and dark are Firefox's own themes now, not a setting for websites
  // that Hilal's window followed.
  function useFirefoxThemes() {
    const pref = "layout.css.prefers-color-scheme.content-override";
    if (Services.prefs.prefHasUserValue(pref)) {
      HilalTheme.setMode(
        ["dark", "light"][Services.prefs.getIntPref(pref)] ?? "system"
      );
      Services.prefs.clearUserPref(pref);
    }
  },

  // The window is made of Firefox's own toolbars and sidebar, no longer of
  // copies of them.
  function useFirefoxWindow() {
    const { prefs } = Services;
    if (prefs.getStringPref("hilal.toolbar.position", "") == "sidebar") {
      prefs.setBoolPref("hilal.toolbar.inSidebar", true);
    }
    if (prefs.getBoolPref("hilal.compact.hide_toolbox", false)) {
      prefs.setBoolPref("hilal.toolbar.autohide", true);
    }
    if (prefs.getStringPref("hilal.links.external", "") == "tab") {
      prefs.setIntPref(
        "browser.link.open_newwindow.override.external",
        Ci.nsIBrowserDOMWindow.OPEN_NEWTAB
      );
    }
    const verticalTabs =
      prefs.getStringPref("hilal.tabs.layoutMode", "") != "horizontal";
    const sidebar = {
      launcherExpanded: verticalTabs,
      launcherVisible:
        verticalTabs && !prefs.getBoolPref("hilal.compact.enabled", false),
      expandedLauncherWidth:
        prefs.getIntPref("hilal.sidebar.width", 0) || undefined,
    };
    prefs.setStringPref("sidebar.backupState", JSON.stringify(sidebar));
    for (const branch of [
      "hilal.compact.",
      "hilal.links.",
      "hilal.material3.enabled",
      "hilal.sidebar.",
      "hilal.tabs.layoutMode",
      "hilal.toolbar.layout",
      "hilal.toolbar.position",
      "hilal.urlbar.showWorkspaceName",
    ]) {
      prefs.deleteBranch(branch);
    }
    // HilalGlass sets these two without storing them.
    prefs.clearUserPref("widget.macos.native-popovers");
    prefs.clearUserPref("widget.windows.mica");

    // On macOS, CustomizableUI has already read the user's toolbars. It takes
    // changes only once a window has them.
    const ownToolbars = prefs.prefHasUserValue("browser.uiCustomization.state");
    once("browser-window-before-show", () => {
      if (ownToolbars) {
        arrangeToolbars();
      }
      if (!verticalTabs) {
        prefs.setBoolPref("sidebar.verticalTabs", false);
      }
    });

    // The windows of the last session had Firefox's sidebar hidden.
    once("sessionstore-state-read", file => {
      if (file.data) {
        const session = JSON.parse(file.data);
        for (const win of [
          ...session.windows,
          ...(session._closedWindows ?? []),
        ]) {
          win.sidebar = sidebar;
        }
        file.data = JSON.stringify(session);
      }
    });
  },

  // Firefox opens the welcome page in a profile without a note of the version
  // that used it last, and Hilal did not make one.
  function skipWelcome() {
    const seen = "hilal.welcome-screen.seen";
    if (Services.prefs.getBoolPref(seen, false)) {
      Services.prefs.setStringPref(
        "browser.startup.homepage_override.mstone",
        Services.appinfo.platformVersion
      );
      Services.prefs.clearUserPref(seen);
    }
  },

  // Every workspace has its shape stored. Those without one had a shape that
  // followed from their id.
  function storeWorkspaceShapes() {
    const { DEFAULTS } = HilalShapes;
    for (const { id, emoji, shape } of HilalWorkspaces.list) {
      if (!shape) {
        const hash = [...id].reduce(
          (sum, c) => (sum * 31 + c.codePointAt(0)) >>> 0,
          0
        );
        HilalWorkspaces.change(id, {
          shape: DEFAULTS[id == "default" ? 0 : hash % DEFAULTS.length],
          // The first workspace's was black on Windows.
          emoji: emoji?.replace(/^\u{1F5C2}$/u, "$&\u{FE0F}"),
        });
      }
    }
  },

  // The background of the new tab page is a single choice now.
  function joinBackgrounds() {
    const { prefs } = Services;
    const background = "hilal.newtab.background";
    if (prefs.getStringPref(background) == "color") {
      prefs.setStringPref(
        background,
        prefs.getStringPref(`${background}.color`, "sage")
      );
    }
    prefs.clearUserPref(`${background}.color`);
    prefs.clearUserPref("hilal.newtab.shortcuts.rows");
  },

  // The user's own bangs are search engines now, with the bang as keyword.
  async function moveBangs() {
    const pref = "hilal.bangs.custom";
    const bangs = JSON.parse(Services.prefs.getStringPref(pref, "[]"));
    for (const { trigger, search } of bangs.filter(bang =>
      URL.canParse(bang.search)
    )) {
      const keyword = `!${trigger.replace(/^!/, "")}`;
      await lazy.SearchService.addUserEngine({
        name: `${new URL(search).hostname} (${keyword})`,
        url: search.replace("{query}", "{searchTerms}"),
        alias: keyword,
      });
    }
    Services.prefs.clearUserPref(pref);
  },
];

export const HilalMigration = {
  // Firefox has not read the session yet: modules start in alphabetical order.
  run() {
    for (
      let i = Services.prefs.getIntPref(VERSION_PREF, 0);
      i < STEPS.length;
      i++
    ) {
      Services.prefs.setIntPref(VERSION_PREF, i + 1);
      // A step that fails must not keep the others from being taken.
      try {
        STEPS[i]();
      } catch (error) {
        console.error(error);
      }
    }
  },
};
