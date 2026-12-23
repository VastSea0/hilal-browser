/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/* global gBrowser, Services, ChromeUtils, Ci, AppConstants, TabContextMenu, PrivateBrowsingUtils */

(function () {
  // Popups that pages open with window features (sign-in windows and the
  // like) keep Firefox's own minimal chrome: a read-only address and identity
  // display, no tabs. The shell, its styles and its observers stay out.
  if (!window.toolbar.visible) {
    for (const link of document.querySelectorAll(
      'link[rel="stylesheet"][href^="chrome://browser/content/hilal/"]'
    )) {
      link.remove();
    }
    return;
  }

  const { HilalPalette } = ChromeUtils.importESModule("moz-src:///browser/components/hilal/HilalPalette.sys.mjs");

  const MaterialYouTheme = {
    COLOR_MAP: HilalPalette.named,

    hexToRgb(hex) {
      if (!hex) return null;
      let clean = hex.trim();
      if (this.COLOR_MAP[clean.toLowerCase()]) {
        clean = this.COLOR_MAP[clean.toLowerCase()];
      }
      if (clean.startsWith("#")) {
        clean = clean.slice(1);
      }
      if (clean.length === 3) {
        clean = clean
          .split("")
          .map(c => c + c)
          .join("");
      }
      if (clean.length !== 6) return null;
      const num = parseInt(clean, 16);
      if (isNaN(num)) return null;
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    },

    srgbToOklch(r, g, b) {
      const toLinear = c => {
        c /= 255;
        return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      };
      const lr = toLinear(r);
      const lg = toLinear(g);
      const lb = toLinear(b);

      const l_ = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
      const m_ = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
      const s_ = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

      const l = Math.cbrt(l_);
      const m = Math.cbrt(m_);
      const s = Math.cbrt(s_);

      const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
      const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
      const b_ = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

      const C = Math.sqrt(a * a + b_ * b_);
      let H = Math.atan2(b_, a) * (180 / Math.PI);
      if (H < 0) H += 360;

      return { L, C, H };
    },

    _currentColor: "blue",
    _privateColor: null,
    _listenerAttached: false,
    _prefObserver: null,
    // Accent the selected page asks for (its boost or, with
    // hilal.theme.followSite, its own color). Wins over the workspace color.
    _siteColor: null,

    setSiteColor(color) {
      if (color == this._siteColor) {
        return;
      }
      this._siteColor = color;
      this.applyTheme();
    },

    getBaseColor(colorInput) {
      try {
        if (PrivateBrowsingUtils.isWindowPrivate(window)) {
          return this._privateColor || colorInput || this._currentColor || "#6366f1";
        }
        if (typeof Services !== "undefined" && Services.prefs) {
          const mode = Services.prefs.getStringPref("hilal.theme.accentMode", "workspace");
          const workspacesEnabled = Services.prefs.getBoolPref("hilal.workspaces.enabled", true);
          if (mode === "global" || !workspacesEnabled) {
            const globalColor = Services.prefs.getStringPref("hilal.theme.globalAccentColor", "#af51f5");
            if (globalColor) return globalColor;
          }
        }
      } catch (e) {}
      return colorInput || this._currentColor || "purple";
    },

    getEffectiveColor(colorInput) {
      if (this._siteColor) {
        return this._siteColor;
      }
      return this.getBaseColor(colorInput);
    },

    isDarkMode() {
      // Private windows are always dark, as in Firefox.
      if (PrivateBrowsingUtils.isWindowPrivate(window)) {
        return true;
      }
      try {
        if (typeof Services !== "undefined" && Services.prefs) {
          const contentOverride = Services.prefs.getIntPref(
            "layout.css.prefers-color-scheme.content-override",
            2
          );
          if (contentOverride === 0) return true;
          if (contentOverride === 1) return false;
        }
      } catch (e) {}
      if (document.documentElement.hasAttribute("lwtheme-brighttext")) {
        return (
          document.documentElement.getAttribute("lwtheme-brighttext") === "true"
        );
      }
      if (window.matchMedia) {
        return window.matchMedia("(prefers-color-scheme: dark)").matches;
      }
      return false;
    },

    // Tab group colors pick a light or dark shade when the tab list is drawn,
    // so redraw it when the theme flips.
    onDarkModeChange() {
      this.applyTheme(this._currentColor);
      window.gHilalShell?.scheduleRenderTabs();
    },

    initListeners() {
      if (this._listenerAttached) return;
      this._listenerAttached = true;
      if (window.matchMedia) {
        window
          .matchMedia("(prefers-color-scheme: dark)")
          .addEventListener("change", () => this.onDarkModeChange());
      }
      const obs = new MutationObserver(mutations => {
        for (const m of mutations) {
          if (m.attributeName === "lwtheme-brighttext") {
            this.onDarkModeChange();
            break;
          }
        }
      });
      obs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["lwtheme-brighttext"],
      });

      if (typeof Services !== "undefined" && Services.prefs && !this._prefObserver) {
        this._prefObserver = () => {
          this.applyTheme();
          if (window.gHilalShell) {
            window.gHilalShell.renderWorkspaces();
          }
        };
        const prefs = [
          "hilal.theme.accentMode",
          "hilal.theme.globalAccentColor",
          "hilal.workspaces.data",
          "hilal.workspaces.enabled",
          "layout.css.prefers-color-scheme.content-override",
        ];
        try {
          for (const pref of prefs) {
            Services.prefs.addObserver(pref, this._prefObserver);
          }
        } catch (e) {}
        // The pref service holds its observers strongly, so a closed window
        // would otherwise stay alive and keep restyling itself.
        window.addEventListener(
          "unload",
          () => {
            for (const pref of prefs) {
              Services.prefs.removeObserver(pref, this._prefObserver);
            }
          },
          { once: true }
        );
      }

      try {
        const { HilalIconManager } = ChromeUtils.importESModule(
          "moz-src:///browser/components/hilal/HilalIconManager.sys.mjs"
        );
        HilalIconManager.onWindowReady(window);
        window.addEventListener("activate", () => {
          if (HilalIconManager.getMode() === "auto") {
            HilalIconManager.syncAll(window);
          }
        });
      } catch (e) {}
    },

    applyTheme(colorInput) {
      if (colorInput) {
        this._currentColor = colorInput;
      }
      this.initListeners();

      const effectiveColor = this.getEffectiveColor(colorInput);
      const rgb = this.hexToRgb(effectiveColor) || [175, 81, 245];
      const { C: rawChroma, H: hue } = this.srgbToOklch(rgb[0], rgb[1], rgb[2]);
      const chroma = Math.max(rawChroma, 0.14);
      const h = hue.toFixed(1);

      const rootStyle = document.documentElement.style;
      const isDark = this.isDarkMode();
      document.documentElement.setAttribute(
        "data-theme-mode",
        isDark ? "dark" : "light"
      );
      document.documentElement.toggleAttribute("hilal-site-color", !!this._siteColor);
      rootStyle.colorScheme = isDark ? "dark" : "light";
      // The frame tokens in hilal-m3-tokens.css. A gray site color has no
      // real hue, so it leaves the frame untinted. The hue is kept within
      // half a turn of the last one, so the frame's color transition takes
      // the short way around the color wheel.
      let frameHue = hue;
      if (this._frameHue !== undefined) {
        frameHue += Math.round((this._frameHue - hue) / 360) * 360;
      }
      this._frameHue = frameHue;
      const tint = Math.min(1, rawChroma / 0.1);
      rootStyle.setProperty("--hilal-hue", frameHue.toFixed(1));
      rootStyle.setProperty("--hilal-tint", tint.toFixed(2));

      const th = ((hue + 60) % 360).toFixed(1);
      const tChroma = Math.max(rawChroma * 0.85, 0.1) * Math.max(tint, 0.25);

      const setToken = (name, val) => {
        rootStyle.setProperty(`--md-sys-color-${name}`, val);
        rootStyle.setProperty(`--${name}`, val);
      };

      if (isDark) {
        // Material 3 Dark Scheme Dynamic Tonal Tokens
        setToken("primary", `oklch(0.82 ${chroma.toFixed(3)} ${h})`);
        setToken("on-primary", `oklch(0.20 ${chroma.toFixed(3)} ${h})`);
        setToken("primary-container", `oklch(0.32 ${(chroma * 0.85).toFixed(3)} ${h})`);
        setToken("on-primary-container", `oklch(0.92 ${(chroma * 0.35).toFixed(3)} ${h})`);

        // Surface tinting (M3 Expressive dark tones)
        setToken("surface", `oklch(0.12 0.015 ${h})`);
        setToken("surface-dim", `oklch(0.09 0.012 ${h})`);
        setToken("surface-container-lowest", `oklch(0.08 0.010 ${h})`);
        setToken("surface-container-low", `oklch(0.14 0.014 ${h})`);
        setToken("surface-container", `oklch(0.17 0.018 ${h})`);
        setToken("surface-container-high", `oklch(0.21 0.022 ${h})`);
        setToken("surface-container-highest", `oklch(0.25 0.026 ${h})`);

        // Text & outline
        setToken("on-surface", `oklch(0.92 0.008 ${h})`);
        setToken("on-surface-variant", `oklch(0.80 0.015 ${h})`);
        setToken("outline", `oklch(0.58 0.022 ${h})`);
        setToken("outline-variant", `oklch(0.32 0.020 ${h})`);

        // Secondary & Tertiary
        setToken("secondary", `oklch(0.80 0.05 ${h})`);
        setToken("secondary-container", `oklch(0.30 0.05 ${h})`);
        setToken("on-secondary-container", `oklch(0.92 0.03 ${h})`);
        setToken("tertiary", `oklch(0.82 ${tChroma.toFixed(3)} ${th})`);
        setToken("on-tertiary", `oklch(0.20 ${tChroma.toFixed(3)} ${th})`);
        setToken("tertiary-container", `oklch(0.32 ${(tChroma * 0.85).toFixed(3)} ${th})`);
        setToken("on-tertiary-container", `oklch(0.92 ${(tChroma * 0.35).toFixed(3)} ${th})`);
      } else {
        // Material 3 Light Scheme Dynamic Tonal Tokens
        setToken("primary", `oklch(0.42 ${chroma.toFixed(3)} ${h})`);
        setToken("on-primary", `oklch(0.98 0.005 ${h})`);
        setToken("primary-container", `oklch(0.88 ${(chroma * 0.65).toFixed(3)} ${h})`);
        setToken("on-primary-container", `oklch(0.18 ${(chroma * 0.85).toFixed(3)} ${h})`);

        // Surface tinting (M3 Expressive light tones)
        setToken("surface", `oklch(0.98 0.008 ${h})`);
        setToken("surface-dim", `oklch(0.93 0.012 ${h})`);
        setToken("surface-container-lowest", `oklch(1.00 0.000 ${h})`);
        setToken("surface-container-low", `oklch(0.96 0.010 ${h})`);
        setToken("surface-container", `oklch(0.93 0.014 ${h})`);
        setToken("surface-container-high", `oklch(0.89 0.018 ${h})`);
        setToken("surface-container-highest", `oklch(0.85 0.022 ${h})`);

        // Text & outline
        setToken("on-surface", `oklch(0.18 0.015 ${h})`);
        setToken("on-surface-variant", `oklch(0.38 0.022 ${h})`);
        setToken("outline", `oklch(0.52 0.025 ${h})`);
        setToken("outline-variant", `oklch(0.80 0.018 ${h})`);

        // Secondary & Tertiary
        setToken("secondary", `oklch(0.45 0.06 ${h})`);
        setToken("secondary-container", `oklch(0.88 0.04 ${h})`);
        setToken("on-secondary-container", `oklch(0.15 0.06 ${h})`);
        setToken("tertiary", `oklch(0.45 ${tChroma.toFixed(3)} ${th})`);
        setToken("on-tertiary", `oklch(0.98 0.005 ${th})`);
        setToken("tertiary-container", `oklch(0.88 ${(tChroma * 0.65).toFixed(3)} ${th})`);
        setToken("on-tertiary-container", `oklch(0.18 ${(tChroma * 0.85).toFixed(3)} ${th})`);
      }

      try {
        const hex = rgb
          ? `#${rgb.map(x => x.toString(16).padStart(2, "0")).join("")}`
          : "#3b82f6";
        let wsName = "";
        if (window.gHilalWorkspaces?.activeWorkspace) {
          wsName = window.gHilalWorkspaces.activeWorkspace.name;
        }
        this._lastHex = hex;
        this._lastWsName = wsName;
        this.broadcastTheme();
      } catch (e) {}
    },

    getThemeData() {
      const currentColor = this.getEffectiveColor(this._currentColor) || "purple";
      const rgb = this.hexToRgb(currentColor) || [175, 81, 245];
      const hex = rgb
        ? `#${rgb.map(x => x.toString(16).padStart(2, "0")).join("")}`
        : "#af51f5";
      const { C: rawChroma, H: hue } = this.srgbToOklch(rgb[0], rgb[1], rgb[2]);
      const chroma = Math.max(rawChroma, 0.14);
      const h = hue.toFixed(1);
      const isDark = this.isDarkMode();

      if (isDark) {
        return {
          isDark: true,
          color: hex,
          accent: hex,
          primary: `oklch(0.82 ${chroma.toFixed(3)} ${h})`,
          bg: `color-mix(in srgb, ${hex} 14%, #131217)`,
          surface: `color-mix(in srgb, ${hex} 22%, #1b1922)`,
          surfaceHover: `color-mix(in srgb, ${hex} 32%, #262330)`,
          border: `color-mix(in srgb, ${hex} 25%, rgba(255, 255, 255, 0.08))`,
          text: "#f3f4f6",
          textMuted: "#9ca3af",
        };
      } else {
        return {
          isDark: false,
          color: hex,
          accent: hex,
          primary: `oklch(0.42 ${chroma.toFixed(3)} ${h})`,
          bg: `color-mix(in srgb, ${hex} 8%, #f7f6fa)`,
          surface: "#ffffff",
          surfaceHover: `color-mix(in srgb, ${hex} 12%, #ebeaf2)`,
          border: `color-mix(in srgb, ${hex} 15%, rgba(0, 0, 0, 0.08))`,
          text: "#111827",
          textMuted: "#6b7280",
        };
      }
    },

    // HilalNewTabChild watches this key and asks its window for the new
    // theme when it changes. applyTheme runs on every workspace render, so
    // an unchanged theme is not sent again: each notification makes every
    // boosted page in every window reload its boost. force still updates
    // the shared key, for a new tab page that has to pick the theme up.
    broadcastTheme({ force = false, glassOnly = false } = {}) {
      let theme = null;
      let serialized = null;
      let accentSerialized = null;
      try {
        // Content-process pages such as Passwords and New Tab apply the Material tokens.
        const tokens = {};
        const accentTokens = {};
        const style = document.documentElement.style;
        for (let i = 0; i < style.length; i++) {
          const prop = style[i];
          if (/^--(?!md-sys-)[a-z-]+$/.test(prop)) {
            const val = style.getPropertyValue(prop);
            tokens[prop] = val;
            if (!prop.startsWith("--hilal-glass-")) {
              accentTokens[prop] = val;
            }
          }
        }
        const data = this.getThemeData();
        theme = { ...data, tokens };
        serialized = JSON.stringify(theme);
        accentSerialized = JSON.stringify({ ...data, tokens: accentTokens });
      } catch (e) {}
      const changed = serialized === null || serialized !== this._lastBroadcast;
      const accentChanged =
        accentSerialized === null || accentSerialized !== this._lastAccentBroadcast;
      this._lastBroadcast = serialized;
      this._lastAccentBroadcast = accentSerialized;
      if (!glassOnly && accentChanged) {
        // Lets Boosts that follow the workspace color restyle their pages.
        Services.obs.notifyObservers(window, "hilal-accent-changed");
      }
      if (theme && (changed || force)) {
        try {
          const key = PrivateBrowsingUtils.isWindowPrivate(window)
            ? "hilal:activePrivateTheme"
            : "hilal:activeTheme";
          Services.ppmm.sharedData.set(key, theme);
          Services.ppmm.sharedData.flush();
        } catch (e) {}
      }
    },
  };

  window.MaterialYouTheme = MaterialYouTheme;

  let gHilalBangs = null;
  function getHilalBangs() {
    if (!gHilalBangs) {
      try {
        const mod = ChromeUtils.importESModule(
          "moz-src:///browser/components/hilal/HilalBangs.sys.mjs"
        );
        gHilalBangs = mod.HilalBangs;
      } catch (e) {
        console.error("Hilal: Failed to import HilalBangs.sys.mjs", e);
      }
    }
    return gHilalBangs;
  }

  const searchModules = {};
  ChromeUtils.defineESModuleGetters(searchModules, {
    SearchSuggestionController: "moz-src:///toolkit/components/search/SearchSuggestionController.sys.mjs",
    UrlbarQueryContext: "moz-src:///browser/components/urlbar/UrlbarUtils.sys.mjs",
    UrlbarSearchUtils: "moz-src:///browser/components/urlbar/UrlbarSearchUtils.sys.mjs",
    UrlbarTokenizer: "moz-src:///browser/components/urlbar/UrlbarTokenizer.sys.mjs",
  });

  let gSearchService = null;
  function getSearchService() {
    if (gSearchService) return gSearchService;
    if (window.SearchService) {
      gSearchService = window.SearchService;
      return gSearchService;
    }
    try {
      gSearchService = ChromeUtils.importESModule(
        "moz-src:///toolkit/components/search/SearchService.sys.mjs"
      ).SearchService;
    } catch (e) {
      try {
        gSearchService = ChromeUtils.importESModule(
          "resource:///modules/SearchService.sys.mjs"
        ).SearchService;
      } catch (e2) {
        gSearchService = null;
      }
    }
    return gSearchService;
  }

  const HilalShell = {
    initialized: false,
    tabMode: "vertical", // "vertical" | "dual" | "horizontal"
    _searchDebounceTimer: null,
    _searchAbortController: null,
    _defaultEngineIcon: null,
    _suggestions: [],
    _selectedSuggestionIndex: -1,

    init() {
      if (this.initialized) return;
      if (!window.gBrowser || !window.gBrowser.tabContainer) {
        window.addEventListener("load", () => this.init(), { once: true });
        return;
      }
      this.initialized = true;
      this.startupErrors = [];

      // Read saved tab mode preference
      if (typeof Services !== "undefined") {
        try {
          this.tabMode = Services.prefs.getStringPref(
            "hilal.tabs.layoutMode",
            "vertical"
          );
        } catch (e) {
          this.tabMode = "vertical";
        }
      }

      // One failing step must not leave the user with Firefox's own chrome
      // and no Hilal shell, so each step runs and reports on its own.
      const steps = [
        () => this.ensureTabContextMenuReady(),
        () => this.createHeaderShell(),
        () => this.createSidebar(),
        () => this.setupUrlSearchAndSuggestions(),
        () => this.installPopupAnchorFallback(),
        () => this.installDownloadsAnchor(),
        () => this.mountNativeToolbarElements(),
        () => HilalToolbarLayout.init(),
        () => this.routeCustomizeMode(),
        () => this.bindBrowserEvents(),
        () => this.hookWorkspaces(),
        () => this.placeTabMode(this.tabMode),
        () => this.renderWorkspaces(),
        () => this.renderTabs(),
        () => this.syncUrl(),
      ];
      for (const step of steps) {
        try {
          step();
        } catch (e) {
          this.startupErrors.push(`${step}: ${e}`);
          console.error("Hilal shell: startup step failed", step.toString(), e);
        }
      }

      // Firefox focuses its own urlbar for new windows, new tabs and menu
      // commands, but it lives in the hidden toolbar; send that focus to the
      // shell's address bar.
      if (window.gURLBar) {
        window.gURLBar.focus = () => this.focusUrlInput(false);
        window.gURLBar.select = () => this.focusUrlInput(true);
      }
      // A plain new tab (Ctrl/Cmd+T, the menu) may open the command bar;
      // middle clicks and tabs for an address keep Firefox's handling.
      if (window.BrowserCommands?.openTab) {
        const openTab = window.BrowserCommands.openTab.bind(window.BrowserCommands);
        window.BrowserCommands.openTab = (options = {}) => {
          if (!options.url && options.event?.button !== 1 && this.commandBarEnabled()) {
            this.openCommandBar();
            return;
          }
          openTab(options);
        };
      }
      // The initial focus happens at DOMContentLoaded, before the shell
      // exists, so repeat Firefox's own decision once.
      window.gBrowserInit?._callWithURIToLoad?.(uri => {
        if (window.isBlankPageURL(uri) || uri == "about:privatebrowsing") {
          this.focusUrlInput(false);
        }
      });

      this.themeChildWindows();
      this.themeInContentPages();
      this.trackSiteAccent();

      if (typeof CustomizableUI !== "undefined") {
        const listener = {
          onWidgetAdded: () => this.syncExtensions(),
          onWidgetRemoved: () => this.syncExtensions(),
          onWidgetMoved: () => this.syncExtensions(),
          onAreaReset: () => this.syncExtensions(),
        };
        try {
          CustomizableUI.addListener(listener);
          // CustomizableUI keeps its listeners for the whole session.
          window.addEventListener(
            "unload",
            () => CustomizableUI.removeListener(listener),
            { once: true }
          );
        } catch (e) {}
      }
      const nbTarget = document.getElementById("nav-bar-customization-target");
      if (nbTarget) {
        const obs = new MutationObserver(() => this.syncExtensions());
        obs.observe(nbTarget, { childList: true });
      }
    },

    /**
     * Records the accent a page declares (or Hilal guessed) for its browser,
     * and applies it when that browser is the selected one.
     */
    setSiteAccent(browser, color) {
      browser._hilalSiteAccent = color;
      this.updatePageAccent(browser);
    },

    // A boost with "Color the browser" on sets the accent for its site.
    setBoostAccent(browser, color) {
      browser._hilalBoostAccent = color;
      this.updatePageAccent(browser);
    },

    updatePageAccent(browser = gBrowser.selectedBrowser) {
      if (browser != gBrowser.selectedBrowser) {
        return;
      }
      const followSite = Services.prefs.getBoolPref("hilal.theme.followSite", false);
      MaterialYouTheme.setSiteColor(
        browser._hilalBoostAccent ||
          (followSite && browser._hilalSiteAccent) ||
          null
      );
    },

    trackSiteAccent() {
      gBrowser.tabContainer.addEventListener("TabSelect", () =>
        this.updatePageAccent()
      );
      const onFollowSite = () => this.updatePageAccent();
      Services.prefs.addObserver("hilal.theme.followSite", onFollowSite);
      window.addEventListener(
        "unload",
        () => Services.prefs.removeObserver("hilal.theme.followSite", onFollowSite),
        { once: true }
      );
      gBrowser.addTabsProgressListener({
        onLocationChange(browser, webProgress, request, location, flags) {
          if (!webProgress.isTopLevel ||
              flags & Ci.nsIWebProgressListener.LOCATION_CHANGE_SAME_DOCUMENT) {
            return;
          }
          // Pages without the boosts actor (about:, file:) have no accent.
          if (!location.schemeIs("http") && !location.schemeIs("https")) {
            browser._hilalBoostAccent = null;
            HilalShell.setSiteAccent(browser, null);
          }
        },
      });
    },

    syncExternalDocTheme(root, sourceWin = window) {
      const sourceRoot = sourceWin?.document?.documentElement;
      const style = sourceRoot?.style;
      if (!root || !style) {
        return;
      }
      for (let i = 0; i < style.length; i++) {
        const name = style[i];
        if (name.startsWith("--")) {
          root.style.setProperty(name, style.getPropertyValue(name));
        }
      }
      if (style.colorScheme) {
        root.style.colorScheme = style.colorScheme;
      }
      const mode = sourceRoot.getAttribute("data-theme-mode");
      if (mode) {
        root.setAttribute("data-theme-mode", mode);
      }
    },

    // Dialog windows such as About load the same Material tokens; give them
    // this window's accent so they match the active workspace.
    themeChildWindows() {
      const syncChildWin = win => {
        const doc = win?.document;
        const root = doc?.documentElement;
        if (!root || (root.id != "places" && root.id != "aboutDialog")) {
          return;
        }
        const source = Services.wm.getMostRecentWindow("navigator:browser") || window;
        this.syncExternalDocTheme(root, source);
      };
      const observer = (subject, topic) => {
        if (topic != "domwindowopened") {
          return;
        }
        subject.addEventListener(
          "DOMContentLoaded",
          () => {
            const doc = subject.document;
            const root = doc?.documentElement;
            if (root?.id == "places") {
              // The Library window takes the Material styles too.
              for (const href of [
                "chrome://browser/content/hilal/theme/tokens.css",
                "chrome://browser/content/hilal/theme/firefox.css",
                "chrome://browser/content/hilal/HilalLibrary.css",
              ]) {
                doc.insertBefore(
                  doc.createProcessingInstruction("xml-stylesheet", `href="${href}" type="text/css"`),
                  root
                );
              }
            } else if (root?.id != "aboutDialog") {
              return;
            }
            syncChildWin(subject);
          },
          { once: true }
        );
      };
      const onAccent = subject => {
        if (subject != window) {
          return;
        }
        for (const win of Services.wm.getEnumerator(null)) {
          syncChildWin(win);
        }
      };
      Services.ww.registerNotification(observer);
      Services.obs.addObserver(onAccent, "hilal-accent-changed");
      window.addEventListener(
        "unload",
        () => {
          Services.ww.unregisterNotification(observer);
          Services.obs.removeObserver(onAccent, "hilal-accent-changed");
        },
        { once: true }
      );
    },

    // Add-ons and the other about: pages that run in this process load
    // hilal-in-content.css; give them this window's accent, and keep it in
    // step when the accent changes. Settings does this itself.
    themeInContentPages() {
      const copy = doc => {
        const root = doc?.documentElement;
        if (
          !root ||
          !doc.documentURI?.startsWith("about:") ||
          /^about:(preferences|settings|blank|newtab|home)/.test(doc.documentURI)
        ) {
          return;
        }
        this.syncExternalDocTheme(root, window);
      };
      const onLoad = event => {
        const doc = event.originalTarget;
        if (doc?.nodeType == Node.DOCUMENT_NODE && doc != document) {
          copy(doc);
        }
      };
      window.addEventListener("DOMContentLoaded", onLoad, true);
      const onAccent = subject => {
        if (subject != window) {
          return;
        }
        for (const browser of gBrowser.browsers) {
          if (!browser.isRemoteBrowser) {
            copy(browser.contentDocument);
          }
        }
      };
      Services.obs.addObserver(onAccent, "hilal-accent-changed");
      window.addEventListener(
        "unload",
        () => Services.obs.removeObserver(onAccent, "hilal-accent-changed"),
        { once: true }
      );
    },

    ensureTabContextMenuReady() {
      try {
        if (
          window.gBrowser &&
          typeof window.gBrowser.translateTabContextMenu === "function"
        ) {
          window.gBrowser.translateTabContextMenu();
        } else if (
          window.MozXULElement &&
          typeof window.MozXULElement.insertFTLIfNeeded === "function"
        ) {
          window.MozXULElement.insertFTLIfNeeded("browser/tabContextMenu.ftl");
        }
        const menu = document.getElementById("tabContextMenu");
        if (menu) {
          menu.querySelectorAll("[data-lazy-l10n-id]").forEach(el => {
            el.setAttribute(
              "data-l10n-id",
              el.getAttribute("data-lazy-l10n-id")
            );
            el.removeAttribute("data-lazy-l10n-id");
          });
        }
      } catch (e) {
        console.error("Hilal: Failed to translate tabContextMenu", e);
      }
    },

    createHeaderShell() {
      if (document.getElementById("hilal-header-shell")) return;

      const headerShell = document.createElement("div");
      headerShell.id = "hilal-header-shell";
      headerShell.className = "beer";

      // 1. Top Bar
      const topbar = document.createElement("div");
      topbar.id = "hilal-topbar";
      topbar.className = "row tiny-space";

      // Traffic lights slot in topbar
      const topTrafficSlot = document.createElement("div");
      topTrafficSlot.id = "hilal-topbar-traffic-slot";

      // Window buttons container, moved between the topbar and the tab strip
      const spacer = document.createElement("div");
      spacer.id = "hilal-traffic-lights-spacer";

      // AIWindow anchors itself on the #TabsToolbar copy, so borrow the
      // #nav-bar one, which is unused while native vertical tabs are off.
      const nativeButtons =
        document.querySelector("#nav-bar .titlebar-buttonbox-container") ||
        document.querySelector("#TabsToolbar .titlebar-buttonbox-container") ||
        document.querySelector(".titlebar-buttonbox-container");
      if (nativeButtons) {
        spacer.appendChild(nativeButtons);
      } else {
        const boxContainer = document.createXULElement
          ? document.createXULElement("hbox")
          : document.createElement("div");
        boxContainer.className = "titlebar-buttonbox-container";
        const box = document.createXULElement
          ? document.createXULElement("hbox")
          : document.createElement("div");
        box.className = "titlebar-buttonbox";
        boxContainer.appendChild(box);
        spacer.appendChild(boxContainer);
      }
      topTrafficSlot.appendChild(spacer);
      topbar.appendChild(topTrafficSlot);

      // Nav group (Back, Forward, Reload) — Beer CSS row with small circle transparent buttons
      const navGroup = document.createElement("nav");
      navGroup.id = "hilal-nav-group";
      navGroup.className = "row tiny-space";

      const backBtn = document.createElement("button");
      backBtn.className = "circle transparent small hilal-btn";
      backBtn.id = "hilal-back-btn";
      backBtn.setAttribute("data-l10n-id", "hilal-toolbar-back");
      backBtn.title = "Back";
      backBtn.innerHTML = '<i aria-hidden="true">arrow_back</i>';
      backBtn.addEventListener("click", () => {
        if (window.gBrowser?.canGoBack) {
          window.gBrowser.goBack();
        } else if (window.gBrowser?.webNavigation?.canGoBack) {
          window.gBrowser.webNavigation.goBack();
        }
      });
      navGroup.appendChild(backBtn);

      const forwardBtn = document.createElement("button");
      forwardBtn.className = "circle transparent small hilal-btn";
      forwardBtn.id = "hilal-forward-btn";
      forwardBtn.setAttribute("data-l10n-id", "hilal-toolbar-forward");
      forwardBtn.title = "Forward";
      forwardBtn.innerHTML = '<i aria-hidden="true">arrow_forward</i>';
      forwardBtn.addEventListener("click", () => {
        if (window.gBrowser?.canGoForward) {
          window.gBrowser.goForward();
        } else if (window.gBrowser?.webNavigation?.canGoForward) {
          window.gBrowser.webNavigation.goForward();
        }
      });
      navGroup.appendChild(forwardBtn);

      const reloadBtn = document.createElement("button");
      reloadBtn.className = "circle transparent small hilal-btn";
      reloadBtn.id = "hilal-reload-btn";
      reloadBtn.setAttribute("data-l10n-id", "hilal-toolbar-reload");
      reloadBtn.title = "Reload";
      reloadBtn.innerHTML = '<i aria-hidden="true">refresh</i>';
      reloadBtn.addEventListener("click", () => {
        if (!window.gBrowser) return;
        if (reloadBtn.hasAttribute("busy")) {
          BrowserCommands.stop();
        } else {
          window.gBrowser.reload();
        }
      });
      navGroup.appendChild(reloadBtn);

      topbar.appendChild(navGroup);

      // Topbar workspaces slot (used in dual and horizontal modes)
      const topWsSlot = document.createElement("div");
      topWsSlot.id = "hilal-topbar-workspaces-slot";
      topbar.appendChild(topWsSlot);

      // Material 3 URL Search Container — Beer CSS surface-container-high with round pill shape
      const urlContainer = document.createElement("div");
      urlContainer.id = "hilal-url-container";
      urlContainer.className = "row round tiny-space surface-container-high";

      const secIcon = document.createElement("i");
      secIcon.id = "hilal-url-security-icon";
      secIcon.className = "primary-text";
      secIcon.textContent = "info";
      secIcon.setAttribute("role", "button");
      secIcon.setAttribute("tabindex", "0");
      secIcon.setAttribute("data-l10n-id", "urlbar-identity-button");
      secIcon.addEventListener("click", e => this.openIdentityPanel(e));
      secIcon.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.openIdentityPanel(e);
        }
      });
      urlContainer.appendChild(secIcon);

      const urlInput = document.createElement("input");
      urlInput.id = "hilal-url-input";
      urlInput.className = "max";
      urlInput.type = "text";
      urlInput.setAttribute("data-l10n-id", "urlbar-placeholder");
      urlInput.setAttribute("placeholder", "Search or enter address");
      urlInput.setAttribute("autocomplete", "off");
      urlInput.setAttribute("spellcheck", "false");
      urlInput.setAttribute("role", "combobox");
      urlInput.setAttribute("aria-autocomplete", "list");
      urlInput.setAttribute("aria-controls", "hilal-search-dropdown");
      urlInput.setAttribute("aria-expanded", "false");
      urlContainer.appendChild(urlInput);

      // The sidebar layout shows only the site's host until the field is
      // focused; the input keeps the full address.
      const hostLabel = document.createElement("span");
      hostLabel.id = "hilal-url-host";
      hostLabel.setAttribute("aria-hidden", "true");
      hostLabel.addEventListener("mousedown", e => {
        e.preventDefault();
        this.focusUrlInput(true);
      });
      urlContainer.appendChild(hostLabel);
      // Editing shows the input itself, whether or not the window has focus.
      const setEditing = on => urlContainer.toggleAttribute("editing", on);
      urlInput.addEventListener("focus", () => setEditing(true));
      urlInput.addEventListener("input", () => setEditing(true));
      urlInput.addEventListener("blur", () => setEditing(false));

      // Clear button
      const clearBtn = document.createElement("button");
      clearBtn.id = "hilal-url-clear-btn";
      clearBtn.className = "circle transparent small hilal-btn";
      clearBtn.setAttribute("data-l10n-id", "hilal-toolbar-clear");
      clearBtn.title = "Clear";
      clearBtn.innerHTML = '<i aria-hidden="true">close</i>';
      clearBtn.style.display = "none";
      clearBtn.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        urlInput.value = "";
        clearBtn.style.display = "none";
        urlInput.focus();
        this.hideSuggestions();
      });
      urlContainer.appendChild(clearBtn);

      // Copy URL Action Button
      const copyBtn = document.createElement("button");
      copyBtn.id = "hilal-url-copy-btn";
      copyBtn.className = "circle transparent small hilal-btn hilal-url-action-btn";
      copyBtn.setAttribute("data-l10n-id", "hilal-toolbar-copy-url");
      copyBtn.title = "Copy URL";
      copyBtn.innerHTML = '<i aria-hidden="true">content_copy</i>';
      copyBtn.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        const url = window.gBrowser?.currentURI?.spec;
        if (url && url !== "about:blank" && url !== "about:newtab") {
          navigator.clipboard.writeText(url);
          copyBtn.innerHTML = '<i aria-hidden="true">check</i>';
          copyBtn.classList.add("primary-text");
          setTimeout(() => {
            copyBtn.innerHTML = '<i aria-hidden="true">content_copy</i>';
            copyBtn.classList.remove("primary-text");
          }, 1200);
        }
      });
      // The address bar's own buttons; HilalToolbarLayout orders them.
      const urlActions = document.createElement("div");
      urlActions.id = "hilal-url-actions";
      urlActions.className = "row tiny-space";
      urlContainer.appendChild(urlActions);

      urlActions.appendChild(copyBtn);

      // Theme action button
      const themeBtn = document.createElement("button");
      themeBtn.id = "hilal-url-theme-btn";
      themeBtn.className = "circle transparent small hilal-btn hilal-url-action-btn";
      themeBtn.setAttribute("data-l10n-id", "hilal-toolbar-theme");
      themeBtn.title = "Palette & Theme";
      themeBtn.innerHTML = '<i aria-hidden="true">palette</i>';
      themeBtn.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        this.openThemePicker(themeBtn, e);
      });
      urlActions.appendChild(themeBtn);

      const boostBtn = document.createElement("button");
      boostBtn.id = "hilal-url-boost-btn";
      boostBtn.className = "circle transparent small hilal-btn hilal-url-action-btn";
      boostBtn.setAttribute("data-l10n-id", "hilal-boosts-button");
      boostBtn.innerHTML = '<i aria-hidden="true">bolt</i>';
      boostBtn.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        this.openBoostsMenu(boostBtn);
      });
      urlActions.appendChild(boostBtn);

      // Page Actions wrapper slot for native Firefox page actions (#star-button-box, reader-mode)
      const pageActionsSlot = document.createElement("div");
      pageActionsSlot.id = "hilal-page-actions-slot";
      pageActionsSlot.className = "row tiny-space";
      const nativePageActions = document.getElementById("page-action-buttons");
      if (nativePageActions) {
        pageActionsSlot.appendChild(nativePageActions);
      }
      urlContainer.appendChild(pageActionsSlot);

      // Suggestions Dropdown Container (M3 Search View Specification)
      const suggestionsDropdown = document.createElement("div");
      suggestionsDropdown.id = "hilal-search-dropdown";
      suggestionsDropdown.setAttribute("role", "listbox");
      urlContainer.appendChild(suggestionsDropdown);

      topbar.appendChild(urlContainer);

      // Top Right Controls (Extensions, Mode Switcher, Sidebar Toggle)
      const rightGroup = document.createElement("div");
      rightGroup.id = "hilal-top-right-group";
      rightGroup.className = "row tiny-space";

      // The page content is the only other private-window cue, and it is gone
      // as soon as a site loads.
      if (PrivateBrowsingUtils.isWindowPrivate(window)) {
        const privateIndicator = document.createElement("div");
        privateIndicator.id = "hilal-private-indicator";
        const icon = document.createElement("img");
        icon.src = "chrome://global/skin/icons/indicator-private-browsing.svg";
        icon.alt = "";
        const label = document.createElement("span");
        label.setAttribute("data-l10n-id", "private-browsing-indicator-label");
        privateIndicator.append(icon, label);
        rightGroup.appendChild(privateIndicator);
      }

      // Native Extensions Slot (Pinned webextensions + Unified Extensions button)
      const extSlot = document.createElement("div");
      extSlot.id = "hilal-extensions-slot";
      extSlot.className = "row tiny-space";
      // The native toolbox delegates these events. Its listener cannot see
      // the extensions button once the shell moves it into this slot.
      const toggleExtensions = event => {
        if (!event.target.closest("#unified-extensions-button")) return;
        if (event.type == "mousedown") {
          if (event.button != 0 || (AppConstants.platform == "macosx" && event.ctrlKey)) {
            return;
          }
        } else if (event.key != "Enter" && event.key != " ") {
          return;
        }
        event.preventDefault();
        const panel = gUnifiedExtensions.panel;
        if (panel.state == "closed") {
          // Show the same action and pin controls Firefox provides when a
          // toolbar overflows, including when every extension is pinned.
          gUnifiedExtensions.onToolbarVisibilityChange("nav-bar", false);
          const restore = event => {
            if (event.target != panel) return;
            panel.removeEventListener("popuphidden", restore);
            gUnifiedExtensions.onToolbarVisibilityChange("nav-bar", true);
            this.syncExtensions();
          };
          panel.addEventListener("popuphidden", restore);
        }
        gUnifiedExtensions.togglePanel();
      };
      extSlot.addEventListener("mousedown", toggleExtensions);
      extSlot.addEventListener("keypress", toggleExtensions);
      rightGroup.appendChild(extSlot);

      // Tab Mode Switcher Button
      const modeBtn = document.createElement("button");
      modeBtn.className = "circle transparent small hilal-btn";
      modeBtn.id = "hilal-layout-mode-btn";
      modeBtn.addEventListener("click", () => this.cycleTabMode());
      modeBtn.addEventListener("contextmenu", e => {
        e.preventDefault();
        this.showModeContextMenu(modeBtn, e);
      });
      rightGroup.appendChild(modeBtn);

      // Sidebar Toggle Button
      const sidebarToggle = document.createElement("button");
      sidebarToggle.className = "circle transparent small hilal-btn";
      sidebarToggle.id = "hilal-sidebar-toggle-btn";
      sidebarToggle.setAttribute(
        "data-l10n-id",
        "hilal-toolbar-sidebar-toggle"
      );
      sidebarToggle.title = "Toggle Sidebar";
      sidebarToggle.innerHTML = '<i aria-hidden="true">dock_to_left</i>';
      sidebarToggle.addEventListener("click", () => {
        // In the sidebar layout the sidebar also holds the toolbar, so it
        // is never collapsed away: it waits at the window edge instead.
        if (document.documentElement.hasAttribute("hilal-sidebar-toolbar")) {
          HilalCompactMode.toggle();
          return;
        }
        const sb = document.getElementById("hilal-sidebar");
        if (sb) {
          const isCollapsed = sb.getAttribute("collapsed") === "true";
          sb.setAttribute("collapsed", isCollapsed ? "false" : "true");
          sidebarToggle.classList.toggle("collapsed", !isCollapsed);
        }
      });
      rightGroup.appendChild(sidebarToggle);

      // Native downloads and main menu buttons are moved in here, each in its
      // own slot so the toolbar layout can place them apart.
      const downloadsSlot = document.createElement("div");
      downloadsSlot.id = "hilal-downloads-slot";
      downloadsSlot.className = "row tiny-space";
      // Firefox opens the panel from listeners on #navigator-toolbox, which
      // the button has left.
      const openDownloads = event => {
        if (event.target.closest("#downloads-button")) {
          DownloadsIndicatorView.onCommand(event);
        }
      };
      downloadsSlot.addEventListener("mousedown", openDownloads);
      downloadsSlot.addEventListener("keypress", openDownloads);
      rightGroup.appendChild(downloadsSlot);

      const nativeSlot = document.createElement("div");
      nativeSlot.id = "hilal-native-slot";
      nativeSlot.className = "row tiny-space";
      rightGroup.appendChild(nativeSlot);

      topbar.appendChild(rightGroup);
      headerShell.appendChild(topbar);

      // 2. Horizontal Tabs Strip (Dual & Horizontal Modes)
      const hTabs = document.createElement("nav");
      hTabs.id = "hilal-horizontal-tabs";
      hTabs.className = "row tiny-space";

      // Traffic lights slot for horizontal Chrome-style mode
      const hTrafficSlot = document.createElement("div");
      hTrafficSlot.id = "hilal-htabs-traffic-slot";
      hTabs.appendChild(hTrafficSlot);

      // Horizontal tab list container
      const hTabList = document.createElement("div");
      hTabList.id = "hilal-horizontal-tab-list";
      hTabList.className = "row tiny-space max";
      this.setupTabList(hTabList, "horizontal");
      this.wireListEndDrop(hTabList);
      this.setupPointerSort(hTabList, true);
      this.wireUnpinDrop(hTabs);
      hTabs.appendChild(hTabList);

      // New Tab Button
      const hNewTabBtn = document.createElement("button");
      hNewTabBtn.className = "circle transparent small hilal-btn";
      hNewTabBtn.id = "hilal-htab-newtab-btn";
      hNewTabBtn.setAttribute("data-l10n-id", "hilal-toolbar-newtab");
      hNewTabBtn.title = "New Tab";
      hNewTabBtn.innerHTML = '<i aria-hidden="true">add</i>';
      hNewTabBtn.addEventListener("click", () => this.openNewTab());
      hTabs.appendChild(hNewTabBtn);

      headerShell.appendChild(hTabs);

      // Insert headerShell before #browser
      const browserEl = document.getElementById("browser");
      if (browserEl && browserEl.parentNode) {
        browserEl.parentNode.insertBefore(headerShell, browserEl);
      } else {
        document.body.prepend(headerShell);
      }
    },

    createSidebar() {
      if (document.getElementById("hilal-sidebar")) return;

      const sidebar = document.createElement("aside");
      sidebar.id = "hilal-sidebar";
      sidebar.className = "beer";

      // Workspaces rail (Beer CSS row of circle buttons)
      const wsBar = document.createElement("nav");
      wsBar.id = "hilal-workspaces-bar";
      wsBar.className = "row";
      sidebar.appendChild(wsBar);

      // Tabs header (+ New Tab)
      const tabsHeader = document.createElement("nav");
      tabsHeader.id = "hilal-tabs-bar-header";
      tabsHeader.className = "row";

      const label = document.createElement("label");
      label.className = "hilal-tabs-label";
      label.id = "hilal-tabs-label";
      label.setAttribute("data-l10n-id", "urlbar-search-mode-tabs");
      label.textContent = "TABS";
      tabsHeader.appendChild(label);

      const newTabBtn = document.createElement("button");
      newTabBtn.className = "circle transparent small hilal-btn";
      newTabBtn.id = "hilal-newtab-btn";
      newTabBtn.setAttribute("data-l10n-id", "hilal-toolbar-newtab");
      newTabBtn.title = "New Tab";
      newTabBtn.innerHTML = '<i aria-hidden="true">add</i>';
      newTabBtn.addEventListener("click", () => this.openNewTab());

      const newGroupBtn = document.createElement("button");
      newGroupBtn.className = "circle transparent small hilal-btn";
      newGroupBtn.id = "hilal-newgroup-btn";
      newGroupBtn.innerHTML = '<i aria-hidden="true">create_new_folder</i>';
      const groupLabel = window.gBrowser?.tabLocalization?.formatValueSync("tab-group-editor-title-create") || "Create tab group";
      newGroupBtn.title = groupLabel;
      newGroupBtn.setAttribute("aria-label", groupLabel);
      newGroupBtn.addEventListener("click", () => this.newTabGroup());

      // Recently closed tabs and windows, as Arc's archive.
      const closedBtn = document.createElement("button");
      closedBtn.className = "circle transparent small hilal-btn";
      closedBtn.id = "hilal-closed-btn";
      closedBtn.innerHTML = '<i aria-hidden="true">restore_page</i>';
      document.l10n.setAttributes(closedBtn, "hilal-closed-tabs-button");
      closedBtn.addEventListener("click", () => this.openClosedTabs(closedBtn));

      const headerActions = document.createElement("div");
      headerActions.className = "hilal-tabs-header-actions";
      headerActions.append(closedBtn, newGroupBtn, newTabBtn);
      tabsHeader.appendChild(headerActions);

      sidebar.appendChild(tabsHeader);

      // Vertical tab list
      const tabList = document.createElement("div");
      tabList.id = "hilal-tab-list";
      this.setupTabList(tabList, "vertical");
      this.wireListEndDrop(tabList);
      this.setupPointerSort(tabList);
      sidebar.appendChild(tabList);

      // Shown while the sidebar of the dual layout has nothing to keep.
      const keptHint = document.createElement("p");
      keptHint.id = "hilal-kept-hint";
      document.l10n.setAttributes(keptHint, "hilal-shell-kept-hint");
      sidebar.appendChild(keptHint);

      // Footer: bookmarks, history, downloads, passwords, privacy and
      // settings, each shown when its hilal.sidebar.footer.* pref is on.
      // Bookmarks and history open Firefox's own panels next to the
      // sidebar; the others open their pages.
      const footer = document.createElement("nav");
      footer.id = "hilal-sidebar-footer";
      const footerButton = (id, icon, l10nId, pref, defaultOn, onClick) => {
        const btn = document.createElement("button");
        btn.className = "hilal-btn hilal-footer-btn";
        btn.id = id;
        btn.innerHTML = `<i aria-hidden="true">${icon}</i>`;
        btn.dataset.pref = pref;
        btn.dataset.default = defaultOn;
        document.l10n.setAttributes(btn, l10nId);
        btn.addEventListener("click", onClick);
        footer.appendChild(btn);
      };
      const togglePanel = id => () => {
        SidebarController.toggle(id);
        this.updateFooterButtons();
      };
      footerButton("hilal-footer-bookmarks", "bookmarks", "hilal-sidebar-bookmarks", "hilal.sidebar.footer.bookmarks", true, togglePanel("viewBookmarksSidebar"));
      footerButton("hilal-footer-history", "history", "hilal-sidebar-history", "hilal.sidebar.footer.history", true, togglePanel("viewHistorySidebar"));
      footerButton("hilal-footer-downloads", "download", "hilal-sidebar-downloads", "hilal.sidebar.footer.downloads", true, () => document.getElementById("Tools:Downloads")?.doCommand());
      footerButton("hilal-footer-passwords", "key", "hilal-sidebar-passwords", "hilal.sidebar.footer.passwords", false, () => LoginHelper.openPasswordManager(window, { entryPoint: "mainmenu" }));
      footerButton("hilal-footer-privacy", "shield", "hilal-sidebar-privacy", "hilal.sidebar.footer.privacy", false, () => openPreferences("panePrivacy"));

      const settingsBtn = document.createElement("button");
      settingsBtn.className = "hilal-btn";
      settingsBtn.id = "hilal-settings-btn";
      settingsBtn.setAttribute("data-l10n-id", "hilal-toolbar-settings");
      settingsBtn.title = "Settings";
      settingsBtn.innerHTML = '<i aria-hidden="true">settings</i>';
      settingsBtn.addEventListener("click", () => {
        if (typeof window.openPreferences === "function") {
          window.openPreferences();
        } else {
          this.navigate("about:preferences");
        }
      });
      settingsBtn.dataset.pref = "hilal.sidebar.footer.settings";
      settingsBtn.dataset.default = "true";
      settingsBtn.classList.add("hilal-footer-btn");
      footer.appendChild(settingsBtn);

      sidebar.appendChild(footer);
      this.themeSidebarPanels();
      Services.prefs.addObserver("hilal.sidebar.footer.", this._footerObserver = () => this.updateFooterButtons());
      window.addEventListener("unload", () => Services.prefs.removeObserver("hilal.sidebar.footer.", this._footerObserver), { once: true });

      // Settings can change the tab layout and the sidebar density while
      // windows are open.
      const applyDensity = () =>
        document.documentElement.setAttribute(
          "hilal-sidebar-density",
          Services.prefs.getStringPref("hilal.sidebar.density", "comfortable")
        );
      applyDensity();
      const onLayoutPref = (subject, topic, pref) => {
        if (pref == "hilal.sidebar.density") {
          applyDensity();
          return;
        }
        const mode = Services.prefs.getStringPref("hilal.tabs.layoutMode", "vertical");
        if (mode != this.tabMode) {
          this.setTabMode(mode, false);
        }
      };
      Services.prefs.addObserver("hilal.sidebar.density", onLayoutPref);
      Services.prefs.addObserver("hilal.tabs.layoutMode", onLayoutPref);
      const onToolbarPref = () => this.placeToolbar();
      Services.prefs.addObserver(this.TOOLBAR_POSITION_PREF, onToolbarPref);
      window.addEventListener(
        "unload",
        () => {
          Services.prefs.removeObserver("hilal.sidebar.density", onLayoutPref);
          Services.prefs.removeObserver("hilal.tabs.layoutMode", onLayoutPref);
          Services.prefs.removeObserver(this.TOOLBAR_POSITION_PREF, onToolbarPref);
        },
        { once: true }
      );
      // Firefox's panel opens and closes from other places too (menus, keys).
      document.getElementById("sidebar-box") &&
        new MutationObserver(() => this.updateFooterButtons()).observe(
          document.getElementById("sidebar-box"),
          { attributes: true, attributeFilter: ["hidden", "sidebarcommand"] }
        );

      this.setupSidebarResizer(sidebar);
      this.setupWorkspaceSwipe(sidebar);

      // Insert sidebar as first child of #browser
      const browserEl = document.getElementById("browser");
      if (browserEl) {
        browserEl.insertBefore(sidebar, browserEl.firstElementChild);
      }
      // Looks the buttons up in the document, so only once it is there.
      this.updateFooterButtons();
    },

    // Arc's gesture: a two-finger swipe across the sidebar moves to the next
    // or previous workspace. Trackpads send it as horizontal wheel events;
    // the tab list follows the fingers, switches once the swipe is long
    // enough and springs back otherwise. After a switch the gesture is
    // spent until the events stop, so the trackpad's momentum cannot switch
    // a second time.
    SWIPE_DISTANCE: 90,

    setupWorkspaceSwipe(sidebar) {
      if (PrivateBrowsingUtils.isWindowPrivate(window)) {
        return;
      }
      const moving = () =>
        ["hilal-tab-list", "hilal-glass-pill-track", "hilal-tabs-label"]
          .map(id => document.getElementById(id))
          .filter(Boolean);
      const gesture = { dx: 0, axis: null, spent: false, idle: 0 };
      const show = offset => {
        for (const el of moving()) {
          el.style.transform = offset ? `translateX(${offset}px)` : "";
          el.style.opacity = offset ? String(1 - Math.min(Math.abs(offset) / 160, 0.4)) : "";
        }
      };
      const springBack = () => {
        for (const el of moving()) {
          const from = el.style.transform;
          show(0);
          if (from && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            el.animate([{ transform: from }, { transform: "none" }], {
              duration: 320,
              easing: "cubic-bezier(0.38, 1.21, 0.22, 1)",
            });
          }
        }
      };
      const end = () => {
        if (!gesture.spent) {
          springBack();
        }
        gesture.dx = 0;
        gesture.axis = null;
        gesture.spent = false;
      };
      sidebar.addEventListener(
        "wheel",
        event => {
          const manager = window.gHilalWorkspaces;
          const workspaces = manager?._workspaces || [];
          if (!this.workspacesEnabled() || workspaces.length < 2) {
            return;
          }
          const scale = event.deltaMode == WheelEvent.DOM_DELTA_LINE ? 16 : 1;
          const dx = event.deltaX * scale;
          const dy = event.deltaY * scale;
          clearTimeout(gesture.idle);
          gesture.idle = setTimeout(end, gesture.spent ? 300 : 140);
          // The first clear movement decides: a vertical gesture scrolls the
          // list and is left alone until it ends.
          if (!gesture.axis && Math.abs(dx) + Math.abs(dy) > 2) {
            gesture.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
          }
          if (gesture.axis != "x") {
            return;
          }
          event.preventDefault();
          if (gesture.spent) {
            return;
          }
          gesture.dx += dx;
          const rtl = document.dir == "rtl" ? -1 : 1;
          const step = Math.sign(gesture.dx) * rtl;
          const index = workspaces.findIndex(w => w.id == manager._activeId);
          const target = workspaces[index + step];
          if (target && Math.abs(gesture.dx) >= this.SWIPE_DISTANCE) {
            gesture.spent = true;
            show(0);
            manager.switchTo(target.id);
            return;
          }
          // The list follows the fingers, with resistance, and much more of
          // it when there is no workspace that way. In a right-to-left
          // window only the order of the workspaces flips, not the fingers.
          const pull = target ? 0.4 : 0.12;
          show(-Math.max(-56, Math.min(56, gesture.dx * pull)));
        },
        { passive: false }
      );
    },

    SIDEBAR_WIDTH_PREF: "hilal.sidebar.width",

    // A handle on the sidebar's edge sets its width, kept in
    // hilal.sidebar.width for every window; a double click resets it.
    setupSidebarResizer(sidebar) {
      const handle = document.createElement("div");
      handle.id = "hilal-sidebar-resizer";
      handle.setAttribute("aria-hidden", "true");
      sidebar.appendChild(handle);

      const root = document.documentElement;
      const apply = () => {
        const width = Services.prefs.getIntPref(this.SIDEBAR_WIDTH_PREF, 0);
        if (width > 0) {
          root.style.setProperty("--hilal-sidebar-width", `${width}px`);
        } else {
          root.style.removeProperty("--hilal-sidebar-width");
        }
      };
      apply();
      Services.prefs.addObserver(this.SIDEBAR_WIDTH_PREF, apply);
      window.addEventListener(
        "unload",
        () => Services.prefs.removeObserver(this.SIDEBAR_WIDTH_PREF, apply),
        { once: true }
      );

      const clamp = width => Math.round(Math.min(420, Math.max(200, width)));
      let dragging = false;
      handle.addEventListener("pointerdown", e => {
        if (e.button != 0) {
          return;
        }
        e.preventDefault();
        dragging = true;
        sidebar.setAttribute("resizing", "true");
        // Keeps the drag going when the pointer runs ahead of the edge.
        try {
          handle.setPointerCapture(e.pointerId);
        } catch (ex) {}
      });
      handle.addEventListener("pointermove", e => {
        if (!dragging) {
          return;
        }
        const rect = sidebar.getBoundingClientRect();
        const width = document.dir == "rtl" ? rect.right - e.clientX : e.clientX - rect.left;
        root.style.setProperty("--hilal-sidebar-width", `${clamp(width)}px`);
      });
      const finish = e => {
        if (!dragging) {
          return;
        }
        dragging = false;
        try {
          handle.releasePointerCapture(e.pointerId);
        } catch (ex) {}
        sidebar.removeAttribute("resizing");
        Services.prefs.setIntPref(this.SIDEBAR_WIDTH_PREF, Math.round(sidebar.getBoundingClientRect().width));
      };
      handle.addEventListener("pointerup", finish);
      handle.addEventListener("pointercancel", finish);
      handle.addEventListener("dblclick", () => Services.prefs.clearUserPref(this.SIDEBAR_WIDTH_PREF));
    },

    // Firefox's bookmarks and history panels are separate documents; give
    // each one the browser's Material tokens and Hilal's panel styles.
    themeSidebarPanels() {
      const browser = document.getElementById("sidebar");
      if (!browser) {
        return;
      }
      const syncPanelTheme = () => {
        const doc = browser.contentDocument;
        const root = doc?.documentElement;
        if (!root) {
          return;
        }
        this.syncExternalDocTheme(root, window);
        const glassMode = document.documentElement.getAttribute("hilal-glass");
        if (glassMode) {
          root.setAttribute("hilal-glass", glassMode);
        } else {
          root.removeAttribute("hilal-glass");
        }
      };
      const apply = () => {
        const doc = browser.contentDocument;
        if (!doc?.documentElement) {
          return;
        }
        if (!doc.getElementById("hilal-panel-sheets")) {
          const marker = doc.createElementNS("http://www.w3.org/1999/xhtml", "meta");
          marker.id = "hilal-panel-sheets";
          doc.documentElement.prepend(marker);
          for (const href of [
            "chrome://browser/content/hilal/theme/tokens.css",
            "chrome://browser/content/hilal/theme/firefox.css",
            "chrome://browser/content/hilal/HilalPanelPages.css",
          ]) {
            const pi = doc.createProcessingInstruction(
              "xml-stylesheet",
              `href="${href}" type="text/css"`
            );
            doc.insertBefore(pi, doc.documentElement);
          }
          // The search field's native focus ring is inside its shadow DOM.
          browser.contentWindow?.customElements
            ?.whenDefined("moz-input-search")
            .then(async () => {
              const search = doc.getElementById("search-box");
              await search?.updateComplete;
              search?.shadowRoot?.querySelector("input")?.style.setProperty("outline", "none");
            });
        }
        syncPanelTheme();
      };
      browser.addEventListener("load", apply, true);
      const onAccent = subject => {
        if (subject == window) {
          syncPanelTheme();
        }
      };
      const onGlassPref = () => syncPanelTheme();
      Services.obs.addObserver(onAccent, "hilal-accent-changed");
      Services.prefs.addObserver("hilal.glass.mode", onGlassPref);
      window.addEventListener(
        "unload",
        () => {
          Services.obs.removeObserver(onAccent, "hilal-accent-changed");
          Services.prefs.removeObserver("hilal.glass.mode", onGlassPref);
        },
        { once: true }
      );
      apply();
    },

    updateFooterButtons() {
      const open = !document.getElementById("sidebar-box")?.hidden && SidebarController.currentID;
      for (const btn of document.querySelectorAll("#hilal-sidebar-footer .hilal-footer-btn")) {
        btn.hidden = !Services.prefs.getBoolPref(btn.dataset.pref, btn.dataset.default == "true");
      }
      document.getElementById("hilal-footer-bookmarks")?.toggleAttribute("checked", open == "viewBookmarksSidebar");
      document.getElementById("hilal-footer-history")?.toggleAttribute("checked", open == "viewHistorySidebar");
    },

    setTabMode(mode, persist = true) {
      this.placeTabMode(mode);
      if (persist && typeof Services !== "undefined") {
        try {
          Services.prefs.setStringPref("hilal.tabs.layoutMode", mode);
        } catch (e) {}
      }
      this.renderWorkspaces();
      this.renderTabs();
    },

    placeTabMode(mode) {
      this.tabMode = mode;
      document.documentElement.setAttribute("data-tab-mode", mode);
      const wsBar = document.getElementById("hilal-workspaces-bar");
      const sidebar = document.getElementById("hilal-sidebar");
      const topWsSlot = document.getElementById("hilal-topbar-workspaces-slot");
      const trafficLights = document.getElementById(
        "hilal-traffic-lights-spacer"
      );
      const topTrafficSlot = document.getElementById(
        "hilal-topbar-traffic-slot"
      );
      const hTrafficSlot = document.getElementById("hilal-htabs-traffic-slot");

      if (mode === "vertical") {
        // Vertical Only: Workspaces in sidebar, traffic lights in topbar
        if (wsBar && sidebar) {
          sidebar.insertBefore(wsBar, sidebar.firstChild);
        }
        if (trafficLights && topTrafficSlot) {
          topTrafficSlot.appendChild(trafficLights);
        }
      } else if (mode === "dual") {
        // Dual: pinned tabs and folders in the sidebar, the open tabs on top
        // with the workspaces
        if (wsBar && topWsSlot) {
          topWsSlot.appendChild(wsBar);
        }
        if (trafficLights && topTrafficSlot) {
          topTrafficSlot.appendChild(trafficLights);
        }
      } else if (mode === "horizontal") {
        // Horizontal (Chrome-style): Workspaces in topbar, traffic lights on top tab strip
        if (wsBar && topWsSlot) {
          topWsSlot.appendChild(wsBar);
        }
        if (trafficLights && hTrafficSlot) {
          hTrafficSlot.appendChild(trafficLights);
        }
      }

      this.placeToolbar();
      this.updateModeButton();
    },

    TOOLBAR_POSITION_PREF: "hilal.toolbar.position",

    // The sidebar layout (vertical tabs, hilal.toolbar.position "sidebar"): the top
    // bar moves into the top of the sidebar and the page gets the whole
    // window height. The toolbar's end area and the workspace switcher move
    // to the bottom of the sidebar. Containers move, not items, so
    // HilalToolbarLayout keeps placing items in them.
    placeToolbar() {
      const header = document.getElementById("hilal-header-shell");
      const sidebar = document.getElementById("hilal-sidebar");
      const browserEl = document.getElementById("browser");
      const topbar = document.getElementById("hilal-topbar");
      const endGroup = document.getElementById("hilal-top-right-group");
      const footer = document.getElementById("hilal-sidebar-footer");
      const wsBar = document.getElementById("hilal-workspaces-bar");
      if (!header || !sidebar || !browserEl || !topbar || !endGroup || !footer) {
        return;
      }
      const inSidebar =
        this.tabMode == "vertical" &&
        Services.prefs.getStringPref(this.TOOLBAR_POSITION_PREF, "top") == "sidebar";
      document.documentElement.toggleAttribute("hilal-sidebar-toolbar", inSidebar);
      if (inSidebar) {
        if (header.parentNode != sidebar) {
          sidebar.prepend(header);
        }
        if (endGroup.parentNode != footer) {
          footer.append(endGroup);
        }
        if (wsBar && wsBar.parentNode == sidebar && wsBar.nextElementSibling != footer) {
          sidebar.insertBefore(wsBar, footer);
        }
      } else {
        if (header.parentNode != browserEl.parentNode) {
          browserEl.parentNode.insertBefore(header, browserEl);
        }
        if (endGroup.parentNode != topbar) {
          topbar.append(endGroup);
        }
        if (this.tabMode == "vertical" && wsBar && wsBar.parentNode == sidebar) {
          sidebar.insertBefore(wsBar, sidebar.querySelector("#hilal-tabs-bar-header"));
        }
      }
      HilalCompactMode.placeTopbarEdge();
    },

    cycleTabMode() {
      const modes = ["vertical", "dual", "horizontal"];
      const nextIdx = (modes.indexOf(this.tabMode) + 1) % modes.length;
      this.setTabMode(modes[nextIdx]);
    },

    MODE_ICONS: {
      vertical: '<i aria-hidden="true">view_sidebar</i>',
      dual: '<i aria-hidden="true">splitscreen</i>',
      horizontal: '<i aria-hidden="true">tab</i>',
    },

    updateModeButton() {
      const btn = document.getElementById("hilal-layout-mode-btn");
      if (!btn) return;
      const mode = this.MODE_ICONS[this.tabMode] ? this.tabMode : "horizontal";
      btn.innerHTML = this.MODE_ICONS[mode];
      document.l10n.formatValue(`hilal-shell-layout-${mode}`).then(label => {
        if (label) {
          btn.title = label;
        }
      });
    },

    showModeContextMenu(anchor, event) {
      let menu = document.getElementById("hilal-mode-context-menu");
      if (!menu) {
        menu = document.createElement("div");
        menu.id = "hilal-mode-context-menu";
        menu.className =
          "beer menu vertical round medium-elevate active surface-container-high";
        document.body.appendChild(menu);

        const options = [
          {
            id: "vertical",
            label: "Vertical tabs in the sidebar",
            l10n: "hilal-shell-layout-vertical",
            icon: "view_sidebar",
          },
          {
            id: "dual",
            label: "Sidebar and tab strip",
            l10n: "hilal-shell-layout-dual",
            icon: "splitscreen",
          },
          {
            id: "horizontal",
            label: "Horizontal tabs",
            l10n: "hilal-shell-layout-horizontal",
            icon: "tab",
          },
        ];

        options.forEach(opt => {
          const item = document.createElement("button");
          item.className =
            "row wave round tiny-space transparent" +
            (opt.id === this.tabMode ? " secondary-container active" : "");
          item.dataset.mode = opt.id;
          item.innerHTML = `<i aria-hidden="true">${opt.icon}</i><span class="max" data-l10n-id="${opt.l10n}">${opt.label}</span>`;
          item.addEventListener("click", () => {
            this.setTabMode(opt.id);
            this.hideWithAnimation(menu);
          });
          menu.appendChild(item);
        });

        document.addEventListener("mousedown", e => {
          if (
            menu.style.display !== "none" &&
            !menu.contains(e.target) &&
            !anchor.contains(e.target)
          ) {
            this.hideWithAnimation(menu);
          }
        });
      }

      this.cancelHideAnimation(menu);
      menu.style.display = "flex";
      this.placePanel(menu, anchor);

      menu.querySelectorAll("button[data-mode]").forEach(el => {
        const isAct = el.dataset.mode === this.tabMode;
        el.classList.toggle("active", isAct);
        el.classList.toggle("secondary-container", isAct);
      });
    },

    // Material 3 Expressive Search & Autocomplete
    setupUrlSearchAndSuggestions() {
      const input = document.getElementById("hilal-url-input");
      const clearBtn = document.getElementById("hilal-url-clear-btn");
      const dropdown = document.getElementById("hilal-search-dropdown");
      const container = document.getElementById("hilal-url-container");
      if (!input || !dropdown) return;

      // Prefetch default search engine icon asynchronously
      try {
        const engine = searchModules.UrlbarSearchUtils.getDefaultEngine(PrivateBrowsingUtils.isWindowPrivate(window));
        if (engine?.getIconURL) {
          engine.getIconURL(32).then(icon => {
            if (icon) this._defaultEngineIcon = icon;
          }).catch(() => {});
        }
      } catch (e) {}

      const updateClearBtn = () => {
        if (clearBtn) {
          clearBtn.style.display =
            document.activeElement === input && input.value.trim().length > 0
              ? "inline-flex"
              : "none";
        }
      };

      input.addEventListener("input", () => {
        updateClearBtn();
        this.hideSuggestions();
        this._searchDebounceTimer = setTimeout(() => {
          this.fetchAndRenderSuggestions(input.value.trim());
        }, 120);
      });

      input.addEventListener("focus", () => {
        updateClearBtn();
        input.select();
        this.fetchAndRenderSuggestions("");
      });

      dropdown.addEventListener("mousedown", event => {
        if (event.button === 0) event.preventDefault();
      });
      input.addEventListener("blur", () => {
        this.hideSuggestions();
        setTimeout(() => {
          if (clearBtn && document.activeElement !== input) {
            clearBtn.style.display = "none";
          }
        }, 150);
      });

      input.addEventListener("keydown", e => {
        if (e.key === "Escape" && this._commandBar) {
          e.preventDefault();
          this.closeCommandBar();
          return;
        }
        if (dropdown.style.display === "flex" && this._suggestions.length > 0) {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            this._selectedSuggestionIndex =
              (this._selectedSuggestionIndex + 1) % this._suggestions.length;
            this.highlightSuggestion(this._selectedSuggestionIndex);
            return;
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            this._selectedSuggestionIndex =
              this._selectedSuggestionIndex <= 0
                ? this._suggestions.length - 1
                : this._selectedSuggestionIndex - 1;
            this.highlightSuggestion(this._selectedSuggestionIndex);
            return;
          }
          if (e.key === "Escape") {
            e.preventDefault();
            this.hideSuggestions();
            return;
          }
        }

        // With the suggestions closed, Escape undoes what was typed, as in
        // Firefox's address bar.
        if (e.key === "Escape") {
          e.preventDefault();
          this.hideSuggestions();
          input.value = window.gBrowser?.currentURI?.spec || "";
          this.syncUrl();
          input.select();
          return;
        }

        if (e.key === "Enter") {
          e.preventDefault();
          if (
            this._selectedSuggestionIndex >= 0 &&
            this._suggestions[this._selectedSuggestionIndex]
          ) {
            this.executeSuggestion(
              this._suggestions[this._selectedSuggestionIndex]
            );
          } else {
            this.navigate(input.value);
          }
          this.hideSuggestions();
          input.blur();
        }
      });

      document.addEventListener("mousedown", e => {
        if (!container.contains(e.target) && !dropdown.contains(e.target)) {
          this.hideSuggestions();
        }
      });
    },

    async fetchAndRenderSuggestions(query) {
      const dropdown = document.getElementById("hilal-search-dropdown");
      if (!dropdown) return;

      if (this._searchAbortController) {
        this._searchAbortController.abort();
      }
      const controller = new AbortController();
      this._searchAbortController = controller;
      const { signal } = controller;

      const items = [];
      const trimmed = (query || "").trim();
      let headerId = "hilal-shell-results";

      if (trimmed) {
        if (this._commandBar) {
          try {
            items.push(...(await this.matchCommandActions(trimmed)));
          } catch (e) {
            console.error("Hilal: could not list actions", e);
          }
        }

        // Bang query detection & shortcut hints
        const bangs = getHilalBangs();
        let bangResolved = null;
        if (bangs && (trimmed.startsWith("!") || trimmed.includes("!"))) {
          try {
            bangResolved = bangs.resolveQuery(trimmed, {
              fallbackToDuckDuckGo: true,
            });
            if (bangResolved && bangResolved.url) {
              const bangInfo = bangs._parseQuery(trimmed);
              const bangName = bangInfo?.rawBang || "bang";
              items.push({
                type: "bang",
                label: bangInfo?.query
                  ? `!${bangName}: ${bangInfo.query}`
                  : `!${bangName}`,
                sub: bangResolved.url,
                url: bangResolved.url,
              });
            } else if (trimmed.startsWith("!") && !trimmed.includes(" ")) {
              const prefix = trimmed.slice(1).toLowerCase();
              const bangsMap = bangs.getBangsMap();
              const matches = Object.entries(bangsMap)
                .filter(([trigger]) => !prefix || trigger.startsWith(prefix))
                .slice(0, 4);
              matches.forEach(([trigger, entry]) => {
                items.push({
                  type: "bang_hint",
                  label: `!${trigger}`,
                  sub: { id: "hilal-shell-search-with", args: { engine: trigger.toUpperCase() } },
                  fill: `!${trigger} `,
                  url: entry.home || entry.search,
                });
              });
            }
          } catch (e) {}
        }

        // 1. Direct Search Query Item (if not a resolved bang)
        if (!bangResolved || !bangResolved.url) {
          let engineName = "";
          try {
            engineName = searchModules.UrlbarSearchUtils.getDefaultEngine(PrivateBrowsingUtils.isWindowPrivate(window))?.name || "";
          } catch (e) {}
          items.push({
            type: "search",
            label: trimmed,
            sub: engineName
              ? { id: "hilal-shell-search-with", args: { engine: engineName } }
              : { id: "hilal-shell-search" },
            query: trimmed,
          });
        }

        // 2. Direct Website URL (if looks like URL or domain)
        if (
          (trimmed.includes(".") && !trimmed.includes(" ")) ||
          trimmed.startsWith("http://") ||
          trimmed.startsWith("https://")
        ) {
          const directUrl = trimmed.startsWith("http")
            ? trimmed
            : `https://${trimmed}`;
          items.push({
            type: "url",
            label: directUrl,
            sub: { id: "hilal-shell-visit-website" },
            url: directUrl,
          });
        }

        if (signal.aborted) return;
        // 3. Open Tabs matching query
        const matchingTabs = this.getMatchingOpenTabs(trimmed);
        matchingTabs.forEach(t => items.push(t));

        // 4. Places History from SQLite database, minus the pages already
        // offered as open tabs above.
        try {
          const openUrls = new Set(matchingTabs.map(t => t.sub));
          const placesHistory = await this.queryPlacesHistory(trimmed);
          placesHistory
            .filter(h => !openUrls.has(h.url))
            .forEach(h => items.push(h));
        } catch (e) {}

        if (signal.aborted) return;
        // 5. Live Search Suggestions (Google/Firefox suggestions API)
        try {
          const webSuggestions = await this.fetchLiveSearchSuggestions(
            trimmed,
            signal
          );
          webSuggestions.forEach(s => items.push(s));
        } catch (e) {}
      } else if (this._commandBar && Services.prefs.getBoolPref("browser.urlbar.suggest.openpage", true)) {
        // An empty search bar offers the tabs used last in this workspace.
        headerId = "hilal-shell-open-tabs";
        const recent = window.gBrowser.visibleTabs
          .filter(tab => !tab.selected && !tab.closing)
          .sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0))
          .slice(0, 5);
        for (const tab of recent) {
          items.push({
            type: "tab",
            label: tab.label,
            sub: tab.linkedBrowser?.currentURI?.spec || "",
            tab,
          });
        }
      }

      if (signal.aborted) return;
      this._suggestions = items;
      this._selectedSuggestionIndex =
        this._commandBar && items[0]?.type == "action" ? 0 : -1;

      if (items.length === 0) {
        this.hideSuggestions();
        return;
      }

      this.renderSuggestionsDropdown(items, headerId);
    },

    renderSuggestionsDropdown(items, headerId = "hilal-shell-results") {
      const dropdown = document.getElementById("hilal-search-dropdown");
      if (!dropdown) return;
      dropdown.replaceChildren();

      const header = document.createElement("div");
      header.className = "hilal-search-header";
      header.setAttribute("aria-hidden", "true");
      header.setAttribute("data-l10n-id", headerId);
      header.textContent = "Results";
      dropdown.appendChild(header);

      const list = document.createElement("div");
      list.className = "hilal-search-list";
      list.setAttribute("role", "presentation");

      items.forEach((item, index) => {
        const row = document.createElement("div");
        const isSelected = index === this._selectedSuggestionIndex;
        row.className = `hilal-search-item${isSelected ? " selected" : ""}`;
        row.dataset.index = index;
        row.id = `hilal-search-item-${index}`;
        row.setAttribute("role", "option");
        row.setAttribute("aria-selected", isSelected);

        // Icon container
        const iconDiv = document.createElement("div");
        iconDiv.className = "hilal-search-icon-slot";

        let favSrc = null;
        let iconName = "search";

        if (item.type === "search") {
          favSrc = this._defaultEngineIcon || null;
          iconName = "search";
        } else if (item.type === "suggestion") {
          iconName = "search";
        } else if (item.type === "tab") {
          favSrc = item.tab?.image || item.tab?.getAttribute("image");
          if (!favSrc && item.sub) {
            favSrc = `page-icon:${item.sub}`;
          }
          iconName = "tab";
        } else if (item.type === "url") {
          favSrc = item.url ? `page-icon:${item.url}` : null;
          iconName = "public";
        } else if (item.type === "history") {
          favSrc = item.url ? `page-icon:${item.url}` : null;
          iconName = "history";
        } else if (item.type === "bang" || item.type === "bang_hint") {
          favSrc = item.url ? `page-icon:${item.url}` : null;
          iconName = "bolt";
        } else if (item.type === "action") {
          iconName = item.icon || "play_arrow";
        }

        if (item.emoji) {
          const emoji = document.createElement("span");
          emoji.className = "hilal-search-emoji";
          emoji.textContent = item.emoji;
          iconDiv.appendChild(emoji);
        } else if (favSrc) {
          const img = document.createElement("img");
          img.className = "hilal-search-favicon";
          img.src = favSrc;
          img.onerror = () => {
            img.remove();
            iconDiv.innerHTML = `<i aria-hidden="true">${iconName}</i>`;
          };
          iconDiv.appendChild(img);
        } else {
          iconDiv.innerHTML = `<i aria-hidden="true">${iconName}</i>`;
        }
        row.appendChild(iconDiv);

        // Content
        const contentDiv = document.createElement("div");
        contentDiv.className = "hilal-search-item-text";

        const labelSpan = document.createElement("div");
        labelSpan.className = "hilal-search-item-label";
        labelSpan.textContent = item.label;
        contentDiv.appendChild(labelSpan);

        if (item.sub) {
          const subSpan = document.createElement("div");
          subSpan.className = "hilal-search-item-sub";
          if (typeof item.sub === "object") {
            document.l10n.setAttributes(subSpan, item.sub.id, item.sub.args);
          } else {
            subSpan.textContent = item.sub;
          }
          contentDiv.appendChild(subSpan);
        }

        row.appendChild(contentDiv);

        // Trailing Beer CSS chip or icon
        if (item.type === "tab") {
          const trail = document.createElement("span");
          trail.className = "hilal-search-chip";
          trail.setAttribute("data-l10n-id", "hilal-shell-switch-to-tab");
          trail.textContent = "Switch to tab";
          row.appendChild(trail);
        } else if (item.type === "bang") {
          const trail = document.createElement("span");
          trail.className = "hilal-search-chip";
          trail.setAttribute("data-l10n-id", "hilal-shell-bang");
          trail.textContent = "Bang";
          row.appendChild(trail);
        } else if (item.type === "bang_hint") {
          const trail = document.createElement("span");
          trail.className = "hilal-search-chip";
          trail.setAttribute("data-l10n-id", "hilal-shell-shortcut");
          trail.textContent = "Shortcut";
          row.appendChild(trail);
        } else if (item.type === "search" || item.type === "suggestion") {
          const trail = document.createElement("i");
          trail.className = "hilal-search-trail";
          trail.setAttribute("aria-hidden", "true");
          trail.textContent = "north_west";
          row.appendChild(trail);
        }

        // Only a pointer that moves picks a row. Results drawn under a
        // resting pointer keep the first one chosen; otherwise Enter would
        // open whatever happens to lie under the pointer.
        row.addEventListener("mousemove", e => {
          const last = this._suggestionPointer;
          this._suggestionPointer = { x: e.screenX, y: e.screenY };
          if (
            !last ||
            (last.x == e.screenX && last.y == e.screenY) ||
            this._selectedSuggestionIndex == index
          ) {
            return;
          }
          this._selectedSuggestionIndex = index;
          this.highlightSuggestion(index);
        });

        row.addEventListener("click", () => {
          this.executeSuggestion(item);
          this.hideSuggestions();
          const input = document.getElementById("hilal-url-input");
          if (input) input.blur();
        });

        list.appendChild(row);
      });

      dropdown.appendChild(list);
      this.cancelHideAnimation(dropdown);
      dropdown.style.display = "flex";
      this.setSuggestionsExpanded(true);
    },

    setSuggestionsExpanded(expanded) {
      const input = document.getElementById("hilal-url-input");
      if (!input) return;
      input.setAttribute("aria-expanded", expanded);
      const index = this._selectedSuggestionIndex;
      if (expanded && index >= 0) {
        input.setAttribute("aria-activedescendant", `hilal-search-item-${index}`);
      } else {
        input.removeAttribute("aria-activedescendant");
      }
    },

    highlightSuggestion(index) {
      const dropdown = document.getElementById("hilal-search-dropdown");
      if (!dropdown) return;
      const items = dropdown.querySelectorAll(".hilal-search-item");
      items.forEach((item, i) => {
        const isSel = i === index;
        item.classList.toggle("selected", isSel);
        item.setAttribute("aria-selected", isSel);
        if (isSel) {
          item.scrollIntoView({ block: "nearest" });
        }
      });
      this.setSuggestionsExpanded(true);
    },

    executeSuggestion(item) {
      if (!item) return;
      if (item.type === "action") {
        this.closeCommandBar();
        item.run();
      } else if (item.type === "tab" && item.tab) {
        this.closeCommandBar();
        window.gBrowser.selectedTab = item.tab;
      } else if (
        item.type === "url" ||
        item.type === "history" ||
        item.type === "bang"
      ) {
        this.navigate(item.url);
      } else if (item.type === "bang_hint") {
        const input = document.getElementById("hilal-url-input");
        if (input) {
          input.value = item.fill;
          input.focus();
          this.fetchAndRenderSuggestions(item.fill);
        }
      } else if (item.type === "search" || item.type === "suggestion") {
        this.navigate(item.query || item.label);
      }
    },

    hideSuggestions() {
      clearTimeout(this._searchDebounceTimer);
      this._searchAbortController?.abort();
      this._searchAbortController = null;
      const dropdown = document.getElementById("hilal-search-dropdown");
      if (dropdown) {
        this.hideWithAnimation(dropdown);
      }
      this._suggestions = [];
      this._selectedSuggestionIndex = -1;
      this.setSuggestionsExpanded(false);
    },

    getMatchingOpenTabs(query) {
      if (!window.gBrowser?.tabs || !Services.prefs.getBoolPref("browser.urlbar.suggest.openpage", true)) return [];
      const term = query.toLowerCase();
      const results = [];
      for (const tab of window.gBrowser.tabs) {
        if (
          tab.hidden ||
          tab.closing ||
          !tab.isConnected ||
          tab === window.gBrowser.selectedTab
        ) {
          continue;
        }
        const title = tab.label || tab.getAttribute("label") || "";
        const uri = tab.linkedBrowser?.currentURI?.spec || "";
        if (
          title.toLowerCase().includes(term) ||
          uri.toLowerCase().includes(term)
        ) {
          results.push({
            type: "tab",
            label: title,
            sub: uri,
            tab,
          });
          if (results.length >= 3) break;
        }
      }
      return results;
    },

    async queryPlacesHistory(query) {
      if (!Services.prefs.getBoolPref("browser.urlbar.suggest.history", true)) return [];
      try {
        const { PlacesUtils } = ChromeUtils.importESModule(
          "resource://gre/modules/PlacesUtils.sys.mjs"
        );
        const db = await PlacesUtils.promiseLargeCacheDBConnection();
        if (!db) return [];

        const results = [];
        const term = `%${query}%`;
        await db.executeCached(
          `SELECT url, title FROM moz_places 
           WHERE (url LIKE :term OR title LIKE :term) AND hidden = 0 
           ORDER BY frecency DESC LIMIT 4`,
          { term },
          (row, cancel) => {
            try {
              const url = row.getResultByName("url");
              const title = row.getResultByName("title") || url;
              results.push({
                type: "history",
                label: title,
                sub: url,
                url,
              });
              if (results.length >= 4) cancel();
            } catch (e) {}
          }
        );
        return results;
      } catch (e) {
        return [];
      }
    },

    async fetchLiveSearchSuggestions(query, signal) {
      // Every keystroke would go to the search provider, so honour the same
      // prefs and private-window rule as Firefox's address bar. Hilal's
      // privacy levels turn these prefs off.
      if (
        !Services.prefs.getBoolPref("browser.search.suggest.enabled", false) ||
        !Services.prefs.getBoolPref("browser.urlbar.suggest.searches", false) ||
        (PrivateBrowsingUtils.isWindowPrivate(window) &&
          !Services.prefs.getBoolPref("browser.search.suggest.enabled.private", false))
      ) {
        return [];
      }
      const isPrivate = PrivateBrowsingUtils.isWindowPrivate(window);
      const userContextId = window.gBrowser.selectedTab?.userContextId || 0;
      const context = new searchModules.UrlbarQueryContext({
        sapName: "urlbar", searchString: query, isPrivate, userContextId,
        maxResults: 4, allowAutofill: false,
      });
      context.tokens = searchModules.UrlbarTokenizer.tokenize(context);
      if (signal.aborted || !context.allowRemoteResults()) return [];
      const engine = searchModules.UrlbarSearchUtils.getDefaultEngine(isPrivate);
      if (!engine) return [];
      const controller = new searchModules.SearchSuggestionController();
      const stop = () => controller.stop();
      signal.addEventListener("abort", stop, { once: true });
      try {
        const result = await controller.fetch({
          searchString: query, inPrivateBrowsing: isPrivate, userContextId,
          engine, maxLocalResults: 0, maxRemoteResults: 4,
        });
        return (result?.remote || []).slice(0, 4).map(({ value }) => ({
          type: "suggestion", label: value, query: value,
          sub: { id: "hilal-shell-search-suggestion" },
        }));
      } finally {
        signal.removeEventListener("abort", stop);
      }
    },

    hookWorkspaces() {
      if (PrivateBrowsingUtils.isWindowPrivate(window)) return;
      const sync = () => {
        const manager = window.gHilalWorkspaces;
        if (!manager) return;

        if (!this._workspacesHooked) {
          this._workspacesHooked = true;

          const origSwitchTo = manager.switchTo.bind(manager);
          manager.switchTo = id => {
            origSwitchTo(id);
            this.renderWorkspaces();
            this.renderTabs();
          };

          const origCreate = manager.create.bind(manager);
          manager.create = (...args) => {
            origCreate(...args);
            this.renderWorkspaces();
            this.renderTabs();
          };

          if (manager.remove) {
            const origRemove = manager.remove.bind(manager);
            // remove() is async: render again once its tabs have moved, and
            // hand its promise on so callers can catch a failure.
            manager.remove = (...args) => {
              const done = Promise.resolve(origRemove(...args));
              this.renderWorkspaces();
              this.renderTabs();
              return done.finally(() => {
                this.renderWorkspaces();
                this.renderTabs();
              });
            };
          }

          if (manager.rename) {
            const origRename = manager.rename.bind(manager);
            manager.rename = (...args) => {
              origRename(...args);
              this.renderWorkspaces();
              this.renderTabs();
            };
          }

          const origApply = manager._apply.bind(manager);
          manager._apply = (...args) => {
            origApply(...args);
            this.renderTabs();
          };
        }

      };

      if (window.gHilalWorkspaces) {
        sync();
      } else {
        let attempts = 0;
        const interval = setInterval(() => {
          attempts++;
          if (window.gHilalWorkspaces) {
            clearInterval(interval);
            sync();
            this.renderWorkspaces();
            this.renderTabs();
          } else if (attempts > 30) {
            clearInterval(interval);
          }
        }, 100);
      }
    },

    // Read from the pref rather than the manager: pref observers run in no
    // fixed order, so the manager's copy may still be stale here.
    workspacesEnabled() {
      return Services.prefs.getBoolPref("hilal.workspaces.enabled", true);
    },

    PRIVATE_ACCENT: "#8000d7",

    // Switching workspaces slides the tab list in from the side of the
    // workspace it came from (direction 1: from the next one).
    slideTabList(direction) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      const offset = 28 * direction * (document.dir == "rtl" ? -1 : 1);
      for (const id of ["hilal-tab-list", "hilal-glass-pill-track", "hilal-tabs-label", "hilal-horizontal-tab-list"]) {
        document.getElementById(id)?.animate(
          [
            { transform: `translateX(${offset}px)`, opacity: 0 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 360, easing: "cubic-bezier(0.38, 1.21, 0.22, 1)" }
        );
      }
    },

    // The sidebar's list heading: the active workspace's name, or "Tabs"
    // when there are no workspaces.
    updateTabsHeading(workspace) {
      const label = document.getElementById("hilal-tabs-label");
      if (!label) {
        return;
      }
      if (workspace?.name) {
        label.removeAttribute("data-l10n-id");
        label.textContent = workspace.name;
      } else if (label.getAttribute("data-l10n-id") != "urlbar-search-mode-tabs") {
        document.l10n.setAttributes(label, "urlbar-search-mode-tabs");
      }
    },

    renderWorkspaces() {
      const wsBar = document.getElementById("hilal-workspaces-bar");
      if (!wsBar) return;
      wsBar.replaceChildren();
      if (
        PrivateBrowsingUtils.isWindowPrivate(window) ||
        !this.workspacesEnabled()
      ) {
        wsBar.hidden = true;
        this.updateTabsHeading(null);
        // The frame still needs its colors and light or dark: the deep
        // purple of private browsing, or the global accent.
        MaterialYouTheme.applyTheme(
          PrivateBrowsingUtils.isWindowPrivate(window) ? this.PRIVATE_ACCENT : undefined
        );
        return;
      }
      wsBar.hidden = false;

      const manager = window.gHilalWorkspaces;
      let workspaces = manager?._workspaces;

      if (
        (!workspaces || workspaces.length === 0) &&
        typeof Services !== "undefined"
      ) {
        try {
          const raw = Services.prefs.getStringPref(
            "hilal.workspaces.data",
            "[]"
          );
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            workspaces = parsed;
          }
        } catch (e) {}
      }

      if (!workspaces || workspaces.length === 0) {
        workspaces = [
          {
            id: "default",
            name: "Personal",
            emoji: "\u{1F4BC}",
            color: "blue",
          },
        ];
      }

      const activeId =
        manager?._activeId ||
        (typeof Services !== "undefined"
          ? Services.prefs.getStringPref(
              "hilal.workspaces.active",
              workspaces[0].id
            )
          : workspaces[0].id);

      const activeWs = workspaces.find(w => w.id === activeId) || workspaces[0];
      if (activeWs?.color) {
        MaterialYouTheme.applyTheme(activeWs.color);
      }
      this.updateTabsHeading(activeWs);
      const shownIndex = workspaces.indexOf(activeWs);
      const switched = !!this._shownWorkspace && this._shownWorkspace.id != activeWs.id;
      if (switched) {
        this.slideTabList(shownIndex > this._shownWorkspace.index ? 1 : -1);
      }
      this._shownWorkspace = { id: activeWs.id, index: shownIndex };

      // In horizontal Chrome mode, render a compact active workspace pill to prevent topbar overflow
      if (this.tabMode === "horizontal") {
        const pill = document.createElement("button");
        pill.className = "chip border round wave";
        pill.id = "hilal-ws-dropdown-pill";
        document.l10n.setAttributes(pill, "hilal-ws-pill", { name: activeWs.name || activeWs.id });
        // Names are typed by the user, so they go in as text, never markup.
        const pillEmoji = document.createElement("span");
        pillEmoji.textContent = activeWs.emoji || "\u{1F4C1}";
        const pillName = document.createElement("span");
        pillName.className = "max";
        pillName.textContent = activeWs.name || activeWs.id;
        const pillArrow = document.createElement("i");
        pillArrow.setAttribute("aria-hidden", "true");
        pillArrow.textContent = "arrow_drop_down";
        pill.append(pillEmoji, pillName, pillArrow);
        pill.addEventListener("click", e => {
          e.stopPropagation();
          this.showWorkspacesDropdown(pill, workspaces, activeId);
        });
        pill.addEventListener("contextmenu", e => {
          e.preventDefault();
          if (manager && typeof manager._showRenameDialog === "function") {
            manager._showRenameDialog(activeWs);
          }
        });
        wsBar.appendChild(pill);
        return;
      }

      workspaces.forEach(ws => {
        const isAct = ws.id === activeId;
        const chip = document.createElement("button");
        chip.className = `circle small ${isAct ? "primary active" : "secondary-container"} hilal-ws-chip`;
        // Its cookie turns into place only when the workspace was just picked.
        chip.classList.toggle("hilal-ws-arrived", isAct && switched);
        chip.textContent = ws.emoji || "\u{1F5C2}";
        document.l10n.setAttributes(chip, "hilal-ws-chip", { name: ws.name || ws.id });
        chip.setAttribute("aria-label", ws.name || ws.id);
        chip.setAttribute("aria-pressed", isAct);
        chip.dataset.workspaceId = ws.id;
        // Its emoji sits on its shape, tinted with its color.
        if (manager?.shapeOf) {
          const shape = manager.shapeOf(ws);
          chip.style.setProperty("--hilal-ws-shape", manager.shapeURL(shape));
          chip.style.setProperty("--hilal-ws-tilt", `${manager.shapeTilt(shape)}deg`);
          chip.style.setProperty("--hilal-ws-color", manager._colorValue(ws.color));
        }

        chip.addEventListener("click", () => {
          if (ws.color) {
            MaterialYouTheme.applyTheme(ws.color);
          }
          if (manager && typeof manager.switchTo === "function") {
            manager.switchTo(ws.id);
          } else if (typeof Services !== "undefined") {
            Services.prefs.setStringPref("hilal.workspaces.active", ws.id);
          }
          this.renderWorkspaces();
          this.renderTabs();
        });

        chip.addEventListener("contextmenu", e => {
          e.preventDefault();
          if (manager && typeof manager._showRenameDialog === "function") {
            manager._showRenameDialog(ws);
          }
        });

        wsBar.appendChild(chip);
      });

      const addWsBtn = document.createElement("button");
      addWsBtn.className = "circle small border hilal-ws-chip hilal-ws-add";
      addWsBtn.setAttribute("data-l10n-id", "hilal-toolbar-new-workspace");
      addWsBtn.title = "New Workspace";
      addWsBtn.innerHTML = '<i aria-hidden="true">add</i>';
      addWsBtn.addEventListener("click", () => {
        if (manager && typeof manager._showCreateDialog === "function") {
          manager._showCreateDialog();
        } else {
          const name = prompt(this.l10nSync("hilal-ws-dialog-new-title"));
          if (name) {
            if (manager && typeof manager.create === "function") {
              manager.create(name);
            } else if (typeof Services !== "undefined") {
              const newId = "ws-" + Date.now();
              workspaces.push({
                id: newId,
                name,
                emoji: "\u{1F4C1}",
                color: "purple",
                containerId: 0,
              });
              Services.prefs.setStringPref(
                "hilal.workspaces.data",
                JSON.stringify(workspaces)
              );
              Services.prefs.setStringPref("hilal.workspaces.active", newId);
            }
            this.renderWorkspaces();
            this.renderTabs();
          }
        }
      });
      wsBar.appendChild(addWsBtn);
    },

    showWorkspacesDropdown(anchor, workspaces, activeId) {
      let menu = document.getElementById("hilal-workspaces-dropdown-menu");
      if (menu) {
        if (menu.style.display !== "none" && !menu.hasAttribute("closing")) {
          this.hideWithAnimation(menu);
          return;
        }
        this.cancelHideAnimation(menu);
        menu.replaceChildren();
      } else {
        menu = document.createElement("div");
        menu.id = "hilal-workspaces-dropdown-menu";
        menu.className =
          "beer menu vertical round medium-elevate active surface-container-high";
        document.body.appendChild(menu);

        document.addEventListener("mousedown", e => {
          if (
            menu.style.display !== "none" &&
            !menu.contains(e.target) &&
            !anchor.contains(e.target)
          ) {
            this.hideWithAnimation(menu);
          }
        });
      }

      const manager = window.gHilalWorkspaces;

      // Header
      const header = document.createElement("label");
      header.className = "bold uppercase small-text opacity padding";
      header.setAttribute("data-l10n-id", "hilal-shell-workspaces");
      header.textContent = "Workspaces";
      menu.appendChild(header);

      workspaces.forEach(ws => {
        const item = document.createElement("button");
        const isActive = ws.id === activeId;
        item.className =
          "row wave round tiny-space transparent" +
          (isActive ? " secondary-container active" : "");
        const emoji = document.createElement("span");
        emoji.className = "small";
        emoji.textContent = ws.emoji || "\u{1F4C1}";
        const name = document.createElement("span");
        name.className = "max";
        name.textContent = ws.name || ws.id;
        item.append(emoji, name);
        if (isActive) {
          const check = document.createElement("i");
          check.setAttribute("aria-hidden", "true");
          check.textContent = "check";
          item.append(check);
          item.setAttribute("aria-current", "true");
        }

        item.addEventListener("click", () => {
          if (ws.color) {
            MaterialYouTheme.applyTheme(ws.color);
          }
          if (manager && typeof manager.switchTo === "function") {
            manager.switchTo(ws.id);
          } else if (typeof Services !== "undefined") {
            Services.prefs.setStringPref("hilal.workspaces.active", ws.id);
          }
          this.hideWithAnimation(menu);
          this.renderWorkspaces();
          this.renderTabs();
        });

        item.addEventListener("contextmenu", e => {
          e.preventDefault();
          this.hideWithAnimation(menu);
          if (manager && typeof manager._showRenameDialog === "function") {
            manager._showRenameDialog(ws);
          }
        });

        menu.appendChild(item);
      });

      const sep = document.createElement("hr");
      menu.appendChild(sep);

      const addBtn = document.createElement("button");
      addBtn.className = "row wave round tiny-space transparent";
      addBtn.innerHTML = `
        <i aria-hidden="true">add</i>
        <span class="max" data-l10n-id="hilal-shell-new-workspace"></span>
      `;
      addBtn.addEventListener("click", () => {
        this.hideWithAnimation(menu);
        if (manager && typeof manager._showCreateDialog === "function") {
          manager._showCreateDialog();
        } else {
          const name = prompt(this.l10nSync("hilal-ws-dialog-new-title"));
          if (name) {
            if (manager && typeof manager.create === "function") {
              manager.create(name);
            } else if (typeof Services !== "undefined") {
              const newId = "ws-" + Date.now();
              workspaces.push({
                id: newId,
                name,
                emoji: "\u{1F4C1}",
                color: "purple",
                containerId: 0,
              });
              Services.prefs.setStringPref(
                "hilal.workspaces.data",
                JSON.stringify(workspaces)
              );
              Services.prefs.setStringPref("hilal.workspaces.active", newId);
            }
            this.renderWorkspaces();
            this.renderTabs();
          }
        }
      });
      menu.appendChild(addBtn);

      menu.style.display = "flex";
      this.placePanel(menu, anchor, { align: "start" });
    },

    get boostsManager() {
      return ChromeUtils.importESModule(
        "moz-src:///browser/components/hilal/boosts/HilalBoostsManager.sys.mjs"
      ).gHilalBoostsManager;
    },

    // Shows the Boost button only where Boosts can run and marks it while
    // one of the site's Boosts is on.
    updateBoostButton() {
      const button = document.getElementById("hilal-url-boost-btn");
      if (!button) {
        return;
      }
      const uri = window.gBrowser.currentURI;
      let canBoost = false;
      let active = false;
      try {
        const manager = this.boostsManager;
        canBoost =
          Services.prefs.getBoolPref("hilal.boosts.enabled", true) &&
          manager.canBoostSite(uri);
        active = canBoost && !!manager.getActiveBoostId(uri.host);
      } catch (e) {}
      button.hidden = !canBoost;
      button.classList.toggle("hilal-boost-active", active);
    },

    openBoostsMenu(anchor) {
      const existing = document.getElementById("hilal-boosts-menu");
      if (existing) {
        if (existing.hasAttribute("closing")) {
          existing.remove();
        } else {
          this.closeWithAnimation(existing);
          return;
        }
      }
      const manager = this.boostsManager;
      const uri = window.gBrowser.currentURI;
      if (!manager.canBoostSite(uri)) {
        return;
      }
      const domain = uri.host;
      const boosts = (manager.loadBoostsFromStore(domain) || []).filter(
        boost => boost.boostEntry.boostData.changeWasMade
      );
      const openEditor = boost => {
        manager.openBoostWindow(window, boost, uri);
      };
      if (!boosts.length) {
        openEditor(manager.createNewBoost(domain));
        return;
      }

      const menu = document.createElement("div");
      menu.id = "hilal-boosts-menu";
      menu.setAttribute("role", "dialog");

      // The site the boosts are for, under a bolt on a cookie.
      const header = document.createElement("div");
      header.className = "hbm-header";
      const badge = document.createElement("span");
      badge.className = "hbm-badge";
      badge.innerHTML = '<i aria-hidden="true">bolt</i>';
      const heading = document.createElement("div");
      heading.className = "hbm-heading";
      const title = document.createElement("span");
      title.className = "hbm-title";
      title.setAttribute("data-l10n-id", "hilal-site-data-boosts");
      title.textContent = "Boosts";
      const site = document.createElement("span");
      site.className = "hbm-site";
      site.textContent = domain.replace(/^www\./, "");
      heading.append(title, site);
      header.append(badge, heading);
      menu.appendChild(header);

      // Each boost a segment: its color, its name, a switch and an editor.
      const list = document.createElement("div");
      list.className = "hbm-list";
      const activeId = manager.getActiveBoostId(domain);
      for (const boost of boosts) {
        const data = boost.boostEntry.boostData;
        const on = boost.id == activeId;
        const row = document.createElement("div");
        row.className = "hilal-boosts-menu-row";
        row.toggleAttribute("active", on);
        const toggle = document.createElement("button");
        toggle.className = "hbm-toggle";
        toggle.setAttribute("role", "switch");
        toggle.setAttribute("aria-checked", on);
        toggle.toggleAttribute("aria-pressed", on);
        const dot = document.createElement("span");
        dot.className = "hbm-dot";
        if (data.enableColorBoost) {
          dot.style.setProperty("--hbm-dot", `hsl(${Math.round(data.dotAngleDeg || 0)}deg 75% 58%)`);
        }
        const name = document.createElement("span");
        name.className = "hbm-name";
        name.textContent = data.boostName || domain;
        toggle.append(dot, name);
        if (data.nightOnly) {
          const night = document.createElement("i");
          night.className = "hilal-boosts-night-badge";
          night.setAttribute("data-l10n-id", "hilal-boosts-night-only-badge");
          night.textContent = "dark_mode";
          toggle.append(night);
        }
        const knob = document.createElement("span");
        knob.className = "hbm-switch";
        knob.setAttribute("aria-hidden", "true");
        toggle.append(knob);
        toggle.addEventListener("click", () => {
          manager.toggleBoostActiveForDomain(domain, boost.id);
          dismiss();
          this.updateBoostButton();
        });
        const edit = document.createElement("button");
        edit.className = "hbm-edit";
        edit.setAttribute("data-l10n-id", "hilal-boosts-edit");
        edit.innerHTML = '<i aria-hidden="true">edit</i>';
        edit.addEventListener("click", () => {
          dismiss();
          openEditor(manager.loadBoostFromStore(domain, boost.id));
        });
        row.append(toggle, edit);
        list.appendChild(row);
      }
      menu.appendChild(list);

      const create = document.createElement("button");
      create.className = "hbm-create";
      create.innerHTML = '<i aria-hidden="true">add</i><span data-l10n-id="hilal-boosts-new">New Boost</span>';
      create.addEventListener("click", () => {
        dismiss();
        openEditor(manager.createNewBoost(domain));
      });
      menu.appendChild(create);

      menu.style.display = "flex";
      document.body.appendChild(menu);
      this.placePanel(menu, anchor);

      const dismiss = () => {
        document.removeEventListener("mousedown", onDocClick, true);
        document.removeEventListener("keydown", onKey, true);
        this.closeWithAnimation(menu);
      };
      const onDocClick = e => {
        if (!menu.contains(e.target) && !anchor.contains(e.target)) {
          dismiss();
        }
      };
      const onKey = e => {
        if (e.key == "Escape") {
          e.preventDefault();
          dismiss();
        }
      };
      const controller = new AbortController();
      menu._dismissEvents = controller;
      setTimeout(() => {
        const options = { capture: true, signal: controller.signal };
        document.addEventListener("mousedown", onDocClick, options);
        document.addEventListener("keydown", onKey, options);
      }, 0);
    },

    // Opening a shared Boost link offers the Boost instead of showing the
    // share page, then takes the user to the site it was made for.
    async maybeReceiveSharedBoost(webProgress, location) {
      if (!webProgress || !location) {
        return;
      }
      const { HilalShareClient } = ChromeUtils.importESModule(
        "moz-src:///browser/components/hilal/boosts/HilalShareClient.sys.mjs"
      );
      const share = HilalShareClient.parseShareUrl(location.spec);
      if (!share) {
        return;
      }
      const browser = webProgress.browsingContext?.top?.embedderElement;
      let preview;
      try {
        preview = await HilalShareClient.fetchSharePreview(share);
      } catch (e) {
        console.error("Hilal Boosts: could not load a shared Boost", e);
        this.showToast("hilal-boost-receive-error-toast");
        return;
      }
      const manager = this.boostsManager;
      if (!manager.isValidSharedDomain(preview.doc.shared.domain)) {
        this.showToast("hilal-boost-receive-error-toast");
        return;
      }
      const tab = browser && window.gBrowser.getTabForBrowser(browser);
      if (tab && window.gBrowser.tabs.length > 1) {
        window.gBrowser.removeTab(tab, { skipSessionStore: true });
      }
      manager.receiveBoost(window, preview.doc.shared, preview.name);
    },

    // Firefox's customize mode edits #navigator-toolbox, which the shell
    // hides. Its menu items, cmd_CustomizeToolbars and popup windows all go
    // through gCustomizeMode.enter(), so open the shell's own editor instead.
    routeCustomizeMode() {
      if (typeof gCustomizeMode == "undefined" || gCustomizeMode._hilalRouted) {
        return;
      }
      gCustomizeMode._hilalRouted = true;
      gCustomizeMode.enter = () => HilalToolbarLayout.openEditor();
    },

    // Short message above the bottom of the window, used by Boosts.
    showToast(l10nId, l10nArgs) {
      let toast = document.getElementById("hilal-toast");
      if (!toast) {
        toast = document.createElement("div");
        toast.id = "hilal-toast";
        toast.className = "beer";
        toast.setAttribute("role", "status");
        document.body.appendChild(toast);
      }
      document.l10n.setAttributes(toast, l10nId, l10nArgs);
      toast.classList.remove("visible");
      // Restarts the transition when a toast is already showing.
      void toast.offsetWidth;
      toast.classList.add("visible");
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => toast.classList.remove("visible"), 2600);
    },

    // The palette button in the address bar: accent color, colors from
    // websites and automatic boosts, as one Material 3 Expressive panel.
    openThemePicker(anchor) {
      const existing = document.getElementById("hilal-color-panel");
      if (existing) {
        if (existing.hasAttribute("closing")) {
          existing.remove();
        } else {
          this.closeWithAnimation(existing);
          return;
        }
      }
      const html = (tag, attrs = {}, ...children) => {
        const el = document.createElementNS("http://www.w3.org/1999/xhtml", tag);
        // Icons are Material Symbols ligatures; their text is not a label.
        if (tag == "i") {
          el.setAttribute("aria-hidden", "true");
        }
        for (const [k, v] of Object.entries(attrs)) {
          if (k == "l10n") {
            document.l10n.setAttributes(el, v);
          } else if (k.startsWith("on")) {
            el.addEventListener(k.slice(2), v);
          } else if (v !== false && v != null) {
            el.setAttribute(k, v === true ? "" : v);
          }
        }
        el.append(...children);
        return el;
      };
      const prefs = Services.prefs;
      const host = (() => {
        try {
          const uri = gBrowser.selectedBrowser.currentURI;
          return uri.schemeIs("http") || uri.schemeIs("https") ? uri.host.replace(/^www\./, "") : "";
        } catch (e) {
          return "";
        }
      })();
      const excludedList = () =>
        prefs.getStringPref("hilal.boosts.auto.excluded", "").split(",").map(d => d.trim()).filter(Boolean);

      const switchRow = (icon, titleId, descId, descArgs, checked, onChange) => {
        const input = html("input", {
          type: "checkbox",
          role: "switch",
          class: "hcp-switch",
          checked,
          onchange: e => onChange(e.target.checked),
        });
        return html(
          "label",
          { class: "hcp-row" },
          html("i", { class: "hcp-row-icon" }, icon),
          html(
            "span",
            { class: "hcp-row-text" },
            html("span", { class: "hcp-row-title", l10n: titleId }),
            descId ? html("span", { class: "hcp-row-desc", l10n: descArgs ? { id: descId, args: descArgs } : descId }) : ""
          ),
          input
        );
      };

      // Accent color
      const swatches = html("div", { class: "hcp-swatches hcp-accents", role: "radiogroup" });
      const markSwatch = value => {
        const id = HilalPalette.find(value)?.id;
        for (const b of swatches.querySelectorAll(".hcp-swatch")) {
          b.setAttribute("aria-checked", b.dataset.color == id);
        }
      };
      const currentColor = MaterialYouTheme.getBaseColor();
      const customColor = html("input", {
        type: "color",
        class: "hcp-custom-color",
        value: HilalPalette.hexOf(currentColor),
        l10n: "hilal-color-custom",
        oninput: e => {
          this.setWorkspaceAccent(HilalPalette.find(e.target.value)?.id || e.target.value);
          markSwatch(e.target.value);
        },
      });
      for (const { id, hex } of HilalPalette.choices) {
        const swatch = html(
          "button",
          {
            class: "hcp-swatch",
            role: "radio",
            "data-color": id,
            style: `--hcp-swatch: ${hex}`,
            onclick: () => {
              this.setWorkspaceAccent(id);
              markSwatch(id);
              customColor.value = hex;
            },
          },
          html("i", {}, "check")
        );
        document.l10n.setAttributes(swatch, "hilal-color-choice", HilalPalette.l10nArgs(id));
        swatches.append(swatch);
      }
      markSwatch(currentColor);
      const pageColorDot = html("span", { class: "hcp-dot" });
      const pageColorNote = html(
        "p",
        { class: "hcp-note", hidden: !MaterialYouTheme._siteColor },
        pageColorDot,
        html("span", { l10n: "hilal-color-panel-page-color" })
      );
      const syncPageColorNote = () => {
        const c = MaterialYouTheme._siteColor;
        pageColorNote.hidden = !c;
        if (c) {
          pageColorDot.style.background = c;
        }
      };
      syncPageColorNote();
      const accentCard = html(
        "section",
        { class: "hcp-card" },
        html(
          "div",
          { class: "hcp-heading" },
          html("h3", { class: "hcp-title", l10n: "hilal-color-panel-accent" }),
          customColor
        ),
        swatches,
        pageColorNote
      );

      // Colors from websites
      const siteCard = html(
        "section",
        { class: "hcp-card" },
        switchRow(
          "travel_explore",
          "hilal-color-panel-follow-site",
          "hilal-color-panel-follow-site-desc",
          null,
          prefs.getBoolPref("hilal.theme.followSite", false),
          on => {
            prefs.setBoolPref("hilal.theme.followSite", on);
            syncPageColorNote();
          }
        )
      );

      // Automatic boosts
      const mode = prefs.getStringPref("hilal.boosts.auto.mode", "off");
      const segmented = html("div", { class: "hcp-segmented", role: "radiogroup" });
      for (const value of ["off", "compatible", "all"]) {
        segmented.append(
          html(
            "button",
            {
              class: "hcp-segment",
              role: "radio",
              "aria-checked": value == mode ? "true" : "false",
              onclick: () => {
                prefs.setStringPref("hilal.boosts.auto.mode", value);
                for (const b of segmented.children) {
                  b.setAttribute("aria-checked", b.dataset.value == value);
                }
                boostRows.hidden = value == "off";
              },
              "data-value": value,
            },
            html("i", {}, "check"),
            html("span", { l10n: `hilal-auto-boost-${value}` })
          )
        );
      }
      const boostRows = html(
        "div",
        { class: "hcp-rows", hidden: mode == "off" },
        host
          ? switchRow(
              "web",
              "hilal-color-panel-this-site",
              "hilal-color-panel-this-site-desc",
              { host },
              !excludedList().includes(host),
              on => {
                const list = excludedList().filter(d => d != host);
                if (!on) {
                  list.push(host);
                }
                prefs.setStringPref("hilal.boosts.auto.excluded", list.join(","));
              }
            )
          : "",
        switchRow(
          "dark_mode",
          "hilal-auto-boost-darken-title",
          null,
          null,
          prefs.getBoolPref("hilal.boosts.auto.darken", true),
          on => prefs.setBoolPref("hilal.boosts.auto.darken", on)
        )
      );
      const boostCard = html(
        "section",
        { class: "hcp-card" },
        html("h3", { class: "hcp-title", l10n: "hilal-auto-boost-title" }),
        segmented,
        boostRows
      );

      const panel = html(
        "div",
        { id: "hilal-color-panel", role: "dialog" },
        accentCard,
        window.gHilalGlass?.buildPanelCard() || "",
        siteCard,
        boostCard
      );
      document.documentElement.appendChild(panel);
      this.placePanel(panel, anchor, { gap: 8, align: "center" });

      const close = e => {
        if (e.type == "keydown" ? e.key == "Escape" : !panel.contains(e.target) && !anchor.contains(e.target)) {
          this.closeWithAnimation(panel);
          document.removeEventListener("mousedown", close, true);
          document.removeEventListener("keydown", close, true);
        }
      };
      const controller = new AbortController();
      panel._dismissEvents = controller;
      setTimeout(() => {
        const options = { capture: true, signal: controller.signal };
        document.addEventListener("mousedown", close, options);
        document.addEventListener("keydown", close, options);
      }, 0);
    },

    // Recently closed tabs of this window and closed windows. A tab opens
    // again in the workspace it was closed in, which becomes the current one.
    openClosedTabs(anchor) {
      const existing = document.getElementById("hilal-closed-panel");
      if (existing) {
        if (existing.hasAttribute("closing")) {
          existing.remove();
        } else {
          this.closeWithAnimation(existing);
          return;
        }
      }
      const html = (tag, attrs = {}, ...children) => {
        const el = document.createElementNS("http://www.w3.org/1999/xhtml", tag);
        if (tag == "i") {
          el.setAttribute("aria-hidden", "true");
        }
        for (const [k, v] of Object.entries(attrs)) {
          if (k == "l10n") {
            document.l10n.setAttributes(el, v.id ?? v, v.args);
          } else if (k.startsWith("on")) {
            el.addEventListener(k.slice(2), v);
          } else if (v !== false && v != null) {
            el.setAttribute(k, v === true ? "" : v);
          }
        }
        el.append(...children);
        return el;
      };
      const manager = window.gHilalWorkspaces;
      const workspaceOf = data => {
        const id = data.state?.extData?.hilalWorkspace;
        return id ? manager?._getWorkspaceById?.(id) : null;
      };
      const urlOf = data => {
        const entries = data.state?.entries ?? [];
        return entries[(data.state?.index ?? entries.length) - 1]?.url ?? "";
      };
      const ago = closedAt => {
        const minutes = Math.round((Date.now() - closedAt) / 60000);
        if (minutes < 1) {
          return { id: "hilal-closed-tabs-now" };
        }
        if (minutes < 60) {
          return { id: "hilal-closed-tabs-minutes", args: { minutes } };
        }
        const hours = Math.round(minutes / 60);
        if (hours < 24) {
          return { id: "hilal-closed-tabs-hours", args: { hours } };
        }
        return { id: "hilal-closed-tabs-days", args: { days: Math.round(hours / 24) } };
      };

      let panel;
      const close = () => this.closeWithAnimation(panel);
      const reopenTab = async index => {
        close();
        const tab = SessionStore.undoCloseTab(window, index);
        if (!tab) {
          return;
        }
        await new Promise(resolve => {
          tab.addEventListener("SSTabRestored", resolve, { once: true });
          setTimeout(resolve, 1500);
        });
        const id = manager?._getTabWorkspace?.(tab);
        if (id && id != manager._activeId) {
          manager.switchTo(id);
        }
        gBrowser.selectedTab = tab;
      };

      const list = html("div", { class: "hcl-list", role: "list" });
      const search = html("input", {
        type: "search",
        class: "hcl-search",
        l10n: "hilal-closed-tabs-search",
      });
      const render = () => {
        const query = search.value.trim().toLowerCase();
        list.replaceChildren();
        const tabs = SessionStore.getClosedTabDataForWindow(window);
        tabs.forEach((data, index) => {
          const url = urlOf(data);
          if (query && !`${data.title} ${url}`.toLowerCase().includes(query)) {
            return;
          }
          const workspace = workspaceOf(data);
          let host = "";
          try {
            host = new URL(url).host.replace(/^www\./, "");
          } catch (e) {}
          list.append(
            html(
              "button",
              { class: "hcl-row", role: "listitem", title: url, onclick: () => reopenTab(index) },
              data.image
                ? html("img", { class: "hcl-icon", src: data.image, alt: "" })
                : html("i", { class: "hcl-icon" }, "public"),
              html(
                "span",
                { class: "hcl-text" },
                html("span", { class: "hcl-title" }, data.title || url),
                html(
                  "span",
                  { class: "hcl-meta" },
                  workspace ? html("span", { class: "hcl-workspace" }, `${workspace.emoji ?? ""} ${workspace.name ?? ""}`.trim()) : "",
                  host ? html("span", {}, host) : "",
                  html("span", { l10n: ago(data.closedAt) })
                )
              )
            )
          );
        });
        if (!query) {
          SessionStore.getClosedWindowData().forEach((data, index) => {
            list.append(
              html(
                "button",
                {
                  class: "hcl-row",
                  role: "listitem",
                  onclick: () => {
                    close();
                    SessionStore.undoCloseWindow(index);
                  },
                },
                html("i", { class: "hcl-icon" }, "select_window"),
                html(
                  "span",
                  { class: "hcl-text" },
                  html("span", { class: "hcl-title" }, data.title || ""),
                  html(
                    "span",
                    { class: "hcl-meta" },
                    html("span", { l10n: { id: "hilal-closed-tabs-window", args: { tabs: data.tabs?.length ?? 0 } } }),
                    html("span", { l10n: ago(data.closedAt) })
                  )
                )
              )
            );
          });
        }
        if (!list.childElementCount) {
          list.append(html("p", { class: "hcl-empty", l10n: query ? "hilal-closed-tabs-no-match" : "hilal-closed-tabs-empty" }));
        }
      };
      search.addEventListener("input", render);

      panel = html(
        "div",
        { id: "hilal-closed-panel", role: "dialog" },
        html("h3", { class: "hcl-heading", l10n: "hilal-closed-tabs-title" }),
        search,
        list
      );
      render();
      document.documentElement.appendChild(panel);
      this.placePanel(panel, anchor, { gap: 8, align: "start" });
      search.focus();

      const dismiss = e => {
        if (e.type == "keydown" ? e.key == "Escape" : !panel.contains(e.target) && !anchor.contains(e.target)) {
          close();
          controller.abort();
        }
      };
      const controller = new AbortController();
      panel._dismissEvents = controller;
      setTimeout(() => {
        const options = { capture: true, signal: controller.signal };
        document.addEventListener("mousedown", dismiss, options);
        document.addEventListener("keydown", dismiss, options);
      }, 0);
    },

    // Hilal's own main menu, built like the color panel. Every item runs the
    // same Firefox command the stock app menu does, and the labels come from
    // Firefox's own strings, so they are already translated.
    async openAppMenu(anchor) {
      const existing = document.getElementById("hilal-app-menu");
      if (existing) {
        if (existing.hasAttribute("closing")) {
          existing.remove();
        } else {
          this.closeWithAnimation(existing);
          return;
        }
      }
      const html = (tag, attrs = {}, ...children) => {
        const el = document.createElementNS("http://www.w3.org/1999/xhtml", tag);
        // Icons are Material Symbols ligatures; their text is not a label.
        if (tag == "i") {
          el.setAttribute("aria-hidden", "true");
        }
        for (const [k, v] of Object.entries(attrs)) {
          if (k.startsWith("on")) {
            el.addEventListener(k.slice(2), v);
          } else if (v !== false && v != null) {
            el.setAttribute(k, v === true ? "" : v);
          }
        }
        el.append(...children);
        return el;
      };
      const ids = [
        "appmenuitem-new-tab", "appmenuitem-new-window", "appmenuitem-new-private-window",
        "library-bookmarks-menu", "appmenuitem-history", "appmenuitem-downloads",
        "appmenuitem-passwords", "appmenuitem-extensions-and-themes", "appmenuitem-print",
        "appmenuitem-save-page", "appmenuitem-find-in-page", "appmenuitem-translate",
        "appmenuitem-zoom", "appmenuitem-settings", "appmenuitem-more-tools", "appmenuitem-help",
        "appmenuitem-fullscreen", "appmenuitem-zoom-enlarge", "appmenuitem-zoom-reduce",
        "appmenu-customizetoolbar", "appmenu-about", "appmenu-help-more-troubleshooting-info",
        "appmenuitem-exit2", "hilal-app-menu-devtools", "hilal-app-menu-task-manager",
        "hilal-app-menu-help", "hilal-app-menu-report", "hilal-toolbar-back",
      ];
      const messages = await document.l10n.formatMessages(ids);
      const text = {};
      ids.forEach((id, i) => {
        const m = messages[i];
        text[id] = m?.value || m?.attributes?.find(a => ["label", "value", "title"].includes(a.name))?.value || "";
      });
      const fallback = {
        "library-bookmarks-menu": "Bookmarks",
        "appmenuitem-save-page": "Save Page As…",
        "appmenu-help-more-troubleshooting-info": "Troubleshooting Information",
      };
      const t = id => text[id] || fallback[id] || id;
      const shortcut = keyId => {
        const key = document.getElementById(keyId);
        try {
          return key ? ShortcutUtils.prettifyShortcut(key) : "";
        } catch (e) {
          return "";
        }
      };
      const command = id => () => document.getElementById(id)?.doCommand();

      const close = () => {
        document.removeEventListener("mousedown", onOutside, true);
        document.removeEventListener("keydown", onKey, true);
        this.closeWithAnimation(menu);
      };
      const row = ({ icon, label, key, onClick, sub, disabled }) =>
        html(
          "button",
          {
            class: "ham-row",
            role: "menuitem",
            disabled,
            onclick: () => {
              if (sub) {
                showPage(sub());
              } else {
                close();
                onClick();
              }
            },
          },
          html("i", { class: "ham-icon" }, icon),
          html("span", { class: "ham-label" }, label),
          key ? html("span", { class: "ham-key" }, key) : "",
          sub ? html("i", { class: "ham-chevron" }, "chevron_right") : ""
        );
      const group = (...rows) => html("div", { class: "ham-group", role: "group" }, ...rows.filter(Boolean));

      const zoomValue = html("button", {
        class: "ham-zoom-value",
        onclick: () => {
          FullZoom.reset();
          updateZoom();
        },
      });
      const updateZoom = () => {
        zoomValue.textContent = `${Math.round(ZoomManager.zoom * 100)}%`;
      };
      updateZoom();
      const zoomRow = html(
        "div",
        { class: "ham-row ham-zoom" },
        html("i", { class: "ham-icon" }, "zoom_in"),
        html("span", { class: "ham-label" }, t("appmenuitem-zoom")),
        html("button", { class: "ham-icon-button", title: t("appmenuitem-zoom-reduce"), onclick: () => { FullZoom.reduce(); updateZoom(); } }, html("i", {}, "remove")),
        zoomValue,
        html("button", { class: "ham-icon-button", title: t("appmenuitem-zoom-enlarge"), onclick: () => { FullZoom.enlarge(); updateZoom(); } }, html("i", {}, "add")),
        html("button", { class: "ham-icon-button", title: t("appmenuitem-fullscreen"), onclick: () => { close(); BrowserCommands.fullScreen(); } }, html("i", {}, "fullscreen"))
      );

      const mainPage = () =>
        html(
          "div",
          { class: "ham-page" },
          group(
            row({ icon: "tab", label: t("appmenuitem-new-tab"), key: shortcut("key_newNavigatorTab"), onClick: command("cmd_newNavigatorTab") }),
            row({ icon: "open_in_new", label: t("appmenuitem-new-window"), key: shortcut("key_newNavigator"), onClick: command("cmd_newNavigator") }),
            row({ icon: "domino_mask", label: t("appmenuitem-new-private-window"), key: shortcut("key_privatebrowsing"), onClick: command("Tools:PrivateBrowsing") })
          ),
          group(
            row({ icon: "bookmarks", label: t("library-bookmarks-menu"), onClick: () => SidebarController.show("viewBookmarksSidebar") }),
            row({ icon: "history", label: t("appmenuitem-history"), onClick: () => SidebarController.show("viewHistorySidebar") }),
            row({ icon: "download", label: t("appmenuitem-downloads"), key: shortcut("key_openDownloads"), onClick: command("Tools:Downloads") }),
            row({ icon: "key", label: t("appmenuitem-passwords"), onClick: () => LoginHelper.openPasswordManager(window, { entryPoint: "mainmenu" }) }),
            row({ icon: "extension", label: t("appmenuitem-extensions-and-themes"), key: shortcut("key_openAddons"), onClick: command("Tools:Addons") })
          ),
          group(
            row({ icon: "print", label: t("appmenuitem-print"), key: shortcut("printKb"), onClick: command("cmd_print") }),
            row({ icon: "save", label: t("appmenuitem-save-page"), key: shortcut("key_savePage"), onClick: command("Browser:SavePage") }),
            row({ icon: "search", label: t("appmenuitem-find-in-page"), key: shortcut("key_find"), onClick: command("cmd_find") }),
            row({ icon: "translate", label: t("appmenuitem-translate"), onClick: () => FullPageTranslationsPanel.open(new CustomEvent("command"), true) }),
            zoomRow
          ),
          group(
            row({ icon: "settings", label: t("appmenuitem-settings"), key: shortcut("key_preferencesCmdMac"), onClick: () => openPreferences() }),
            row({ icon: "construction", label: t("appmenuitem-more-tools"), sub: moreToolsPage }),
            row({ icon: "help", label: t("appmenuitem-help"), sub: helpPage })
          )
        );

      const subPage = (title, ...groups) =>
        html(
          "div",
          { class: "ham-page" },
          html(
            "div",
            { class: "ham-header" },
            html("button", { class: "ham-icon-button", role: "menuitem", "aria-label": t("hilal-toolbar-back"), onclick: () => showPage(mainPage(), true) }, html("i", {}, "arrow_back")),
            html("h2", { class: "ham-title" }, title)
          ),
          ...groups
        );
      const moreToolsPage = () =>
        subPage(
          t("appmenuitem-more-tools"),
          group(
            row({ icon: "dashboard_customize", label: t("appmenu-customizetoolbar"), onClick: () => gCustomizeMode.enter() }),
            row({ icon: "code", label: t("hilal-app-menu-devtools"), key: shortcut("key_toggleToolbox"), onClick: () => document.getElementById("key_toggleToolbox")?.doCommand() }),
            row({ icon: "monitoring", label: t("hilal-app-menu-task-manager"), onClick: () => switchToTabHavingURI("about:processes", true) })
          )
        );
      const helpPage = () =>
        subPage(
          t("appmenuitem-help"),
          group(
            row({ icon: "menu_book", label: t("hilal-app-menu-help"), onClick: () => openTrustedLinkIn("https://hilal-browser.vercel.app/#docs", "tab") }),
            row({ icon: "bug_report", label: t("hilal-app-menu-report"), onClick: () => openTrustedLinkIn("https://hilal-browser.vercel.app/report", "tab") }),
            row({ icon: "troubleshoot", label: t("appmenu-help-more-troubleshooting-info"), onClick: () => switchToTabHavingURI("about:support", true) })
          ),
          group(row({ icon: "info", label: t("appmenu-about"), onClick: () => openAboutDialog() }))
        );

      const menu = html("div", { id: "hilal-app-menu", role: "menu" });
      // Sub pages slide in while the menu grows or shrinks to the new page.
      const showPage = (page, back = false) => {
        const from = menu.getBoundingClientRect().height;
        page.classList.add(back ? "ham-enter-back" : "ham-enter");
        menu.replaceChildren(page);
        const to = menu.getBoundingClientRect().height;
        menu.animate([{ height: `${from}px` }, { height: `${to}px` }], {
          duration: 300,
          easing: "cubic-bezier(0.2, 0, 0, 1)",
        });
        page.querySelector("button:not([disabled])")?.focus({ focusVisible: false });
      };
      menu.append(mainPage());

      document.documentElement.appendChild(menu);
      this.placePanel(menu, anchor, { gap: 8 });
      anchor.setAttribute("open", "true");
      menu.querySelector("button:not([disabled])")?.focus({ focusVisible: false });

      const onOutside = e => {
        if (!menu.contains(e.target) && !anchor.contains(e.target)) {
          close();
        }
      };
      const onKey = e => {
        if (e.key == "Escape") {
          close();
          anchor.focus?.();
          return;
        }
        // Arrow keys, Home and End move between the menu's buttons.
        const items = [...menu.querySelectorAll("button:not([disabled])")];
        const index = items.indexOf(document.activeElement);
        const next = {
          ArrowDown: index + 1,
          ArrowUp: index - 1,
          Home: 0,
          End: items.length - 1,
        }[e.key];
        if (next === undefined || !items.length) {
          return;
        }
        e.preventDefault();
        items[(next + items.length) % items.length].focus();
      };
      const observer = new MutationObserver(() => {
        if (!menu.isConnected) {
          anchor.removeAttribute("open");
          observer.disconnect();
        }
      });
      observer.observe(document.documentElement, { childList: true });
      const controller = new AbortController();
      menu._dismissEvents = controller;
      setTimeout(() => {
        const options = { capture: true, signal: controller.signal };
        document.addEventListener("mousedown", onOutside, options);
        document.addEventListener("keydown", onKey, options);
      }, 0);
    },

    // Puts a panel that is already in the window next to its anchor: below
    // it when it fits, above it otherwise (in the sidebar layout the menu
    // button is at the bottom of the window), aligned to the anchor's end,
    // start or center and kept inside the window.
    placePanel(panel, anchor, { gap = 6, align = "end" } = {}) {
      const margin = 8;
      const rect = anchor.getBoundingClientRect();
      panel.style.position = "fixed";
      for (const side of ["top", "bottom", "left", "right"]) {
        panel.style.removeProperty(side);
      }
      const { width, height } = panel.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom - gap - margin;
      const above = rect.top - gap - margin;
      const down = height <= below || below >= above;
      if (down) {
        panel.style.top = `${rect.bottom + gap}px`;
      } else {
        panel.style.bottom = `${window.innerHeight - rect.top + gap}px`;
      }
      // The panel grows out of the corner nearest its anchor.
      const vertical = down ? "top" : "bottom";
      if (align == "end" && rect.right - width >= margin) {
        panel.style.right = `${Math.max(margin, window.innerWidth - rect.right)}px`;
        panel.style.transformOrigin = `${vertical} right`;
        return;
      }
      const start = align == "center" ? rect.left + rect.width / 2 - width / 2 : rect.left;
      panel.style.left = `${Math.max(margin, Math.min(start, window.innerWidth - width - margin))}px`;
      panel.style.transformOrigin = `${vertical} ${align == "center" ? "center" : "left"}`;
    },

    // Plays the panel's exit animation, then removes it.
    closeWithAnimation(panel, onDone) {
      if (!panel?.isConnected) {
        onDone?.();
        return;
      }
      if (panel.hasAttribute("closing")) {
        return;
      }
      panel._dismissEvents?.abort();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        panel.remove();
        onDone?.();
        return;
      }
      panel.setAttribute("closing", "true");
      let finished = false;
      const done = event => {
        if (event && event.target != panel) {
          return;
        }
        if (finished) {
          return;
        }
        finished = true;
        clearTimeout(timer);
        panel.removeEventListener("animationend", done);
        panel.remove();
        onDone?.();
      };
      const timer = setTimeout(done, 300);
      panel.addEventListener("animationend", done);
    },

    // Plays the exit animation on a reusable panel/menu, then hides it.
    // Reopening before the animation ends cancels the pending hide.
    hideWithAnimation(panel) {
      if (!panel || panel.style.display === "none" || panel.hasAttribute("closing")) {
        return;
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        panel.style.display = "none";
        return;
      }
      panel.setAttribute("closing", "true");
      const cancel = () => {
        clearTimeout(timer);
        panel.removeEventListener("animationend", done);
        panel._cancelHideAnimation = null;
      };
      const done = event => {
        if (event && event.target != panel) {
          return;
        }
        cancel();
        panel.removeAttribute("closing");
        panel.style.display = "none";
      };
      const timer = setTimeout(done, 300);
      panel._cancelHideAnimation = () => {
        cancel();
        panel.removeAttribute("closing");
      };
      panel.addEventListener("animationend", done);
    },

    cancelHideAnimation(panel) {
      panel?._cancelHideAnimation?.();
    },

    // Gives the active workspace (or global accent when accentMode is "global"
    // or workspaces are turned off) a new accent color.
    setWorkspaceAccent(name) {
      window.gHilalGlass?.onAccentPicked?.();
      if (PrivateBrowsingUtils.isWindowPrivate(window)) {
        MaterialYouTheme._privateColor = name;
        MaterialYouTheme.applyTheme(name);
        return;
      }
      const mode = Services.prefs.getStringPref("hilal.theme.accentMode", "workspace");
      if (mode === "global" || !this.workspacesEnabled()) {
        const hex = MaterialYouTheme.COLOR_MAP[String(name).trim().toLowerCase()] || name;
        Services.prefs.setStringPref("hilal.theme.globalAccentColor", hex);
        MaterialYouTheme.applyTheme(hex);
        this.renderWorkspaces();
        this.renderTabs();
        return;
      }
      MaterialYouTheme.applyTheme(name);
      try {
        const manager = window.gHilalWorkspaces;
        const workspaces = JSON.parse(Services.prefs.getStringPref("hilal.workspaces.data", "[]"));
        const activeId =
          manager?._activeId ||
          Services.prefs.getStringPref("hilal.workspaces.active", workspaces[0]?.id);
        const active = workspaces.find(w => w.id === activeId);
        if (active) {
          active.color = name;
          const memActive = manager?._workspaces?.find(w => w.id === activeId);
          if (memActive) {
            memActive.color = name;
          }
          Services.prefs.setStringPref("hilal.workspaces.data", JSON.stringify(workspaces));
        }
      } catch (err) {}
      this.renderWorkspaces();
      this.renderTabs();
    },

    mountNativeToolbarElements() {
      // 1. Mount #page-action-buttons into #hilal-page-actions-slot
      const slot = document.getElementById("hilal-page-actions-slot");
      const nativePageActions = document.getElementById("page-action-buttons");
      if (slot && nativePageActions) {
        if (nativePageActions.parentNode !== slot) {
          slot.appendChild(nativePageActions);
        }

        if (!nativePageActions._hilalListenerAttached) {
          nativePageActions._hilalListenerAttached = true;
          nativePageActions.addEventListener("click", event => {
            const isLeftClick = event.button === 0;
            const btn = event.target.closest(
              ".urlbar-page-action, [role='button'], toolbarbutton"
            );
            if (!btn) return;

            if (
              btn.id === "star-button-box" ||
              btn.closest("#star-button-box")
            ) {
              event.preventDefault();
              event.stopPropagation();
              if (
                typeof PlacesCommandHook !== "undefined" &&
                PlacesCommandHook.bookmarkPage
              ) {
                PlacesCommandHook.bookmarkPage();
              } else if (
                typeof BookmarkingUI !== "undefined" &&
                BookmarkingUI.onStarCommand
              ) {
                BookmarkingUI.onStarCommand(event);
              }
            } else if (
              btn.id === "reader-mode-button" ||
              btn.closest("#reader-mode-button")
            ) {
              if (isLeftClick && typeof AboutReaderParent !== "undefined") {
                event.preventDefault();
                event.stopPropagation();
                AboutReaderParent.toggleReaderMode(event);
              }
            } else if (
              btn.id === "urlbar-zoom-button" ||
              btn.closest("#urlbar-zoom-button")
            ) {
              if (isLeftClick && typeof FullZoom !== "undefined") {
                event.preventDefault();
                event.stopPropagation();
                FullZoom.resetFromURLBar();
              }
            }
          });
        }
      }

      // 2. Sync extensions into #hilal-extensions-slot
      this.syncExtensions();

      // 3. Downloads and main menu buttons
      const nativeSlot = document.getElementById("hilal-native-slot");
      if (nativeSlot) {
        for (const [id, slotId] of [
          ["downloads-button", "hilal-downloads-slot"],
          ["PanelUI-menu-button", "hilal-native-slot"],
        ]) {
          const node = document.getElementById(id);
          const slot = document.getElementById(slotId);
          if (node && slot && node.parentNode !== slot) {
            slot.appendChild(node);
          }
        }
        // The menu button opens Hilal's own menu instead of Firefox's panel.
        const menuButton = document.getElementById("PanelUI-menu-button");
        if (menuButton && !menuButton._hilalMenu) {
          menuButton._hilalMenu = true;
          const open = event => {
            if (event.type == "keypress" && event.key != "Enter" && event.key != " ") {
              return;
            }
            if (event.type == "mousedown" && event.button != 0) {
              return;
            }
            event.preventDefault();
            event.stopPropagation();
            this.openAppMenu(menuButton);
          };
          menuButton.addEventListener("mousedown", open, true);
          menuButton.addEventListener("keypress", open, true);
        }
      }

      // 4. Notification toolbar (#notifications-toolbar) holds per-tab and
      // global infobars (such as the Enable DRM / CDM installing bars). Move
      // it out of the hidden #navigator-toolbox into #tabbrowser-tabbox.
      const notificationsToolbar = document.getElementById(
        "notifications-toolbar"
      );
      const tabbox = document.getElementById("tabbrowser-tabbox");
      const tabpanels = document.getElementById("tabbrowser-tabpanels");
      if (
        notificationsToolbar &&
        tabbox &&
        tabpanels &&
        notificationsToolbar.parentNode !== tabbox
      ) {
        tabbox.insertBefore(notificationsToolbar, tabpanels);
      }
    },

    syncExtensions() {
      const extSlot = document.getElementById("hilal-extensions-slot");
      if (!extSlot) return;

      const ueb = document.getElementById("unified-extensions-button");
      if (ueb) {
        if (ueb.parentNode !== extSlot) {
          extSlot.appendChild(ueb);
        }
        ueb.removeAttribute("hidden");
      }

      // Query pinned extensions in nav-bar
      if (typeof CustomizableUI !== "undefined") {
        try {
          const widgetIds = CustomizableUI.getWidgetIdsInArea("nav-bar");
          const validPinnedSet = new Set();

          for (const id of widgetIds) {
            // Only mount actual extension buttons; explicitly exclude customizableui-special (springs/separators)
            if (
              (id.includes("-browser-action") || id.includes("webext")) &&
              !id.includes("customizableui-special")
            ) {
              validPinnedSet.add(id);
              const node =
                document.getElementById(id) ||
                CustomizableUI.getWidget(id)?.forWindow(window)?.node;
              if (
                node &&
                !node.hasAttribute("artificallyOverflowed") &&
                node.localName !== "toolbarspring" &&
                node.localName !== "toolbarseparator" &&
                node.parentNode !== extSlot
              ) {
                if (ueb) {
                  extSlot.insertBefore(node, ueb);
                } else {
                  extSlot.appendChild(node);
                }
              }
            }
          }

          // A node that is no longer pinned goes back to the area
          // CustomizableUI has it in. Removing it would leave CustomizableUI
          // believing the widget is still in the DOM, so it would never be
          // built again.
          for (const child of Array.from(extSlot.children)) {
            if (child === ueb || validPinnedSet.has(child.id)) continue;
            const area = CustomizableUI.getPlacementOfWidget(child.id)?.area;
            const target =
              area && CustomizableUI.getCustomizationTarget(document.getElementById(area));
            if (target) {
              target.appendChild(child);
            } else {
              child.remove();
            }
          }
        } catch (e) {
          console.warn("Hilal: syncExtensions error", e);
        }
      }
    },

    navigate(rawUrl) {
      const fromCommandBar = !!this._commandBar;
      this.closeCommandBar();
      // Firefox has no pages at these addresses; open the matching panels.
      const panels = {
        "about:bookmarks": "viewBookmarksSidebar",
        "about:history": "viewHistorySidebar",
      };
      const typed = String(rawUrl ?? "").trim().toLowerCase();
      if (panels[typed]) {
        SidebarController.show(panels[typed]);
        return;
      }
      if (!rawUrl || !window.gBrowser) return;
      let url = rawUrl.trim();
      if (!url) return;

      // 1. Check Bangs first
      const bangs = getHilalBangs();
      if (bangs) {
        try {
          const resolved = bangs.resolveQuery(url, {
            fallbackToDuckDuckGo: true,
          });
          if (resolved && resolved.url) {
            url = resolved.url;
          }
        } catch (e) {
          console.warn("Hilal: Bangs resolution error in navigate", e);
        }
      }

      // 2. Let Firefox decide between an address and a search, the same way
      // its own address bar does (localhost:3000, IPs, schemes, keywords,
      // the private-window search engine).
      let uri;
      try {
        let flags =
          Ci.nsIURIFixup.FIXUP_FLAG_ALLOW_KEYWORD_LOOKUP |
          Ci.nsIURIFixup.FIXUP_FLAG_FIX_SCHEME_TYPOS;
        if (PrivateBrowsingUtils.isWindowPrivate(window)) {
          flags |= Ci.nsIURIFixup.FIXUP_FLAG_PRIVATE_CONTEXT;
        }
        uri = Services.uriFixup.getFixupURIInfo(url, flags).preferredURI;
      } catch (e) {
        console.error("Hilal: could not interpret address", e);
        return;
      }
      // Firefox's address bar refuses typed javascript: URLs as well.
      if (!uri || uri.schemeIs("javascript")) {
        return;
      }

      if (fromCommandBar) {
        this.openNewTab(uri.spec, { focus: false });
        return;
      }
      // openTrustedLinkIn is the address bar's own loading path.
      window.openTrustedLinkIn(uri.spec, "current");
    },

    focusUrlInput(select = true) {
      const input = document.getElementById("hilal-url-input");
      if (input) {
        input.focus();
        if (select) {
          input.select();
        }
      }
    },

    NEWTAB_MODE_PREF: "hilal.newtab.mode",

    commandBarEnabled() {
      return Services.prefs.getStringPref(this.NEWTAB_MODE_PREF, "page") == "commandbar";
    },

    // The command bar is the address field lifted into a panel over the
    // page, with the same suggestions; what is chosen there opens in a new
    // tab. A placeholder keeps the field's place in the toolbar meanwhile.
    openCommandBar() {
      this._finishClosingCommandBar?.();
      const container = document.getElementById("hilal-url-container");
      const input = document.getElementById("hilal-url-input");
      if (this._commandBar) {
        input?.focus();
        return;
      }
      if (!container || !input) {
        this.openNewTab("about:newtab");
        return;
      }
      const rect = container.getBoundingClientRect();
      const placeholder = document.createElement("div");
      placeholder.id = "hilal-url-placeholder";
      placeholder.style.width = `${rect.width}px`;
      placeholder.style.height = `${rect.height}px`;
      container.replaceWith(placeholder);

      const overlay = document.createElement("div");
      overlay.id = "hilal-command-bar";
      overlay.className = "beer";
      const panel = document.createElement("div");
      panel.id = "hilal-command-panel";
      panel.setAttribute("role", "dialog");
      document.l10n.setAttributes(panel, "hilal-command-bar");
      panel.append(container);
      overlay.append(panel);
      overlay.addEventListener("mousedown", e => {
        if (e.target == overlay) {
          e.preventDefault();
          this.closeCommandBar();
        }
      });
      document.documentElement.append(overlay);
      this._commandBar = { overlay, placeholder };
      document.documentElement.setAttribute("hilal-command-bar", "true");

      this.hideSuggestions();
      input.value = "";
      const hostLabel = document.getElementById("hilal-url-host");
      if (hostLabel) {
        hostLabel.textContent = "";
      }
      container.setAttribute("editing", "");
      this.fetchAndRenderSuggestions("");
      const clearBtn = document.getElementById("hilal-url-clear-btn");
      if (clearBtn) {
        clearBtn.style.display = "none";
      }
      input.focus();
    },

    // Toolbar items the search bar can run by name. Each has a command (or
    // a shell button) in HilalToolbarLayout.ITEMS and a name there.
    COMMAND_ACTIONS: [
      "copy-url", "find", "screenshot", "print", "bookmarks", "history",
      "passwords", "settings", "new-window", "private-window", "fullscreen",
      "sidebar-toggle", "zoom-in", "zoom-out",
    ],

    // Actions whose names start with every word typed: toolbar actions,
    // "New workspace" and the other workspaces by name.
    async matchCommandActions(query) {
      const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
      if (!words.length || query.length < 2) {
        return [];
      }
      const matches = label => {
        const labelWords = String(label).toLocaleLowerCase().split(/[\s,()]+/);
        return words.every(word => labelWords.some(part => part.startsWith(word)));
      };
      const actions = [];
      const labels = await HilalToolbarLayout.labels();
      for (const id of this.COMMAND_ACTIONS) {
        const item = HilalToolbarLayout.ITEMS[id];
        const run = item?.command || (item?.el && (() => document.getElementById(item.el)?.click()));
        if (run && labels[id]) {
          actions.push({ type: "action", label: labels[id], icon: item.icon, run });
        }
      }
      const manager = window.gHilalWorkspaces;
      if (manager && this.workspacesEnabled() && !PrivateBrowsingUtils.isWindowPrivate(window)) {
        const [newLabel, groupLabel] = await document.l10n.formatValues([
          "hilal-shell-new-workspace",
          "hilal-shell-workspaces",
        ]);
        actions.push({ type: "action", label: newLabel, icon: "add_circle", run: () => manager._showCreateDialog() });
        for (const ws of manager._workspaces || []) {
          if (ws.id != manager._activeId) {
            actions.push({
              type: "action",
              label: ws.name,
              sub: groupLabel,
              emoji: ws.emoji,
              run: () => manager.switchTo(ws.id),
            });
          }
        }
      }
      // An exact name first, then names that start with what was typed.
      const typed = query.trim().toLocaleLowerCase();
      const rank = action => {
        const label = String(action.label).toLocaleLowerCase();
        return label == typed ? 0 : label.startsWith(typed) ? 1 : 2;
      };
      return actions
        .filter(action => matches(action.label))
        .sort((a, b) => rank(a) - rank(b))
        .slice(0, 3);
    },

    closeCommandBar() {
      const state = this._commandBar;
      if (!state) {
        return;
      }
      this._commandBar = null;
      this.hideSuggestions();
      const container = document.getElementById("hilal-url-container");
      document.getElementById("hilal-url-input")?.blur();
      // openCommandBar set this itself; with no blur event (the window was
      // not active) nothing else would clear it and the field would keep
      // showing the full address.
      container?.removeAttribute("editing");

      let finished = false;
      const finish = () => {
        if (finished) {
          return;
        }
        finished = true;
        this._finishClosingCommandBar = null;
        clearTimeout(timer);
        state.overlay.removeEventListener("animationend", onEnd);
        if (container && state.placeholder.isConnected) {
          state.placeholder.replaceWith(container);
        }
        state.overlay.remove();
        document.documentElement.removeAttribute("hilal-command-bar");
        this.syncUrl();
      };
      let timer = 0;
      const onEnd = event => {
        if (event.target == state.overlay) {
          finish();
        }
      };

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finish();
        return;
      }
      this._finishClosingCommandBar = finish;
      state.overlay.setAttribute("closing", "true");
      timer = setTimeout(finish, 260);
      state.overlay.addEventListener("animationend", onEnd);
    },

    // Without an address this is the user asking for a new tab: the command
    // bar when hilal.newtab.mode is "commandbar", else the new tab page.
    openNewTab(url, { focus = true } = {}) {
      if (!window.gBrowser) return;
      if (!url) {
        if (this.commandBarEnabled()) {
          this.openCommandBar();
          return;
        }
        url = "about:newtab";
      }
      try {
        const principal = Services.scriptSecurityManager.getSystemPrincipal();
        const tab = window.gBrowser.addTab(url, {
          triggeringPrincipal: principal,
          inBackground: false,
        });

        const manager = window.gHilalWorkspaces;
        if (manager && manager._activeId && tab) {
          manager._setTabWorkspace(tab, manager._activeId);
        }

        window.gBrowser.selectedTab = tab;
        this.renderTabs();
        this.syncUrl();
        MaterialYouTheme.broadcastTheme({ force: true });
        setTimeout(() => {
          if (focus) {
            this.focusUrlInput(false);
          }
          MaterialYouTheme.broadcastTheme({ force: true });
        }, 30);
      } catch (e) {
        console.error("Hilal openNewTab failed:", e);
      }
    },

    // Horizontal Tab DOM Creator
    createHorizontalTab(tab) {
      const isSelected = tab.selected || tab === window.gBrowser?.selectedTab;
      const htab = document.createElement("div");
      htab.className = `hilal-htab row wave round tiny-space ${
        isSelected ? "secondary-container active" : ""
      }`;
      htab._tab = tab;
      htab.tab = tab;
      // Pinned tabs drag with HTML drag and drop; the others sort with the
      // pointer (setupPointerSort).
      htab.setAttribute("draggable", tab.pinned ? "true" : "false");
      this.makeTabRow(htab, isSelected);

      // Favicon
      const iconDiv = document.createElement("div");
      iconDiv.className = "hilal-htab-icon";
      const iconImg = document.createElement("img");
      iconImg.className = "hilal-htab-favicon";
      iconDiv.appendChild(iconImg);
      htab.appendChild(iconDiv);

      // Title
      const titleSpan = document.createElement("span");
      titleSpan.className = "max hilal-htab-title";
      titleSpan.id = `hilal-tab-title-${++this._tabRowCount}`;
      htab.setAttribute("aria-labelledby", titleSpan.id);
      const initialTitle = tab.label || tab.getAttribute("label") || "New Tab";
      titleSpan.textContent = initialTitle;
      titleSpan.title = initialTitle;
      htab.title = initialTitle;
      htab.appendChild(titleSpan);

      // Split indicator badge
      const splitBadge = document.createElement("span");
      splitBadge.className = "hilal-split-badge";
      splitBadge.setAttribute("data-l10n-id", "hilal-toolbar-split-view");
      splitBadge.title = "Split View";
      splitBadge.style.display = "none";
      splitBadge.innerHTML = '<i aria-hidden="true" class="tiny">splitscreen</i>';
      htab.appendChild(splitBadge);

      htab.appendChild(this.createPinBadge());
      htab.appendChild(this.createSoundButton(tab, "circle transparent small hilal-htab-sound-btn"));

      // Close button — Beer CSS circle transparent button with Material Symbols close icon
      const closeBtn = document.createElement("button");
      closeBtn.className = "circle transparent small hilal-htab-close-btn";
      closeBtn.setAttribute("aria-label", "Close tab");
      closeBtn.setAttribute("data-l10n-id", "hilal-toolbar-close-tab");
      closeBtn.title = "Close tab";
      closeBtn.innerHTML = '<i aria-hidden="true" class="tiny">close</i>';
      closeBtn.addEventListener("click", e => {
        e.stopPropagation();
        const isMulti =
          tab.multiselected ||
          (tab === window.gBrowser?.selectedTab &&
            window.gBrowser?.selectedTabs?.length > 1);
        if (isMulti && window.gBrowser?.selectedTabs?.length > 1) {
          window.gBrowser.removeTabs(window.gBrowser.selectedTabs);
        } else {
          window.gBrowser.removeTab(tab);
        }
        this.renderTabs();
      });
      htab.appendChild(closeBtn);

      // Click to select or multi-select
      htab.addEventListener("click", e => {
        this.handleTabClick(tab, e);
      });

      // Context menu
      htab.addEventListener("contextmenu", e => {
        e.preventDefault();
        e.stopPropagation();
        this.handleTabContextMenu(tab, htab, e);
      });

      this.wireRowDrag(htab, true);

      return htab;
    },

    updateHorizontalTabContent(htab, tab) {
      const iconImg = htab.querySelector(".hilal-htab-icon img");
      if (iconImg) {
        iconImg.parentNode.toggleAttribute("busy", tab.hasAttribute("busy"));
        const favSrc = tab.image || tab.getAttribute("image");
        const targetSrc =
          favSrc &&
          !favSrc.startsWith("chrome://browser/skin/tabbrowser/loading")
            ? favSrc
            : "chrome://global/skin/icons/defaultFavicon.svg";
        if (iconImg.src !== targetSrc) {
          iconImg.src = targetSrc;
        }
      }

      const titleSpan = htab.querySelector(".hilal-htab-title");
      if (titleSpan) {
        const newTitle = tab.label || tab.getAttribute("label") || "New Tab";
        if (titleSpan.textContent !== newTitle) {
          titleSpan.textContent = newTitle;
        }
        titleSpan.title = newTitle;
        htab.title = newTitle;
      }

      htab.toggleAttribute("pinned", tab.pinned);
      htab.setAttribute("draggable", tab.pinned ? "true" : "false");
      this.updateSoundButton(htab.querySelector(".hilal-htab-sound-btn"), tab);
    },

    // Plays or mutes the tab's audio; shown only while the tab plays sound
    // or is muted.
    createSoundButton(tab, className) {
      const soundBtn = document.createElement("button");
      soundBtn.className = className;
      soundBtn.style.display = "none";
      soundBtn.innerHTML = '<i aria-hidden="true" class="tiny">volume_up</i>';
      soundBtn.addEventListener("click", e => {
        e.stopPropagation();
        tab.toggleMuteAudio?.();
        this.renderTabs();
      });
      return soundBtn;
    },

    updateSoundButton(soundBtn, tab) {
      if (!soundBtn) {
        return;
      }
      if (!tab.soundPlaying && !tab.muted) {
        soundBtn.style.display = "none";
        return;
      }
      soundBtn.style.display = "inline-flex";
      const l10nId = tab.muted
        ? "tabbrowser-unmute-tab-audio-aria-label"
        : "tabbrowser-mute-tab-audio-aria-label";
      if (soundBtn.getAttribute("data-l10n-id") != l10nId) {
        document.l10n.setAttributes(soundBtn, l10nId);
        soundBtn.innerHTML = tab.muted ? '<i aria-hidden="true">volume_off</i>' : '<i aria-hidden="true">volume_up</i>';
      }
    },

    // Marks a pinned tab; pinned rows also hide their close button.
    createPinBadge() {
      const badge = document.createElement("span");
      badge.className = "hilal-tab-pin-badge";
      badge.innerHTML = '<i aria-hidden="true" class="tiny">keep</i>';
      return badge;
    },

    // Vertical Tab DOM Creator
    createTabPill(tab) {
      const isSelected = tab.selected || tab === window.gBrowser?.selectedTab;
      const pill = document.createElement("div");
      pill.className = `hilal-tab-pill${isSelected ? " active" : ""}`;
      pill._tab = tab;
      pill.tab = tab;
      // Pinned tiles drag with HTML drag and drop; the other rows of the
      // sidebar sort with the pointer (setupPointerSort).
      pill.setAttribute("draggable", tab.pinned ? "true" : "false");
      this.makeTabRow(pill, isSelected);

      // Favicon container
      const iconDiv = document.createElement("div");
      iconDiv.className = "hilal-tab-icon";
      const iconImg = document.createElement("img");
      iconImg.className = "hilal-tab-favicon";
      iconDiv.appendChild(iconImg);
      pill.appendChild(iconDiv);

      // Title container
      const titleSpan = document.createElement("span");
      titleSpan.className = "hilal-tab-title";
      titleSpan.id = `hilal-tab-title-${++this._tabRowCount}`;
      pill.setAttribute("aria-labelledby", titleSpan.id);
      const initialTitle = tab.label || tab.getAttribute("label") || "New Tab";
      titleSpan.textContent = initialTitle;
      titleSpan.title = initialTitle;
      pill.title = initialTitle;
      pill.appendChild(titleSpan);

      // Split indicator badge
      const splitBadge = document.createElement("span");
      splitBadge.className = "hilal-split-badge";
      splitBadge.setAttribute("data-l10n-id", "hilal-toolbar-split-view");
      splitBadge.title = "Split View";
      splitBadge.style.display = "none";
      splitBadge.innerHTML = '<i aria-hidden="true" class="tiny">splitscreen</i>';
      pill.appendChild(splitBadge);

      pill.appendChild(this.createPinBadge());
      pill.appendChild(this.createSoundButton(tab, "hilal-tab-sound-btn"));

      // Close button — Beer CSS circle transparent button with Material Symbols close icon
      const closeBtn = document.createElement("button");
      closeBtn.className = "hilal-tab-close-btn";
      closeBtn.setAttribute("aria-label", "Close tab");
      closeBtn.setAttribute("data-l10n-id", "hilal-toolbar-close-tab");
      closeBtn.innerHTML = '<i aria-hidden="true" class="tiny">close</i>';
      closeBtn.addEventListener("click", e => {
        e.stopPropagation();
        const isMulti =
          tab.multiselected ||
          (tab === window.gBrowser?.selectedTab &&
            window.gBrowser?.selectedTabs?.length > 1);
        if (isMulti && window.gBrowser?.selectedTabs?.length > 1) {
          window.gBrowser.removeTabs(window.gBrowser.selectedTabs);
        } else {
          window.gBrowser.removeTab(tab);
        }
        this.renderTabs();
      });
      pill.appendChild(closeBtn);

      // Tab click -> Select or multi-select
      pill.addEventListener("click", e => {
        this.handleTabClick(tab, e);
      });

      // Tab Context Menu
      pill.addEventListener("contextmenu", e => {
        e.preventDefault();
        e.stopPropagation();
        this.handleTabContextMenu(tab, pill, e);
      });

      this.wireRowDrag(pill, false);

      return pill;
    },

    updateTabPillContent(pill, tab) {
      const iconImg = pill.querySelector(".hilal-tab-icon img");
      if (iconImg) {
        iconImg.parentNode.toggleAttribute("busy", tab.hasAttribute("busy"));
        const favSrc = tab.image || tab.getAttribute("image");
        const targetSrc =
          favSrc &&
          !favSrc.startsWith("chrome://browser/skin/tabbrowser/loading")
            ? favSrc
            : "chrome://global/skin/icons/defaultFavicon.svg";
        if (iconImg.src !== targetSrc) {
          iconImg.src = targetSrc;
        }
      }

      pill.setAttribute("draggable", tab.pinned ? "true" : "false");

      const titleSpan = pill.querySelector(".hilal-tab-title");
      if (titleSpan) {
        const newTitle = tab.label || tab.getAttribute("label") || "New Tab";
        if (titleSpan.textContent !== newTitle) {
          titleSpan.textContent = newTitle;
        }
        titleSpan.title = newTitle;
        pill.title = newTitle;
      }

      pill.toggleAttribute("pinned", tab.pinned);
      this.updateSoundButton(pill.querySelector(".hilal-tab-sound-btn"), tab);
    },

    handleTabClick(tab, event) {
      if (!window.gBrowser) return;

      const isMac =
        Services?.appinfo?.OS === "Darwin" ||
        (typeof navigator !== "undefined" &&
          (navigator.platform?.includes("Mac") ||
            navigator.userAgent?.includes("Mac")));
      const accelKey = isMac ? event.metaKey : event.ctrlKey;
      const shiftKey = event.shiftKey;

      if (shiftKey) {
        event.preventDefault();
        const lastSelected =
          window.gBrowser.lastMultiSelectedTab || window.gBrowser.selectedTab;
        if (!accelKey) {
          window.gBrowser.selectedTab = lastSelected;
          window.gBrowser.clearMultiSelectedTabs?.();
        }
        if (typeof window.gBrowser.addRangeToMultiSelectedTabs === "function") {
          window.gBrowser.addRangeToMultiSelectedTabs(lastSelected, tab);
        } else {
          window.gBrowser.addToMultiSelectedTabs?.(tab);
        }
        this.renderTabs();
      } else if (accelKey) {
        event.preventDefault();
        if (tab.multiselected) {
          window.gBrowser.removeFromMultiSelectedTabs?.(tab);
        } else if (tab !== window.gBrowser.selectedTab) {
          window.gBrowser.addToMultiSelectedTabs?.(tab);
          window.gBrowser.lastMultiSelectedTab = tab;
        }
        this.renderTabs();
      } else {
        // Plain click
        if (
          window.gBrowser.selectedTabs &&
          window.gBrowser.selectedTabs.length > 1
        ) {
          window.gBrowser.clearMultiSelectedTabs?.();
        }
        window.gBrowser.selectedTab = tab;
        window.gBrowser.lastMultiSelectedTab = tab;
      }
    },

    handleTabContextMenu(tab, triggerEl, event) {
      if (!window.gBrowser) return;

      const isPartOfMulti =
        tab.multiselected ||
        (tab === window.gBrowser.selectedTab &&
          window.gBrowser.selectedTabs?.length > 1);

      if (!isPartOfMulti) {
        if (
          window.gBrowser.selectedTabs &&
          window.gBrowser.selectedTabs.length > 1
        ) {
          window.gBrowser.clearMultiSelectedTabs?.();
        }
        window.gBrowser.selectedTab = tab;
        window.gBrowser.lastMultiSelectedTab = tab;
      }

      this.openTabContextMenu(tab, triggerEl, event);
    },

    openTabContextMenu(tab, triggerEl, event) {
      this.ensureTabContextMenuReady();
      const contextMenu = document.getElementById("tabContextMenu");
      if (contextMenu) {
        triggerEl.tab = tab;
        if (typeof TabContextMenu !== "undefined") {
          TabContextMenu.contextTab = tab;
          const isMulti =
            window.gBrowser?.selectedTabs?.length > 1 &&
            (tab.multiselected || tab === window.gBrowser?.selectedTab);
          TabContextMenu.multiselected = isMulti;
          TabContextMenu.contextTabs = isMulti
            ? Array.from(window.gBrowser.selectedTabs)
            : [tab];
          if (typeof TabContextMenu.updateContextMenu === "function") {
            TabContextMenu.updateContextMenu(contextMenu);
          }
        }
        contextMenu.triggerNode = tab;
        // Open at the pointer like Firefox's own context menus; keyboard
        // invocations have no pointer position, so anchor to the tab row.
        if (event?.screenX || event?.screenY) {
          contextMenu.openPopupAtScreen(event.screenX, event.screenY, true, event);
        } else {
          contextMenu.openPopup(triggerEl, "after_start", 0, 0, true, false, event);
        }
      }
    },

    _tabRowCount: 0,

    makeTabRow(row, isSelected) {
      row.setAttribute("role", "tab");
      row.setAttribute("aria-selected", isSelected);
      row.tabIndex = -1;
      row.addEventListener("auxclick", event => {
        if (event.button !== 1) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        const tab = row._tab;
        if (tab.multiselected) {
          gBrowser.removeMultiSelectedTabs();
        } else {
          gBrowser.removeTab(tab, { animate: true, triggeringEvent: event });
        }
      });
    },

    // The tab lists follow the ARIA tabs pattern: one row is in the Tab
    // order, arrow keys, Home and End move between rows, Enter and Space
    // select and Delete closes.
    // The sidebar's tab list has no scrollbar, as in Arc. It fades out at
    // an edge with more tabs beyond it, so the list still reads as longer
    // than the sidebar.
    async updateScrollEdges(list) {
      if (this._scrollEdgesPending) {
        return;
      }
      this._scrollEdgesPending = true;
      try {
        // Rendering changes the rows just before this call. Read their
        // geometry after layout so a tab update doesn't force a reflow.
        const { before, after } = await window.promiseDocumentFlushed(() => {
          const top = list.scrollTop;
          return {
            before: top > 1,
            after: top + list.clientHeight < list.scrollHeight - 1,
          };
        });
        if (list.isConnected) {
          list.toggleAttribute("overflow-before", before);
          list.toggleAttribute("overflow-after", after);
        }
      } catch (error) {
        if (!window.closed) {
          Cu.reportError(error);
        }
      } finally {
        this._scrollEdgesPending = false;
      }
    },

    setupTabList(list, orientation) {
      if (orientation == "vertical") {
        const edges = () => this.updateScrollEdges(list);
        list.addEventListener("scroll", edges, { passive: true });
        list.addEventListener("animationend", event => {
          if (event.animationName === "hilal-row-in" ||
              event.animationName === "hilal-row-out") {
            edges();
          }
        });
        new ResizeObserver(edges).observe(list);
      }
      list.setAttribute("role", "tablist");
      list.setAttribute("aria-orientation", orientation);
      list.setAttribute("aria-multiselectable", "true");
      list.setAttribute("aria-labelledby", "hilal-tabs-label");
      list.addEventListener("keydown", e => this.onTabListKeyDown(e));
      list.addEventListener("focusin", e => {
        const row = e.target.closest?.("[role=tab]");
        if (row?._tab) {
          list._focusTab = row._tab;
          this.syncTabListFocus(list, false);
        }
      });
      // Coming back into the list starts on the selected tab again.
      list.addEventListener("focusout", e => {
        if (!list.contains(e.relatedTarget)) {
          list._focusTab = null;
        }
      });
    },

    tabRows(list) {
      return [...this.liveTabElements(list)].filter(row => row._tab);
    },

    // Keeps one row (and its buttons) in the Tab order: the focused one, or
    // the selected tab. With restore, focus goes back to that row when a
    // render moved or removed the focused row.
    syncTabListFocus(list, restore) {
      const rows = this.tabRows(list);
      const current =
        rows.find(row => row._tab == list._focusTab) ||
        rows.find(row => row.classList.contains("active")) ||
        rows[0];
      for (const row of rows) {
        const index = row == current ? 0 : -1;
        row.tabIndex = index;
        for (const button of row.querySelectorAll("button")) {
          button.tabIndex = index;
        }
      }
      if (
        restore &&
        current &&
        !rows.includes(document.activeElement?.closest?.("[role=tab]"))
      ) {
        current.focus();
      }
    },

    onTabListKeyDown(event) {
      const list = event.currentTarget;
      const row = event.target;
      if (row.getAttribute("role") != "tab" || !row._tab || event.altKey) {
        return;
      }
      const rows = this.tabRows(list);
      const index = rows.indexOf(row);
      const rtl = getComputedStyle(list).direction == "rtl";
      const step = {
        ArrowDown: 1,
        ArrowUp: -1,
        ArrowRight: rtl ? -1 : 1,
        ArrowLeft: rtl ? 1 : -1,
      }[event.key];
      let target = null;
      if (step && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
        target = rows[(index + step + rows.length) % rows.length];
      } else if (event.key == "Home") {
        target = rows[0];
      } else if (event.key == "End") {
        target = rows[rows.length - 1];
      } else if (event.key == "Enter" || event.key == " ") {
        event.preventDefault();
        // Selecting moves focus to the page; the list keeps it instead.
        this.handleTabClick(row._tab, event);
        row.focus();
        return;
      } else if (event.key == "Delete") {
        event.preventDefault();
        list._focusTab = row._tab.selected
          ? null
          : (rows[index + 1] || rows[index - 1])?._tab;
        row.querySelector(".hilal-tab-close-btn, .hilal-htab-close-btn")?.click();
        this.syncTabListFocus(list, true);
        return;
      }
      if (target) {
        event.preventDefault();
        target.focus();
      }
    },

    // Tab events come in bursts (a page load fires TabAttrModified many
    // times, a workspace switch fires TabHide/TabShow once per tab), so
    // they render at most once per frame.
    scheduleRenderTabs() {
      if (this._renderTabsFrame) return;
      this._renderTabsFrame = window.requestAnimationFrame(() => {
        this._renderTabsFrame = 0;
        this.renderTabs();
      });
    },

    // Reload turns into Stop while the selected tab loads.
    updateReloadButton() {
      const btn = document.getElementById("hilal-reload-btn");
      const busy = !!window.gBrowser?.selectedTab?.hasAttribute("busy");
      if (!btn || btn.hasAttribute("busy") == busy) return;
      btn.toggleAttribute("busy", busy);
      btn.querySelector("i").textContent = busy ? "close" : "refresh";
      document.l10n.setAttributes(btn, busy ? "hilal-toolbar-stop" : "hilal-toolbar-reload");
    },

    renderTabs() {
      if (this._renderTabsFrame) {
        window.cancelAnimationFrame(this._renderTabsFrame);
        this._renderTabsFrame = 0;
      }
      if (!window.gBrowser) return;
      this.updateReloadButton();

      const allTabs = Array.from(window.gBrowser.tabs || []);
      const manager = window.gHilalWorkspaces;
      const activeWsId = manager?._activeId;

      const filterByWorkspace = activeWsId && this.workspacesEnabled();
      const visibleTabs = allTabs.filter(tab => {
        if (tab.hidden || tab.closing || !tab.isConnected) return false;
        if (tab.isOpen !== undefined && !tab.isOpen) return false;
        // A page shown in Peek floats over its parent tab (HilalPeek.js).
        if (tab.hasAttribute("hilal-peek")) return false;
        if (filterByWorkspace) {
          const tabWs =
            typeof manager._getTabWorkspace === "function"
              ? manager._getTabWorkspace(tab)
              : tab.getAttribute("hilal-workspace");
          if (tabWs && tabWs !== activeWsId && !tab.pinned) {
            return false;
          }
        }
        return true;
      });

      // Each tab group gets a header row before its tabs, which Firefox
      // keeps next to each other. A collapsed group still lists its
      // selected tab, as Firefox's own tab strip does.
      const items = [];
      const listedGroups = new Set();
      for (const tab of visibleTabs) {
        const group = tab.group;
        if (group && !listedGroups.has(group)) {
          listedGroups.add(group);
          items.push(group);
        }
        if (!group || !group.collapsed || group.isTabVisibleInGroup(tab)) {
          items.push(tab);
        }
      }

      const workspaceChanged =
        this._lastRenderedWorkspaceId !== undefined &&
        this._lastRenderedWorkspaceId !== activeWsId;
      this._lastRenderedWorkspaceId = activeWsId;

      // With both a sidebar and a tab strip, every tab shows in one of them:
      // what is kept (pinned tabs and folders) in the sidebar, the open tabs
      // on top.
      const dual = this.tabMode === "dual";
      const kept = item => item.localName == "tab-group" || item.pinned || !!item.group;
      if (dual || this.tabMode === "vertical") {
        this.renderVerticalTabs(dual ? items.filter(kept) : items, { animate: !workspaceChanged });
      }
      if (dual || this.tabMode === "horizontal") {
        this.renderHorizontalTabs(dual ? items.filter(item => !kept(item)) : items, { animate: !workspaceChanged });
      }

      this.updateNavButtons();
    },

    // Plays the enter animation once. Elements created in a hidden tab list
    // never get animationend, so a timer clears the class as well.
    markEntering(el) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      el.classList.add("hilal-tab-entering");
      const done = event => {
        if (event && event.target != el) {
          return;
        }
        clearTimeout(timer);
        el.classList.remove("hilal-tab-entering");
        el.removeEventListener("animationend", done);
      };
      const timer = setTimeout(done, 500);
      el.addEventListener("animationend", done);
    },

    liveTabElements(container) {
      return container.querySelectorAll(":scope > :not(.hilal-tab-leaving)");
    },

    // Animate closed rows and collapsed groups. Drop the old rows immediately
    // when the user switches workspaces.
    retireTabElements(container, existing, visibleTabs, { animate = true } = {}) {
      if (!existing.size || (existing.size === visibleTabs.length &&
          visibleTabs.every(item => existing.has(item)))) {
        return;
      }
      const visible = new Set(visibleTabs);
      const leaving = [...existing].filter(([item]) => !visible.has(item));
      const shouldAnimate =
        animate && leaving.length > 0 &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      for (const [tab, el] of leaving) {
        existing.delete(tab);
        if (!shouldAnimate) {
          el.remove();
          continue;
        }
        el._tab = null;
        el._group = null;
        el.tabIndex = -1;
        el.classList.remove("hilal-tab-entering");
        el.classList.add("hilal-tab-leaving");
        const done = event => {
          if (event && event.target != el) {
            return;
          }
          clearTimeout(timer);
          el.removeEventListener("animationend", done);
          el.remove();
        };
        // Removes it even if the animation never runs, e.g. while hidden.
        const timer = setTimeout(done, 400);
        el.addEventListener("animationend", done);
      }
    },

    // Firefox's group colors: the plain shade is for light themes, the
    // -invert one for dark themes.
    groupColor(group) {
      const color = group.color || "gray";
      return MaterialYouTheme.isDarkMode()
        ? `var(--tab-group-color-${color}-invert)`
        : `var(--tab-group-color-${color})`;
    },

    // ---- Sorting the sidebar's tabs with the pointer ----
    // As in Arc: the row lifts and follows the pointer, the other rows slide
    // aside on a spring to make room, and letting go puts it there. A
    // folder's header moves the whole folder. Where a tab lands decides its
    // folder: between two tabs of a folder it joins it; at a folder's end
    // the pointer decides, indented to stay inside, flush to leave. HTML
    // drag and drop, with its ghost image and drop lines, stays for the
    // pinned tiles and the top bar.

    SORT_THRESHOLD: 5,
    SORT_INDENT: 28,

    setupPointerSort(list, horizontal = false) {
      list._sortHorizontal = horizontal;
      list.addEventListener("pointerdown", e => this.onSortPointerDown(e, list));
      // A press on a row's title or favicon would start the platform's own
      // drag of that text or image, which cancels the pointer and leaves the
      // row behind. Rows that sort with the pointer never start one.
      list.addEventListener(
        "dragstart",
        e => {
          if (this._sortPress === list || this._sort?.list === list) {
            e.preventDefault();
            e.stopPropagation();
          }
        },
        true
      );
      if (this._sortClickGuard) {
        return;
      }
      this._sortClickGuard = true;
      // The click that ends a sort must not select the tab or toggle the
      // folder it started on.
      window.addEventListener(
        "click",
        e => {
          if (this._sortJustEnded) {
            e.stopPropagation();
            e.preventDefault();
          }
        },
        true
      );
    },

    sortRows(list) {
      return [...this.liveTabElements(list)].filter(
        r => (r._tab && !r._tab.pinned) || (r._group && !r._tab)
      );
    },

    onSortPointerDown(e, list) {
      if (e.button != 0 || e.ctrlKey || e.metaKey || e.shiftKey || this._sort) {
        return;
      }
      const row = e.target.closest(".hilal-tab-pill, .hilal-htab, .hilal-tab-group-header");
      if (
        !row ||
        row.parentNode != list ||
        row._tab?.pinned ||
        // Right to left, the top bar's rows run against the DOM order; it
        // keeps HTML drag and drop there.
        (list._sortHorizontal && document.dir == "rtl") ||
        e.target.closest("button, input, .hilal-tab-close-btn, .hilal-tab-sound-btn, .hilal-htab-close")
      ) {
        return;
      }
      this._sortPress = list;
      const start = { x: e.clientX, y: e.clientY };
      const move = ev => {
        if (!this._sort) {
          if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < this.SORT_THRESHOLD) {
            return;
          }
          this.beginSort(list, row, start);
        }
        ev.preventDefault();
        const sort = this._sort;
        if (!sort) return;
        sort.x = ev.clientX;
        sort.y = ev.clientY;
        if (!sort.pointerFrame) {
          sort.pointerFrame = requestAnimationFrame(() => {
            sort.pointerFrame = 0;
            if (this._sort === sort) this.updateSort(sort.x, sort.y);
          });
        }
      };
      const cleanup = () => {
        this._sortPress = null;
        window.removeEventListener("pointermove", move, true);
        window.removeEventListener("pointerup", up, true);
        window.removeEventListener("pointercancel", up, true);
        window.removeEventListener("keydown", key, true);
      };
      const up = ev => {
        cleanup();
        if (this._sort) {
          if (ev.type === "pointerup") this.updateSort(ev.clientX, ev.clientY);
          this.endSort(ev.type == "pointerup");
        }
      };
      const key = ev => {
        if (ev.key == "Escape" && this._sort) {
          ev.preventDefault();
          ev.stopPropagation();
          cleanup();
          this.endSort(false);
        }
      };
      window.addEventListener("pointermove", move, true);
      window.addEventListener("pointerup", up, true);
      window.addEventListener("pointercancel", up, true);
      window.addEventListener("keydown", key, true);
    },

    // The sidebar sorts top to bottom, the top bar left to right; the code
    // reads positions along that axis.
    sortAxis(list) {
      return list._sortHorizontal
        ? { start: "left", size: "width", scroll: "scrollLeft", client: "clientX", translate: "translateX", gap: "columnGap" }
        : { start: "top", size: "height", scroll: "scrollTop", client: "clientY", translate: "translateY", gap: "rowGap" };
    },

    beginSort(list, row, start) {
      const ax = this.sortAxis(list);
      const rows = this.sortRows(list);
      const group = row._tab ? null : row._group;
      // What moves: a tab's row, or a folder's header with its rows.
      const block = group
        ? rows.filter(r => r === row || r._tab?.group === group)
        : [row];
      const gap = parseFloat(getComputedStyle(list)[ax.gap]) || 0;
      const box = list.getBoundingClientRect();
      const pos = r => {
        const b = r.getBoundingClientRect();
        return { start: b[ax.start] - box[ax.start] + list[ax.scroll], size: b[ax.size] };
      };
      const first = pos(block[0]);
      const last = pos(block.at(-1));
      const blockStart = first.start;
      const blockSize = last.start + last.size - blockStart + gap;
      // Every other row, with its middle and end where it stands now.
      const others = rows
        .filter(r => !block.includes(r))
        .map(r => {
          const p = pos(r);
          return { row: r, after: p.start > blockStart, mid: p.start + p.size / 2, end: p.start + p.size };
        });
      this._sort = {
        list, row, block, group, others, blockStart, blockSize, gap, ax,
        horizontal: !!list._sortHorizontal,
        startPointer: start[ax.client == "clientX" ? "x" : "y"],
        startScroll: list[ax.scroll],
        boxStart: box[ax.start],
        left: box.left,
        index: others.filter(o => !o.after).length,
        join: row._tab?.group || null,
        x: start.x,
        y: start.y,
      };
      list.setAttribute("sorting", "true");
      for (const r of block) {
        r.classList.add("sort-lifted");
      }
      for (const o of others) {
        o.row.classList.add("sort-shifting");
      }
    },

    // Where the block would go, given the pointer.
    sortTarget(s, x, y) {
      const pointer = s.horizontal ? x : y;
      const delta = pointer - s.startPointer + (s.list[s.ax.scroll] - s.startScroll);
      // A row trades places once the block's edge passes its middle: the
      // trailing edge for rows after it, the leading edge for rows before.
      const lead = s.blockStart + delta;
      const trail = lead + s.blockSize - s.gap;
      let index = s.others.filter(o => (o.after ? trail > o.mid : lead >= o.mid)).length;
      const rowAt = i => s.others[i]?.row;
      if (s.group) {
        // A folder only goes between other folders and loose tabs.
        while (index > 0 && rowAt(index)?._tab?.group && rowAt(index)._tab.group !== s.group) {
          index++;
          if (index >= s.others.length) {
            break;
          }
        }
        return { delta, index, join: null };
      }
      const prev = rowAt(index - 1);
      const next = rowAt(index);
      const folderOf = r => (r ? r._tab?.group || (r._tab ? null : r._group) : null);
      let join = null;
      if (next?._tab?.group && folderOf(prev) == next._tab.group) {
        // Between a folder's header or tab and its next tab: inside it.
        join = next._tab.group;
      } else if (folderOf(prev)) {
        if (!s.horizontal) {
          // At a folder's end in the sidebar: indented stays inside, flush
          // leaves.
          if (x - s.left > this.SORT_INDENT) {
            join = folderOf(prev);
          }
        } else {
          // In the top bar: over the folder's last tab stays inside, past
          // it leaves.
          const end = s.others[index - 1].end;
          if (pointer - s.boxStart + s.list[s.ax.scroll] <= end + 8) {
            join = folderOf(prev);
          }
        }
      }
      return { delta, index, join };
    },

    l10nSync(id) {
      this._syncL10n ??= new Localization(["browser/hilal.ftl"], true);
      return this._syncL10n.formatValueSync(id);
    },

    // With both a sidebar and a tab strip, a tab can be let go over the other
    // one: over a folder it goes in, elsewhere in the sidebar it is pinned,
    // and over the strip it leaves its folder.
    sortDestination(s, x, y) {
      if (this.tabMode !== "dual" || s.group) {
        return null;
      }
      const area = document.getElementById(s.horizontal ? "hilal-sidebar" : "hilal-horizontal-tabs");
      const under = document.elementFromPoint(x, y);
      if (!area?.contains(under)) {
        return null;
      }
      if (!s.horizontal) {
        return { el: area };
      }
      const row = under.closest(".hilal-tab-pill, .hilal-tab-group-header");
      const group = row?._tab?.group || row?._group || null;
      return { el: group ? row : area, group };
    },

    markSortDestination(s, destination) {
      if (s.destination?.el !== destination?.el) {
        s.destination?.el.removeAttribute("sort-destination");
        destination?.el.setAttribute("sort-destination", "true");
      }
      s.destination = destination;
    },

    updateSort(x, y) {
      const s = this._sort;
      s.x = x;
      s.y = y;
      this.markSortDestination(s, this.sortDestination(s, x, y));
      const { delta, index, join } = this.sortTarget(s, x, y);
      for (const r of s.block) {
        r.style.transform = `${s.ax.translate}(${delta}px)`;
      }
      s.index = index;
      s.join = join;
      for (const [i, o] of s.others.entries()) {
        let shift = 0;
        if (o.after && i < index) {
          shift = -s.blockSize;
        } else if (!o.after && i >= index) {
          shift = s.blockSize;
        }
        if ((o.shift || 0) !== shift) {
          o.row.style.transform = shift ? `${s.ax.translate}(${shift}px)` : "";
          o.shift = shift;
        }
      }
      if (!s.group) {
        s.row.toggleAttribute("sort-in-folder", !!join);
        if (join) {
          s.row.style.setProperty("--hilal-group-color", this.groupColor(join));
        }
      }
      this.autoScrollSort();
    },

    // Near the list's ends, the list scrolls by itself.
    autoScrollSort() {
      const s = this._sort;
      if (!s || s.scrolling) {
        return;
      }
      const box = s.list.getBoundingClientRect();
      const p = s.horizontal ? s.x : s.y;
      const lo = s.horizontal ? box.left : box.top;
      const hi = s.horizontal ? box.right : box.bottom;
      const speed = p < lo + 32 ? -8 : p > hi - 32 ? 8 : 0;
      if (!speed) {
        return;
      }
      s.scrolling = true;
      requestAnimationFrame(() => {
        if (this._sort !== s) {
          return;
        }
        s.scrolling = false;
        const before = s.list[s.ax.scroll];
        s.list[s.ax.scroll] += speed;
        if (s.list[s.ax.scroll] != before) {
          this.updateSort(s.x, s.y);
        }
      });
    },

    endSort(commit) {
      const s = this._sort;
      this._sort = null;
      const { destination } = s;
      this.markSortDestination(s, null);
      this._sortJustEnded = true;
      setTimeout(() => (this._sortJustEnded = false), 0);
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Where the lifted rows stand now, to glide them from there.
      const lifted = s.block.map(r => ({ row: r, at: r.getBoundingClientRect()[s.ax.start] }));
      if (commit) {
        // The other rows already stand where the move leaves them: their
        // offsets go at once, with the move.
        for (const o of s.others) {
          o.row.classList.remove("sort-shifting");
          o.row.style.transform = "";
        }
        if (destination) {
          this.commitToDestination(s.row._tab, destination, s.horizontal);
        } else {
          this.commitSort(s);
        }
        this.renderTabs();
      } else {
        // Cancelled: the others slide back.
        for (const o of s.others) {
          o.row.style.transform = "";
        }
        setTimeout(() => {
          for (const o of s.others) {
            o.row.classList.remove("sort-shifting");
          }
        }, 260);
      }
      for (const { row, at } of lifted) {
        row.style.transform = "";
        row.classList.remove("sort-lifted");
        row.removeAttribute("sort-in-folder");
        if (!row.isConnected || still) {
          continue;
        }
        const delta = at - row.getBoundingClientRect()[s.ax.start];
        if (delta) {
          row.animate(
            [{ transform: `${s.ax.translate}(${delta}px)` }, { transform: "none" }],
            { duration: 320, easing: "cubic-bezier(0.38, 1.21, 0.22, 1)" }
          );
        }
      }
      s.list.removeAttribute("sorting");
    },

    commitToDestination(tab, { group }, toSidebar) {
      const gBrowser = window.gBrowser;
      if (!toSidebar) {
        gBrowser.ungroupTab(tab);
      } else if (group) {
        gBrowser.moveTabToExistingGroup(tab, group);
      } else {
        gBrowser.pinTab(tab);
      }
    },

    commitSort(s) {
      const gBrowser = window.gBrowser;
      const prev = s.others[s.index - 1]?.row;
      const next = s.others[s.index]?.row;
      const itemOf = r => (r ? r._tab?.group || r._tab || r._group : null);
      if (s.group) {
        const after = itemOf(prev);
        const before = itemOf(next);
        if (before && before !== s.group) {
          gBrowser.moveTabBefore(s.group, before);
        } else if (after && after !== s.group) {
          gBrowser.moveTabAfter(s.group, after);
        }
        return;
      }
      const tab = s.row._tab;
      if (s.join) {
        if (next?._tab?.group === s.join) {
          gBrowser.moveTabBefore(tab, next._tab);
        } else if (prev?._tab?.group === s.join && prev._tab !== tab) {
          gBrowser.moveTabAfter(tab, prev._tab);
        } else if (tab.group !== s.join) {
          gBrowser.moveTabToExistingGroup(tab, s.join);
        }
        return;
      }
      // Loose: next to the loose tab or folder it landed by.
      if (next) {
        gBrowser.moveTabBefore(tab, next._tab && !next._tab.group ? next._tab : itemOf(next));
      } else if (prev) {
        gBrowser.moveTabAfter(tab, itemOf(prev));
      }
    },

    // ---- Drag and drop in the tab lists ----
    // Tabs and folders move the way Firefox's own tab strip moves them: a
    // tab placed next to a tab in a folder joins that folder, one placed
    // next to a loose tab or a whole folder leaves it. A tab dropped on a
    // folder's header goes into the folder (on its leading edge, before
    // it), and the header drags the whole folder. Moves go through
    // moveTabBefore/moveTabAfter, which know about folders and pinned tabs;
    // a plain index cannot say on which side of a folder's edge a tab lands.

    _draggedTab: null,
    _draggedGroup: null,

    // The tab or folder a row stands for.
    rowItem(row) {
      return row._tab || row._group || null;
    },

    // "before", "after" or "into", from where the pointer is over the row.
    dropZone(row, event, horizontal) {
      const rect = row.getBoundingClientRect();
      // Pinned tiles sit in a grid, so they read left to right too.
      const across = horizontal || row._tab?.pinned;
      let along = across
        ? (event.clientX - rect.left) / rect.width
        : (event.clientY - rect.top) / rect.height;
      if (across && document.dir == "rtl") {
        along = 1 - along;
      }
      if (row._group && this._draggedTab) {
        return along < 0.3 ? "before" : "into";
      }
      return along < 0.5 ? "before" : "after";
    },

    canDropOn(row) {
      const tab = this._draggedTab;
      const group = this._draggedGroup;
      const target = row._tab;
      if (target) {
        if (target === tab || (group && target.group === group)) {
          return false;
        }
        // Pinned tabs stay among pinned tabs, the rest among the rest.
        return !!target.pinned == !!tab?.pinned;
      }
      if (row._group) {
        return row._group !== group && !tab?.pinned;
      }
      return false;
    },

    showDropZone(row, zone) {
      row.classList.toggle("drop-before", zone == "before");
      row.classList.toggle("drop-after", zone == "after");
      row.classList.toggle("drop-into", zone == "into");
    },

    clearDropZone(row) {
      row.classList.remove("drop-before", "drop-after", "drop-into");
    },

    dropOn(row, zone) {
      const gBrowser = window.gBrowser;
      const tab = this._draggedTab;
      const group = this._draggedGroup;
      if (group) {
        // A folder lands next to a tab, or next to the folder that tab is in.
        const target = row._tab ? row._tab.group || row._tab : row._group;
        if (zone == "before") {
          gBrowser.moveTabBefore(group, target);
        } else {
          gBrowser.moveTabAfter(group, target);
        }
      } else if (tab && row._tab) {
        if (zone == "before") {
          gBrowser.moveTabBefore(tab, row._tab);
        } else {
          gBrowser.moveTabAfter(tab, row._tab);
        }
      } else if (tab && row._group) {
        if (zone == "before") {
          gBrowser.moveTabBefore(tab, row._group);
        } else {
          if (tab.group !== row._group) {
            gBrowser.moveTabToExistingGroup(tab, row._group);
          }
          const first = row._group.tabs[0];
          if (first && first !== tab) {
            gBrowser.moveTabBefore(tab, first);
          }
        }
      }
      this.renderTabs();
    },

    endDrag() {
      for (const row of document.querySelectorAll(
        ":is(#hilal-tab-list, #hilal-horizontal-tab-list) :is(.dragging, .drop-before, .drop-after, .drop-into)"
      )) {
        row.classList.remove("dragging");
        this.clearDropZone(row);
      }
      this._draggedTab = null;
      this._draggedGroup = null;
    },

    wireRowDrag(row, horizontal) {
      row.addEventListener("dragstart", e => {
        const item = this.rowItem(row);
        if (!item) {
          return;
        }
        if (row._tab) {
          this._draggedTab = row._tab;
        } else {
          this._draggedGroup = row._group;
        }
        row.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", row._tab?.label || row._group?.label || "hilal");
      });
      row.addEventListener("dragover", e => {
        if (!this.canDropOn(row)) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        e.dataTransfer.dropEffect = "move";
        this.showDropZone(row, this.dropZone(row, e, horizontal));
      });
      row.addEventListener("dragleave", () => this.clearDropZone(row));
      row.addEventListener("drop", e => {
        if (!this.canDropOn(row)) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        const zone = this.dropZone(row, e, horizontal);
        this.clearDropZone(row);
        this.dropOn(row, zone);
      });
      row.addEventListener("dragend", () => this.endDrag());
    },

    // Pinned tabs drag the platform's way. In the dual layout they live in the
    // sidebar, and one dropped on the tab strip is unpinned.
    wireUnpinDrop(strip) {
      const pinned = () =>
        this.tabMode === "dual" && this._draggedTab?.pinned ? this._draggedTab : null;
      strip.addEventListener(
        "dragover",
        e => {
          if (pinned()) {
            e.preventDefault();
            e.stopPropagation();
            e.dataTransfer.dropEffect = "move";
            strip.setAttribute("sort-destination", "true");
          }
        },
        true
      );
      strip.addEventListener("dragleave", () => strip.removeAttribute("sort-destination"));
      strip.addEventListener(
        "drop",
        e => {
          strip.removeAttribute("sort-destination");
          const tab = pinned();
          if (tab) {
            e.preventDefault();
            e.stopPropagation();
            window.gBrowser.unpinTab(tab);
          }
        },
        true
      );
    },

    // The space after the last row takes a tab or folder to the end of the
    // list, outside any folder: the only way out of a folder that is last.
    wireListEndDrop(list) {
      if (!list || list._hilalEndDrop) {
        return;
      }
      list._hilalEndDrop = true;
      const last = () => {
        const rows = [...this.liveTabElements(list)].filter(r => !r._tab?.pinned);
        const item = this.rowItem(rows.at(-1) || {});
        return item?.group || item;
      };
      const overRow = e =>
        e.target.closest?.(".hilal-tab-pill, .hilal-htab, .hilal-tab-group-header");
      list.addEventListener("dragover", e => {
        if (overRow(e)) {
          return;
        }
        const target = last();
        if ((this._draggedTab && !this._draggedTab.pinned) || this._draggedGroup) {
          if (target && target !== this._draggedGroup) {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
          }
        }
      });
      list.addEventListener("drop", e => {
        if (overRow(e)) {
          return;
        }
        const target = last();
        const item = this._draggedGroup || this._draggedTab;
        if (!item || !target || target === item || item.pinned) {
          return;
        }
        e.preventDefault();
        window.gBrowser.moveTabAfter(item, target);
        this.renderTabs();
      });
    },

    // A group header shows the group's name and color, collapses or expands
    // the group on click, and opens Firefox's group editor (rename, color,
    // ungroup, delete) from its menu button or context menu.
    createGroupHeader(group, horizontal) {
      const header = document.createElement("div");
      header.className = horizontal
        ? "hilal-tab-group-header hilal-htab-group"
        : "hilal-tab-group-header";
      header._group = group;
      header.setAttribute("role", "button");
      header.tabIndex = 0;

      // A folder, like Arc's: closed or open with the group, in its color.
      const chevron = document.createElement("i");
      chevron.className = "tiny hilal-tab-group-chevron hilal-tab-group-icon";
      chevron.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.className = "hilal-tab-group-label";
      const count = document.createElement("span");
      count.className = "hilal-tab-group-count";
      const more = document.createElement("button");
      more.className = "circle transparent small hilal-tab-group-more";
      more.tabIndex = -1;
      more.innerHTML = '<i aria-hidden="true" class="tiny">more_horiz</i>';
      const editLabel = window.gBrowser.tabLocalization?.formatValueSync(
        "tab-group-editor-title-edit"
      );
      if (editLabel) {
        more.title = editLabel;
        more.setAttribute("aria-label", editLabel);
      }
      header.append(chevron, label, count, more);
      // The pointer sorts folders, in the sidebar and the top bar
      // (setupPointerSort).
      header.draggable = false;
      this.wireRowDrag(header, horizontal);

      const toggle = () => {
        if (header._group) {
          header._group.collapsed = !header._group.collapsed;
        }
      };
      header.addEventListener("click", e => {
        if (e.button == 0) {
          toggle();
        }
      });
      header.addEventListener("keydown", e => {
        if (e.key == "Enter" || e.key == " ") {
          e.preventDefault();
          e.stopPropagation();
          toggle();
        }
      });
      header.addEventListener("contextmenu", e => {
        e.preventDefault();
        e.stopPropagation();
        if (header._group) {
          this.openGroupEditor(header._group, header);
        }
      });
      more.addEventListener("click", e => {
        e.stopPropagation();
        if (header._group) {
          this.openGroupEditor(header._group, header);
        }
      });
      return header;
    },

    updateGroupHeader(header, group) {
      const name = group.label || group.defaultGroupName;
      const label = header.querySelector(".hilal-tab-group-label");
      if (label.textContent !== name) {
        label.textContent = name;
      }
      header.title = name;
      header.style.setProperty("--hilal-group-color", this.groupColor(group));
      header.toggleAttribute("collapsed", group.collapsed);
      header.setAttribute("aria-expanded", !group.collapsed);
      header.querySelector(".hilal-tab-group-chevron").textContent =
        group.collapsed ? "folder" : "folder_open";
      header.querySelector(".hilal-tab-group-count").textContent =
        group.collapsed ? String(group.tabs.length) : "";
    },

    placeGroupHeader(container, existing, group, index, horizontal) {
      let header = existing.get(group);
      if (!header) {
        header = this.createGroupHeader(group, horizontal);
        existing.set(group, header);
        this.markEntering(header);
      }
      this.updateGroupHeader(header, group);
      const currentChild = this.liveTabElements(container)[index];
      if (currentChild !== header) {
        container.insertBefore(header, currentChild || null);
      }
    },

    updateGroupMember(row, tab) {
      const group = tab.group;
      row.classList.toggle("in-group", !!group);
      if (group) {
        row.style.setProperty("--hilal-group-color", this.groupColor(group));
      } else {
        row.style.removeProperty("--hilal-group-color");
      }
    },

    // The editor anchors to the group's label in the native tab strip,
    // which the shell hides, so open it against the shell's header.
    openGroupEditor(group, anchor, { create = false } = {}) {
      const menu = window.gBrowser?.tabGroupMenu;
      const panel = menu?.querySelector("panel");
      if (!panel) {
        return;
      }
      const openPopup = panel.openPopup;
      panel.openPopup = (_anchor, options) =>
        openPopup.call(panel, anchor, options);
      try {
        if (create) {
          menu.openCreateModal(group);
        } else {
          menu.openEditModal(group);
        }
      } finally {
        delete panel.openPopup;
      }
    },

    // Arc's "New folder": a tab group holding a fresh tab, named right away
    // in Firefox's group editor next to its folder.
    newTabGroup() {
      const gBrowser = window.gBrowser;
      const manager = window.gHilalWorkspaces;
      // The tab starts in the workspace's container. A tab opened outside it
      // would be replaced by a copy in the container, and the group would
      // close with the original.
      let tab =
        manager?._activeId && this.workspacesEnabled()
          ? manager._createWorkspaceTab(manager._activeId, { select: true })
          : null;
      if (!tab) {
        tab = gBrowser.addTrustedTab("about:newtab", { inBackground: false });
        if (manager?._activeId) {
          manager._setTabWorkspace(tab, manager._activeId);
        }
      }
      gBrowser.selectedTab = tab;
      // A user-made group fires TabGroupCreateByUser, which opens the editor
      // next to its folder (see onTabGroupCreateByUser).
      return gBrowser.addTabGroup([tab], {
        insertBefore: tab,
        isUserTriggered: true,
        telemetryUserCreateSource: "unknown",
      });
    },

    // The visible folder header of a group, in whichever tab list shows it.
    groupHeaderFor(group) {
      return [
        ...document.querySelectorAll(
          "#hilal-tab-list .hilal-tab-group-header, #hilal-horizontal-tab-list .hilal-tab-group-header"
        ),
      ].find(el => el._group == group && el.checkVisibility());
    },

    // Firefox opens its editor for a new group next to the group's label in
    // the native tab strip, which Hilal hides. There the panel closes at
    // once, Firefox reads that as Cancel and removes the group again. This
    // covers the new folder button, "Add tab to new group" and the rest.
    onTabGroupCreateByUser(event) {
      const group = event.target;
      event.stopImmediatePropagation();
      this.renderTabs();
      const header = this.groupHeaderFor(group);
      if (header) {
        this.openGroupEditor(group, header, { create: true });
      }
    },

    renderVerticalTabs(items, { animate = true } = {}) {
      const container = document.getElementById("hilal-tab-list");
      if (!container) return;
      const hadFocus = container.contains(document.activeElement);

      const existingPills = new Map();
      for (const child of Array.from(container.children)) {
        const item = child._tab || child._group;
        if (item) {
          existingPills.set(item, child);
        }
      }

      this.retireTabElements(container, existingPills, items, { animate });

      items.forEach((item, index) => {
        if (item.localName == "tab-group") {
          this.placeGroupHeader(container, existingPills, item, index, false);
          return;
        }
        const tab = item;
        let pill = existingPills.get(tab);
        const isSelected = tab.selected || tab === window.gBrowser.selectedTab ||
          tab.hasAttribute("hilal-peek-parent");
        const isMultiSelected = !!tab.multiselected;
        // A Peek uses a split view underneath; it is not shown as one.
        const splitview = tab.splitview?.hasAttribute("hilal-peek") ? null : tab.splitview;
        const isSplit = !!splitview;
        const isSplitActive = isSplit && splitview.hasActiveTab;
        const isSplitPartner = isSplitActive && !isSelected;
        const splitIndex = isSplit ? splitview.tabs.indexOf(tab) : -1;
        const isSplitFirst = splitIndex === 0;
        const isSplitLast = isSplit && splitIndex === splitview.tabs.length - 1;

        if (!pill) {
          pill = this.createTabPill(tab);
          existingPills.set(tab, pill);
          this.markEntering(pill);
        }

        pill.classList.toggle("active", isSelected);
        pill.setAttribute("aria-selected", isSelected || isMultiSelected);
        pill.classList.toggle("multiselected", isMultiSelected && !isSelected);
        pill.classList.toggle("split-tab", isSplit);
        pill.classList.toggle("split-active", isSplitActive);
        pill.classList.toggle("split-partner", isSplitPartner);
        pill.classList.toggle("split-first", isSplitFirst);
        pill.classList.toggle("split-last", isSplitLast);
        if (isSplit) {
          pill.dataset.splitId = splitview.splitViewId || "";
        } else {
          delete pill.dataset.splitId;
        }

        const splitBadge = pill.querySelector(".hilal-split-badge");
        if (splitBadge) {
          splitBadge.style.display = isSplit ? "inline-flex" : "none";
          splitBadge.classList.toggle("active", isSplitActive);
        }

        this.updateTabPillContent(pill, tab);
        this.updateGroupMember(pill, tab);

        const currentChild = this.liveTabElements(container)[index];
        if (currentChild !== pill) {
          container.insertBefore(pill, currentChild || null);
        }
      });
      this.updateScrollEdges(container);
      this.syncTabListFocus(container, hadFocus);
    },

    renderHorizontalTabs(items, { animate = true } = {}) {
      const container = document.getElementById("hilal-horizontal-tab-list");
      if (!container) return;
      const hadFocus = container.contains(document.activeElement);

      const existingTabs = new Map();
      for (const child of Array.from(container.children)) {
        const item = child._tab || child._group;
        if (item) {
          existingTabs.set(item, child);
        }
      }

      this.retireTabElements(container, existingTabs, items, { animate });

      items.forEach((item, index) => {
        if (item.localName == "tab-group") {
          this.placeGroupHeader(container, existingTabs, item, index, true);
          return;
        }
        const tab = item;
        let htab = existingTabs.get(tab);
        const isSelected = tab.selected || tab === window.gBrowser.selectedTab ||
          tab.hasAttribute("hilal-peek-parent");
        const isMultiSelected = !!tab.multiselected;
        // A Peek uses a split view underneath; it is not shown as one.
        const splitview = tab.splitview?.hasAttribute("hilal-peek") ? null : tab.splitview;
        const isSplit = !!splitview;
        const isSplitActive = isSplit && splitview.hasActiveTab;
        const isSplitPartner = isSplitActive && !isSelected;
        const splitIndex = isSplit ? splitview.tabs.indexOf(tab) : -1;
        const isSplitFirst = splitIndex === 0;
        const isSplitLast = isSplit && splitIndex === splitview.tabs.length - 1;

        if (!htab) {
          htab = this.createHorizontalTab(tab);
          existingTabs.set(tab, htab);
          this.markEntering(htab);
        }

        htab.classList.toggle("active", isSelected);
        htab.setAttribute("aria-selected", isSelected || isMultiSelected);
        htab.classList.toggle("secondary-container", isSelected);
        htab.classList.toggle("multiselected", isMultiSelected && !isSelected);
        htab.classList.toggle("split-tab", isSplit);
        htab.classList.toggle("split-active", isSplitActive);
        htab.classList.toggle("split-partner", isSplitPartner);
        htab.classList.toggle("split-first", isSplitFirst);
        htab.classList.toggle("split-last", isSplitLast);
        if (isSplit) {
          htab.dataset.splitId = splitview.splitViewId || "";
        } else {
          delete htab.dataset.splitId;
        }

        const splitBadge = htab.querySelector(".hilal-split-badge");
        if (splitBadge) {
          splitBadge.style.display = isSplit ? "inline-flex" : "none";
          splitBadge.classList.toggle("active", isSplitActive);
        }

        this.updateHorizontalTabContent(htab, tab);
        this.updateGroupMember(htab, tab);

        const currentChild = this.liveTabElements(container)[index];
        if (currentChild !== htab) {
          container.insertBefore(htab, currentChild || null);
        }
      });
      this.syncTabListFocus(container, hadFocus);
    },

    syncUrl() {
      if (this._commandBar) {
        this.updateNavButtons();
        return;
      }
      const input = document.getElementById("hilal-url-input");
      const clearBtn = document.getElementById("hilal-url-clear-btn");
      const copyBtn = document.getElementById("hilal-url-copy-btn");
      const themeBtn = document.getElementById("hilal-url-theme-btn");
      const secIcon = document.getElementById("hilal-url-security-icon");
      if (!input || !window.gBrowser) return;

      const currentUri = window.gBrowser.currentURI?.spec || "";
      const isRealWebPage =
        currentUri.startsWith("http://") || currentUri.startsWith("https://");

      const isInputFocused = document.activeElement === input;
      const isUserTyping =
        isInputFocused &&
        input.value.trim().length > 0 &&
        input.value !== currentUri;

      if (!isUserTyping) {
        if (
          window.isBlankPageURL(currentUri) ||
          currentUri === "about:privatebrowsing" ||
          currentUri.startsWith("chrome://browser/content/hilal/newtab/")
        ) {
          input.value = "";
        } else {
          input.value = currentUri;
        }
        if (clearBtn) {
          clearBtn.style.display = "none";
        }
        if (copyBtn) {
          copyBtn.style.display =
            input.value.trim().length > 0 && isRealWebPage
              ? "inline-flex"
              : "none";
        }
        if (themeBtn) {
          themeBtn.style.display =
            input.value.trim().length > 0 && isRealWebPage
              ? "inline-flex"
              : "none";
        }
      } else {
        if (clearBtn) {
          clearBtn.style.display =
            input.value.trim().length > 0 ? "inline-flex" : "none";
        }
      }

      // Ensure star button is unhidden on web pages
      const starBtn = document.getElementById("star-button-box");
      if (starBtn) {
        if (isRealWebPage) {
          starBtn.removeAttribute("hidden");
        } else if (currentUri.startsWith("about:")) {
          starBtn.setAttribute("hidden", "true");
        }
      }

      const hostLabel = document.getElementById("hilal-url-host");
      if (hostLabel) {
        let host = "";
        if (!isUserTyping && input.value) {
          try {
            host = isRealWebPage
              ? window.gBrowser.currentURI.displayHost.replace(/^www\./, "")
              : input.value;
          } catch (e) {
            host = input.value;
          }
        }
        hostLabel.textContent = host;
      }

      this.updateSecurityIcon();
      this.mountNativeToolbarElements();
      this.updateNavButtons();
    },

    // Mirrors Firefox's identity state rather than the URL scheme, so broken
    // HTTPS (mixed content, certificate errors or overrides) is not shown
    // as secure.
    updateSecurityIcon() {
      const icon = document.getElementById("hilal-url-security-icon");
      const handler = window.gIdentityHandler;
      const uri = window.gBrowser?.currentURI;
      if (!icon || !handler || !uri) {
        return;
      }
      let name = "info";
      let secure = false;
      if (uri.schemeIs("https") || uri.schemeIs("http")) {
        secure =
          !!handler._isSecureConnection &&
          !handler._isCertUserOverridden &&
          !handler._isMixedActiveContentLoaded;
        name = secure ? "lock" : "no_encryption";
      } else if (handler._isCertErrorPage) {
        name = "no_encryption";
      }
      icon.textContent = name;
      icon.className = secure ? "small primary-text" : "small";
      icon.toggleAttribute("insecure", name === "no_encryption");
    },

    // Firefox's identity panel anchors to #identity-icon-box, which the shell
    // hides, so open it against the shell's own icon for this one call.
    openIdentityPanel(event) {
      const handler = window.gIdentityHandler;
      const anchor = document.getElementById("hilal-url-security-icon");
      if (!handler?._openPopup || !anchor) {
        return;
      }
      const nativeBox = handler._identityIconBox;
      Object.defineProperty(handler, "_identityIconBox", {
        value: anchor,
        configurable: true,
        writable: true,
      });
      try {
        handler._openPopup(event);
      } finally {
        Object.defineProperty(handler, "_identityIconBox", {
          value: nativeBox,
          configurable: true,
          writable: true,
        });
      }
    },

    // The downloads panel anchors to the button's badge stack. If a layout
    // ever leaves that without a box, open on the button: a popup cannot
    // open on an element without one.
    installDownloadsAnchor() {
      const button = window.DownloadsButton;
      if (!button?.getAnchor || button._hilalAnchor) {
        return;
      }
      const getAnchor = button.getAnchor.bind(button);
      button._hilalAnchor = true;
      button.getAnchor = () => {
        const anchor = getAnchor();
        if (anchor && !anchor.getBoundingClientRect().width) {
          return anchor.closest("toolbarbutton") || anchor;
        }
        return anchor;
      };
    },

    // Permission, password and add-on prompts anchor to icons inside the
    // hidden native urlbar; without a visible fallback they open at the
    // window's corner.
    installPopupAnchorFallback() {
      const notifications = window.PopupNotifications;
      if (!notifications || notifications._hilalAnchorFallback) {
        return;
      }
      const original = notifications._getVisibleAnchorElement;
      notifications._getVisibleAnchorElement = anchor => {
        const visible = original ? original(anchor) : anchor;
        if (visible?.checkVisibility()) {
          return visible;
        }
        const own = document.getElementById("hilal-url-security-icon");
        return own?.checkVisibility() ? own : visible;
      };
      notifications._hilalAnchorFallback = true;
    },

    updateNavButtons() {
      const backBtn = document.getElementById("hilal-back-btn");
      const forwardBtn = document.getElementById("hilal-forward-btn");
      if (backBtn && window.gBrowser) {
        const canBack =
          window.gBrowser.canGoBack ??
          window.gBrowser.webNavigation?.canGoBack ??
          false;
        backBtn.disabled = !canBack;
      }
      if (forwardBtn && window.gBrowser) {
        const canForward =
          window.gBrowser.canGoForward ??
          window.gBrowser.webNavigation?.canGoForward ??
          false;
        forwardBtn.disabled = !canForward;
      }
    },

    bindBrowserEvents() {
      if (!window.gBrowser) return;

      const tc = window.gBrowser.tabContainer;
      if (tc) {
        tc.addEventListener("TabOpen", event => {
          this.scheduleRenderTabs();
          const tab = event.target;
          if (tab === window.gBrowser.selectedTab) {
            this.syncUrl();
            setTimeout(() => {
              const spec = window.gBrowser.currentURI?.spec || "";
              if (
                !spec ||
                spec === "about:blank" ||
                spec === "about:newtab" ||
                spec === "about:home" ||
                spec.startsWith("chrome://browser/content/hilal/newtab/")
              ) {
                this.focusUrlInput(false);
              }
            }, 30);
          }
        });
        tc.addEventListener("TabClose", () => this.scheduleRenderTabs());
        tc.addEventListener("TabSelect", () => {
          this.hideSuggestions();
          this.scheduleRenderTabs();
          this.syncUrl();
        });
        tc.addEventListener("TabAttrModified", () => this.scheduleRenderTabs());
        tc.addEventListener("TabPinned", () => this.scheduleRenderTabs());
        tc.addEventListener("TabUnpinned", () => this.scheduleRenderTabs());
        tc.addEventListener("TabHide", () => this.scheduleRenderTabs());
        tc.addEventListener("TabShow", () => this.scheduleRenderTabs());
        tc.addEventListener("TabMultiSelect", () => this.scheduleRenderTabs());
      }

      window.addEventListener("TabMultiSelect", () => this.scheduleRenderTabs());
      // Capturing, so tabbrowser's own handler on the window never sees it.
      window.addEventListener("TabGroupCreateByUser", e => this.onTabGroupCreateByUser(e), true);
      for (const type of [
        "TabMove",
        "TabGrouped",
        "TabUngrouped",
        "TabGroupCreate",
        "TabGroupRemoved",
        "TabGroupUpdate",
        "TabGroupCollapse",
        "TabGroupExpand",
        "TabGroupMoved",
      ]) {
        window.addEventListener(type, () => this.scheduleRenderTabs());
      }
      window.addEventListener("TabSplitViewActivate", () => this.scheduleRenderTabs());
      window.addEventListener("TabSplitViewDeactivate", () => this.scheduleRenderTabs());
      window.addEventListener("SplitViewCreated", () => this.scheduleRenderTabs());
      window.addEventListener("SplitViewRemoved", () => this.scheduleRenderTabs());
      window.addEventListener("SplitViewTabChange", () => this.scheduleRenderTabs());

      window.gBrowser.addProgressListener({
        onLocationChange: (aWebProgress, aRequest, aLocation, aFlags) => {
          if (!aWebProgress || aWebProgress.isTopLevel) {
            this.syncUrl();
            this.scheduleRenderTabs();
            this.updateBoostButton();
            this.maybeReceiveSharedBoost(aWebProgress, aLocation);
          }
        },
      });

      window.gBrowser.tabContainer.addEventListener("TabSelect", () =>
        this.updateBoostButton()
      );
      MozXULElement.insertFTLIfNeeded("browser/hilal-boosts.ftl");
      const boostsObserver = () => this.updateBoostButton();
      Services.obs.addObserver(boostsObserver, "hilal-boosts-update");
      window.addEventListener(
        "unload",
        () => Services.obs.removeObserver(boostsObserver, "hilal-boosts-update"),
        { once: true }
      );
      this.updateBoostButton();

      // gIdentityHandler updates after progress listeners such as the one
      // above, so follow the native identity box it restyles instead.
      const identityBox = document.getElementById("identity-box");
      if (identityBox) {
        new MutationObserver(() => this.updateSecurityIcon()).observe(
          identityBox,
          { attributes: true, attributeFilter: ["class"] }
        );
      }
    },
  };

  // Compact mode hides the sidebar, the top bar or both until the pointer
  // reaches the window edge they sit on, and slides them back in over the
  // page instead of resizing it.
  const HilalCompactMode = {
    SIDEBAR_PREF: "hilal.compact.enabled",
    TOPBAR_PREF: "hilal.compact.hide_toolbox",
    HIDE_DELAY_MS: 350,
    _timers: {},

    init() {
      this._edges = {};
      for (const side of ["sidebar", "topbar"]) {
        const edge = document.createElement("div");
        edge.id = `hilal-compact-edge-${side}`;
        edge.className = "hilal-compact-edge";
        edge.addEventListener("mouseenter", () => this.reveal(side));
        edge.addEventListener("mouseleave", () => this.scheduleHide(side));
        document.body.appendChild(edge);
        this._edges[side] = edge;
      }
      this.placeTopbarEdge();
      for (const [side, id] of [
        ["sidebar", "hilal-sidebar"],
        ["topbar", "hilal-header-shell"],
      ]) {
        const panel = document.getElementById(id);
        if (!panel) {
          continue;
        }
        panel.addEventListener("mouseenter", () => this.reveal(side));
        panel.addEventListener("mouseleave", () => this.scheduleHide(side));
        panel.addEventListener("focusout", () => this.scheduleHide(side));
      }
      this._observer = () => this.apply();
      Services.prefs.addObserver(this.SIDEBAR_PREF, this._observer);
      Services.prefs.addObserver(this.TOPBAR_PREF, this._observer);
      window.addEventListener(
        "unload",
        () => {
          Services.prefs.removeObserver(this.SIDEBAR_PREF, this._observer);
          Services.prefs.removeObserver(this.TOPBAR_PREF, this._observer);
        },
        { once: true }
      );
      this.apply();
    },

    apply() {
      const root = document.documentElement;
      root.toggleAttribute(
        "hilal-compact-sidebar",
        Services.prefs.getBoolPref(this.SIDEBAR_PREF, false)
      );
      root.toggleAttribute(
        "hilal-compact-topbar",
        Services.prefs.getBoolPref(this.TOPBAR_PREF, false)
      );
    },

    toggle() {
      Services.prefs.setBoolPref(
        this.SIDEBAR_PREF,
        !Services.prefs.getBoolPref(this.SIDEBAR_PREF, false)
      );
    },

    placeTopbarEdge() {
      const edge = this._edges?.topbar;
      if (!edge) {
        return;
      }
      const parent = document.documentElement.hasAttribute("hilal-sidebar-toolbar")
        ? document.getElementById("hilal-sidebar")
        : document.body;
      if (edge.parentNode !== parent) {
        parent.prepend(edge);
      }
    },

    toggleTopbar() {
      Services.prefs.setBoolPref(
        this.TOPBAR_PREF,
        !Services.prefs.getBoolPref(this.TOPBAR_PREF, false)
      );
    },

    reveal(side) {
      clearTimeout(this._timers[side]);
      document.documentElement.setAttribute(`hilal-compact-show-${side}`, "true");
    },

    scheduleHide(side) {
      clearTimeout(this._timers[side]);
      this._timers[side] = setTimeout(() => {
        const panel = document.getElementById(
          side == "sidebar" ? "hilal-sidebar" : "hilal-header-shell"
        );
        // Stay open while the pointer is over the panel, it holds focus, or
        // one of its menus is open.
        if (
          panel?.matches(":hover, :focus-within") ||
          document.querySelector(
            "#hilal-workspaces-dropdown-menu[style*='flex']:not([closing]), #hilal-mode-context-menu[style*='flex']:not([closing]), #hilal-search-dropdown[style*='flex']:not([closing]), #hilal-boosts-menu:not([closing]), #hilal-app-menu:not([closing]), #hilal-color-panel:not([closing]), #hilal-closed-panel:not([closing]), #hilal-toolbar-menu:not([closing])"
          )
        ) {
          this.scheduleHide(side);
          return;
        }
        document.documentElement.removeAttribute(`hilal-compact-show-${side}`);
      }, this.HIDE_DELAY_MS);
    },
  };

  window.HilalCompactMode = HilalCompactMode;

  // Tab previews on hover: the page's thumbnail, title and site beside the
  // row, as Firefox's own tab strip shows them. Firefox's panel anchors to
  // its tab elements, which the shell hides, so the shell draws its own card
  // with the same thumbnails (PageThumbs). Follows Firefox's
  // browser.tabs.hoverPreview.enabled and .showThumbnails.
  const HilalTabPreview = {
    DELAY_MS: 500,
    // Moving straight on to another row shows its preview at once.
    WARM_MS: 600,
    THUMB_WIDTH: 280,
    THUMB_HEIGHT: 140,
    timer: 0,
    warmUntil: 0,
    row: null,

    init() {
      document.addEventListener("pointerover", e => this.onOver(e), true);
      document.addEventListener("pointerout", e => this.onOut(e), true);
      const hide = () => this.hide();
      document.addEventListener("pointerdown", hide, true);
      document.addEventListener("dragstart", hide, true);
      document.addEventListener("scroll", hide, true);
      window.addEventListener("blur", hide);
      gBrowser.tabContainer.addEventListener("TabSelect", hide);
      gBrowser.tabContainer.addEventListener("TabClose", hide);
    },

    enabled() {
      return Services.prefs.getBoolPref("browser.tabs.hoverPreview.enabled", true);
    },

    rowOf(node) {
      return node?.closest?.(".hilal-tab-pill, .hilal-htab") ?? null;
    },

    onOver(e) {
      const row = this.rowOf(e.target);
      if (!row || row == this.row) {
        return;
      }
      const tab = row._tab;
      this.row = row;
      clearTimeout(this.timer);
      if (!this.enabled() || !tab || tab.selected || tab.closing ||
          row.classList.contains("dragging") || e.buttons) {
        this.hide();
        return;
      }
      const delay = Date.now() < this.warmUntil ? 0 : this.DELAY_MS;
      this.timer = setTimeout(() => this.show(row, tab), delay);
    },

    onOut(e) {
      const row = this.rowOf(e.target);
      if (!row || row.contains(e.relatedTarget)) {
        return;
      }
      this.row = null;
      this.hide({ warm: true });
    },

    card() {
      let card = document.getElementById("hilal-tab-preview");
      if (!card) {
        card = document.createElement("div");
        card.id = "hilal-tab-preview";
        card.setAttribute("aria-hidden", "true");
        card.hidden = true;
        const thumb = document.createElement("div");
        thumb.className = "htp-thumb";
        const title = document.createElement("div");
        title.className = "htp-title";
        const host = document.createElement("div");
        host.className = "htp-host";
        card.append(thumb, title, host);
        document.documentElement.append(card);
      }
      return card;
    },

    show(row, tab) {
      if (!row.isConnected || tab.selected || tab.closing) {
        return;
      }
      const card = this.card();
      card.querySelector(".htp-title").textContent = tab.label;
      let host = "";
      try {
        host = tab.linkedBrowser.currentURI.displayHost.replace(/^www\./, "");
      } catch (e) {}
      card.querySelector(".htp-host").textContent = host;

      const thumb = card.querySelector(".htp-thumb");
      thumb.replaceChildren();
      const withThumb =
        Services.prefs.getBoolPref("browser.tabs.hoverPreview.showThumbnails", true) &&
        tab.linkedBrowser && !tab.hasAttribute("pending");
      thumb.hidden = !withThumb;
      if (withThumb) {
        const canvas = document.createElement("canvas");
        canvas.width = this.THUMB_WIDTH * window.devicePixelRatio;
        canvas.height = this.THUMB_HEIGHT * window.devicePixelRatio;
        window.PageThumbs.captureTabPreviewThumbnail(tab.linkedBrowser, canvas)
          .then(() => {
            if (this.row == row) {
              thumb.append(canvas);
            }
          })
          .catch(() => {});
      }

      card.hidden = false;
      this.place(card, row);
    },

    // Beside a vertical row, on the side away from the window edge; under a
    // horizontal tab. Kept inside the window.
    place(card, row) {
      const r = row.getBoundingClientRect();
      const w = card.offsetWidth;
      const h = card.offsetHeight;
      const margin = 8;
      let left;
      let top;
      if (row.classList.contains("hilal-htab")) {
        left = r.left;
        top = r.bottom + 6;
      } else {
        const sidebar = row.closest("#hilal-sidebar")?.getBoundingClientRect() ?? r;
        left = sidebar.right + 10;
        if (left + w > window.innerWidth - margin) {
          left = sidebar.left - w - 10;
        }
        top = r.top + r.height / 2 - h / 2;
      }
      left = Math.max(margin, Math.min(left, window.innerWidth - w - margin));
      top = Math.max(margin, Math.min(top, window.innerHeight - h - margin));
      card.style.left = `${Math.round(left)}px`;
      card.style.top = `${Math.round(top)}px`;
    },

    hide({ warm = false } = {}) {
      clearTimeout(this.timer);
      const card = document.getElementById("hilal-tab-preview");
      if (card && !card.hidden) {
        card.hidden = true;
        if (warm) {
          this.warmUntil = Date.now() + this.WARM_MS;
        }
      }
    },
  };

  window.gHilalTabPreview = HilalTabPreview;

  // Auto-archive, as Arc's: tabs nobody has looked at for a while close into
  // Recently closed, where they can be found and opened again. Pinned tabs,
  // tabs in folders, the current tab, tabs playing sound and split views
  // stay. hilal.tabs.archiveAfter: "off", "12h", "24h" or "7d". Tab ages
  // come from tab.lastAccessed, which the session keeps across restarts.
  const HilalTabArchive = {
    PREF: "hilal.tabs.archiveAfter",
    AGES: { "12h": 12 * 3600e3, "24h": 24 * 3600e3, "7d": 7 * 24 * 3600e3 },
    INTERVAL_MS: 10 * 60e3,

    init() {
      this.timer = setInterval(() => this.sweep(), this.INTERVAL_MS);
      // A first look once startup and session restore have settled.
      this.firstSweep = setTimeout(() => this.sweep(), 60e3);
      window.addEventListener("unload", () => {
        clearInterval(this.timer);
        clearTimeout(this.firstSweep);
      }, { once: true });
    },

    staleTabs(now = Date.now()) {
      const age = this.AGES[Services.prefs.getStringPref(this.PREF, "off")];
      if (!age || !window.gBrowser) {
        return [];
      }
      return window.gBrowser.tabs.filter(tab =>
        !tab.pinned && !tab.selected && !tab.multiselected && !tab.group &&
        !tab.splitview && !tab.closing && !tab.soundPlaying &&
        !tab.hasAttribute("hilal-peek") &&
        tab.lastAccessed && now - tab.lastAccessed > age
      );
    },

    sweep() {
      const tabs = this.staleTabs();
      if (tabs.length) {
        // The session keeps their form data, so no unload prompt is needed.
        window.gBrowser.removeTabs(tabs, {
          animate: false,
          suppressWarnAboutClosingWindow: true,
          skipPermitUnload: true,
        });
      }
      return tabs.length;
    },
  };

  window.gHilalTabArchive = HilalTabArchive;

  function startShell() {
    const start = () => {
      HilalShell.init();
      HilalCompactMode.init();
      HilalTabPreview.init();
      HilalTabArchive.init();
    };
    if (
      typeof window.gBrowser !== "undefined" &&
      window.gBrowser.tabContainer
    ) {
      start();
    } else {
      window.addEventListener("load", start, { once: true });
    }
  }

  if (document.readyState === "complete") {
    startShell();
  } else {
    window.addEventListener("DOMContentLoaded", startShell, { once: true });
  }

  HilalShell.getActiveThemeData = () => MaterialYouTheme.getThemeData();
  window.gHilalShell = HilalShell;
})();
