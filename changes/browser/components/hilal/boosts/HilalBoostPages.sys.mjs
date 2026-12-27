/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { HilalAutomaticBoosts } from "moz-src:///browser/components/hilal/boosts/HilalAutomaticBoosts.sys.mjs";
import { HilalBoosts } from "moz-src:///browser/components/hilal/boosts/HilalBoosts.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserWindowTracker: "resource:///modules/BrowserWindowTracker.sys.mjs",
});

let shared = null;

// While pages open they ask for their looks. With this they know whether they
// need to; without it, any site may have a Boost.
function shareSites() {
  const sites = HilalAutomaticBoosts.enabled ? null : HilalBoosts.sites;
  const text = sites && [...sites].join(" ");
  if (text != shared) {
    shared = text;
    Services.ppmm.sharedData.set("hilal-boosts/sites", sites);
    Services.ppmm.sharedData.flush();
  }
}

/** Keeps the pages that are open in line with their Boosts. */
export const HilalBoostPages = {
  init() {
    Services.obs.addObserver(this, HilalBoosts.TOPIC);
    Services.obs.addObserver(this, "hilal-theme-changed");
    Services.prefs.addObserver("hilal.boosts.auto.", this);
  },

  observe(_subject, topic, data) {
    this.update(topic == HilalBoosts.TOPIC ? data : null);
  },

  // With a domain, only its pages have to change.
  update(domain = null) {
    shareSites();
    for (const { gBrowser } of lazy.BrowserWindowTracker.orderedWindows) {
      for (const browser of gBrowser.browsers) {
        const page = this.actorOf(browser);
        if (page && (!domain || page.domain == domain)) {
          page.update();
        }
      }
    }
  },

  // Another tab or another page is showing. Pages from the back-forward cache
  // can have an old look.
  updateWindow({ gBrowser }) {
    this.actorOf(gBrowser.selectedBrowser)?.update();
  },

  // The HilalBoostsParent of a page, or null if it cannot have a Boost.
  actorOf({ browsingContext, remoteType }) {
    const page = browsingContext?.currentWindowGlobal;
    return remoteType?.startsWith("web") &&
      /^https?$/.test(page?.documentURI?.scheme)
      ? page.getActor("HilalBoosts")
      : null;
  },
};
