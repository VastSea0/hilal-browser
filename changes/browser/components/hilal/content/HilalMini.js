/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this file,
 * You can obtain one at http://mozilla.org/MPL/2.0/. */

// Mini windows, as Arc's Little Arc: a link from another app opens in a
// small window with only the page and a slim bar. "Open in Hilal" moves the
// tab into the main window; links opened in new tabs from a mini window go
// there too.
//
// hilal.links.external ("mini" or "tab") drives Firefox's
// browser.link.open_newwindow.override.external. With "mini" (2) Firefox
// opens a new window for an external link and passes fromExternal in
// window.arguments[1]; this script runs while that window is still loading,
// so it is sized and laid out before it is shown. A window opened this way
// when no other browser window exists stays a normal window.

"use strict";

(() => {
  const PREF_LINKS = "hilal.links.external";
  const PREF_OVERRIDE = "browser.link.open_newwindow.override.external";
  const OPEN_NEWWINDOW = 2;
  const DEFAULT_BEHAVIOR = -1;

  const lazy = {};
  ChromeUtils.defineESModuleGetters(lazy, {
    BrowserWindowTracker: "resource:///modules/BrowserWindowTracker.sys.mjs",
    PrivateBrowsingUtils: "resource://gre/modules/PrivateBrowsingUtils.sys.mjs",
  });

  const HilalMini = {
    isMini: false,

    init() {
      this.syncOverridePref();
      this.onPref = () => this.syncOverridePref();
      Services.prefs.addObserver(PREF_LINKS, this.onPref);
      window.addEventListener(
        "unload",
        () => Services.prefs.removeObserver(PREF_LINKS, this.onPref),
        { once: true }
      );
      if (this.mode() == "mini" && this.openedForExternalLink() && this.mainWindow()) {
        this.enter();
      }
    },

    mode() {
      return Services.prefs.getStringPref(PREF_LINKS, "mini") == "tab" ? "tab" : "mini";
    },

    syncOverridePref() {
      const want = this.mode() == "mini" ? OPEN_NEWWINDOW : DEFAULT_BEHAVIOR;
      if (Services.prefs.getIntPref(PREF_OVERRIDE, DEFAULT_BEHAVIOR) == want) {
        return;
      }
      if (Services.prefs.getDefaultBranch("").getIntPref(PREF_OVERRIDE, DEFAULT_BEHAVIOR) == want) {
        Services.prefs.clearUserPref(PREF_OVERRIDE);
      } else {
        Services.prefs.setIntPref(PREF_OVERRIDE, want);
      }
    },

    openedForExternalLink() {
      const extra = window.arguments?.[1];
      try {
        return extra instanceof Ci.nsIPropertyBag2 &&
          extra.hasKey("fromExternal") &&
          extra.getPropertyAsBool("fromExternal");
      } catch (e) {
        return false;
      }
    },

    // The most recent normal browser window of the same kind.
    mainWindow() {
      const isPrivate = lazy.PrivateBrowsingUtils.isWindowPrivate(window);
      for (const win of lazy.BrowserWindowTracker.orderedWindows) {
        if (win != window && !win.closed &&
            !win.document.documentElement.hasAttribute("hilal-mini") &&
            lazy.PrivateBrowsingUtils.isWindowPrivate(win) == isPrivate) {
          return win;
        }
      }
      return null;
    },

    enter() {
      this.isMini = true;
      const root = document.documentElement;
      root.setAttribute("hilal-mini", "true");
      // A mini window neither takes nor stores the size of normal windows.
      this.persist = root.getAttribute("persist");
      root.removeAttribute("persist");
      this.place();
      window.addEventListener("load", () => {
        this.place();
        setTimeout(() => this.buildBar(), 0);
      }, { once: true });
    },

    place() {
      const width = Math.round(Math.min(1040, screen.availWidth * 0.62));
      const height = Math.round(Math.min(760, screen.availHeight * 0.78));
      window.resizeTo(width, height);
      window.moveTo(
        screen.availLeft + Math.round((screen.availWidth - width) / 2),
        screen.availTop + Math.round((screen.availHeight - height) / 2)
      );
    },

    buildBar() {
      if (!this.isMini || document.getElementById("hilal-mini-bar")) {
        return;
      }
      const el = (tag, attrs = {}, ...children) => {
        const node = document.createElement(tag);
        for (const [k, v] of Object.entries(attrs)) {
          if (k == "l10n") {
            document.l10n.setAttributes(node, v);
          } else if (k.startsWith("on")) {
            node.addEventListener(k.slice(2), v);
          } else {
            node.setAttribute(k, v);
          }
        }
        node.append(...children);
        return node;
      };
      const icon = name => el("i", { "aria-hidden": "true" }, name);

      const bar = el("div", { id: "hilal-mini-bar" });
      // The window buttons come along; on macOS they follow this element.
      const buttons = document.getElementById("hilal-traffic-lights-spacer");
      this.buttonsHome = buttons?.parentNode;
      if (buttons) {
        bar.append(buttons);
      }
      this.favicon = el("img", { class: "hilal-mini-favicon", alt: "" });
      this.title = el("span", { class: "hilal-mini-title" });
      this.host = el("span", { class: "hilal-mini-host" });
      const copy = el(
        "button",
        {
          class: "hilal-mini-button",
          l10n: "hilal-mini-copy",
          onclick: () => {
            Cc["@mozilla.org/widget/clipboardhelper;1"]
              .getService(Ci.nsIClipboardHelper)
              .copyString(gBrowser.currentURI.displaySpec);
            copy.firstChild.textContent = "check";
            setTimeout(() => (copy.firstChild.textContent = "content_copy"), 1200);
          },
        },
        icon("content_copy")
      );
      const open = el(
        "button",
        { class: "hilal-mini-open", onclick: () => this.openInMain() },
        icon("open_in_new"),
        el("span", { l10n: "hilal-mini-open" })
      );
      bar.append(
        el("div", { class: "hilal-mini-site" }, this.favicon,
          el("div", { class: "hilal-mini-text" }, this.title, this.host)),
        copy,
        open
      );
      document.body.prepend(bar);

      const update = () => this.update();
      gBrowser.tabContainer.addEventListener("TabAttrModified", update);
      gBrowser.tabContainer.addEventListener("TabSelect", update);
      gBrowser.addProgressListener({ onLocationChange: update });
      update();

      // Links opened in new tabs go to the main window.
      gBrowser.tabContainer.addEventListener("TabOpen", e => {
        const tab = e.target;
        setTimeout(() => {
          const main = this.mainWindow();
          if (this.isMini && main && tab.isConnected && gBrowser.tabs.length > 1) {
            main.gBrowser.adoptTab(tab, { selectTab: true });
          }
        }, 0);
      });
    },

    update() {
      const tab = gBrowser.selectedTab;
      this.title.textContent = tab.label;
      let host = "";
      try {
        host = gBrowser.currentURI.displayHost.replace(/^www\./, "");
      } catch (e) {}
      this.host.textContent = host;
      this.favicon.hidden = !tab.image;
      if (tab.image) {
        this.favicon.src = tab.image;
      }
    },

    // Moves the page into the main window, which comes to the front; this
    // window closes by itself once its last tab has moved. Without a main
    // window this one becomes a normal window.
    openInMain() {
      const main = this.mainWindow();
      if (!main) {
        this.leave();
        return;
      }
      if (main.gBrowser.adoptTab(gBrowser.selectedTab, { selectTab: true })) {
        main.focus();
      }
    },

    leave() {
      this.isMini = false;
      const root = document.documentElement;
      root.removeAttribute("hilal-mini");
      if (this.persist) {
        root.setAttribute("persist", this.persist);
      }
      const buttons = document.getElementById("hilal-traffic-lights-spacer");
      if (buttons && this.buttonsHome) {
        this.buttonsHome.append(buttons);
      }
      document.getElementById("hilal-mini-bar")?.remove();
      window.resizeTo(Math.round(screen.availWidth * 0.86), Math.round(screen.availHeight * 0.9));
      window.moveTo(screen.availLeft + Math.round(screen.availWidth * 0.07), screen.availTop + Math.round(screen.availHeight * 0.05));
    },
  };

  window.gHilalMini = HilalMini;
  HilalMini.init();
})();
