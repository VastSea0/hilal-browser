/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * The card in the sidebar with the controls for media in another tab.
 *
 * It uses the tab's MediaController, as the media keys of a keyboard do. It
 * shows the tab's icon and not the artwork that the page names, so that the
 * browser does not load images for the page.
 */

const CONTROLLER_EVENTS = [
  "deactivated",
  "metadatachange",
  "playbackstatechange",
  "supportedkeyschange",
];

/** The card in one browser window. */
class MediaCard {
  #win;
  #card;
  #tab = null;
  #controller = null;
  #dismissedTab = null;

  constructor(win) {
    this.#win = win;
    this.#card = win.document.getElementById("hilal-media-card");
    this.#card.addEventListener("command", this);
    // The sidebar would show its menu for the last tab that had one.
    this.#card.addEventListener("contextmenu", event => event.preventDefault());
    for (const type of ["TabAttrModified", "TabClose", "TabSelect"]) {
      win.gBrowser.tabContainer.addEventListener(type, this);
    }
  }

  handleEvent({ type, target, detail }) {
    switch (type) {
      case "command":
        this.#command(target.id);
        break;
      case "TabAttrModified":
        if (
          detail.changed.some(name =>
            ["image", "label", "muted", "soundplaying"].includes(name)
          )
        ) {
          this.#update();
        }
        break;
      default:
        this.#update();
        break;
    }
  }

  #command(id) {
    const controller = this.#controller;
    switch (id) {
      case "hilal-media-tab":
        this.#win.gBrowser.selectedTab = this.#tab;
        break;
      case "hilal-media-dismiss":
        this.#dismissedTab = this.#tab;
        this.#update();
        break;
      case "hilal-media-previous":
        controller.prevTrack();
        break;
      case "hilal-media-play":
        if (controller.isPlaying) {
          controller.pause();
        } else {
          controller.play();
        }
        break;
      case "hilal-media-next":
        controller.nextTrack();
        break;
      case "hilal-media-mute":
        this.#tab.toggleMuteAudio();
        break;
    }
  }

  /** The tab stays in the card when its media is paused, until that ends. */
  #findTab() {
    const { selectedTab, tabs } = this.#win.gBrowser;
    const hasMedia = tab =>
      !tab.selected &&
      !tab.closing &&
      tab != this.#dismissedTab &&
      tab.linkedBrowser.browsingContext?.mediaController?.isActive;
    if (this.#tab && this.#tab != selectedTab && hasMedia(this.#tab)) {
      return this.#tab;
    }
    return tabs.find(tab => tab.soundPlaying && hasMedia(tab)) ?? null;
  }

  #update() {
    if (!this.#dismissedTab?.soundPlaying) {
      this.#dismissedTab = null;
    }
    this.#tab = this.#findTab();
    const controller =
      this.#tab?.linkedBrowser.browsingContext.mediaController ?? null;
    if (controller != this.#controller) {
      for (const type of CONTROLLER_EVENTS) {
        this.#controller?.removeEventListener(type, this);
        controller?.addEventListener(type, this);
      }
      this.#controller = controller;
    }
    this.#card.hidden = !controller;
    if (controller) {
      this.#show(this.#tab, controller);
    }
  }

  #show(tab, controller) {
    const { document } = this.#win;
    let metadata = {};
    try {
      metadata = controller.getMetadata();
    } catch {
      // The page describes nothing.
    }
    const button = name => document.getElementById(`hilal-media-${name}`);
    button("tab").label = [metadata.title || tab.label, metadata.artist]
      .filter(Boolean)
      .join(" - ");
    button("tab").image =
      tab.image || "chrome://global/skin/icons/defaultFavicon.svg";
    button("previous").hidden =
      !controller.supportedKeys.includes("previoustrack");
    button("next").hidden = !controller.supportedKeys.includes("nexttrack");
    this.#card.toggleAttribute("playing", controller.isPlaying);
    document.l10n.setAttributes(
      button("play"),
      controller.isPlaying ? "hilal-media-pause" : "hilal-media-play"
    );
    this.#card.toggleAttribute("muted", tab.muted);
    document.l10n.setAttributes(
      button("mute"),
      tab.muted ? "hilal-media-unmute" : "hilal-media-mute"
    );
  }
}

export const HilalMediaCard = {
  initWindow(win) {
    new MediaCard(win);
  },
};
