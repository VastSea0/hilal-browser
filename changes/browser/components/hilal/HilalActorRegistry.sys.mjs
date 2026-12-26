/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { ActorManagerParent } from "resource://gre/modules/ActorManagerParent.sys.mjs";

const WEB_PAGES = ["https://*/*", "http://*/*"];

const THEME_ACTOR = {
  child: {
    esModuleURI:
      "moz-src:///browser/components/hilal/actors/HilalThemeChild.sys.mjs",
    events: {
      DOMDocElementInserted: {},
      // Also comes when the page's tab has moved to another window.
      pageshow: {},
    },
  },
  allFrames: true,
  includeChrome: true,
};

const JSWINDOWACTORS = {
  HilalBoosts: {
    parent: {
      esModuleURI:
        "moz-src:///browser/components/hilal/boosts/actors/HilalBoostsParent.sys.mjs",
    },
    child: {
      esModuleURI:
        "moz-src:///browser/components/hilal/boosts/actors/HilalBoostsChild.sys.mjs",
      events: {
        DOMDocElementInserted: {},
      },
    },
    matches: WEB_PAGES,
    remoteTypes: ["web"],
  },

  HilalPageColors: {
    parent: {
      esModuleURI:
        "moz-src:///browser/components/hilal/actors/HilalPageColorsParent.sys.mjs",
    },
    child: {
      esModuleURI:
        "moz-src:///browser/components/hilal/actors/HilalPageColorsChild.sys.mjs",
      events: {
        DOMContentLoaded: {},
        // Style sheets may arrive after the page itself.
        pageshow: {},
      },
    },
    matches: WEB_PAGES,
    remoteTypes: ["web"],
  },

  // The browser's own pages wear the colors of the window that they are in.
  HilalTheme: {
    ...THEME_ACTOR,
    matches: ["about:*", "chrome://*/*"],
    remoteTypes: ["parent", "privilegedabout"],
  },

  // The same for the pages that Firefox shows in place of a web page.
  HilalErrorPageTheme: {
    ...THEME_ACTOR,
    matches: ["about:certerror*", "about:httpsonlyerror*", "about:neterror*"],
  },

  HilalWebsiteTheme: {
    ...THEME_ACTOR,
    matches: ["https://hilal-browser.vercel.app/*"],
  },
};

export const HilalActorRegistry = {
  init() {
    ActorManagerParent.addJSWindowActors(JSWINDOWACTORS);
  },
};
