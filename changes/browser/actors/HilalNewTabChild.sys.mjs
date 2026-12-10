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

// Connects Hilal's new tab page to the browser window that shows it: the
// page gets that window's theme and its own settings, and sends typed input
// and changed settings back.
export class HilalNewTabChild extends JSWindowActorChild {
  // The background image as a blob: URL for this page, by file name.
  #image = { name: "", url: null };

  #onSharedDataChange = event => {
    if (
      event.changedKeys.includes("hilal:activeTheme") ||
      event.changedKeys.includes("hilal:activePrivateTheme")
    ) {
      this.#sendTheme().catch(reportError);
    }
  };

  // Settings changed here, in another tab or in Settings.
  #onPrefChange = () => {
    if (!this.#settingsQueued) {
      this.#settingsQueued = true;
      Promise.resolve().then(() => {
        this.#settingsQueued = false;
        this.#sendSettings().catch(reportError);
      });
    }
  };
  #settingsQueued = false;
  #watchingPrefs = false;
  #settingsGeneration = 0;

  actorCreated() {
    Services.cpmm.sharedData.addEventListener("change", this.#onSharedDataChange);
  }

  didDestroy() {
    this.#settingsGeneration++;
    Services.cpmm.sharedData.removeEventListener(
      "change",
      this.#onSharedDataChange
    );
    if (this.#watchingPrefs) {
      Services.prefs.removeObserver(SETTINGS_BRANCH, this.#onPrefChange);
    }
  }

  handleEvent(event) {
    if (USER_ACTION_EVENTS.has(event.type) &&
        !this.contentWindow?.document.hasValidTransientUserGestureActivation) {
      return;
    }
    switch (event.type) {
      case "HilalNewTab:GetTheme":
        this.#sendTheme().catch(reportError);
        break;
      case "HilalNewTab:GetSettings":
        if (!this.#watchingPrefs) {
          this.#watchingPrefs = true;
          Services.prefs.addObserver(SETTINGS_BRANCH, this.#onPrefChange);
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

  async #sendTheme() {
    const theme = await this.sendQuery("GetTheme");
    const win = this.contentWindow;
    if (theme && win) {
      win.dispatchEvent(
        new win.CustomEvent("HilalNewTab:Theme", {
          detail: Cu.cloneInto(theme, win),
        })
      );
    }
  }
}
