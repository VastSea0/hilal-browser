/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { AppConstants } from "resource://gre/modules/AppConstants.sys.mjs";

// Firefox's pages with bookmarks and history get their style sheet from here.
// The others link to theirs.
const PLACES_SHEET = "chrome://browser/content/hilal/theme/places.css";
const PLACES_PAGES = [
  "chrome://browser/content/places/bookmarksSidebar.xhtml",
  "chrome://browser/content/places/places.xhtml",
  "chrome://browser/content/sidebar/sidebar-customize.html",
  "chrome://browser/content/sidebar/sidebar-history.html",
  "chrome://browser/content/sidebar/sidebar-syncedtabs.html",
];

/**
 * Gives a page the accent color of the browser window it belongs to: the two
 * numbers that theme/tokens.css derives its colors from (HilalTheme).
 */
export class HilalThemeChild extends JSWindowActorChild {
  actorCreated() {
    Services.cpmm.sharedData.addEventListener("change", this);
  }

  didDestroy() {
    Services.cpmm.sharedData.removeEventListener("change", this);
  }

  handleEvent(event) {
    if (event.type == "DOMDocElementInserted") {
      if (
        this.document.documentElement.getAttribute("windowtype") ==
        "navigator:browser"
      ) {
        // HilalTheme colors these.
        return;
      }
      if (PLACES_PAGES.includes(this.document.documentURI)) {
        const { windowUtils } = this.contentWindow;
        windowUtils.loadSheetUsingURIString(
          PLACES_SHEET,
          windowUtils.AUTHOR_SHEET
        );
      }
      this.#update();
    } else if (
      event.type == "pageshow" ||
      event.changedKeys.includes(this.#key)
    ) {
      this.#update();
    }
  }

  // Pages and windows that are closing have already lost their docShell.
  get #key() {
    if (Services.appinfo.processType != Services.appinfo.PROCESS_TYPE_DEFAULT) {
      return `hilal-theme/${this.docShell?.browserChild.chromeOuterWindowID}`;
    }
    // Windows of their own, such as the Library, follow the last browser window.
    const top = this.browsingContext.topChromeWindow;
    const win = top?.gBrowser ? top : Services.wm.getMostRecentBrowserWindow();
    return `hilal-theme/${win?.docShell?.outerWindowID}`;
  }

  #update() {
    const theme = Services.cpmm.sharedData.get(this.#key);
    const root = this.document?.documentElement;
    // XML documents without a namespace have no styles.
    if (theme && root?.style) {
      this.wear(theme, root);
    }
  }

  wear({ hue, chroma }, { style }) {
    style.setProperty("--hilal-hue", hue);
    style.setProperty("--hilal-chroma", chroma);
  }
}

/** The other name that HilalActorRegistry registers it with. */
export class HilalErrorPageThemeChild extends HilalThemeChild {}

/** Hilal's own website is told that it runs in Hilal, and with which accent. */
export class HilalWebsiteThemeChild extends HilalThemeChild {
  wear({ accent }, { dataset }) {
    dataset.hilalBrowser = AppConstants.MOZ_APP_VERSION_DISPLAY;
    dataset.hilalAccent = accent;
  }
}
