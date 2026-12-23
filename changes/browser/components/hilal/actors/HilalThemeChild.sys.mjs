/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const CONTENT = "chrome://browser/content/hilal/";

// Firefox's own pages that get a Hilal style sheet from here. The others link
// to theirs.
const SHEETS = {
  "chrome://browser/content/places/places.xhtml": CONTENT + "HilalLibrary.css",
  "chrome://browser/content/places/bookmarksSidebar.xhtml": CONTENT + "HilalPanelPages.css",
  "chrome://browser/content/places/historySidebar.xhtml": CONTENT + "HilalPanelPages.css",
};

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
      const sheet = SHEETS[this.document.documentURI];
      if (sheet) {
        const { windowUtils } = this.contentWindow;
        windowUtils.loadSheetUsingURIString(sheet, windowUtils.AUTHOR_SHEET);
      }
      this.#update();
    } else if (event.changedKeys.includes(this.#key)) {
      this.#update();
    }
  }

  get #key() {
    if (Services.appinfo.processType != Services.appinfo.PROCESS_TYPE_DEFAULT) {
      return `hilal-theme/${this.docShell.browserChild.chromeOuterWindowID}`;
    }
    // Windows of their own, such as the Library, follow the last browser window.
    // A window that is closing has already lost its docShell.
    const top = this.browsingContext.topChromeWindow;
    const win = top?.gBrowser ? top : Services.wm.getMostRecentBrowserWindow();
    return `hilal-theme/${win?.docShell?.outerWindowID}`;
  }

  #update() {
    const numbers = Services.cpmm.sharedData.get(this.#key);
    const root = this.document?.documentElement;
    if (numbers && root) {
      root.style.setProperty("--hilal-hue", numbers.hue);
      root.style.setProperty("--hilal-chroma", numbers.chroma);
    }
  }
}
