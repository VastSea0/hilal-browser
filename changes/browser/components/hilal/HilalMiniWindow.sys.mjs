/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * Small windows without tabs. A link from another app opens in one, and so do
 * the popups of web pages. A button turns them into a tab.
 */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserWindowTracker: "resource:///modules/BrowserWindowTracker.sys.mjs",
  PrivateBrowsingUtils: "resource://gre/modules/PrivateBrowsingUtils.sys.mjs",
});

function openAsTab(win) {
  const { selectedTab } = win.gBrowser;
  const isPrivate = lazy.PrivateBrowsingUtils.isWindowPrivate(win);
  const main = lazy.BrowserWindowTracker.getTopWindow({ private: isPrivate });
  if (main) {
    main.gBrowser.adoptTab(selectedTab, { selectTab: true });
    main.focus();
  } else {
    lazy.BrowserWindowTracker.openWindow({
      private: isPrivate,
      args: selectedTab,
    });
  }
}

export const HilalMiniWindow = {
  // The features of a small window in the middle of the screen.
  featuresFor({ screen }) {
    const width = Math.round(Math.min(1040, screen.availWidth * 0.62));
    const height = Math.round(Math.min(760, screen.availHeight * 0.78));
    const left = screen.availLeft + Math.round((screen.availWidth - width) / 2);
    const top = screen.availTop + Math.round((screen.availHeight - height) / 2);
    return (
      "dialog=no,titlebar,close,minimizable,resizable,location,status," +
      `outerWidth=${width},outerHeight=${height},left=${left},top=${top}`
    );
  },

  initWindow(win) {
    if (!win.toolbar.visible && !win.browsingContext.isDocumentPiP) {
      // Otherwise the next normal window gets its size and place.
      win.document.documentElement.removeAttribute("persist");
      const button = win.document.getElementById("hilal-open-as-tab-button");
      button.addEventListener("command", () => openAsTab(win), { once: true });
      button.hidden = false;
    }
  },
};
