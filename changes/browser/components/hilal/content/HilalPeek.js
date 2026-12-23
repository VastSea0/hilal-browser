/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this file,
 * You can obtain one at http://mozilla.org/MPL/2.0/. */

// Peek, as in Arc (Zen calls it Glance): an Option/Alt-click on a link, or
// "Open Link in Peek" in the context menu, shows the page in a card over the
// current one. The card can be closed, opened as a tab or kept beside the
// page as a split view.
//
// A Peek is a two-tab split view: both pages stay live and take input, and
// expanding or splitting is just dropping the Peek attributes. HilalPeek.css
// draws the second page as a card and the first under a scrim; HilalShell
// hides the Peek tab from the tab list and keeps its parent selected there.
//
// Gecko never follows a link clicked with a modifier; the parent process
// decides, and for Alt it does nothing (browser.altClickSave is off), so the
// gesture is free. ClickHandlerParent tells listeners about every link click.

"use strict";

(() => {
  const PREF_ENABLED = "hilal.peek.enabled";
  const PEEK = "hilal-peek";
  const PEEK_PANEL = "hilal-peek-panel";
  const PEEK_PARENT = "hilal-peek-parent";
  const CLOSE_MS = 180;

  const lazy = {};
  ChromeUtils.defineESModuleGetters(lazy, {
    ClickHandlerParent: "resource:///actors/ClickHandlerParent.sys.mjs",
    E10SUtils: "resource://gre/modules/E10SUtils.sys.mjs",
  });

  const HilalPeek = {
    // { tab, parent, split, scrim, controls } while a Peek is open.
    state: null,

    init() {
      this.clickListener = {
        onContentClick: (browser, data) => this.onContentClick(browser, data),
      };
      lazy.ClickHandlerParent.addContentClickListener(this.clickListener);

      this.onTabSelect = () => {
        // Choosing any other tab ends the Peek.
        if (this.state && gBrowser.selectedTab != this.state.tab) {
          this.close({ select: false });
        }
      };
      this.onTabClose = e => {
        if (this.state && (e.target == this.state.tab || e.target == this.state.parent)) {
          this.close({ select: false, removeTab: e.target != this.state.tab });
        }
      };
      this.onKeyDown = e => {
        if (this.state && e.key == "Escape" && !e.defaultPrevented) {
          e.preventDefault();
          this.close();
        }
      };
      this.onResize = () => this.placeControls();
      gBrowser.tabContainer.addEventListener("TabSelect", this.onTabSelect);
      gBrowser.tabContainer.addEventListener("TabClose", this.onTabClose);
      window.addEventListener("keydown", this.onKeyDown, true);
      window.addEventListener("resize", this.onResize);

      this.addContextMenuItem();
      window.addEventListener("unload", () => this.uninit(), { once: true });
    },

    uninit() {
      lazy.ClickHandlerParent.removeContentClickListener(this.clickListener);
      window.removeEventListener("keydown", this.onKeyDown, true);
      window.removeEventListener("resize", this.onResize);
    },

    enabled() {
      return Services.prefs.getBoolPref(PREF_ENABLED, true);
    },

    onContentClick(browser, data) {
      if (browser?.ownerDocument.defaultView != window || !this.enabled()) {
        return;
      }
      if (data.button != 0 || !data.altKey || data.shiftKey || data.ctrlKey ||
          data.metaKey || !data.href) {
        return;
      }
      const parent = gBrowser.getTabForBrowser(browser);
      if (!parent) {
        return;
      }
      this.open(data.href, parent, {
        triggeringPrincipal: data.triggeringPrincipal,
        referrerInfo: lazy.E10SUtils.deserializeReferrerInfo(data.referrerInfo),
        policyContainer: data.policyContainer
          ? lazy.E10SUtils.deserializePolicyContainer(data.policyContainer)
          : null,
        userContextId: data.originAttributes?.userContextId,
      });
    },

    addContextMenuItem() {
      const menu = document.getElementById("contentAreaContextMenu");
      const anchor = document.getElementById("context-openlinkintab");
      if (!menu || !anchor) {
        return;
      }
      const item = document.createXULElement("menuitem");
      item.id = "context-hilal-peek";
      document.l10n.setAttributes(item, "hilal-peek-context");
      item.addEventListener("command", () => {
        const menuData = window.gContextMenu;
        if (!menuData?.linkURL) {
          return;
        }
        this.open(menuData.linkURL, gBrowser.selectedTab, {
          triggeringPrincipal: menuData.principal,
          policyContainer: menuData.policyContainer,
          userContextId: gBrowser.selectedTab.userContextId,
        });
      });
      anchor.before(item);
      menu.addEventListener("popupshowing", e => {
        if (e.target == menu) {
          const menuData = window.gContextMenu;
          item.hidden = !this.enabled() || !menuData?.onLink ||
            menuData.onMailtoLink || menuData.onTelLink;
        }
      });
    },

    open(url, parent = gBrowser.selectedTab, params = {}) {
      if (this.state) {
        this.close({ select: false });
      }
      const triggeringPrincipal = params.triggeringPrincipal ??
        Services.scriptSecurityManager.createNullPrincipal({});
      const tab = gBrowser.addTab(url, {
        triggeringPrincipal,
        referrerInfo: params.referrerInfo,
        policyContainer: params.policyContainer,
        userContextId: params.userContextId ?? parent.userContextId,
        relatedToCurrent: true,
        inBackground: true,
      });
      // A split view needs two free tabs; a pinned or already split parent
      // gets the page as a plain tab instead.
      const split = !parent.pinned && !parent.splitview
        ? gBrowser.addTabSplitView([parent, tab], { insertBefore: parent })
        : null;
      if (!split) {
        gBrowser.selectedTab = tab;
        return null;
      }
      tab.setAttribute(PEEK, "true");
      parent.setAttribute(PEEK_PARENT, "true");
      split.setAttribute(PEEK, "true");
      gBrowser.tabpanels.setAttribute(PEEK, "true");
      document.getElementById(tab.linkedPanel)?.setAttribute(PEEK_PANEL, "true");

      // Clicking the page under the card closes the Peek.
      const scrim = document.createElement("div");
      scrim.className = "hilal-peek-scrim";
      scrim.addEventListener("mousedown", () => this.close());
      parent.linkedBrowser.closest(".browserContainer")?.append(scrim);

      const controls = this.buildControls();
      document.documentElement.append(controls);

      this.state = { tab, parent, split, scrim, controls };
      gBrowser.selectedTab = tab;
      requestAnimationFrame(() => this.placeControls());
      return tab;
    },

    buildControls() {
      const controls = document.createElement("div");
      controls.id = "hilal-peek-controls";
      controls.setAttribute("role", "toolbar");
      const button = (icon, l10nId, onClick) => {
        const b = document.createElement("button");
        b.className = "hilal-peek-button";
        b.innerHTML = `<i aria-hidden="true">${icon}</i>`;
        document.l10n.setAttributes(b, l10nId);
        b.addEventListener("click", onClick);
        return b;
      };
      controls.append(
        button("close", "hilal-peek-close", () => this.close()),
        button("open_in_full", "hilal-peek-expand", () => this.expand()),
        button("splitscreen", "hilal-peek-split", () => this.keepAsSplit())
      );
      return controls;
    },

    // The controls sit beside the card's top right corner, or just inside it
    // when the window leaves no room. The card's insets are read rather than
    // its box, which is scaled while it animates in.
    placeControls() {
      const { tab, controls } = this.state ?? {};
      const card = tab && document.getElementById(tab.linkedPanel);
      if (!card || !controls) {
        return;
      }
      const area = gBrowser.tabpanels.getBoundingClientRect();
      const style = getComputedStyle(card);
      const right = area.right - parseFloat(style.right);
      const top = area.top + parseFloat(style.top);
      const width = controls.offsetWidth || 44;
      const outside = right + 10 + width <= window.innerWidth - 4;
      controls.style.top = `${Math.round(outside ? top : top + 10)}px`;
      controls.style.left = `${Math.round(outside ? right + 10 : right - width - 10)}px`;
    },

    // Drops the Peek attributes; the split view stays or is dissolved.
    release() {
      const { tab, parent, split, scrim, controls } = this.state;
      this.state = null;
      tab.removeAttribute(PEEK);
      parent.removeAttribute(PEEK_PARENT);
      split?.removeAttribute(PEEK);
      gBrowser.tabpanels.removeAttribute(PEEK);
      gBrowser.tabpanels.removeAttribute("hilal-peek-closing");
      document.getElementById(tab.linkedPanel)?.removeAttribute(PEEK_PANEL);
      scrim.remove();
      controls.remove();
      return { tab, parent, split };
    },

    close({ select = true, removeTab = true } = {}) {
      if (!this.state || this.state.closing) {
        return;
      }
      this.state.closing = true;
      const finish = () => {
        if (!this.state) {
          return;
        }
        const { tab, parent } = this.release();
        if (select && parent.isConnected && !parent.closing) {
          gBrowser.selectedTab = parent;
        }
        if (removeTab && tab.isConnected && !tab.closing) {
          gBrowser.removeTab(tab, { animate: false });
        }
      };
      if (!select || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finish();
        return;
      }
      gBrowser.tabpanels.setAttribute("hilal-peek-closing", "true");
      setTimeout(finish, CLOSE_MS);
    },

    // The page becomes a tab of its own, after its parent.
    expand() {
      if (!this.state) {
        return;
      }
      const { tab, split } = this.release();
      split?.unsplitTabs?.();
      gBrowser.selectedTab = tab;
    },

    keepAsSplit() {
      if (this.state) {
        this.release();
      }
    },
  };

  window.gHilalPeek = HilalPeek;

  const start = () => {
    if (window.gBrowser?.tabContainer) {
      HilalPeek.init();
    }
  };
  if (document.readyState == "complete") {
    start();
  } else {
    window.addEventListener("load", start, { once: true });
  }
})();
