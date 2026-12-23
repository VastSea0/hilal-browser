/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { JSONFile } from "resource://gre/modules/JSONFile.sys.mjs";
import { nsHilalBoostStyles } from "moz-src:///browser/components/hilal/boosts/HilalBoostStyles.sys.mjs";

const SHELL_THEME_TOKENS = [
  "--primary",
  "--on-primary",
  "--primary-container",
  "--on-primary-container",
  "--secondary-container",
  "--on-secondary-container",
  "--tertiary",
  "--on-tertiary",
  "--tertiary-container",
  "--on-tertiary-container",
  "--surface",
  "--surface-container-lowest",
  "--surface-container-low",
  "--surface-container",
  "--surface-container-high",
  "--surface-container-highest",
  "--on-surface",
  "--on-surface-variant",
  "--outline",
  "--outline-variant",
  "--hilal-popup",
  "--hilal-segment",
  "--hilal-on-popup",
  "--hilal-on-popup-variant",
  "--font",
];

class nsHilalBoostsManager {
  registeredDomains = new Map(); // <domain, { boosts: <id, boostEntry>, activeBoostID: null }>
  #stylesManager = new nsHilalBoostStyles();

  #saveFilename = "hilal-boosts.jsonlz4";

  #file = null;

  // Saves wait for the startup read, so a save made before it finishes
  // cannot replace the stored boosts with the few known so far.
  #loaded = false;
  #pendingWrite = false;

  // The user CSS last written for each boost id, so a save only touches the
  // files that changed. Writes run one after another to keep their order.
  #writtenCSS = new Map();
  // Where the editor was last closed, so it opens there again this session.
  #editorPosition = null;
  #cssWrites = Promise.resolve();

  /** Resolves once the stored boosts are loaded (or failed to load). */
  ready;

  constructor() {
    this.ready = this.#readBoostsFromStore(this.notify);
  }

  /**
   * @returns {object} New domain entry with empty boost map and active boost id
   */
  #createDomainEntry() {
    return {
      boostEntries: new Map(), // <id, boostEntry>
      activeBoostId: null,
    };
  }

  /**
   * Will get or create a domain entry for the given domain
   *
   * @param {string} domain - The domain of which the data will be fetched
   * @returns {object} The domain entry
   */
  #getOrCreateDomainEntry(domain) {
    if (!this.registeredDomains.has(domain)) {
      this.registeredDomains.set(domain, this.#createDomainEntry());
    }
    return this.registeredDomains.get(domain);
  }

  /**
   * Will get a domain entry for the given domain
   *
   * @param {string} domain - The domain of which the data will be fetched
   * @returns {object|null} The domain entry
   */
  #getDomainEntry(domain) {
    if (!this.registeredDomains.has(domain)) {
      return null;
    }
    return this.registeredDomains.get(domain);
  }

  /**
   * Will delete the domain entry for a domain
   *
   * @param {string} domain - The given domain
   */
  #deleteDomainEntry(domain) {
    if (this.registeredDomains.has(domain)) {
      this.registeredDomains.delete(domain);
    }
  }

  /**
   * Gets the active boost id for a given domain
   *
   * @param {string} domain - The target domain
   * @returns {string | null} Will return the active boost id or null
   */
  getActiveBoostId(domain) {
    const domainEntry = this.#getDomainEntry(domain);
    if (domainEntry) {
      return domainEntry.activeBoostId;
    }
    return null;
  }

  /**
   * Deletes a boost for the specified domain and persists the change to disk.
   *
   * @param {object} boost - The targeted boost.
   */
  deleteBoost(boost) {
    const { domain, id } = boost;

    if (this.registeredDomains.has(domain)) {
      let domainEntry = this.#getOrCreateDomainEntry(domain);
      if (domainEntry.boostEntries.has(id)) {
        domainEntry.boostEntries.delete(id);
      }
      if (domainEntry.activeBoostId == id) {
        domainEntry.activeBoostId = null;
      }

      if (domainEntry.boostEntries.size === 0) {
        this.#deleteDomainEntry(domain);
      }
    }

    this.#stylesManager.invalidateStyleForDomain(domain);
    this.notify(true);

    this.#writeToDisk(this.registeredDomains);
  }

  /**
   * @returns {object} Returns a new empty boost entry
   */
  getEmptyBoostEntry() {
    return {
      boostData: {
        boostName: "My Boost",

        /* These initial values depend on
        each other. Changing one means having to
        recalculate all of them manually. */
        dotAngleDeg: 131.61,
        dotPos: { x: 0.76, y: 0.66 },
        dotDistance: 0.91,

        secondaryDotAngleDegDelta: 55,
        secondaryDotPos: { x: 0.5, y: 0.81 },

        brightness: 0.5,
        saturation: 0.5,
        contrast: 0.75,

        fontFamily: "",

        enableColorBoost: false,
        smartInvert: false,

        // Follows the accent color of the window's workspace
        autoTheme: false,

        // Hilal: the browser takes the boost's color while the site is shown
        tintBrowser: false,

        // Hilal: the boost only applies while the browser is in dark mode
        nightOnly: false,

        textCaseOverride: "none",
        sizeOverride: 1,

        zapSelectors: [],
        focusSelectors: [],
        customCSS: "",

        changeWasMade: false,
      },
    };
  }

  /**
   * Will create a new boost
   *
   * @param {string} domain - The domain which will be affected by the boost
   * @returns {object|null} The created boost with { id, domain, boostEntry: { boostData } } or null
   */
  createNewBoost(domain) {
    if (!domain) {
      console.error("[HilalBoostsManager] Domain expected but got null.");
      return null;
    }

    const id = crypto.randomUUID();
    const boostEntry = this.getEmptyBoostEntry(domain);

    const domainEntry = this.#getOrCreateDomainEntry(domain);
    domainEntry.boostEntries.set(id, boostEntry);

    const boost = { id, domain, boostEntry };
    return boost;
  }

  /**
   * Loads the boost configuration for the specified domain from storage.
   *
   * @param {string} domain - The domain for which to load the boost
   * @returns {object[] | null} All boosts for the domain or null
   */
  loadBoostsFromStore(domain) {
    if (!domain) {
      console.error("[HilalBoostsManager] Domain expected but got null.");
    }

    const boosts = [];
    const domainEntry = this.#getDomainEntry(domain);

    if (domainEntry) {
      domainEntry.boostEntries.forEach((value, key) => {
        const boost = { id: key, domain, boostEntry: value };
        boosts.push(boost);
      });
      return boosts;
    }
    return null;
  }

  /**
   * Loads the boost for the specified domain and id from storage.
   * If no boost is present, a new one will be created.
   *
   * @param {string} domain - The domain of the boost
   * @param {string} id - The id of the boost
   * @returns {object} Returns the boost with { id, domain, boostEntry: { boostData } }
   */
  loadBoostFromStore(domain, id) {
    if (!domain) {
      console.error("[HilalBoostsManager] Domain expected but got null.");
    }
    if (!id) {
      console.error("[HilalBoostsManager] ID expected but got null.");
    }

    const domainEntry = this.#getOrCreateDomainEntry(domain);

    if (domainEntry.boostEntries.has(id)) {
      const boostEntry = domainEntry.boostEntries.get(id);
      return { id, domain, boostEntry };
    }
    const boost = this.createNewBoost(domain);
    return boost;
  }

  /**
   * Loads the active boost for the specified domain from storage.
   *
   * @param {string} domain - The domain of the boost
   * @returns {object | null} Returns the boost with { id, domain, boostEntry: { boostData } } or null
   */
  loadActiveBoostFromStore(domain) {
    if (!domain) {
      console.error("[HilalBoostsManager] Domain expected but got null.");
    }

    const domainEntry = this.#getDomainEntry(domain);

    if (domainEntry) {
      if (domainEntry.boostEntries.size === 0) {
        return this.createNewBoost(domain);
      }

      if (domainEntry.boostEntries.has(domainEntry.activeBoostId)) {
        const boostEntry = domainEntry.boostEntries.get(
          domainEntry.activeBoostId
        );
        return { id: domainEntry.activeBoostId, domain, boostEntry };
      }
    }

    return null;
  }

  /**
   * Returns the selector list of a boost for the given mode.
   *
   * @param {object} boostData - The boost data
   * @param {string} mode - "zap" or "focus"
   * @returns {Array} The entries of that mode
   */
  #selectorsForMode(boostData, mode) {
    const key = mode === "focus" ? "focusSelectors" : "zapSelectors";
    if (!boostData[key]) {
      boostData[key] = [];
    }
    return boostData[key];
  }

  /**
   * Adds the zap selector to the selectors list and updates the website.
   *
   * @param {string} selector - Selector which will hide the elements
   * @param {string} domain - Domain of the target boost
   * @param {string} [mode] - "zap" hides the elements, "focus" hides everything else
   */
  addZapSelectorToActive(selector, domain, mode = "zap") {
    const boost = this.loadActiveBoostFromStore(domain);
    if (!boost) {
      console.error("[HilalBoostsManager] Active boost is null");
      return;
    }

    const entries = this.#selectorsForMode(boost.boostEntry.boostData, mode);
    if (!entries.includes(selector)) {
      entries.push(selector);
    }

    this.updateBoost(boost);
  }

  /**
   * Removes the zap selector to the selectors list and updates the website.
   *
   * @param {string} selector - Selector which will no longer hide the elements
   * @param {string} domain - Domain of the target boost
   * @param {string} [mode] - The list it was added to, "zap" or "focus"
   */
  removeZapSelectorToActive(selector, domain, mode = "zap") {
    const boost = this.loadActiveBoostFromStore(domain);
    if (!boost) {
      console.error("[HilalBoostsManager] Active boost is null");
      return;
    }

    const entries = this.#selectorsForMode(boost.boostEntry.boostData, mode);
    const i = entries.indexOf(selector);
    if (i !== -1) {
      entries.splice(i, 1);
    }

    this.updateBoost(boost);
  }

  /**
   * Makes the boost at the domain with the id active
   *
   * @param {string} domain The target domain
   * @param {string} id The target boost id
   */
  makeBoostActiveForDomain(domain, id) {
    const domainEntry = this.#getDomainEntry(domain);

    if (domainEntry) {
      if (domainEntry.boostEntries.has(id)) {
        domainEntry.activeBoostId = id;
      }
    }

    Services.obs.notifyObservers(null, "hilal-boosts-active-change", { id });

    this.#writeToDisk(this.registeredDomains);
    this.#stylesManager.invalidateStyleForDomain(domain);
    this.notify();
  }

  /**
   * Toggles the boost activeness at the domain with the id active
   *
   * @param {string} domain The target domain
   * @param {string} id The target boost id
   */
  toggleBoostActiveForDomain(domain, id) {
    const domainEntry = this.#getDomainEntry(domain);

    if (domainEntry) {
      if (domainEntry.boostEntries.has(id)) {
        let unloadStyles = false;
        if (domainEntry.activeBoostId === id) {
          domainEntry.activeBoostId = null;
          Services.obs.notifyObservers(null, "hilal-boosts-active-change", {
            id: null,
          });
          unloadStyles = true;
        } else {
          domainEntry.activeBoostId = id;
          Services.obs.notifyObservers(null, "hilal-boosts-active-change", {
            id,
          });
        }

        this.#writeToDisk(this.registeredDomains);
        this.#stylesManager.invalidateStyleForDomain(domain);
        this.notify(unloadStyles);
      }
    }
  }

  /**
   * Clears the zap selectors of a boost
   *
   * @param {string} domain - Target boost domain
   * @param {string|null} [mode] - Only clear "zap" or "focus" entries; both when omitted
   * @param {string[]|null} [selectors] - Only clear these entries of that mode
   */
  clearZapSelectorsForActive(domain, mode = null, selectors = null) {
    const boost = this.loadActiveBoostFromStore(domain);
    if (!boost) {
      console.error("[HilalBoostsManager] Active boost is null");
      return;
    }

    const { boostData } = boost.boostEntry;
    const clear = key => {
      boostData[key] = selectors
        ? (boostData[key] ?? []).filter(entry => !selectors.includes(entry))
        : [];
    };
    if (mode !== "focus") {
      clear("zapSelectors");
    }
    if (mode !== "zap") {
      clear("focusSelectors");
    }

    this.updateBoost(boost);
  }

  /**
   * Updates the boost for a domain in memory and notifies observers of the change.
   *
   * @param {object} boost - The target boost
   */
  updateBoost(boost) {
    const { domain, id, boostEntry } = boost;

    const domainEntry = this.#getOrCreateDomainEntry(domain);
    domainEntry.boostEntries.set(id, boostEntry);

    this.#stylesManager.invalidateStyleForDomain(domain);
    this.notify();
  }

  /**
   * Notifies all observers that boost data has been updated.
   * This triggers a 'hilal-boosts-update' notification event.
   *
   * @param {boolean} unloadStyles - Whether to unload styles during the update.
   */
  notify(unloadStyles = false) {
    Services.obs.notifyObservers(null, "hilal-boosts-update", { unloadStyles });
  }

  /**
   * Saves a boost configuration to persistent storage and notifies observers.
   *
   * @param {object | null} boost - The boost data object to save. If null, only saves existing boosts.
   */
  saveBoostToStore(boost) {
    if (boost) {
      this.updateBoost(boost);
    }

    this.#writeToDisk(this.registeredDomains);
    this.notify();
  }

  /**
   * Reads all boosts from persistent storage and updates the registered boosts map.
   *
   * @param {Function} done - Callback function to execute after reading is complete.
   * @private
   */
  #readBoostsFromStore(done) {
    return this.#readFromDisk().then(
      data => {
        // Boosts created before the read finished win over stored ones
        // with the same id.
        for (const [domain, entry] of this.registeredDomains) {
          const stored = data.get(domain);
          if (!stored) {
            data.set(domain, entry);
            continue;
          }
          for (const [id, boostEntry] of entry.boostEntries) {
            stored.boostEntries.set(id, boostEntry);
          }
          if (entry.activeBoostId) {
            stored.activeBoostId = entry.activeBoostId;
          }
        }
        this.registeredDomains = data;
        this.#loaded = true;
        if (this.#pendingWrite) {
          this.#pendingWrite = false;
          this.#writeToDisk(this.registeredDomains);
        }
        done();
      },
      error => {
        // Without the stored data a save would overwrite it, so saving stays
        // off for this session.
        console.error("Hilal Boosts: could not read the stored boosts", error);
      }
    );
  }

  /**
   * Gets the file path where boost data is stored in the user's profile directory.
   *
   * @returns {string} The full path to the boost storage file.
   * @private
   */
  get #storePath() {
    const profilePath = PathUtils.profileDir;
    return PathUtils.join(profilePath, this.#saveFilename);
  }

  /**
   * Gets the directory path where user css is stored in the user's profile directory.
   *
   * @returns {string} The full path to the boost userCSS directory.
   * @private
   */
  get #cssPath() {
    const profilePath = PathUtils.profileDir;
    return PathUtils.join(profilePath, "hilal-boosts");
  }

  /**
   * Reads boost data from disk, decompresses it, and converts it to a Map.
   *
   * @returns {Promise<Map>} A promise that resolves to a Map of domain to boost data.
   * @private
   */
  async #readFromDisk() {
    this.#file = new JSONFile({
      path: this.#storePath,
      compression: "lz4",
    });

    await this.#file.load();

    const raw = this.#file.data ?? {};
    const map = new Map();

    await IOUtils.makeDirectory(this.#cssPath, { createAncestors: true });
    for (const [domain, entry] of Object.entries(raw)) {
      const boostsMap = new Map();
      for (const [id, boostEntry] of Object.entries(entry.boostEntries ?? {})) {
        // Reuinite the user css with the boost data if any exists
        const userCSS = await this.#readBoostCSS(id);
        if (userCSS) {
          boostEntry.boostData.customCSS = userCSS;
          this.#writtenCSS.set(id, userCSS);
        }

        boostsMap.set(id, boostEntry);
      }

      map.set(domain, {
        activeBoostId: entry.activeBoostId ?? null,
        boostEntries: boostsMap,
      });
    }

    return map;
  }

  /**
   * Reads the user CSS of a boost with the given id from the dedicated folder.
   * Returns null if the file doesn't exist.
   *
   * @param {string} id - The id of the boost
   * @returns {string|null} Returns the user CSS or null
   */
  async #readBoostCSS(id) {
    const fileName = `${id}.css`;
    const directoryPath = this.#cssPath;
    const savePath = PathUtils.join(directoryPath, fileName);

    try {
      return await IOUtils.readUTF8(savePath);
    } catch (e) {
      if (e.name != "NotFoundError") {
        console.error(`Hilal Boosts: could not read the CSS of ${id}`, e);
      }
      return null;
    }
  }

  /**
   * Writes boost data to disk by converting the Map to JSON and compressing it.
   *
   * @param {Map} map - The Map of domain to boost data to write to disk.
   * @private
   */
  #writeToDisk(map) {
    if (!this.#loaded) {
      this.#pendingWrite = true;
      return;
    }
    const obj = {};
    const cssById = new Map();

    for (const [domain, entry] of map) {
      const boostsObj = {};
      for (const [id, boostEntry] of entry.boostEntries) {
        // Split the user css from the boost data
        boostsObj[id] = structuredClone(boostEntry);
        delete boostsObj[id].boostData.customCSS;

        const css = boostEntry.boostData.customCSS?.trim() ? boostEntry.boostData.customCSS : "";
        cssById.set(id, css);
      }
      obj[domain] = {
        activeBoostId: entry.activeBoostId ?? null,
        boostEntries: boostsObj,
      };
    }

    this.#file.data = obj;
    this.#file.saveSoon();

    // Only boosts whose CSS changed, and deleted boosts, touch the disk.
    for (const id of this.#writtenCSS.keys()) {
      if (!cssById.has(id)) {
        cssById.set(id, "");
      }
    }
    for (const [id, css] of cssById) {
      if ((this.#writtenCSS.get(id) ?? "") === css) {
        continue;
      }
      if (css) {
        this.#writtenCSS.set(id, css);
      } else {
        this.#writtenCSS.delete(id);
      }
      this.#cssWrites = this.#cssWrites
        .then(() => this.#writeBoostCSS(id, css))
        .catch(e =>
          console.error(`Hilal Boosts: could not save the CSS of ${id}`, e)
        );
    }
  }

  /**
   * Writes the user CSS of a boost with the given id to a dedicated folder.
   *
   * @param {string} id - The id of the boost
   * @param {string} css - The user CSS
   */
  async #writeBoostCSS(id, css) {
    const fileName = `${id}.css`;
    const directoryPath = this.#cssPath;
    const savePath = PathUtils.join(directoryPath, fileName);

    if (!css || css.trim() === "") {
      await IOUtils.remove(savePath, { ignoreAbsent: true });
      return;
    }
    await IOUtils.makeDirectory(directoryPath, { createAncestors: true });
    await IOUtils.writeUTF8(savePath, css);
  }

  /**
   * Checks if any boost is registered and active for the specified domain.
   *
   * @param {string} domain - The domain to check for any registered and active boost.
   * @returns {boolean} True if a boost exists for the domain and is active, false otherwise.
   */
  registeredBoostForDomain(domain) {
    const domainEntry = this.#getDomainEntry(domain);

    if (domainEntry) {
      const boost = this.loadActiveBoostFromStore(domain);
      return boost?.boostEntry.boostData.changeWasMade ?? false;
    }

    return false;
  }

  /**
   * Determines if a boost can be created for the given URI.
   * Only HTTP and HTTPS schemes are supported for boosting.
   *
   * @param {nsIURI} uri - The URI to check for boost eligibility.
   * @returns {boolean} True if the URI scheme is http or https, false otherwise.
   */
  /**
   * Copies the shell's Material color tokens and font from a browser window
   * onto a Boosts window, so the editor and dialogs follow Hilal's theme.
   *
   * @param {Window} sourceWindow - The browser window to take the theme from.
   * @param {Document} doc - The Boosts document to theme.
   */
  applyShellTheme(sourceWindow, doc) {
    if (!sourceWindow?.document || !doc?.documentElement) {
      return;
    }
    const rootEl = sourceWindow.document.documentElement;
    const style = sourceWindow.getComputedStyle(rootEl);
    const isDark = sourceWindow.MaterialYouTheme?.isDarkMode?.();
    const isGlass = rootEl.hasAttribute("hilal-glass");
    for (const name of SHELL_THEME_TOKENS) {
      if (isGlass && name === "--hilal-segment") {
        // HilalGlass.css makes --hilal-segment translucent for glass popups;
        // standalone Boosts dialog windows are opaque and need solid cards.
        const hue = rootEl.style.getPropertyValue("--hilal-hue").trim() || "255";
        const tint = rootEl.style.getPropertyValue("--hilal-tint").trim() || "1";
        doc.documentElement.style.setProperty(
          name,
          isDark
            ? `oklch(0.29 calc(0.022 * ${tint}) ${hue})`
            : `oklch(0.995 calc(0.004 * ${tint}) ${hue})`
        );
        continue;
      }
      const value = style.getPropertyValue(name).trim();
      if (value) {
        doc.documentElement.style.setProperty(name, value);
      }
    }
    if (isDark !== undefined) {
      doc.documentElement.style.colorScheme = isDark ? "dark" : "light";
    }
  }

  /**
   * Whether a boost should be applied in a browser window right now. Night
   * only boosts sit out while the window is in light mode.
   *
   * @param {object} boostData - The boost's data.
   * @param {Window} win - The browser window showing the page.
   * @returns {boolean}
   */
  isBoostInEffect(boostData, win) {
    if (!boostData?.nightOnly) {
      return true;
    }
    return !!win?.MaterialYouTheme?.isDarkMode?.();
  }

  canBoostSite(uri) {
    if (!uri || !uri.schemeIs) {
      return false;
    }
    return uri.schemeIs("http") || uri.schemeIs("https");
  }

  /**
   * Gets from cache or creates and caches a new style sheet for the given boost data.
   *
   * @param {string} domain - The domain of the boosts.
   * @returns {nsIStyleSheet} The style sheet corresponding to the boost data.
   */
  getStyleSheetForBoost(domain) {
    const boost = this.loadActiveBoostFromStore(domain);
    if (!boost) {
      return null;
    }

    const { boostData } = boost.boostEntry;
    return this.#stylesManager.getStyleForBoost(boostData, domain);
  }

  /**
   * Opens the boost editor in a new popup window.
   *
   * @param {Window} parentWindow - The parent browser window
   * @param {Boost} boost - The boost which will be edited
   * @param {nsIURI} domainUri - The boost which will be edited
   * @param {object} [options]
   * @param {Element} [options.browser] - Browser showing the site when it is
   *   not the selected tab, e.g. a detached glance
   * @returns {Window|null} The instanced editor window
   */
  openBoostWindow(parentWindow, boost, domainUri, { browser = null } = {}) {
    if (!this.canBoostSite(domainUri)) {
      console.error(
        "[HilalBoostsManager] Cannot open editor for boost with invalid domain."
      );
      return null;
    }

    const domain = boost.domain;
    const { availLeft, availTop, availWidth, availHeight } =
      parentWindow.screen;
    const screenX = parentWindow.screenX;
    const screenY = parentWindow.screenY;
    const width = parentWindow.outerWidth;
    const height = parentWindow.outerHeight;
    const pad = 20;
    const editorWidth = 280;
    // The editor fits itself to its content once it loads; this is close.
    const editorHeight = Math.min(640, availHeight - pad * 2);

    let left = screenX + width - editorWidth / 2;
    if (this.#areTabsOnRightSide()) {
      left = screenX - editorWidth / 2;
    }

    let top = screenY + height / 2 - editorHeight / 2;

    if (left + editorWidth > availLeft + availWidth || left < availLeft) {
      left = screenX + width - (editorWidth + pad);
      if (this.#areTabsOnRightSide()) {
        left = screenX + pad;
      }
    }

    const last = this.#editorPosition;
    if (
      last &&
      last.left >= availLeft &&
      last.left + editorWidth <= availLeft + availWidth &&
      last.top >= availTop &&
      last.top < availTop + availHeight - pad * 2
    ) {
      ({ left, top } = last);
    }
    top = Math.max(
      availTop + pad,
      Math.min(top, availTop + availHeight - editorHeight - pad)
    );

    const editor = Services.ww.openWindow(
      parentWindow,
      "chrome://browser/content/hilal/boosts/hilal-boost-editor.xhtml",
      null,
      `left=${left},top=${top},width=${editorWidth},height=${editorHeight},chrome,alwaysontop,resizable=no,minimizable=no,dependent,dialog=yes`,
      null
    );

    editor.addEventListener(
      "load",
      () => {
        const progressListener = {
          QueryInterface: ChromeUtils.generateQI([
            "nsIWebProgressListener",
            "nsISupportsWeakReference",
          ]),
          onLocationChange: webProgress => {
            if (webProgress.isTopLevel) {
              editor.close();
            }
          },
        };
        const onTabSelect = editor.close.bind(editor);
        if (browser) {
          browser.addProgressListener(progressListener);
          editor.addEventListener(
            "unload",
            () => {
              browser.removeProgressListener(progressListener);
              editor.browser = null;
            },
            { once: true }
          );
        } else {
          // Close the editor if the tab is switched or navigates.
          parentWindow.gBrowser.tabContainer.addEventListener(
            "TabSelect",
            onTabSelect,
            { once: true }
          );
          parentWindow.gBrowser.addProgressListener(progressListener);
          editor.addEventListener(
            "unload",
            () => {
              parentWindow.gBrowser.tabContainer.removeEventListener(
                "TabSelect",
                onTabSelect
              );
              parentWindow.gBrowser.removeProgressListener(progressListener);
              editor.browser = null;
            },
            { once: true }
          );
        }
      },
      { once: true }
    );

    editor.browser = browser;
    // Give the domain
    editor.domain = domain;
    editor.openerWindow = parentWindow;
    editor.focus();

    // Make boost active
    this.makeBoostActiveForDomain(domain, boost.id);

    return editor;
  }

  /**
   * Remembers where the editor was closed, for the next one.
   *
   * @param {number} left - Its screenX.
   * @param {number} top - Its screenY.
   */
  rememberEditorPosition(left, top) {
    this.#editorPosition = { left, top };
  }

  /**
   * Opens the dialog that shares a boost as a link.
   *
   * @param {Window} parentWindow - The browser window to show the dialog in
   * @param {object} boost - The boost: { id, domain, boostEntry }
   * @param {MozBrowser} [browser] - The browser showing the boosted page
   * @returns {Promise<void>} Resolves once the dialog closes
   */
  shareBoost(parentWindow, boost, browser = null) {
    return parentWindow.gDialogBox.open(
      "chrome://browser/content/hilal/boosts/hilal-boost-share.xhtml",
      { parentWindow, browser, boost }
    );
  }

  isValidSharedDomain(domain) {
    if (typeof domain !== "string" || !/^[a-z0-9.-]{1,253}$/i.test(domain)) {
      return false;
    }
    try {
      return new URL(`https://${domain}/`).host === domain.toLowerCase();
    } catch (e) {
      return false;
    }
  }

  /**
   * Opens the dialog that offers a shared boost and, once the user has added
   * it, shows the boosted site in a new tab.
   *
   * @param {Window} parentWindow - The browser window to show the dialog in
   * @param {object} shared - The shared boost, as in share.schema.json
   * @param {string} [author] - The sharer's name from the share server
   * @returns {Promise<boolean>} Whether the boost was added
   */
  async receiveBoost(parentWindow, shared, author = null) {
    if (!this.isValidSharedDomain(shared?.domain)) {
      return false;
    }
    const args = { parentWindow, shared, author, added: false };
    await parentWindow.gDialogBox.open(
      "chrome://browser/content/hilal/boosts/hilal-boost-receive.xhtml",
      args
    );
    if (args.added) {
      parentWindow.openTrustedLinkIn(`https://${shared.domain}/`, "tab");
    }
    return args.added;
  }

  /**
   * Turns shared boost data into boost data this version understands.
   *
   * @param {object} data - Boost data from a share
   * @param {string} name - The shared boost's name
   * @returns {object} Boost data for a new entry
   */
  boostDataFromShared(data, name) {
    const result = this.getEmptyBoostEntry().boostData;
    const sameShape = (value, template) =>
      Array.isArray(template)
        ? Array.isArray(value)
        : typeof value === typeof template &&
          (value !== null) === (template !== null);
    for (const [key, template] of Object.entries(result)) {
      const value = data?.[key];
      if (!sameShape(value, template)) {
        continue;
      }
      if (Array.isArray(template)) {
        result[key] = value.filter(item => typeof item === "string");
      } else if (typeof template === "object" && template !== null) {
        const merged = { ...template };
        for (const [field, fieldValue] of Object.entries(value)) {
          if (
            field in template &&
            typeof fieldValue === typeof template[field]
          ) {
            merged[field] = fieldValue;
          }
        }
        result[key] = merged;
      } else if (typeof template === "number") {
        result[key] = Number.isFinite(value) ? value : template;
      } else {
        result[key] = value;
      }
    }
    result.customCSS = this.sanitizeSharedCSS(result.customCSS);
    result.zapSelectors = this.sanitizeSharedSelectors(result.zapSelectors);
    result.focusSelectors = this.sanitizeSharedSelectors(result.focusSelectors);
    result.fontFamily = /^[\w\s,'"-]*$/.test(result.fontFamily)
      ? result.fontFamily
      : "";
    if (
      !["none", "uppercase", "lowercase", "capitalize"].includes(
        result.textCaseOverride
      )
    ) {
      result.textCaseOverride = "none";
    }
    result.boostName = name || result.boostName;
    result.changeWasMade = true;
    return result;
  }

  // A shared boost's CSS runs as a user sheet on its site. If it could load
  // anything, attribute selectors would send the page's form values to
  // another server, so every way of loading a resource is removed.
  sanitizeSharedCSS(css) {
    return (
      String(css || "")
        // CSS escapes are decoded before tokenizing ("\75 rl(" is url(), so
        // letters and digits are decoded first. Other escapes are kept.
        .replace(
          /\\(?:([0-9a-f]{1,6})[ \t\r\n\f]?|([^0-9a-f]))/gi,
          (escape, hex, char) => {
            const decoded =
              char ??
              (parseInt(hex, 16) <= 0x10ffff
                ? String.fromCodePoint(parseInt(hex, 16))
                : "");
            return /^[a-z0-9_-]$/i.test(decoded) ? decoded : escape;
          }
        )
        .replace(/@import\b[^;{]*;?/gi, "")
        .replace(/\b(?:url|image-set|image|src)\s*\([^)]*\)/gi, "none")
    );
  }

  // Zap and focus selectors are written into the boost's style sheet as
  // they are. A selector that could end its rule or start an at-rule
  // (@import) would let a shared boost add CSS that loads resources.
  sanitizeSharedSelectors(selectors) {
    return selectors.filter(selector => {
      const unescaped = selector.replace(/\\(?:[0-9a-f]{1,6}\s?|[\s\S])/gi, "_");
      return !/[{};@]|\/\*/.test(unescaped);
    });
  }

  /**
   * Will spawn a file save dialog and export the selected boost
   *
   * @param {Window} parentWindow The window that will instance the file picker
   * @param {object} boostData The data of the boost to be exported
   * @returns {Promise<void>} Returns a promise which will be resolved after the export action is complete
   */
  exportBoost(parentWindow, boostData) {
    // From: firefox-main/browser/base/content/browser-commands.js:354
    // https://searchfox.org/firefox-main/source/browser/base/content/browser-commands.js#355:~:text=try%20%7B-,const,fp%2Eopen%28fpCallback%29%3B

    const nsIFilePicker = Ci.nsIFilePicker;
    const fp = Cc["@mozilla.org/filepicker;1"].createInstance(nsIFilePicker);

    fp.init(
      parentWindow.browsingContext,
      `Exporting Boost ${boostData.boostName}...`,
      nsIFilePicker.modeSave
    );

    // Sanitizing filename
    // From: https://gist.github.com/barbietunnie/7bc6d48a424446c44ff4#:~:text=bytes%22%29%3B-,var,%7D
    const illegalRe = /[\/\?<>\\:\*\|":]/g;

    // eslint-disable-next-line no-control-regex
    const controlRe = /[\x00-\x1f\x80-\x9f]/g;
    const reservedRe = /^\.+$/;
    const windowsReservedRe = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i;

    let sanitized = boostData.boostName
      .replace(illegalRe, "")
      .replace(controlRe, "")
      .replace(reservedRe, "")
      .replace(windowsReservedRe, "");

    // Replace if resulting filename is empty
    if (!sanitized) {
      sanitized = "New Boost";
    }

    fp.defaultString = sanitized;
    fp.defaultExtension = "json";
    fp.appendFilters(nsIFilePicker.filterAll);

    return new Promise(resolve => {
      fp.open(async result => {
        if (result === nsIFilePicker.returnOK && fp.file) {
          try {
            const boostJSON = JSON.stringify(boostData);
            await IOUtils.writeUTF8(fp.file.path, boostJSON);
            resolve(true);
          } catch (ex) {
            console.error("Export failed:", ex);
            resolve(false);
          }
        } else {
          resolve(false);
        }
      });
    });
  }

  /**
   * Will spawn a file open dialog and import the selected boost
   *
   * @param {Window} parentWindow The window that will instance the file picker
   * @returns {Promise<object | null>} Returns a promise with the boost data or null
   */
  importBoost(parentWindow) {
    const nsIFilePicker = Ci.nsIFilePicker;
    const fp = Cc["@mozilla.org/filepicker;1"].createInstance(nsIFilePicker);

    fp.init(
      parentWindow.browsingContext,
      "Importing Boost from JSON",
      nsIFilePicker.modeOpen
    );

    fp.appendFilters(nsIFilePicker.filterAll);

    return new Promise(resolve => {
      fp.open(async result => {
        if (result === nsIFilePicker.returnOK && fp.file) {
          try {
            const fileContent = await IOUtils.readUTF8(fp.file.path);
            resolve(JSON.parse(fileContent));
          } catch (e) {
            console.error("Import failed:", e);
            resolve(null);
          }
        } else {
          resolve(null);
        }
      });
    });
  }

  /**
   * Helper function to determine if tabs are on the right side. Hilal's
   * sidebar is always on the left.
   */
  #areTabsOnRightSide() {
    return false;
  }
}

export const gHilalBoostsManager = new nsHilalBoostsManager();
