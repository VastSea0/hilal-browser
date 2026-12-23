// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

const BOOST_SHEET_TYPE = Ci.nsIStyleSheetService.USER_SHEET;

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  ZapOverlay: "moz-src:///browser/components/hilal/boosts/HilalZapOverlayChild.sys.mjs",
  SelectorComponent:
    "moz-src:///browser/components/hilal/boosts/HilalSelectorComponent.sys.mjs",
});

export class HilalBoostsChild extends JSWindowActorChild {
  #currentSheet = null;
  #currentState = HilalBoostsChild.STATES.NONE;
  #preventableEventsAdded = false;
  #zappedElementsTempShown = [];

  #overlay = null;
  // The mode the overlay was started in, "zap" or "focus"
  #zapMode = "zap";

  static STATES = {
    NONE: "none",
    ZAP: "zap",
    PICKER: "picker",
  };

  static OVERLAY_EVENTS = [
    "click",
    "pointerdown",
    "pointermove",
    "pointerup",
    "scroll",
    "resize",
  ];

  // A list of events that will be prevented from
  // reaching the document
  static PREVENTABLE_EVENTS = [
    "click",
    "pointerdown",
    "pointermove",
    "pointerup",
    "mousemove",
    "mousedown",
    "mouseup",
    "mouseenter",
    "mouseover",
    "mouseout",
    "mouseleave",
    "touchstart",
    "touchmove",
    "touchend",
    "dblclick",
    "auxclick",
    "keypress",
    "contextmenu",
    "pointerenter",
    "pointerover",
    "pointerout",
    "pointerleave",
  ];

  // Caching the events in sets for performance
  static ALL_EVENTS_SET = new Set([
    ...HilalBoostsChild.OVERLAY_EVENTS,
    ...HilalBoostsChild.PREVENTABLE_EVENTS,
  ]);

  static PREVENTABLE_SET = new Set(HilalBoostsChild.PREVENTABLE_EVENTS);

  // Queries are aborted when the page goes away before the parent answers,
  // which happens on every quick navigation or tab close.
  static #reportError(error) {
    if (error?.name !== "AbortError") {
      console.error("HilalBoostsChild:", error);
    }
  }

  handleEvent(event) {
    if (event.type === "DOMDocElementInserted") {
      this.#applyBoostForPageIfAvailable().catch(HilalBoostsChild.#reportError);
      this.#shareAccentWithHilalSite().catch(HilalBoostsChild.#reportError);
    } else if (
      event.type === "DOMContentLoaded" &&
      event.target === this.document &&
      !this.browsingContext.parent
    ) {
      // Reading the page's colors flushes its styles; do it once the page
      // has settled rather than on the load path.
      const doc = this.document;
      this.contentWindow?.requestIdleCallback(
        () => {
          try {
            if (this.document === doc) {
              this.#reportSiteTheme();
            }
          } catch (e) {
            // The page went away or the actor was destroyed meanwhile.
          }
        },
        { timeout: 2000 }
      );
    }
  }

  /**
   * Hilal's own website can follow the browser's accent color. Only that site
   * is told it runs in Hilal, through two attributes on its root element, so
   * no other site can detect the browser this way.
   */
  async #shareAccentWithHilalSite() {
    if (
      this.browsingContext.parent ||
      this.#hostWithoutPort !== "hilal-browser.vercel.app" ||
      this.contentWindow?.location.protocol !== "https:"
    ) {
      return;
    }
    const info = await this.sendQuery("HilalBoost:GetBrowserAccent");
    const root = this.document?.documentElement;
    if (!root || !info) {
      return;
    }
    root.setAttribute("data-hilal-browser", info.version);
    if (info.accent) {
      root.setAttribute("data-hilal-accent", info.accent);
    } else {
      root.removeAttribute("data-hilal-accent");
    }
  }

  /**
   * Tells the parent the page's own accent color and whether it styles itself
   * (a dark color scheme or a dark page). Automatic boosts skip such pages in
   * "compatible" mode, and the browser can take the accent as its own color.
   */
  #reportSiteTheme() {
    const doc = this.document;
    const win = this.contentWindow;
    if (!doc?.documentElement || !win) {
      return;
    }
    // Computed colors serialize as rgb()/rgba(); anything else is ignored.
    const parseRgb = computed => {
      const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(computed ?? "");
      if (!m || (m[4] !== undefined && Number(m[4]) < 0.5)) {
        return null;
      }
      return [Number(m[1]), Number(m[2]), Number(m[3])];
    };
    const saturation = ([r, g, b]) => {
      const max = Math.max(r, g, b) / 255;
      const min = Math.min(r, g, b) / 255;
      const l = (max + min) / 2;
      return max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
    };
    const luminance = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const hex = rgb => "#" + rgb.map(c => c.toString(16).padStart(2, "0")).join("");

    // The declared theme-color can be any CSS color, so resolve it through a
    // probe element. The probe goes in before any style is read, and nothing
    // changes the page until the reads are done, so all of them share a
    // single style flush.
    const meta = doc.querySelector('meta[name="theme-color"]')?.content?.trim();
    let probe = null;
    if (meta) {
      probe = doc.createElement("span");
      probe.style.color = meta;
      if (probe.style.color) {
        doc.documentElement.appendChild(probe);
      } else {
        probe = null;
      }
    }
    const header = doc.querySelector("header, nav, [role='banner']");
    const link = doc.querySelector("a[href]");
    let declared, headerBg, linkColor, pageBg;
    try {
      declared = probe ? parseRgb(win.getComputedStyle(probe).color) : null;
      headerBg = header ? parseRgb(win.getComputedStyle(header).backgroundColor) : null;
      linkColor = link ? parseRgb(win.getComputedStyle(link).color) : null;
      pageBg = doc.body ? parseRgb(win.getComputedStyle(doc.body).backgroundColor) : null;
    } finally {
      probe?.remove();
    }

    let accent = null;
    if (declared && saturation(declared) > 0.2) {
      accent = declared;
    }
    const bc = this.browsingContext;
    const boosted = !!bc.hilalBoostsData || !!bc.isHilalBoostsInverted;
    if (!accent && !boosted) {
      // No usable theme-color: guess from the page header, then links. A
      // boosted page shows the boost's colors, so no guess is made there.
      for (const rgb of [headerBg, linkColor]) {
        if (rgb && saturation(rgb) > 0.35 && luminance(rgb) > 0.15 && luminance(rgb) < 0.85) {
          accent = rgb;
          break;
        }
      }
    }

    const scheme = doc.querySelector('meta[name="color-scheme"]')?.content ?? "";
    const ownTheme =
      /\bdark\b/.test(scheme) || (!!pageBg && luminance(pageBg) < 0.35);

    this.sendAsyncMessage("HilalBoost:SiteTheme", {
      domain: this.#hostWithoutPort,
      accent: accent ? hex(accent) : null,
      ownTheme,
      boosted,
    });
  }

  didDestroy() {
    if (this.#currentState === HilalBoostsChild.STATES.ZAP) {
      this.disableZapMode();
    }
    this.#removeEventListeners();
  }

  /**
   * Inverse of https://searchfox.org/firefox-main/rev/1a8c62b86277005f907151bc5389cf5c5091e76f/gfx/src/nsColor.h#23-27
   *
   *  > #define NS_RGBA(_r, _g, _b, _a) \
   *  >  ((nscolor)(((_a) << 24) | ((_b) << 16) | ((_g) << 8) | (_r)))
   *
   * Converts [r, g, b] array to (uint32_t) NSColor
   * Make a color out of r,g,b,a values. This assumes that the r,g,b,a
   * values are properly constrained to 0-255.
   *
   * @param {Array} rgb - Array of red, green, blue values [0, 255]
   * @param {number} rgb.0 - Red color value [0, 255]
   * @param {number} rgb.1 - Green color value [0, 255]
   * @param {number} rgb.2 - Blue color value [0, 255]
   * @param {number} contrast - Contrast value (default 255)
   * @returns {number} NSColor integer representation
   */
  #rgbToNSColor([r, g, b], contrast = 255) {
    // Note will be using the alpha channel for contrast, since the colors will always
    // be fully opaque and we need an extra byte to store the contrast value. This allows
    // us to still use an nscolor as parameter instead of having to deal with WebIDL structs
    // shenanigans.
    // Take into account that its an unsigned int
    return ((contrast << 24) | (b << 16) | (g << 8) | r) >>> 0;
  }

  /**
   * Builds the packed primary accent NSColor for a boost, with the boost
   * contrast stored in the alpha byte. The complementary accent is not a
   * separate color: the backend derives it by rotating this accent's hue by
   * the boost's `secondaryDotAngleDegDelta`, which is sent separately.
   *
   * @param {number} hueDeg - Primary hue in degrees.
   * @param {number} sat - Saturation in [0, 1].
   * @param {number} light - Lightness in [0, 1].
   * @param {object} boostData - The current boost data.
   * @returns {number} The packed primary NSColor.
   */
  #buildBoostColor(hueDeg, sat, light, boostData) {
    return this.#rgbToNSColor(
      this.#hslToRgb(hueDeg / 360, sat, light),
      (1 - boostData.contrast) * 255
    );
  }

  /**
   * Adapted from Zen Browser's ZenGradientGenerator.mjs
   * Converts an HSL color value to RGB. Conversion formula
   * adapted from https://en.wikipedia.org/wiki/HSL_color_space.
   * Assumes h, s, and l are contained in the set [0, 1] and
   * returns r, g, and b in the set [0, 255].
   *
   * @param   {number}  h       The hue
   * @param   {number}  s       The saturation
   * @param   {number}  l       The lightness
   * @returns  {Array}           The RGB representation
   */
  #hslToRgb(h, s, l) {
    const { round } = Math;
    let r, g, b;

    if (s === 0) {
      r = g = b = l; // achromatic
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = this.#hueToRgb(p, q, h + 1 / 3);
      g = this.#hueToRgb(p, q, h);
      b = this.#hueToRgb(p, q, h - 1 / 3);
    }

    return [round(r * 255), round(g * 255), round(b * 255)];
  }

  /**
   * Adapted from Zen Browser's ZenGradientGenerator.mjs
   * Inverse of hslToRgb
   * Converts an RGB color value to HSL. Conversion formula
   * adapted from https://en.wikipedia.org/wiki/HSL_color_space.
   * Assumes r, g, and b are contained in the set [0, 255] and
   * returns h, s, and l in the set [0, 1].
   *
   * @param   {number}  r       The red value
   * @param   {number}  g       The green value
   * @param   {number}  b       The blue value
   * @returns  {Array}           The HSL representation
   */
  #rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    let max = Math.max(r, g, b);
    let min = Math.min(r, g, b);
    let d = max - min;
    let h;
    if (d === 0) {
      h = 0;
    } else if (max === r) {
      h = ((g - b) / d) % 6;
    } else if (max === g) {
      h = (b - r) / d + 2;
    } else if (max === b) {
      h = (r - g) / d + 4;
    }
    let l = (min + max) / 2;
    let s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    return [h * 60, s, l];
  }

  handleZapEvent(event) {
    if (HilalBoostsChild.ALL_EVENTS_SET.has(event.type)) {
      this.#overlay.handleEvent(
        event,
        HilalBoostsChild.PREVENTABLE_SET.has(event.type)
      );
    }
  }

  /**
   * Adds necessary event listeners to the document
   * to prevent content interactions
   */
  #addEventListeners() {
    this._handleZapEvent = this.handleZapEvent.bind(this);
    this._disableZapMode = this.disableZapMode.bind(this);

    for (let event of HilalBoostsChild.OVERLAY_EVENTS) {
      this.document.addEventListener(event, this._handleZapEvent, true);
    }

    for (let event of HilalBoostsChild.PREVENTABLE_EVENTS) {
      this.document.addEventListener(event, this._handleZapEvent, true);
    }
    this.#preventableEventsAdded = true;
  }

  /**
   * Removes the event listeners from the document
   */
  #removeEventListeners() {
    for (let event of HilalBoostsChild.OVERLAY_EVENTS) {
      this.document.removeEventListener(event, this._handleZapEvent, true);
    }

    if (this.#preventableEventsAdded) {
      for (let event of HilalBoostsChild.PREVENTABLE_EVENTS) {
        this.document.removeEventListener(event, this._handleZapEvent, true);
      }
    }
    this.#preventableEventsAdded = false;
  }

  /**
   * Handles messages received from the parent actor.
   *
   * @param {object} message - The message object containing name and data.
   */
  async receiveMessage(message) {
    switch (message.name) {
      case "HilalBoost:BoostDataUpdated": {
        const { unloadStyles = false } = message.data || {};
        this.#applyBoostForPageIfAvailable(unloadStyles).catch(
          HilalBoostsChild.#reportError
        );
        this.#shareAccentWithHilalSite().catch(HilalBoostsChild.#reportError);
        if (this.#currentState === HilalBoostsChild.STATES.ZAP) {
          this.#overlay?.updateZapList();
        }
        break;
      }
      case "HilalBoost:DisableZapMode":
        if (this.#currentState === HilalBoostsChild.STATES.ZAP) {
          this.disableZapMode();
        }
        break;
      case "HilalBoost:DisablePickerMode":
        if (this.#currentState === HilalBoostsChild.STATES.PICKER) {
          this.disablePickerMode();
        }
        break;
      case "HilalBoost:ToggleZapMode":
        this.#toggleZapMode(
          message.data?.mode === "focus" ? "focus" : "zap"
        ).catch(HilalBoostsChild.#reportError);
        break;
      case "HilalBoost:TogglePickerMode":
        if (this.#currentState === HilalBoostsChild.STATES.NONE) {
          this.#startPickingOverlay().catch(HilalBoostsChild.#reportError);
        } else if (this.#currentState === HilalBoostsChild.STATES.PICKER) {
          this.disablePickerMode();
        }
        break;
      case "HilalBoost:ZapModeEnabled":
        return this.#isZapModeEnabled(message.data?.mode);
      case "HilalBoost:ZapModeAny":
        return this.#hasZapEntries(message.data?.mode);
      case "HilalBoost:SelectorPickerModeEnabled":
        return this.#currentState === HilalBoostsChild.STATES.PICKER;
      case "HilalBoost:OpenInspector":
        this.sendAsyncMessage("HilalBoost:OpenInspector");
        break;
      case "HilalBoost:ZapBarHover":
      case "HilalBoost:ZapBarUnhover":
      case "HilalBoost:ZapBarUnzap":
        this.#handleZapBarMessage(message);
        break;
    }
    return null;
  }

  /**
   * Handles the interactions coming from the chrome zap bar. They are only
   * meaningful while zap mode is active on this document.
   *
   * @param {object} message - The message object containing name and data.
   */
  #handleZapBarMessage(message) {
    if (this.#currentState !== HilalBoostsChild.STATES.ZAP || !this.#overlay) {
      return;
    }
    switch (message.name) {
      case "HilalBoost:ZapBarHover":
        this.#overlay.previewZap(message.data.selector);
        break;
      case "HilalBoost:ZapBarUnhover":
        this.#overlay.endZapPreview();
        break;
      case "HilalBoost:ZapBarUnzap":
        this.#overlay.unzap(message.data.selector);
        break;
    }
  }

  /**
   * Adapted from Zen Browser's ZenGradientGenerator.mjs
   * Helper function for hslToRgb conversion
   *
   * @param {number} p
   * @param {number} q
   * @param {number} t
   */
  #hueToRgb(p, q, t) {
    if (t < 0) {
      t += 1;
    }
    if (t > 1) {
      t -= 1;
    }
    if (t < 1 / 6) {
      return p + (q - p) * 6 * t;
    }
    if (t < 1 / 2) {
      return q;
    }
    if (t < 2 / 3) {
      return p + (q - p) * (2 / 3 - t) * 6;
    }
    return p;
  }

  get #hostWithoutPort() {
    const host = this.browsingContext.topWindow?.location.host;
    return host?.split(":")[0];
  }

  /**
   * Aquires the boost data for this website
   *
   * @returns {object} Boost data for the current website
   */
  getWebsiteBoost() {
    const domain = this.#hostWithoutPort;
    if (!domain) {
      return null;
    }

    return this.sendQuery("HilalBoost:GetBoostForDomain", domain);
  }

  /**
   * Sets a synced BrowsingContext field only when its value changes. Every
   * setter commits a transaction that is broadcast to the whole browsing
   * context group, even when the value is unchanged, so this avoids three
   * such broadcasts on every page load that has no boost.
   *
   * @param {BrowsingContext} browsingContext
   * @param {string} field - The synced field name.
   * @param {number | boolean} value
   */
  #setSyncedField(browsingContext, field, value) {
    // A discarded context throws InvalidStateError on any synced write.
    if (browsingContext.isDiscarded) {
      return;
    }
    if (browsingContext[field] !== value) {
      browsingContext[field] = value;
    }
  }

  /**
   * Applies the boost settings for the current page if available.
   *
   * @param {boolean} unloadStyles - Indicates whether to unload styles.
   */
  async #applyBoostForPageIfAvailable(unloadStyles = false) {
    const browsingContext = this.browsingContext;

    // Prevent applying boosts to iframes or non-top-level browsing contexts.
    // It makes the tab crash if we try to load stylesheets into an iframe's
    if (!browsingContext || browsingContext.parent !== null) {
      return;
    }

    const boost = await this.getWebsiteBoost();

    // The tab can close or navigate away while the boost is looked up.
    if (browsingContext.isDiscarded) {
      return;
    }

    if (unloadStyles) {
      this.#unloadCurrentStyleSheet();
    }

    if (boost) {
      const { boostData } = boost.boostEntry;
      if (boost.styleSheet) {
        this.#loadStyleSheet(boost.styleSheet);
      }

      this.sendAsyncMessage("HilalBoost:UpdateBoostSize", {
        sizeOverride: boostData.sizeOverride,
      });

      this.#setSyncedField(
        browsingContext,
        "isHilalBoostsInverted",
        !!boostData.smartInvert
      );
      if (boostData.enableColorBoost) {
        let primaryColor;
        if (boostData.autoTheme) {
          // Workspace color is converted to the HSL color space
          let primaryGradientColor = boost.workspaceGradient[0]?.c ?? [
            0, 0, 0.6,
          ];
          boost.workspaceGradient.forEach(color => {
            if (color.isPrimary) {
              primaryGradientColor = this.#rgbToHsl(
                color.c[0],
                color.c[1],
                color.c[2]
              );
            }
          });

          // Workspace color is converted back to rgb
          // using the same modifiers as the color above
          primaryColor = this.#buildBoostColor(
            primaryGradientColor[0],
            1 - boostData.saturation,
            0.1 + 0.9 * boostData.brightness,
            boostData
          );
        } else {
          primaryColor = this.#buildBoostColor(
            boostData.dotAngleDeg,
            /* already is [0, 1] */
            1 - boostData.saturation,
            /* lightness range from [0.1, 0.9] */
            0.1 + 0.9 * boostData.brightness,
            boostData
          );
        }
        this.#setSyncedField(browsingContext, "hilalBoostsData", primaryColor);
        // A boost can also set the browser's accent while its site is shown.
        let browserAccent = null;
        if (boostData.tintBrowser && !boostData.autoTheme) {
          const rgb = this.#hslToRgb(boostData.dotAngleDeg / 360, 0.75, 0.55);
          browserAccent =
            "#" + rgb.map(c => c.toString(16).padStart(2, "0")).join("");
        }
        this.sendAsyncMessage("HilalBoost:BoostAccent", { color: browserAccent });
        // The complementary accent is derived in the backend by rotating the
        // primary accent's hue by this delta (in degrees).
        this.#setSyncedField(
          browsingContext,
          "hilalBoostsComplementaryRotation",
          boostData.secondaryDotAngleDegDelta ?? 0
        );
        return;
      }
    } else {
      this.#setSyncedField(browsingContext, "isHilalBoostsInverted", false);
    }
    this.sendAsyncMessage("HilalBoost:BoostAccent", { color: null });
    this.#setSyncedField(browsingContext, "hilalBoostsData", 0);
    this.#setSyncedField(browsingContext, "hilalBoostsComplementaryRotation", 0);
  }

  /**
   * Loads the given stylesheet into the website
   *
   * @param {object} styleSheet The stylesheet
   */
  #loadStyleSheet(styleSheet) {
    const browsingContext = this.browsingContext;
    styleSheet.uri = Services.io.newURI(styleSheet.uri);

    if (this.#currentSheet?.uuid !== styleSheet.uuid) {
      if (this.#currentSheet) {
        this.#unloadCurrentStyleSheet();
      }
      browsingContext.window.windowGlobalChild.browsingContext.window.windowUtils.loadSheet(
        styleSheet.uri,
        BOOST_SHEET_TYPE
      );
      this.#currentSheet = styleSheet;
    }
  }

  /**
   * Unloads the currently loaded stylesheet
   */
  #unloadCurrentStyleSheet() {
    const browsingContext = this.browsingContext;
    if (this.#currentSheet && browsingContext) {
      browsingContext.window.windowGlobalChild.browsingContext.window.windowUtils.removeSheet(
        this.#currentSheet.uri,
        BOOST_SHEET_TYPE
      );
      this.#currentSheet = null;
    }
  }

  async #toggleZapMode(mode) {
    if (this.#currentState === HilalBoostsChild.STATES.ZAP) {
      const sameMode = this.#zapMode === mode;
      this.disableZapMode();
      if (sameMode) {
        return;
      }
    } else if (this.#currentState !== HilalBoostsChild.STATES.NONE) {
      return;
    }

    if (mode === "focus") {
      const matching = await this.#matchingFocusSelectors();
      if (matching.length) {
        this.clearZapSelectors("focus", matching);
        this.sendNotify("zap-list-update");
        this.sendNotify("zap-state-update");
        return;
      }
    }
    this.#startZappingOverlay(mode);
  }

  /**
   * @param {string} [mode] Restrict the check to "zap" or "focus"
   * @returns {boolean} Whether zap mode is active, in that mode if given
   */
  #isZapModeEnabled(mode) {
    return (
      this.#currentState === HilalBoostsChild.STATES.ZAP &&
      (!mode || this.#zapMode === mode)
    );
  }

  /**
   * @param {string} [mode] Restrict the check to "zap" or "focus"
   * @returns {Promise<boolean>} Whether the boost has entries, of that mode
   *   if given. Focus entries only count when they match on this page.
   */
  async #hasZapEntries(mode) {
    const { boostData } = (await this.getWebsiteBoost())?.boostEntry || {};
    const zapAny = !!boostData?.zapSelectors?.length;
    const focusAny = !!(await this.#matchingFocusSelectors(boostData)).length;
    if (mode === "zap") {
      return zapAny;
    }
    if (mode === "focus") {
      return focusAny;
    }
    return zapAny || focusAny;
  }

  /**
   * @param {object} [boostData] The boost data, fetched when omitted
   * @returns {Promise<string[]>} The focus selectors with a match on this page
   */
  async #matchingFocusSelectors(boostData = null) {
    const data =
      boostData ?? (await this.getWebsiteBoost())?.boostEntry?.boostData;
    return (data?.focusSelectors ?? []).filter(selector => {
      try {
        return !!this.document.querySelector(selector);
      } catch {
        return false;
      }
    });
  }

  async #startZappingOverlay(mode = "zap") {
    if (this.#currentState === HilalBoostsChild.STATES.ZAP) {
      return;
    }
    this.#currentState = HilalBoostsChild.STATES.ZAP;
    this.#zapMode = mode;

    if (mode === "zap") {
      this.#sendToZapBar("HilalBoost:ZapBarState", { visible: true });
    }
    this.#overlay = new lazy.ZapOverlay(this.document, this, mode);
    this.#overlay.initialize();

    this.#addEventListeners();
    this.sendNotify("zap-state-update");
  }

  async #startPickingOverlay() {
    if (this.#currentState === HilalBoostsChild.STATES.PICKER) {
      return;
    }
    this.#currentState = HilalBoostsChild.STATES.PICKER;

    this.#overlay = new lazy.SelectorComponent(
      this.document,
      this,
      [], // No additional IDs needed
      this.onPickerSelection.bind(this)
    );

    this.#overlay.initialize();

    this.#addEventListeners();
    this.sendNotify("selector-picker-state-update", "onenable");
  }

  onPickerSelection(cssSelector) {
    this.sendNotify("selector-picker-picked", cssSelector);
  }

  /**
   * @param {string} selector The selector to add
   * @param {string} [mode] "zap" hides the selection, "focus" hides everything else
   */
  addZapSelector(selector, mode = "zap") {
    const domain = this.#hostWithoutPort;
    this.sendQuery("HilalBoost:ZapSelector", {
      action: "add",
      selector,
      domain,
      mode,
    });
  }

  /**
   * @param {string} mode Clear the "zap" or "focus" entries of the boost
   * @param {string[]|null} [selectors] Only clear these entries of that mode
   */
  clearZapSelectors(mode, selectors = null) {
    const domain = this.#hostWithoutPort;
    this.sendQuery("HilalBoost:ZapSelector", {
      action: "clear",
      selector: "*",
      domain,
      mode,
      selectors,
    });
  }

  /**
   * @param {string} selector The selector to remove
   * @param {string} [mode] The list it was added to, "zap" or "focus"
   */
  removeZapSelector(selector, mode = "zap") {
    const domain = this.#hostWithoutPort;
    this.sendQuery("HilalBoost:ZapSelector", {
      action: "remove",
      selector,
      domain,
      mode,
    });
  }

  async tempShowZappedElement(selector) {
    this.document.querySelectorAll(selector).forEach(element => {
      element.setAttribute("hilal-zap-unhide", "true");
    });

    if (!this.#zappedElementsTempShown.includes(selector)) {
      this.#zappedElementsTempShown.push(selector);
    }
  }

  async tempHideZappedElement() {
    this.#zappedElementsTempShown.forEach(selector => {
      this.document.querySelectorAll(selector).forEach(element => {
        element.removeAttribute("hilal-zap-unhide");
      });
    });

    this.#zappedElementsTempShown = [];
  }

  disableZapMode() {
    if (this.#currentState === HilalBoostsChild.STATES.NONE) {
      return;
    }
    this.#currentState = HilalBoostsChild.STATES.NONE;

    this.#overlay?.tearDown();
    this.#overlay = null;

    this.#removeEventListeners();
    this.#sendToZapBar("HilalBoost:ZapBarState", { visible: false });
    this.sendNotify("zap-state-update");
  }

  /**
   * Sends the current zap list to the chrome bar
   *
   * @param {{selector: string, count: number}[]} entries The zapped selectors
   */
  sendZapBarUpdate(entries) {
    this.#sendToZapBar("HilalBoost:ZapBarUpdate", { entries });
  }

  /**
   * The chrome bar is torn down by the parent actor when this actor dies, so a
   * message that can no longer be sent (e.g. from didDestroy) is dropped.
   *
   * @param {string} name The message name
   * @param {object} data The message data
   */
  #sendToZapBar(name, data) {
    try {
      this.sendAsyncMessage(name, data);
    } catch {
      // Actor already destroyed.
    }
  }

  disablePickerMode() {
    if (this.#currentState === HilalBoostsChild.STATES.NONE) {
      return;
    }
    this.#currentState = HilalBoostsChild.STATES.NONE;

    this.#overlay?.tearDown();
    this.#overlay = null;

    this.#removeEventListeners();
    this.sendNotify("selector-picker-state-update", "ondisable");
  }

  sendNotify(topic, msg = null) {
    this.sendAsyncMessage("HilalBoost:Notify", { topic, msg });
  }
}
