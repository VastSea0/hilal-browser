/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  HilalElementPicker:
    "moz-src:///browser/components/hilal/boosts/HilalElementPicker.sys.mjs",
});

/** Puts the look of its Boost on a page, before the page shows. */
export class HilalBoostsChild extends JSWindowActorChild {
  #address = "";
  #picker = null;

  // The page has just begun.
  handleEvent() {
    const sites = Services.cpmm.sharedData.get("hilal-boosts/sites");
    if (!sites || sites.has(this.document.documentURIObject.host)) {
      this.document.blockParsing(this.#ask());
    }
  }

  async #ask() {
    try {
      const data = await this.sendQuery("Ask");
      this.receiveMessage({ name: "StyleSheet", data });
    } catch (error) {
      // The page is gone.
      if (error.name != "AbortError") {
        console.error(error);
      }
    }
  }

  receiveMessage({ name, data }) {
    if (!this.contentWindow) {
      // The page is in the back-forward cache or gone. When it comes back, it
      // gets its style sheet again.
      return null;
    }
    if (name == "StyleSheet") {
      this.#wear(data);
      return null;
    }
    this.#picker ??= new lazy.HilalElementPicker(this.contentWindow);
    switch (name) {
      case "Pick":
        return this.#picker.pick(data);
      case "StopPicking":
        this.#picker.stop();
        break;
      case "Outline":
        this.#picker.outline(data);
        break;
    }
    return null;
  }

  // A sheet of the user: what is important in it wins over the page.
  #wear(styleSheet) {
    const { windowUtils } = this.contentWindow;
    const address =
      styleSheet &&
      `data:text/css;charset=utf-8,${encodeURIComponent(styleSheet)}`;
    if (address == this.#address) {
      return;
    }
    if (address) {
      windowUtils.loadSheetUsingURIString(address, windowUtils.USER_SHEET);
    }
    if (this.#address) {
      windowUtils.removeSheetUsingURIString(
        this.#address,
        windowUtils.USER_SHEET
      );
    }
    this.#address = address;
  }
}
