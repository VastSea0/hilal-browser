/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  gHilalBoostsManager: "moz-src:///browser/components/hilal/boosts/HilalBoostsManager.sys.mjs",
  HilalBoostsButton: "moz-src:///browser/components/hilal/boosts/HilalBoostsButton.sys.mjs",
  HilalShareClient: "moz-src:///browser/components/hilal/boosts/HilalShareClient.sys.mjs",
});

const offered = new WeakSet();

export const HilalSharedBoosts = {
  /**
   * Offers the Boost that a page of Hilal's website shares in place of the
   * page.
   *
   * @param {Window} win A browser window.
   * @param {?nsIURI} uri The address of its selected tab.
   */
  async offer(win, uri) {
    const share = uri && lazy.HilalShareClient.parseShareUrl(uri.spec);
    const { gBrowser } = win;
    const tab = gBrowser.selectedTab;
    const page = tab.linkedBrowser.browsingContext?.currentWindowGlobal;
    if (!share || offered.has(page)) {
      return;
    }
    offered.add(page);
    let preview;
    try {
      preview = await lazy.HilalShareClient.fetchSharePreview(share);
    } catch (error) {
      console.error(error);
      lazy.HilalBoostsButton.showMessage(win, "hilal-boost-receive-error-toast");
      return;
    }
    // The user may have left the page.
    if (!page.isCurrentGlobal) {
      return;
    }
    if (gBrowser.tabs.length > 1) {
      gBrowser.removeTab(tab, { skipSessionStore: true });
    }
    lazy.gHilalBoostsManager.receiveBoost(win, preview.doc.shared, preview.name);
  },
};
