/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { ActorManagerParent } from "resource://gre/modules/ActorManagerParent.sys.mjs";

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

  HilalNewTab: {
    parent: {
      esModuleURI:
        "moz-src:///browser/components/hilal/actors/HilalNewTabParent.sys.mjs",
    },
    child: {
      esModuleURI:
        "moz-src:///browser/components/hilal/actors/HilalNewTabChild.sys.mjs",
      events: {
        // The page dispatches these itself, so they are untrusted.
        "HilalNewTab:GetSettings": { wantUntrusted: true },
        "HilalNewTab:GetSiteIcons": { wantUntrusted: true },
        "HilalNewTab:Navigate": { wantUntrusted: true },
        "HilalNewTab:PickImage": { wantUntrusted: true },
        "HilalNewTab:ResetSettings": { wantUntrusted: true },
        "HilalNewTab:SetSetting": { wantUntrusted: true },
        "HilalNewTab:UseSeedColor": { wantUntrusted: true },
      },
    },
    matches: ["about:home*", "about:newtab*"],
    remoteTypes: ["privilegedabout"],
  },

  // The pages that wear the colors of the window they are in.
  HilalTheme: {
    child: {
      esModuleURI:
        "moz-src:///browser/components/hilal/actors/HilalThemeChild.sys.mjs",
      events: {
        DOMDocElementInserted: {},
      },
    },
    allFrames: true,
    includeChrome: true,
    matches: [
      "about:about",
      "about:addons*",
      "about:buildconfig*",
      "about:certerror*",
      "about:config*",
      "about:framecrashed*",
      "about:home*",
      "about:httpsonlyerror*",
      "about:license*",
      "about:logins*",
      "about:neterror*",
      "about:newtab*",
      "about:preferences*",
      "about:privatebrowsing*",
      "about:profiles",
      "about:robots",
      "about:serviceworkers",
      "about:sessionrestore",
      "about:settings*",
      "about:support*",
      "about:tabcrashed*",
      "about:third-party",
      "about:unloads",
      "about:url-classifier",
      "about:welcome",
      "about:welcomeback",
      "about:windows-messages",
      "chrome://browser/content/aboutDialog.xhtml",
      "chrome://browser/content/hilal/*",
      "chrome://browser/content/places/*",
      "chrome://browser/content/preferences/*",
    ],
  },
};

export const HilalActorRegistry = {
  init() {
    ActorManagerParent.addJSWindowActors(JSWINDOWACTORS);
  },
};
