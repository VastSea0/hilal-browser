/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Queries are aborted when the page goes away before the parent answers.
function reportError(error) {
  if (error?.name !== "AbortError") {
    console.error("HilalNewTabChild:", error);
  }
}

const SETTINGS_BRANCH = "hilal.newtab.";
const USER_ACTION_EVENTS = new Set([
  "HilalNewTab:SetSetting",
  "HilalNewTab:ResetSettings",
  "HilalNewTab:PickImage",
  "HilalNewTab:UseSeedColor",
  "HilalNewTab:Navigate",
]);

// Connects Hilal's new tab page to the browser window that shows it: the page
// gets its settings, and sends typed input and changed settings back.
export class HilalNewTabChild extends JSWindowActorChild {
  // The background image as a blob: URL for this page, by file name.
  #image = { name: "", url: null };

  // Settings changed here, in another tab or in Settings.
  #onChange = () => {
    if (!this.#settingsQueued) {
      this.#settingsQueued = true;
      Promise.resolve().then(() => {
        this.#settingsQueued = false;
        this.#sendSettings().catch(reportError);
      });
    }
  };
  #settingsQueued = false;
  #watching = false;
  #settingsGeneration = 0;

  didDestroy() {
    this.#settingsGeneration++;
    if (this.#watching) {
      Services.prefs.removeObserver(SETTINGS_BRANCH, this.#onChange);
      Services.cpmm.sharedData.removeEventListener("change", this);
    }
  }

  handleEvent(event) {
    if (USER_ACTION_EVENTS.has(event.type) &&
        !this.contentWindow?.document.hasValidTransientUserGestureActivation) {
      return;
    }
    switch (event.type) {
      case "change":
        // The settings tell which of the image's colors is the accent.
        if (event.changedKeys.some(key => key.startsWith("hilal-theme/"))) {
          this.#onChange();
        }
        break;
      case "HilalNewTab:GetSettings":
        if (!this.#watching) {
          this.#watching = true;
          Services.prefs.addObserver(SETTINGS_BRANCH, this.#onChange);
          Services.cpmm.sharedData.addEventListener("change", this);
        }
        this.#sendSettings().catch(reportError);
        break;
      case "HilalNewTab:SetSetting":
        if (typeof event.detail?.name == "string") {
          this.sendAsyncMessage("SetSetting", {
            name: event.detail.name,
            value: event.detail.value,
          });
        }
        break;
      case "HilalNewTab:ResetSettings":
        this.sendAsyncMessage("ResetSettings");
        break;
      case "HilalNewTab:PickImage":
        this.sendQuery("PickImage").catch(reportError);
        break;
      case "HilalNewTab:UseSeedColor":
        if (typeof event.detail == "string") {
          this.sendAsyncMessage("UseSeedColor", { color: event.detail });
        }
        break;
      case "HilalNewTab:GetSiteIcons":
        this.#sendSiteIcons(event.detail).catch(reportError);
        break;
      case "HilalNewTab:Navigate":
        if (typeof event.detail == "string" && event.detail.trim()) {
          this.sendAsyncMessage("Navigate", { input: event.detail });
        }
        break;
    }
  }

  async #sendSettings() {
    const generation = ++this.#settingsGeneration;
    const settings = await this.sendQuery("GetSettings");
    const win = this.contentWindow;
    if (!settings || !win || generation !== this.#settingsGeneration) {
      return;
    }
    const name = settings.background === "image" ? settings.image : "";
    settings.imageURL = await this.#imageURL(name, generation);
    if (generation !== this.#settingsGeneration) return;
    win.dispatchEvent(
      new win.CustomEvent("HilalNewTab:Settings", {
        detail: Cu.cloneInto(settings, win),
      })
    );
  }

  // The page may only load chrome: images, so the picked image, a file in
  // the profile, reaches it as a blob made in the page.
  async #imageURL(name, generation) {
    if (name == this.#image.name) {
      return this.#image.url;
    }
    const win = this.contentWindow;
    const bytes = name
      ? await this.sendQuery("GetBackgroundImage", { name })
      : null;
    if (generation !== this.#settingsGeneration) return null;
    if (this.#image.url) {
      win?.URL.revokeObjectURL(this.#image.url);
    }
    const url =
      bytes && win
        ? win.URL.createObjectURL(
            new win.Blob([Cu.cloneInto(bytes, win)], { type: "image/jpeg" })
          )
        : null;
    this.#image = { name, url };
    return url;
  }

  async #sendSiteIcons(urls) {
    if (!Array.isArray(urls)) {
      return;
    }
    const icons = await this.sendQuery("GetSiteIcons", {
      urls: urls.filter(url => typeof url == "string"),
    });
    const win = this.contentWindow;
    win?.dispatchEvent(
      new win.CustomEvent("HilalNewTab:SiteIcons", {
        detail: Cu.cloneInto(icons, win),
      })
    );
  }
}
