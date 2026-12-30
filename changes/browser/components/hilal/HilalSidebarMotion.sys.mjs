/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The sidebar slides out of the window and back, tabs in it make room for a new
 * one and close the gap of one that goes away, and folders open and close.
 * Firefox moves only tabs at the top, and a sidebar that folds to icons.
 *
 * Nothing waits for these animations: everything is in its new place from the
 * start, and only looks as if it was on the way.
 */

const EASING = "cubic-bezier(0.2, 0, 0, 1)";
const ROW = { duration: 180, easing: EASING };
const SIDEBAR = { duration: 250, easing: EASING };

/** The sidebar of one browser window */
class SidebarMotion {
  #win;
  #rows = [];
  #slides = [];

  constructor(win) {
    this.#win = win;
    for (const type of [
      "TabClose",
      "TabGroupCollapse",
      "TabGroupExpand",
      "TabOpen",
    ]) {
      win.gBrowser.tabContainer.addEventListener(type, this);
    }
  }

  handleEvent({ type, target }) {
    const { gBrowser, gReduceMotion } = this.#win;
    const { tabContainer } = gBrowser;
    if (
      gReduceMotion ||
      !tabContainer.verticalMode ||
      tabContainer.hasAttribute("movingtab")
    ) {
      return;
    }
    switch (type) {
      case "TabClose":
        this.#close(target);
        break;
      case "TabOpen":
        this.#open(target);
        break;
      default:
        this.#fold(target, type == "TabGroupCollapse");
    }
  }

  #open(tab) {
    if (!tab.pinned && !tab.hidden) {
      this.#moveRow(() => {
        const { height } = tab.getBoundingClientRect();
        tab.animate(
          { marginBottom: [`${-height}px`, "0px"], opacity: [0, 1] },
          ROW
        );
      });
    }
  }

  #close(tab) {
    if (!tab.pinned && tab.checkVisibility()) {
      const { height } = tab.getBoundingClientRect();
      let next = tab;
      do {
        next =
          next.nextElementSibling ??
          next.closest("tab-group")?.nextElementSibling;
      } while (next && !next.checkVisibility());
      this.#moveRow(() =>
        next?.animate({ marginTop: [`${height}px`, "0px"] }, ROW)
      );
    }
  }

  // When many tabs come or go at once, they just do.
  #moveRow(move) {
    this.#rows.push(move);
    if (this.#rows.length == 1) {
      this.#win.requestAnimationFrame(() => {
        if (this.#rows.length == 1) {
          move();
        }
        this.#rows = [];
      });
    }
  }

  async #fold(group, isClosing) {
    const { height } = group.labelElement.getBoundingClientRect();
    const frames = [
      { maxHeight: "0px", opacity: 0, overflow: "clip" },
      { maxHeight: `${height}px`, opacity: 1, overflow: "clip" },
    ];
    if (isClosing) {
      frames.reverse();
    }
    // The style sheet keeps the tabs until they are away.
    group.toggleAttribute("hilal-closes", isClosing);
    const rows = group.tabs
      .filter(tab => !tab.hidden && !tab.selected)
      .map(tab => tab.animate(frames, ROW).finished);
    await Promise.allSettled(rows);
    group.removeAttribute("hilal-closes");
  }

  /**
   * Call it before the sidebar shows or hides. The page and the sidebar slide
   * together, and in the layout with one column the toolbar does too.
   */
  async slide() {
    const { document, gReduceMotion, SidebarController } = this.#win;
    if (gReduceMotion || !SidebarController._animationEnabled) {
      return;
    }
    const root = document.documentElement;
    const page = document.getElementById("tabbrowser-tabbox");
    const parts = [
      page,
      document.getElementById("sidebar-container"),
      document.getElementById("navigator-toolbox"),
      ...document.querySelectorAll(".urlbar"),
    ];
    const measure = () => parts.map(part => part.getBoundingClientRect());
    const old = measure();
    this.#slides.forEach(slide => slide.cancel());
    this.#reset();
    root.setAttribute("hilal-sidebar-slides", "");
    await null;

    const isHiding = parts[1].hidden;
    const now = measure();
    const slides = parts.flatMap((part, i) => {
      const distance = old[i].x - now[i].x;
      const frames = {
        transform: [`translateX(${distance}px)`, "none"],
        opacity: part == page ? 1 : [Number(isHiding), Number(!isHiding)],
      };
      return distance ? part.animate(frames, SIDEBAR) : [];
    });
    this.#slides = slides;
    // Until the end, the page keeps the width that covers the window.
    const growth = now[0].width - old[0].width;
    if (growth < 0) {
      page.style.minWidth = `${old[0].width}px`;
      page.style.marginInlineEnd = `${growth}px`;
    }
    await Promise.allSettled(slides.map(({ finished }) => finished));
    if (this.#slides == slides) {
      this.#reset();
    }
  }

  #reset() {
    const { document } = this.#win;
    const page = document.getElementById("tabbrowser-tabbox");
    this.#slides = [];
    page.style.minWidth = page.style.marginInlineEnd = "";
    document.documentElement.removeAttribute("hilal-sidebar-slides");
  }
}

export const HilalSidebarMotion = {
  initWindow(win) {
    win.gHilalSidebarMotion = new SidebarMotion(win);
  },
};
