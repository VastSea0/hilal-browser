/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  HilalAutomaticBoosts:
    "moz-src:///browser/components/hilal/boosts/HilalAutomaticBoosts.sys.mjs",
  HilalBoostLook:
    "moz-src:///browser/components/hilal/boosts/HilalBoostLook.sys.mjs",
  HilalBoosts: "moz-src:///browser/components/hilal/boosts/HilalBoosts.sys.mjs",
  HilalTheme: "moz-src:///browser/components/hilal/HilalTheme.sys.mjs",
});

/** Gives a page the look of its Boost. */
export class HilalBoostsParent extends JSWindowActorParent {
  #styleSheet = "";
  #preview = null;

  get #win() {
    return this.browsingContext.topChromeWindow;
  }

  get #boost() {
    const { host } = this.manager.documentURI;
    const boost = lazy.HilalBoosts.active(host);
    if (!boost) {
      return lazy.HilalAutomaticBoosts.get(host, this.#win);
    }
    return boost.nightOnly && !lazy.HilalTheme.isDark(this.#win) ? null : boost;
  }

  /** @returns {boolean} Whether the page needs another style sheet. */
  #dress() {
    const page = this.manager;
    const look = lazy.HilalBoostLook;
    const boost = {
      ...(this.#boost ?? lazy.HilalBoosts.DEFAULTS),
      ...this.#preview,
    };
    const value = look.engineValue(boost, this.#win);
    if (page.hilalBoost != value) {
      page.hilalBoost = value;
    }
    lazy.HilalTheme.setPageAccent(page, "boost", look.accent(boost));

    const before = this.#styleSheet;
    this.#styleSheet = look.styleSheet(boost);
    return this.#styleSheet != before;
  }

  /** A page that is opening asks for its style sheet before it shows anything. */
  async receiveMessage() {
    await lazy.HilalBoosts.ready;
    this.#dress();
    return this.#styleSheet;
  }

  update() {
    if (this.#dress()) {
      this.sendAsyncMessage("StyleSheet", this.#styleSheet);
    }
  }

  /**
   * Shows how the page would look with other values in its Boost, and outlines
   * elements of it. Without arguments, everything is as before.
   *
   * @param {?object} values
   * @param {?string} selector
   */
  preview(values = null, selector = null) {
    this.#preview = values;
    this.update();
    this.sendAsyncMessage("Outline", selector);
  }

  /**
   * Lets the user point at an element of the page.
   *
   * @param {object} options
   * @param {boolean} [options.canBeMany] Shift takes everything like the element.
   * @param {boolean} [options.vanish] The element fades out.
   * @returns {Promise<?string>} Its selector, null if the user does not want to.
   */
  async pick(options) {
    try {
      const selector = await this.sendQuery("Pick", options);
      return lazy.HilalBoosts.isSelector(selector) ? selector : null;
    } catch (error) {
      // The page is gone.
      if (error.name != "AbortError") {
        console.error(error);
      }
      return null;
    }
  }

  stopPicking() {
    this.sendAsyncMessage("StopPicking");
  }
}
