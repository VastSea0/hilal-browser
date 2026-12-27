/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const lazy = {};

ChromeUtils.defineLazyGetter(lazy, "findCssSelector", () => {
  const { require } = ChromeUtils.importESModule(
    "resource://devtools/shared/loader/Loader.sys.mjs"
  );
  return require("resource://devtools/shared/inspector/css-logic.js")
    .findCssSelector;
});

// A state that only the browser can give to elements and name in a selector.
// The page does not notice it.
const OUTLINED = ":-moz-devtools-highlighted";
const MAX_OUTLINED = 500;
const OUTLINE_SHEET = `data:text/css,${encodeURIComponent(`
  ${OUTLINED} {
    outline: 3px solid #8b3dff !important;
    outline-offset: -3px !important;
  }
`)}`;

// Input over a frame goes to the page inside of it, unless frames get none.
const PICKING_SHEET = `data:text/css,${encodeURIComponent(`
  * {
    cursor: crosshair !important;
  }
  embed, iframe, object {
    pointer-events: none !important;
  }
`)}`;

const POINTER_EVENTS = [
  "pointermove",
  "pointerdown",
  "pointerup",
  "touchstart",
  "touchend",
  "mousemove",
  "mousedown",
  "mouseup",
  "click",
  "auxclick",
  "dblclick",
  "contextmenu",
];
const EVENTS = [...POINTER_EVENTS, "keydown", "keyup", "pagehide"];

const FADE = { opacity: [1, 0, 0], scale: [1, 0.9, 0.9], offset: [0, 0.3, 1] };
const FADE_MS = 600;

/** Outlines elements of a page, and lets the user point at one. */
export class HilalElementPicker {
  #win;
  #outlined = [];
  #options;
  #resolve = null;
  // What the pointer is on
  #element = null;
  #isVanishing = false;

  constructor(win) {
    this.#win = win;
    win.windowUtils.loadSheetUsingURIString(
      OUTLINE_SHEET,
      win.windowUtils.AGENT_SHEET
    );
  }

  /**
   * @param {?string} selector Everything that it matches gets an outline, and
   *   nothing else.
   */
  outline(selector) {
    for (const element of this.#outlined) {
      InspectorUtils.removePseudoClassLock(element, OUTLINED);
    }
    const elements = selector
      ? this.#win.document.querySelectorAll(selector)
      : [];
    this.#outlined = [...elements].slice(0, MAX_OUTLINED);
    for (const element of this.#outlined) {
      InspectorUtils.addPseudoClassLock(element, OUTLINED);
    }
  }

  // Resolves to what HilalBoostsParent.pick() promises.
  pick(options) {
    const { docShell, windowUtils } = this.#win;
    this.stop();
    this.#options = options;
    windowUtils.loadSheetUsingURIString(PICKING_SHEET, windowUtils.AGENT_SHEET);
    for (const type of EVENTS) {
      docShell.chromeEventHandler.addEventListener(type, this, true);
    }
    return new Promise(resolve => {
      this.#resolve = resolve;
    });
  }

  stop(selector = null) {
    if (!this.#resolve) {
      return;
    }
    const { docShell, windowUtils } = this.#win;
    for (const type of EVENTS) {
      docShell.chromeEventHandler.removeEventListener(type, this, true);
    }
    windowUtils.removeSheetUsingURIString(
      PICKING_SHEET,
      windowUtils.AGENT_SHEET
    );
    this.outline(null);
    this.#element = null;
    this.#resolve(selector);
    this.#resolve = null;
  }

  handleEvent(event) {
    const { type, key, shiftKey } = event;
    if (POINTER_EVENTS.includes(type)) {
      event.stopImmediatePropagation();
      // Without a default action, a touch would not become a click.
      if (!type.startsWith("touch")) {
        event.preventDefault();
      }
    }
    switch (type) {
      case "mousemove":
        this.#element = this.#elementAt(event);
        this.outline(this.#selector(shiftKey));
        break;
      case "keydown":
      case "keyup":
        if (key == "Shift") {
          this.outline(this.#selector(shiftKey));
        } else if (key == "Escape") {
          event.stopImmediatePropagation();
          event.preventDefault();
          this.stop();
        }
        break;
      case "click":
        this.#element = this.#elementAt(event);
        this.#choose(this.#selector(shiftKey));
        break;
      case "pagehide":
        this.stop();
        break;
    }
  }

  #elementAt({ target, clientX, clientY }) {
    const frames = [
      ...this.#win.document.querySelectorAll("embed, iframe, object"),
    ];
    const frame = frames.findLast(element => {
      const { left, right, top, bottom } = element.getBoundingClientRect();
      const isHere =
        left <= clientX &&
        clientX < right &&
        top <= clientY &&
        clientY < bottom;
      return (
        isHere &&
        element.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
        })
      );
    });
    return frame ?? target;
  }

  #selector(shiftKey) {
    const { body, documentElement } = this.#win.document;
    const element = this.#element;
    if (!element || element == body || element == documentElement) {
      return null;
    }
    if (!shiftKey || !this.#options.canBeMany) {
      return lazy.findCssSelector(element);
    }
    const names = [element.localName, ...element.classList].map(name =>
      CSS.escape(name)
    );
    return names.length > 1
      ? names.join(".")
      : `${lazy.findCssSelector(element.parentElement)} > ${names[0]}`;
  }

  async #choose(selector) {
    if (!selector || this.#isVanishing) {
      return;
    }
    const win = this.#win;
    if (
      this.#options.vanish &&
      !win.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      // They stay invisible for a moment, until the Boost hides them.
      this.#isVanishing = true;
      this.outline(selector);
      this.#outlined.forEach(element => element.animate(FADE, FADE_MS));
      await new Promise(resolve =>
        win.setTimeout(resolve, FADE_MS * FADE.offset[1])
      );
      this.#isVanishing = false;
    }
    this.stop(selector);
  }
}
