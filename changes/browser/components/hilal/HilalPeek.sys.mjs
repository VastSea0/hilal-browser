/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * Peek: an Alt-click on a link opens it in a card over the page.
 *
 * The page and the card are the two tabs of a split view, so both stay alive.
 * content/window/peek.css draws the second one as a card.
 */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  ClickHandlerParent: "resource:///actors/ClickHandlerParent.sys.mjs",
  E10SUtils: "resource://gre/modules/E10SUtils.sys.mjs",
});

const isEnabled = () => Services.prefs.getBoolPref("hilal.peek.enabled");

/** A card over one page. */
class Peek {
  #win;
  #page;
  #card;
  #split;

  // Opens the tab `card` over the tab `page`.
  constructor(win, page, card) {
    const { gBrowser } = win;
    this.#win = win;
    this.#page = page;
    this.#card = card;
    this.#split = gBrowser.addTabSplitView([page, card], {
      insertBefore: page,
    });
    gBrowser.selectedTab = card;
    this.#mark(true);
    gBrowser.tabContainer.addEventListener("SplitViewRemoved", this);
    gBrowser.tabContainer.addEventListener("TabSelect", this);
    gBrowser.tabpanels.addEventListener("mousedown", this);
    this.#commands.addEventListener("command", this);
  }

  /** Leaves a normal split view, if that is still there. */
  #end() {
    const { gBrowser } = this.#win;
    this.#mark(false);
    gBrowser.tabContainer.removeEventListener("SplitViewRemoved", this);
    gBrowser.tabContainer.removeEventListener("TabSelect", this);
    gBrowser.tabpanels.removeEventListener("mousedown", this);
    this.#commands.removeEventListener("command", this);
  }

  #mark(isOpen) {
    const { document, gBrowser } = this.#win;
    this.#split.toggleAttribute("hilal-peek", isOpen);
    gBrowser.tabpanels.toggleAttribute("hilal-peek", isOpen);
    for (const command of this.#commands.children) {
      command.toggleAttribute("disabled", !isOpen);
    }
    document.getElementById("hilal-peek-controls").togglePopover(isOpen);
  }

  get #commands() {
    return this.#win.document.getElementById("hilalPeekCommandSet");
  }

  handleEvent({ type, target }) {
    const { gBrowser } = this.#win;
    switch (type) {
      case "SplitViewRemoved":
        if (!this.#split.isConnected) {
          this.#end();
        }
        break;
      case "TabSelect":
        // Firefox is still busy with the tab that was selected before.
        this.#win.queueMicrotask(() =>
          gBrowser.removeTab(this.#card, { animate: false })
        );
        break;
      case "mousedown":
        // The page has the tab panels on top of it, which dim it.
        if (target == gBrowser.tabpanels) {
          this.#close();
        }
        break;
      case "command":
        this.#command(target.id);
        break;
    }
  }

  #command(id) {
    switch (id) {
      case "Hilal:ClosePeek":
        this.#close();
        break;
      case "Hilal:MovePeekToTab":
        this.#split.unsplitTabs();
        break;
      case "Hilal:KeepPeekInSplitView":
        this.#end();
        break;
    }
  }

  async #close() {
    const { gBrowser } = this.#win;
    gBrowser.tabpanels.setAttribute("hilal-peek", "closing");
    const [, panel] = this.#split.panels;
    await Promise.allSettled(
      panel.getAnimations().map(({ finished }) => finished)
    );
    if (this.#split.hasAttribute("hilal-peek")) {
      gBrowser.selectedTab = this.#page;
    }
  }
}

function open(win, url, options) {
  const { gBrowser } = win;
  const page = gBrowser.selectedTab;
  const tab = gBrowser.addTab(url, {
    ...options,
    inBackground: true,
    relatedToCurrent: true,
    userContextId: page.userContextId,
  });
  if (page.pinned || page.splitview) {
    gBrowser.selectedTab = tab;
  } else {
    new Peek(win, page, tab);
  }
}

export const HilalPeek = {
  init() {
    lazy.ClickHandlerParent.addContentClickListener(this);
  },

  // A page got a click on a link that Firefox itself does nothing about.
  onContentClick(browser, data) {
    const win = browser.documentGlobal;
    if (
      isEnabled() &&
      data.href &&
      data.button == 0 &&
      data.altKey &&
      !(data.shiftKey || data.ctrlKey || data.metaKey) &&
      win.toolbar.visible &&
      browser == win.gBrowser?.selectedBrowser
    ) {
      open(win, data.href, {
        triggeringPrincipal: data.triggeringPrincipal,
        referrerInfo: lazy.E10SUtils.deserializeReferrerInfo(data.referrerInfo),
        policyContainer: lazy.E10SUtils.deserializePolicyContainer(
          data.policyContainer
        ),
      });
    }
  },

  initWindow(win) {
    const menu = win.document.getElementById("contentAreaContextMenu");
    const item = win.document.getElementById("context-hilal-peek");
    menu.addEventListener("popupshowing", ({ target }) => {
      if (target == menu) {
        const { onLink, onMailtoLink, onTelLink } = win.gContextMenu;
        item.hidden =
          !(isEnabled() && win.toolbar.visible && onLink) ||
          onMailtoLink ||
          onTelLink;
      }
    });
    // Firefox shows a line below the visible items, and is asked before this.
    menu.addEventListener("popuphidden", ({ target }) => {
      if (target == menu) {
        item.hidden = true;
      }
    });
    item.addEventListener("command", () => {
      const { linkURL, principal, policyContainer } = win.gContextMenu;
      open(win, linkURL, { triggeringPrincipal: principal, policyContainer });
    });
  },
};
