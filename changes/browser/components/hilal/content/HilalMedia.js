/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this file,
 * You can obtain one at http://mozilla.org/MPL/2.0/. */

// Media controls at the bottom of the sidebar, as Arc's: when a tab other
// than the current one plays media, a card shows what plays with play/pause,
// previous/next where the site offers them, mute and dismiss. A click on the
// card goes to the tab, switching workspace if needed.
//
// The controls go through the tab's MediaController, the same Media Session
// backend the system's media keys and Now Playing use. The card shows the
// tab's icon, never artwork URLs from the page, so the browser does not load
// images on the page's behalf.

"use strict";

(() => {
  const CONTROLLER_EVENTS = [
    "playbackstatechange",
    "metadatachange",
    "supportedkeyschange",
    "deactivated",
  ];

  const HilalMedia = {
    tab: null,
    controller: null,
    dismissed: null,

    init() {
      const tabs = gBrowser.tabContainer;
      tabs.addEventListener("TabAttrModified", e => {
        if (e.detail.changed.includes("soundplaying") || e.detail.changed.includes("muted")) {
          this.refresh();
        }
      });
      tabs.addEventListener("TabSelect", () => this.refresh());
      tabs.addEventListener("TabClose", e => {
        if (e.target == this.tab) {
          this.track(null);
        }
        this.refresh();
      });
      this.onControllerEvent = e => {
        if (e.type == "deactivated") {
          this.track(null);
          this.refresh();
        } else {
          this.render();
        }
      };
      this.refresh();
    },

    // The tab to show: the tracked one while its media is still active,
    // otherwise a background tab that is playing sound.
    candidate() {
      const selected = gBrowser.selectedTab;
      const active = tab =>
        tab && tab.isConnected && !tab.closing &&
        tab.linkedBrowser?.browsingContext?.mediaController?.isActive;
      if (this.tab && this.tab != selected && active(this.tab) && this.tab != this.dismissed) {
        return this.tab;
      }
      return gBrowser.tabs.find(tab =>
        tab != selected && tab != this.dismissed && tab.soundPlaying && active(tab)
      ) ?? null;
    },

    refresh() {
      // A dismissed tab shows again once it stops and plays something new.
      if (this.dismissed && (!this.dismissed.isConnected || !this.dismissed.soundPlaying)) {
        this.dismissed = null;
      }
      const tab = this.candidate();
      this.track(tab, tab?.linkedBrowser.browsingContext.mediaController);
    },

    track(tab, controller = null) {
      if (this.controller && this.controller != controller) {
        for (const type of CONTROLLER_EVENTS) {
          this.controller.removeEventListener(type, this.onControllerEvent);
        }
      }
      if (controller && controller != this.controller) {
        for (const type of CONTROLLER_EVENTS) {
          controller.addEventListener(type, this.onControllerEvent);
        }
      }
      this.tab = tab;
      this.controller = tab ? controller : null;
      this.render();
    },

    card() {
      let card = document.getElementById("hilal-media-card");
      if (card) {
        return card;
      }
      const footer = document.getElementById("hilal-sidebar-footer");
      if (!footer) {
        return null;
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
      const button = (name, icon, l10n, onclick) =>
        el("button", { class: `hmc-button hmc-${name}`, l10n, onclick },
          el("i", { "aria-hidden": "true" }, icon));

      card = el("div", { id: "hilal-media-card", role: "group", hidden: "true" },
        el("button", { class: "hmc-source", l10n: "hilal-media-show", onclick: () => this.showTab() },
          el("img", { class: "hmc-icon", alt: "" }),
          el("span", { class: "hmc-text" },
            el("span", { class: "hmc-title" }),
            el("span", { class: "hmc-subtitle" }))),
        el("div", { class: "hmc-controls" },
          button("prev", "skip_previous", "hilal-media-previous", () => this.controller?.prevTrack()),
          button("play", "pause", "hilal-media-pause", () => this.togglePlay()),
          button("next", "skip_next", "hilal-media-next", () => this.controller?.nextTrack()),
          button("mute", "volume_up", "hilal-media-mute", () => this.tab?.toggleMuteAudio())),
        button("close", "close", "hilal-media-dismiss", () => this.dismiss()));
      footer.before(card);
      return card;
    },

    render() {
      const card = this.card();
      if (!card) {
        return;
      }
      const { tab, controller } = this;
      card.hidden = !tab || !controller;
      if (card.hidden) {
        return;
      }
      let metadata = {};
      try {
        metadata = controller.getMetadata();
      } catch (e) {
        // No metadata from the page: fall back to the tab.
      }
      let host = "";
      try {
        host = tab.linkedBrowser.currentURI.displayHost.replace(/^www\./, "");
      } catch (e) {}
      const icon = card.querySelector(".hmc-icon");
      icon.hidden = !tab.image;
      if (tab.image) {
        icon.src = tab.image;
      }
      card.querySelector(".hmc-title").textContent = metadata.title || tab.label;
      card.querySelector(".hmc-subtitle").textContent = metadata.artist || host;

      const keys = controller.supportedKeys ?? [];
      card.querySelector(".hmc-prev").hidden = !keys.includes("previoustrack");
      card.querySelector(".hmc-next").hidden = !keys.includes("nexttrack");
      const play = card.querySelector(".hmc-play");
      play.firstChild.textContent = controller.isPlaying ? "pause" : "play_arrow";
      document.l10n.setAttributes(play, controller.isPlaying ? "hilal-media-pause" : "hilal-media-play");
      const mute = card.querySelector(".hmc-mute");
      mute.firstChild.textContent = tab.muted ? "volume_off" : "volume_up";
      document.l10n.setAttributes(mute, tab.muted ? "hilal-media-unmute" : "hilal-media-mute");
    },

    togglePlay() {
      if (this.controller?.isPlaying) {
        this.controller.pause();
      } else {
        this.controller?.play();
      }
    },

    showTab() {
      const tab = this.tab;
      if (!tab) {
        return;
      }
      const manager = window.gHilalWorkspaces;
      const id = manager?._getTabWorkspace?.(tab);
      if (id && id != manager._activeId) {
        manager.switchTo(id);
      }
      gBrowser.selectedTab = tab;
    },

    dismiss() {
      this.dismissed = this.tab;
      this.track(null);
    },
  };

  window.gHilalMedia = HilalMedia;

  // The card goes above the sidebar footer, which the shell builds on load.
  const start = () => {
    if (window.gBrowser?.tabContainer) {
      setTimeout(() => HilalMedia.init(), 0);
    }
  };
  if (document.readyState == "complete") {
    start();
  } else {
    window.addEventListener("load", start, { once: true });
  }
})();
