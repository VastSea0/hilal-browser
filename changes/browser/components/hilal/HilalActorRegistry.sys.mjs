/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { ActorManagerParent } from "resource://gre/modules/ActorManagerParent.sys.mjs";

const THEME_ACTOR = {
  child: {
    esModuleURI:
      "moz-src:///browser/components/hilal/actors/HilalThemeChild.sys.mjs",
    events: {
      DOMDocElementInserted: {},
    },
  },
  allFrames: true,
  includeChrome: true,
};

const JSWINDOWACTORS = {
  // Adapted from Zen Browser's Boosts.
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
        DOMContentLoaded: {},
      },
    },
    remoteTypes: ["web", "file"],
    enablePreference: "hilal.boosts.enabled",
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
    matches: [
      "about:certerror*",
      "about:httpsonlyerror*",
      "about:neterror*",
    ],
  },
};

export const HilalActorRegistry = {
  init() {
    ActorManagerParent.addJSWindowActors(JSWINDOWACTORS);
  },
};
