/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/* global Ci, ContextualIdentityService, gBrowser, PrivateBrowsingUtils,
   SessionStore */

(function () {
  "use strict";

  const PREF_DATA = "hilal.workspaces.data";
  const PREF_ACTIVE = "hilal.workspaces.active";
  const PREF_ENABLED = "hilal.workspaces.enabled";
  const PREF_PRIVACY_LEVEL = "hilal.privacy.level";
  const STORE_KEY = "hilalWorkspace";
  const PINNED_KEY = "hilalWorkspacePinned";
  const HIDDEN_BY = "hilal-workspace";
  const TAB_DROP_TYPE = "application/x-moz-tabbrowser-tab";
  const WS_DROP_TYPE = "application/x-hilal-workspace";
  const DEFAULT_WORKSPACE_ID = "default";
  const DEFAULT_WORKSPACE_NAME = "Default";
  const DEFAULT_EMOJI = "\u{1F5C2}";
  const DEFAULT_COLOR = "purple";
  const CONTAINER_NAME_PREFIX = "Hilal Workspace";
  const MAX_NAME_LENGTH = 64;
  // Arc users can have hundreds of pinned tabs; the rest stay as bookmarks.
  const ARC_IMPORT_TAB_LIMIT = 300;

  // The dialog also takes any other emoji (_normalizeEmoji).
  const EMOJIS = [
    "\u{1F5C2}",
    "\u{1F3E0}",
    "\u{1F4BC}",
    "\u{1F3A8}",
    "\u{1F4DA}",
    "\u{1F6E0}",
    "\u{1F3B5}",
    "\u{1F310}",
    "\u{1F4A1}",
    "\u{1F52C}",
    "\u{1F3AE}",
    "\u{1F4DD}",
    "\u{1F3AF}",
    "\u{1F680}",
    "\u{1F319}",
    "\u{2615}",
    "\u{1F34E}",
    "\u{1F30D}",
    "\u{1F512}",
    "\u{26A1}",
    "\u{1F525}",
    "\u{2744}\u{FE0F}",
    "\u{1F33F}",
    "\u{1F431}",
    "\u{1F436}",
    "\u{1F98A}",
    "\u{1F981}",
    "\u{1F427}",
    "\u{1F984}",
    "\u{1F308}",
    "\u{2B50}",
    "\u{1F31F}",
    "\u{1F48E}",
    "\u{1F381}",
    "\u{1F380}",
    "\u{1F3C6}",
    "\u{1F947}",
    "\u{1F396}",
    "\u{1F3C5}",
    "\u{1F6A9}",
    "\u{1F4CC}",
    "\u{1F4CE}",
    "\u{1F4D0}",
    "\u{1F527}",
    "\u{1F528}",
    "\u{2699}\u{FE0F}",
    "\u{1F48A}",
    "\u{1F9EA}",
    "\u{1F9EC}",
    "\u{1F9EE}",
    "\u{1F600}",
    "\u{1F60E}",
    "\u{1F973}",
    "\u{1F916}",
    "\u{1F47B}",
    "\u{1F47E}",
    "\u{1F4AA}",
    "\u{1F9E0}",
    "\u{2764}\u{FE0F}",
    "\u{1F9E1}",
    "\u{1F49A}",
    "\u{1F499}",
    "\u{1F49C}",
    "\u{1F5A4}",
    "\u{1F91D}",
    "\u{1F44B}",
    "\u{1F468}\u{200D}\u{1F4BB}",
    "\u{1F469}\u{200D}\u{1F4BB}",
    "\u{1F469}\u{200D}\u{1F3A8}",
    "\u{1F9D1}\u{200D}\u{1F52C}",
    "\u{1F9D1}\u{200D}\u{1F373}",
    "\u{1F3E2}",
    "\u{1F3EB}",
    "\u{1F3E5}",
    "\u{1F3E6}",
    "\u{1F3DD}\u{FE0F}",
    "\u{1F3D4}\u{FE0F}",
    "\u{1F5FC}",
    "\u{2708}\u{FE0F}",
    "\u{1F697}",
    "\u{1F6B2}",
    "\u{1F686}",
    "\u{26F5}",
    "\u{1F5FA}\u{FE0F}",
    "\u{1F9F3}",
    "\u{1F4B0}",
    "\u{1F4B3}",
    "\u{1F4C8}",
    "\u{1F6D2}",
    "\u{1F9FE}",
    "\u{1F4C5}",
    "\u{2705}",
    "\u{2709}\u{FE0F}",
    "\u{1F4AC}",
    "\u{1F4DE}",
    "\u{1F4F7}",
    "\u{1F3AC}",
    "\u{1F3A7}",
    "\u{1F3B8}",
    "\u{1F3B9}",
    "\u{1F3A4}",
    "\u{1F4FA}",
    "\u{1F4F0}",
    "\u{1F4D6}",
    "\u{270F}\u{FE0F}",
    "\u{1F58C}\u{FE0F}",
    "\u{1F9F5}",
    "\u{1F4BB}",
    "\u{1F5A5}\u{FE0F}",
    "\u{1F4F1}",
    "\u{1F50B}",
    "\u{1F41B}",
    "\u{1F9E9}",
    "\u{1F3B2}",
    "\u{265F}\u{FE0F}",
    "\u{26BD}",
    "\u{1F3C0}",
    "\u{1F3BE}",
    "\u{1F3CB}\u{FE0F}",
    "\u{1F9D8}",
    "\u{1F355}",
    "\u{1F354}",
    "\u{1F363}",
    "\u{1F370}",
    "\u{1F9C1}",
    "\u{1F375}",
    "\u{1F377}",
    "\u{1F951}",
    "\u{1F353}",
    "\u{1F34B}",
    "\u{1F43C}",
    "\u{1F438}",
    "\u{1F419}",
    "\u{1F98B}",
    "\u{1F41D}",
    "\u{1F422}",
    "\u{1F433}",
    "\u{1F989}",
    "\u{1F332}",
    "\u{1F335}",
    "\u{1F33B}",
    "\u{1F338}",
    "\u{1F340}",
    "\u{1F344}",
    "\u{2600}\u{FE0F}",
    "\u{1F30A}",
    "\u{1FA90}",
    "\u{1F388}",
    "\u{1F389}",
    "\u{1F56F}\u{FE0F}",
    "\u{1F511}",
    "\u{1F6E1}\u{FE0F}",
    "\u{1F9ED}",
  ];

  const { HilalPalette } = ChromeUtils.importESModule(
    "resource:///modules/HilalPalette.sys.mjs"
  );
  // Colors stored by name, which containers know as well.
  const COLOR_VALUES = HilalPalette.named;
  const WORKSPACE_COLORS = Object.keys(COLOR_VALUES);

  // Material 3 Expressive shapes (shapes/*.svg) a workspace's emoji sits on.
  const SHAPES = [
    "cookie9",
    "cookie12",
    "cookie6",
    "cookie4",
    "clover4",
    "clover8",
    "flower",
    "sunny",
    "soft-burst",
    "very-sunny",
    "puffy",
    "gem",
    "pentagon",
    "arch",
    "heart",
    "circle",
    "cookie7",
    "burst",
    "hexagon",
    "square",
    "slanted",
    "leaf",
    "diamond",
    "triangle",
    "oval",
    "pill",
    "semicircle",
    "star",
    "crescent",
    "cloud",
    "drop",
    "shield",
  ];

  // These have a top and a bottom, so they are not tilted like the others.
  const UPRIGHT_SHAPES = new Set([
    "heart",
    "triangle",
    "semicircle",
    "star",
    "crescent",
    "cloud",
    "drop",
    "shield",
  ]);

  // A shape the user drew is stored as the outline itself, on the same
  // 100 by 100 grid as shapes/*.svg.
  const DRAWN_SHAPE = /^path:M[\d. ]{3,20}(Q[\d. ]{7,40}){3,64}Z$/;

  // Shapes for workspaces that have not chosen one, in the order new
  // workspaces get them.
  const DEFAULT_SHAPES = [
    "cookie9",
    "clover4",
    "sunny",
    "cookie6",
    "puffy",
    "clover8",
    "soft-burst",
    "gem",
  ];

  const LIBREWOLF_ALIGNED_PRIVACY_PREFS = {
    "browser.cache.disk.enable": false,
    "browser.contentblocking.category": "strict",
    "browser.formfill.enable": false,
    "browser.privatebrowsing.forceMediaMemoryCache": true,
    "browser.search.suggest.enabled": false,
    "browser.urlbar.suggest.searches": false,
    "dom.event.clipboardevents.enabled": false,
    "dom.security.https_only_mode": true,
    "dom.security.https_only_mode_pbm": true,
    "media.peerconnection.enabled": true,
    "media.peerconnection.ice.default_address_only": true,
    "media.peerconnection.ice.no_host": true,
    "media.peerconnection.ice.proxy_only_if_behind_proxy": true,
    "network.IDN_show_punycode": true,
    "network.dns.disablePrefetch": true,
    "network.http.referer.XOriginPolicy": 2,
    "network.http.referer.XOriginTrimmingPolicy": 2,
    "network.http.speculative-parallel-limit": 0,
    "network.prefetch-next": false,
    "pdfjs.enableScripting": false,
    "privacy.clearOnShutdown_v2.cache": true,
    "privacy.clearOnShutdown_v2.cookiesAndStorage": true,
    "privacy.firstparty.isolate": false,
    "privacy.firstparty.isolate.restrict_opener_access": true,
    "privacy.query_stripping.enabled": true,
    "privacy.query_stripping.enabled.pbmode": true,
    "privacy.resistFingerprinting": false,
    "privacy.resistFingerprinting.pbmode": false,
    "privacy.resistFingerprinting.letterboxing": false,
    "privacy.sanitize.sanitizeOnShutdown": false,
    "security.OCSP.require": false,
    "security.ssl.require_safe_negotiation": true,
    "signon.rememberSignons": false,
    "webgl.disabled": false,
    "webgl.enable-debug-renderer-info": false,
  };

  const PRIVACY_LEVEL_PREFS = {
    standard: {
      ...LIBREWOLF_ALIGNED_PRIVACY_PREFS,
      "browser.cache.disk.enable": true,
      "dom.event.clipboardevents.enabled": true,
      "signon.rememberSignons": true,
      "javascript.enabled": true,
      "permissions.default.camera": 0,
      "permissions.default.geo": 0,
      "permissions.default.microphone": 0,
      "places.history.enabled": true,
      "privacy.clearOnShutdown_v2.browsingHistoryAndDownloads": false,
    },
    strict: {
      ...LIBREWOLF_ALIGNED_PRIVACY_PREFS,
      "browser.contentblocking.category": "strict",
      "javascript.enabled": true,
      "privacy.firstparty.isolate": true,
      "privacy.firstparty.isolate.restrict_opener_access": true,
      "media.peerconnection.enabled": false,
      "permissions.default.camera": 0,
      "permissions.default.geo": 0,
      "permissions.default.microphone": 0,
      "places.history.enabled": true,
      "privacy.clearOnShutdown_v2.browsingHistoryAndDownloads": false,
    },
    extreme: {
      ...LIBREWOLF_ALIGNED_PRIVACY_PREFS,
      "browser.contentblocking.category": "strict",
      "javascript.enabled": false,
      "privacy.firstparty.isolate": true,
      "privacy.firstparty.isolate.restrict_opener_access": true,
      "media.peerconnection.enabled": false,
      "permissions.default.camera": 2,
      "permissions.default.geo": 2,
      "permissions.default.microphone": 2,
      "places.history.enabled": false,
      "privacy.clearOnShutdown_v2.browsingHistoryAndDownloads": true,
      "privacy.resistFingerprinting": true,
      "privacy.resistFingerprinting.pbmode": true,
      "privacy.resistFingerprinting.letterboxing": true,
    },
  };

  class HilalWorkspaces {
    constructor() {
      this._workspaces = [];
      this._activeId = "";
      this._enabled = true;
      this._container = null;
      this._addBtn = null;
      this._shadowRoot = null;
      this._tabOpenHandler = null;
      this._tabRestoreHandler = null;
      this._tabPinnedHandler = null;
      this._keyDownHandler = null;
      this._prefDataObserver = null;
      this._prefActiveObserver = null;
      this._prefEnabledObserver = null;
      this._prefPrivacyLevelObserver = null;
      this._savingData = false;
      this._savingActive = false;
      this._retargetingTabs = new WeakSet();
      this._tabsProgressListener = null;
      this._welcomeStarting = false;
    }

    _warn(message, error = null) {
      if (error) {
        console.warn(`HilalWorkspaces: ${message}`, error);
      } else {
        console.warn(`HilalWorkspaces: ${message}`);
      }
    }

    _uuid() {
      try {
        return `ws-${Services.uuid.generateUUID().toString().slice(1, -1)}`;
      } catch (e) {
        return `ws-${Math.random().toString(36).slice(2, 9)}${Date.now()
          .toString(36)
          .slice(-4)}`;
      }
    }

    get _pinnedIsPublic() {
      return Services.prefs.getBoolPref("hilal.workspaces.pinned.public", true);
    }

    get _groupsIsPublic() {
      return Services.prefs.getBoolPref(
        "hilal.workspaces.groups.public",
        false
      );
    }

    get _isCustomizing() {
      return document.documentElement.hasAttribute("customizing");
    }

    get activeContainerId() {
      if (!this._enabled) {
        return 0;
      }
      const workspace = this._getWorkspaceById(this._activeId);
      return this._requireContainer(workspace);
    }

    _requireContainer(workspace) {
      if (!this._getIdentity(workspace?.containerId)) {
        if (this._ensureWorkspaceContainers()) this._saveData();
        if (!this._getIdentity(workspace?.containerId)) {
          throw new Error("Workspace container unavailable");
        }
      }
      return workspace.containerId;
    }

    _normalizeName(name, fallback) {
      const normalized = String(name || fallback || "Workspace")
        .replace(/\s+/g, " ")
        .trim();
      return (normalized || fallback || "Workspace").slice(0, MAX_NAME_LENGTH);
    }

    _normalizeChoice(value, choices, fallback) {
      return choices.includes(value) ? value : fallback;
    }

    // The last emoji in what was typed or stored, or the fallback.
    _normalizeEmoji(value, fallback) {
      if (EMOJIS.includes(value)) {
        return value;
      }
      const emoji = [
        ...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(
          String(value || "").slice(-64)
        ),
      ]
        .map(part => part.segment)
        .findLast(
          part =>
            part.length <= 32 &&
            /\p{Extended_Pictographic}|\p{Regional_Indicator}{2}|^[0-9#*]\uFE0F?\u20E3$/u.test(
              part
            )
        );
      return emoji || fallback;
    }

    _isShape(value) {
      return (
        SHAPES.includes(value) ||
        (typeof value == "string" && DRAWN_SHAPE.test(value))
      );
    }

    _normalizeShape(value, fallback) {
      return this._isShape(value) ? value : fallback;
    }

    // A named color, or a custom seed such as one taken from the new tab
    // page's background image ("#rrggbb").
    _normalizeColor(value, fallback) {
      if (typeof value == "string" && /^#[0-9a-f]{6}$/i.test(value)) {
        return value.toLowerCase();
      }
      return this._normalizeChoice(value, WORKSPACE_COLORS, fallback);
    }

    // Containers only take named colors; a custom one uses the nearest.
    _containerColor(color) {
      if (!color.startsWith("#")) {
        return color;
      }
      const value = Number.parseInt(color.slice(1), 16);
      return (
        this._nearestColor({
          r: value >> 16,
          g: (value >> 8) & 0xff,
          b: value & 0xff,
        }) || DEFAULT_COLOR
      );
    }

    _normalizePrivacyLevel(value) {
      return Object.hasOwn(PRIVACY_LEVEL_PREFS, value) ? value : "standard";
    }

    _setPrivacyPref(pref, value) {
      switch (typeof value) {
        case "boolean":
          Services.prefs.setBoolPref(pref, value);
          break;
        case "number":
          Services.prefs.setIntPref(pref, value);
          break;
        case "string":
          Services.prefs.setStringPref(pref, value);
          break;
      }
    }

    _applyPrivacyLevel() {
      const level = this._normalizePrivacyLevel(
        Services.prefs.getStringPref(PREF_PRIVACY_LEVEL, "standard")
      );
      if (level !== Services.prefs.getStringPref(PREF_PRIVACY_LEVEL, "")) {
        Services.prefs.setStringPref(PREF_PRIVACY_LEVEL, level);
      }
      for (const [pref, value] of Object.entries(PRIVACY_LEVEL_PREFS[level])) {
        this._setPrivacyPref(pref, value);
      }
    }

    _defaultEmoji(index) {
      return EMOJIS[index % EMOJIS.length];
    }

    _defaultColor(index) {
      return WORKSPACE_COLORS[index % WORKSPACE_COLORS.length];
    }

    _normalizeWorkspace(raw, index, seenIds) {
      if (!raw || typeof raw !== "object") {
        return null;
      }

      const id =
        typeof raw.id === "string" && raw.id.trim()
          ? raw.id.trim()
          : this._uuid();
      if (seenIds.has(id)) {
        return null;
      }
      seenIds.add(id);

      const fallbackName =
        id === DEFAULT_WORKSPACE_ID ? DEFAULT_WORKSPACE_NAME : "Workspace";
      const emojiFallback = this._defaultEmoji(index);
      const colorFallback = this._defaultColor(index);
      const containerId = Number.isInteger(raw.containerId)
        ? raw.containerId
        : Number.parseInt(raw.containerId, 10) || 0;

      let emoji =
        typeof raw.emoji === "string" && raw.emoji.trim()
          ? raw.emoji.trim()
          : "";
      if (!emoji && typeof raw.icon === "string" && raw.icon.trim()) {
        emoji = raw.icon.trim();
      }

      return {
        id,
        name: this._normalizeName(raw.name, fallbackName),
        emoji: this._normalizeEmoji(emoji, emojiFallback),
        color: this._normalizeColor(raw.color, colorFallback),
        containerId,
        // Optional; without it the workspace has a default shape (shapeOf).
        ...(this._isShape(raw.shape) && { shape: raw.shape }),
      };
    }

    /**
     * A workspace's shape: the one it was given, or else one that follows
     * from its id, so it stays the same when workspaces move.
     */
    shapeOf(workspace) {
      if (this._isShape(workspace?.shape)) {
        return workspace.shape;
      }
      const id = String(workspace?.id || "");
      if (id === DEFAULT_WORKSPACE_ID) {
        return DEFAULT_SHAPES[0];
      }
      let hash = 0;
      for (const char of id) {
        hash = (hash * 31 + char.codePointAt(0)) >>> 0;
      }
      return DEFAULT_SHAPES[hash % DEFAULT_SHAPES.length];
    }

    shapeURL(shape) {
      if (DRAWN_SHAPE.test(shape)) {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${shape.slice(5)}"/></svg>`;
        return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
      }
      return `url("chrome://browser/content/hilal/shapes/${shape}.svg")`;
    }

    // How far a shape is turned where it carries a workspace's emoji.
    shapeTilt(shape) {
      return UPRIGHT_SHAPES.has(shape) || DRAWN_SHAPE.test(shape) ? 0 : 20;
    }

    // The first default shape no workspace has yet, for a new workspace.
    _unusedShape() {
      const used = new Set(this._workspaces.map(w => this.shapeOf(w)));
      return (
        DEFAULT_SHAPES.find(shape => !used.has(shape)) ||
        DEFAULT_SHAPES[this._workspaces.length % DEFAULT_SHAPES.length]
      );
    }

    _defaultWorkspace() {
      return {
        id: DEFAULT_WORKSPACE_ID,
        name:
          new Localization(["browser/browser.ftl"], true).formatValueSync(
            "hilal-newtab-default-workspace"
          ) || DEFAULT_WORKSPACE_NAME,
        emoji: DEFAULT_EMOJI,
        color: DEFAULT_COLOR,
        containerId: 0,
      };
    }

    _loadData() {
      const rawPref = Services.prefs.getStringPref(PREF_DATA, "[]");
      let parsed = [];

      try {
        parsed = JSON.parse(rawPref);
        if (!Array.isArray(parsed)) {
          throw new Error("Workspace pref is not an array");
        }
      } catch (e) {
        this._warn("invalid workspace data pref; resetting to defaults", e);
      }

      const seenIds = new Set();
      this._workspaces = parsed
        .map((raw, index) => this._normalizeWorkspace(raw, index, seenIds))
        .filter(Boolean);

      if (!this._workspaces.length) {
        this._workspaces.push(this._defaultWorkspace());
      }

      let changed = rawPref !== JSON.stringify(this._workspaces);
      changed = this._ensureWorkspaceContainers() || changed;
      if (changed) {
        this._saveData();
      }

      this._activeId = Services.prefs.getStringPref(
        PREF_ACTIVE,
        this._workspaces[0].id
      );
      if (!this._getWorkspaceById(this._activeId)) {
        this._activeId = this._workspaces[0].id;
        this._saveActive();
      }
    }

    _saveData() {
      this._savingData = true;
      try {
        Services.prefs.setStringPref(
          PREF_DATA,
          JSON.stringify(this._workspaces)
        );
      } catch (e) {
        this._warn("failed to persist workspace data", e);
      } finally {
        this._savingData = false;
      }
    }

    _saveActive() {
      this._savingActive = true;
      try {
        Services.prefs.setStringPref(PREF_ACTIVE, this._activeId);
      } catch (e) {
        this._warn("failed to persist active workspace", e);
      } finally {
        this._savingActive = false;
      }
    }

    _getWorkspaceById(id) {
      return this._workspaces.find(workspace => workspace.id === id);
    }

    _workspaceContainerName(workspace) {
      return `${CONTAINER_NAME_PREFIX} - ${workspace.name}`;
    }

    _getIdentity(userContextId) {
      if (!userContextId || typeof ContextualIdentityService === "undefined") {
        return null;
      }
      try {
        return ContextualIdentityService.getPublicIdentityFromId(userContextId);
      } catch (e) {
        this._warn(`failed to read container ${userContextId}`, e);
        return null;
      }
    }

    _ensureWorkspaceContainers() {
      if (typeof ContextualIdentityService === "undefined") {
        this._warn("ContextualIdentityService is unavailable");
        return false;
      }

      let changed = false;
      for (const workspace of this._workspaces) {
        let identity = this._getIdentity(workspace.containerId);
        if (!identity) {
          try {
            identity = ContextualIdentityService.create(
              this._workspaceContainerName(workspace),
              "circle",
              this._containerColor(workspace.color)
            );
            workspace.containerId = identity.userContextId;
            changed = true;
          } catch (e) {
            this._warn(`failed to create container for ${workspace.name}`, e);
            continue;
          }
        }

        const name = this._workspaceContainerName(workspace);
        if (
          identity.name !== name ||
          identity.icon !== "circle" ||
          identity.color !== this._containerColor(workspace.color)
        ) {
          try {
            ContextualIdentityService.update(
              workspace.containerId,
              name,
              "circle",
              this._containerColor(workspace.color)
            );
          } catch (e) {
            this._warn(`failed to update container for ${workspace.name}`, e);
          }
        }
      }

      return changed;
    }

    _removeWorkspaceContainer(workspace) {
      if (
        !workspace?.containerId ||
        typeof ContextualIdentityService === "undefined"
      ) {
        return;
      }
      try {
        ContextualIdentityService.remove(workspace.containerId);
      } catch (e) {
        this._warn(`failed to remove container for ${workspace.name}`, e);
      }
    }

    _obfuscate(str) {
      if (typeof window !== "undefined" && window.btoa) {
        return window.btoa(
          str
            .split("")
            .map(c => String.fromCharCode(c.charCodeAt(0) ^ 42))
            .join("")
        );
      }
      return str;
    }

    _deobfuscate(str) {
      try {
        if (typeof window !== "undefined" && window.atob) {
          return window
            .atob(str)
            .split("")
            .map(c => String.fromCharCode(c.charCodeAt(0) ^ 42))
            .join("");
        }
      } catch (e) {
        // ignore
      }
      return str;
    }

    _recordVisitedHost(workspaceId, host) {
      if (!workspaceId || !host) {
        return;
      }
      try {
        if (
          !Services.prefs.getBoolPref(
            "hilal.workspaces.remember_host_mapping",
            false
          )
        ) {
          return;
        }
        const prefName = "hilal.workspaces.host_mapping";
        let mapping = {};
        try {
          const raw = Services.prefs.getStringPref(prefName, "{}");
          const parsed = JSON.parse(raw);
          for (let obfHost of Object.keys(parsed)) {
            const deobfHost = this._deobfuscate(obfHost);
            if (deobfHost) {
              mapping[deobfHost] = parsed[obfHost];
            }
          }
        } catch (e) {
          // ignore
        }
        if (!mapping[host]) {
          mapping[host] = [];
        }
        if (!mapping[host].includes(workspaceId)) {
          mapping[host].push(workspaceId);
          const obfMapping = {};
          for (let plainHost of Object.keys(mapping)) {
            const obfHost = this._obfuscate(plainHost);
            obfMapping[obfHost] = mapping[plainHost];
          }
          Services.prefs.setStringPref(prefName, JSON.stringify(obfMapping));
        }
      } catch (e) {
        this._warn("failed to record visited host", e);
      }
    }

    init() {
      this._loadData();
      this._enabled = Services.prefs.getBoolPref(PREF_ENABLED, true);

      const initializedPref = "hilal.privacy.initialized";
      if (!Services.prefs.getBoolPref(initializedPref, false)) {
        this._applyPrivacyLevel();
        Services.prefs.setBoolPref(initializedPref, true);
      }

      this._hookEvents();
      this._apply();

      this._tryBuildSidebarUI();

      setTimeout(() => this._startWelcome(), 500);
    }

    _startWelcome({ force = false } = {}) {
      const seenPref = "hilal.welcome-screen.seen";
      if (
        this._welcomeStarting ||
        document.getElementById("hilal-welcome-overlay") ||
        typeof window.HilalWelcome === "undefined" ||
        (!force && Services.prefs.getBoolPref(seenPref, false))
      ) {
        return;
      }

      this._welcomeStarting = true;
      const welcome = new window.HilalWelcome(this);
      Promise.resolve(welcome.start())
        .catch(error => {
          this._warn("failed to start welcome flow", error);
        })
        .finally(() => {
          this._welcomeStarting = false;
        });
    }

    _maybeHandleAboutWelcome(browser, uri) {
      if (browser !== gBrowser.selectedBrowser) {
        return;
      }
      const spec = uri?.spec || browser?.currentURI?.spec || "";
      if (/^about:welcome(?:[?#]|$)/.test(spec)) {
        this._replaceAboutWelcomePage();
        this._startWelcome({ force: true });
      }
    }

    _replaceAboutWelcomePage() {
      try {
        gBrowser.loadURI(Services.io.newURI("about:newtab"), {
          triggeringPrincipal:
            Services.scriptSecurityManager.getSystemPrincipal(),
          loadFlags: Ci.nsIWebNavigation.LOAD_FLAGS_REPLACE_HISTORY,
        });
      } catch (error) {
        this._warn("failed to replace Firefox welcome page", error);
      }
    }

    _tryBuildSidebarUI() {
      if (!Services.prefs.getBoolPref("sidebar.revamp", false)) {
        return;
      }

      let built = false;
      const build = () => {
        if (built) {
          return true;
        }
        const sidebarEl = document.querySelector("sidebar-main");
        const hasWrapper = sidebarEl?.shadowRoot?.querySelector(".wrapper");
        if (hasWrapper) {
          built = true;
          this._buildUI();
          this._updateUI();
          if (!this._enabled && this._container) {
            this._container.hidden = true;
          }
          return true;
        }
        return false;
      };

      if (build()) {
        return;
      }

      const docObserver = new MutationObserver((mutations, obs) => {
        if (build()) {
          obs.disconnect();
        } else {
          const sidebarEl = document.querySelector("sidebar-main");
          if (
            sidebarEl &&
            sidebarEl.shadowRoot &&
            !sidebarEl._hilalShadowObserver
          ) {
            const shadowObserver = new MutationObserver(
              (mutationsSub, obsSub) => {
                if (build()) {
                  obsSub.disconnect();
                  obs.disconnect();
                }
              }
            );
            shadowObserver.observe(sidebarEl.shadowRoot, {
              childList: true,
              subtree: true,
            });
            sidebarEl._hilalShadowObserver = shadowObserver;
          }
        }
      });

      docObserver.observe(document.documentElement, {
        childList: true,
        subtree: true,
      });

      const sidebarEl = document.querySelector("sidebar-main");
      if (sidebarEl && sidebarEl.shadowRoot) {
        const shadowObserver = new MutationObserver((mutationsSub, obsSub) => {
          if (build()) {
            obsSub.disconnect();
            docObserver.disconnect();
          }
        });
        shadowObserver.observe(sidebarEl.shadowRoot, {
          childList: true,
          subtree: true,
        });
        sidebarEl._hilalShadowObserver = shadowObserver;
      }
    }

    _hookEvents() {
      this._tabOpenHandler = event => {
        if (!this._enabled || this._isCustomizing) {
          return;
        }

        const tab = event.target;
        const inferredWorkspace =
          this._workspaceIdForContainer(tab.userContextId) || this._activeId;
        this._setTabWorkspace(tab, inferredWorkspace);
      };
      gBrowser.tabContainer.addEventListener("TabOpen", this._tabOpenHandler);

      this._tabRestoreHandler = event => {
        if (
          !this._enabled ||
          this._isCustomizing ||
          typeof SessionStore === "undefined"
        ) {
          return;
        }

        const tab = event.target;
        const workspaceId =
          SessionStore.getCustomTabValue(tab, STORE_KEY) ||
          this._workspaceIdForContainer(tab.userContextId) ||
          this._activeId;
        this._setTabWorkspace(tab, workspaceId);
        this._scheduleContainerRetarget(tab, workspaceId);
        this._apply();
      };
      gBrowser.tabContainer.addEventListener(
        "SSTabRestored",
        this._tabRestoreHandler
      );

      this._tabPinnedHandler = event => {
        if (!this._enabled || this._isCustomizing) {
          return;
        }
        const tab = event.target;
        if (
          !this._pinnedIsPublic &&
          this._getTabWorkspace(tab) !== this._activeId
        ) {
          this._rememberPinned(tab);
        }
        this._apply();
      };
      gBrowser.tabContainer.addEventListener(
        "TabPinned",
        this._tabPinnedHandler
      );

      this._tabsProgressListener = {
        onLocationChange: (browser, _webProgress, _request, locationURI) => {
          this._maybeHandleAboutWelcome(browser, locationURI);
          let tab = gBrowser.getTabForBrowser(browser);
          if (tab) {
            let workspaceId = this._getTabWorkspace(tab);
            this._scheduleContainerRetarget(tab, workspaceId, locationURI);
          }

          if (
            locationURI &&
            (locationURI.scheme === "http" || locationURI.scheme === "https")
          ) {
            if (tab) {
              let workspaceId = this._getTabWorkspace(tab);
              if (workspaceId && locationURI.host) {
                this._recordVisitedHost(workspaceId, locationURI.host);
              }
            }
          }
        },
      };
      gBrowser.addTabsProgressListener(this._tabsProgressListener);
      setTimeout(() => {
        this._maybeHandleAboutWelcome(
          gBrowser.selectedBrowser,
          gBrowser.currentURI
        );
      }, 0);

      this._keyDownHandler = event => this._handleKeyDown(event);
      window.addEventListener("keydown", this._keyDownHandler, true);

      this._prefDataObserver = () => {
        if (this._savingData) {
          return;
        }
        this._loadData();
        this._updateUI();
        this._apply();
      };
      Services.prefs.addObserver(PREF_DATA, this._prefDataObserver);

      this._prefActiveObserver = () => {
        if (this._savingActive) {
          return;
        }
        const nextActive = Services.prefs.getStringPref(
          PREF_ACTIVE,
          this._activeId
        );
        if (
          nextActive !== this._activeId &&
          this._getWorkspaceById(nextActive)
        ) {
          this._activeId = nextActive;
          this._updateUI();
          this._apply();
        }
      };
      Services.prefs.addObserver(PREF_ACTIVE, this._prefActiveObserver);

      this._prefEnabledObserver = () => {
        this._enabled = Services.prefs.getBoolPref(PREF_ENABLED, true);
        if (this._container) {
          this._container.hidden = !this._enabled;
        }
        this._apply();
      };
      Services.prefs.addObserver(PREF_ENABLED, this._prefEnabledObserver);

      this._prefPrivacyLevelObserver = () => {
        this._applyPrivacyLevel();
      };
      Services.prefs.addObserver(
        PREF_PRIVACY_LEVEL,
        this._prefPrivacyLevelObserver
      );

      this._prefPinnedPublicObserver = () => {
        this._apply();
      };
      Services.prefs.addObserver(
        "hilal.workspaces.pinned.public",
        this._prefPinnedPublicObserver
      );

      this._prefGroupsPublicObserver = () => {
        this._apply();
      };
      Services.prefs.addObserver(
        "hilal.workspaces.groups.public",
        this._prefGroupsPublicObserver
      );

      this._tabGroupedHandler = () => {
        if (this._enabled) {
          this._apply();
        }
      };
      gBrowser.tabContainer.addEventListener(
        "TabGrouped",
        this._tabGroupedHandler
      );
      gBrowser.tabContainer.addEventListener(
        "TabUngrouped",
        this._tabGroupedHandler
      );

      window.addEventListener("unload", () => this._destroy(), { once: true });
    }

    _destroy() {
      if (this._tabOpenHandler) {
        gBrowser.tabContainer.removeEventListener(
          "TabOpen",
          this._tabOpenHandler
        );
      }
      if (this._tabRestoreHandler) {
        gBrowser.tabContainer.removeEventListener(
          "SSTabRestored",
          this._tabRestoreHandler
        );
      }
      if (this._tabPinnedHandler) {
        gBrowser.tabContainer.removeEventListener(
          "TabPinned",
          this._tabPinnedHandler
        );
      }
      if (this._tabGroupedHandler) {
        gBrowser.tabContainer.removeEventListener(
          "TabGrouped",
          this._tabGroupedHandler
        );
        gBrowser.tabContainer.removeEventListener(
          "TabUngrouped",
          this._tabGroupedHandler
        );
      }
      if (this._tabsProgressListener) {
        gBrowser.removeTabsProgressListener(this._tabsProgressListener);
      }
      if (this._keyDownHandler) {
        window.removeEventListener("keydown", this._keyDownHandler, true);
      }
      if (this._prefDataObserver) {
        Services.prefs.removeObserver(PREF_DATA, this._prefDataObserver);
      }
      if (this._prefActiveObserver) {
        Services.prefs.removeObserver(PREF_ACTIVE, this._prefActiveObserver);
      }
      if (this._prefEnabledObserver) {
        Services.prefs.removeObserver(PREF_ENABLED, this._prefEnabledObserver);
      }
      if (this._prefPrivacyLevelObserver) {
        Services.prefs.removeObserver(
          PREF_PRIVACY_LEVEL,
          this._prefPrivacyLevelObserver
        );
      }
      if (this._prefPinnedPublicObserver) {
        Services.prefs.removeObserver(
          "hilal.workspaces.pinned.public",
          this._prefPinnedPublicObserver
        );
      }
      if (this._prefGroupsPublicObserver) {
        Services.prefs.removeObserver(
          "hilal.workspaces.groups.public",
          this._prefGroupsPublicObserver
        );
      }
      this._closeOpenSurfaces();
      this._container?.remove();
      this._shadowRoot?.getElementById("hilal-workspaces-style")?.remove();
    }

    _getTabWorkspace(tab) {
      if (!tab) {
        return this._activeId || DEFAULT_WORKSPACE_ID;
      }
      // The session value wins over the attribute: on session restore the
      // TabOpen handler tags each tab with the active workspace before
      // SessionStore puts back the workspace the tab was saved with.
      let workspaceId =
        typeof SessionStore !== "undefined"
          ? SessionStore.getCustomTabValue(tab, STORE_KEY)
          : "";
      if (!workspaceId) {
        workspaceId = tab.getAttribute("hilal-workspace");
      }
      if (!this._getWorkspaceById(workspaceId)) {
        workspaceId =
          this._workspaceIdForContainer(tab.userContextId) ||
          this._activeId ||
          DEFAULT_WORKSPACE_ID;
      }
      this._setTabWorkspace(tab, workspaceId);
      return workspaceId;
    }

    _setTabWorkspace(tab, workspaceId) {
      if (!tab || !this._getWorkspaceById(workspaceId)?.containerId) {
        return;
      }
      tab.setAttribute("hilal-workspace", workspaceId);
      // _getTabWorkspace runs for every tab on each tab list render, and
      // every setCustomTabValue marks the window dirty for a session save.
      if (
        typeof SessionStore !== "undefined" &&
        SessionStore.getCustomTabValue(tab, STORE_KEY) !== workspaceId
      ) {
        SessionStore.setCustomTabValue(tab, STORE_KEY, workspaceId);
      }
    }

    _workspaceIdForContainer(userContextId) {
      if (!userContextId) {
        return "";
      }
      return (
        this._workspaces.find(
          workspace => workspace.containerId === userContextId
        )?.id || ""
      );
    }

    _isHiddenByWorkspace(tab) {
      if (!tab.hidden || typeof SessionStore === "undefined") {
        return false;
      }
      return SessionStore.getCustomTabValue(tab, "hiddenBy") === HIDDEN_BY;
    }

    _showWorkspaceTab(tab) {
      if (this._isHiddenByWorkspace(tab)) {
        gBrowser.showTab(tab);
      }
      this._restorePinned(tab);
    }

    _hideWorkspaceTab(tab) {
      if (tab.selected || tab.closing) {
        return;
      }
      if (tab.pinned) {
        this._rememberPinned(tab);
        gBrowser.unpinTab(tab);
      }
      gBrowser.hideTab(tab, HIDDEN_BY);
    }

    _rememberPinned(tab) {
      if (typeof SessionStore !== "undefined") {
        SessionStore.setCustomTabValue(tab, PINNED_KEY, "true");
      }
    }

    _restorePinned(tab) {
      if (typeof SessionStore === "undefined" || tab.pinned) {
        return;
      }
      if (SessionStore.getCustomTabValue(tab, PINNED_KEY) === "true") {
        SessionStore.deleteCustomTabValue(tab, PINNED_KEY);
        gBrowser.pinTab(tab);
      }
    }

    _createWorkspaceTab(workspaceId, { select = true } = {}) {
      const workspace = this._getWorkspaceById(workspaceId);
      if (!workspace) {
        return null;
      }
      const tab = gBrowser.addTrustedTab("about:newtab", {
        allowInheritPrincipal: true,
        inBackground: !select,
        userContextId: this._requireContainer(workspace),
      });
      if (tab) {
        this._setTabWorkspace(tab, workspaceId);
        if (select) {
          gBrowser.selectedTab = tab;
        }
      }
      return tab;
    }

    _needsContainerRetarget(tab, workspaceId, locationURI = null) {
      if (this._isCustomizing) {
        return false;
      }
      const workspace = this._getWorkspaceById(workspaceId);
      if (
        !this._enabled ||
        !workspace?.containerId ||
        tab.userContextId === workspace.containerId ||
        tab.closing
      ) {
        return false;
      }

      // Do not retarget privileged browser pages (about:, chrome:, resource:) as they cannot load in containers
      const spec =
        locationURI?.spec || tab.linkedBrowser?.currentURI?.spec || "";
      if (spec === "about:blank" || spec === "") {
        return false;
      }
      const isTransientInitialPage = /^(about:newtab|about:home)$/i.test(spec);
      // UI-triggered navigations often start in about:newtab and then resolve to
      // the real destination. Retargeting during that transient stage can drop
      // the pending destination load.
      if (isTransientInitialPage && tab.hasAttribute("busy")) {
        return false;
      }
      if (/^(about|chrome|resource):/i.test(spec)) {
        if (!isTransientInitialPage) {
          return false;
        }
      }

      return true;
    }

    _scheduleContainerRetarget(tab, workspaceId, locationURI = null) {
      if (
        !this._needsContainerRetarget(tab, workspaceId, locationURI) ||
        this._retargetingTabs.has(tab)
      ) {
        return;
      }

      this._retargetingTabs.add(tab);
      setTimeout(async () => {
        try {
          if (tab.isConnected && !tab.closing &&
              this._getTabWorkspace(tab) === workspaceId &&
              this._needsContainerRetarget(tab, workspaceId, locationURI)) {
            await this._moveTabSafely(tab, workspaceId, {
              copy: false, select: tab.selected, locationURI,
            });
          }
        } finally {
          this._retargetingTabs.delete(tab);
        }
      }, 0);
    }

    // For callers that do not wait for the move: a failure is reported
    // instead of becoming an unhandled rejection.
    _moveTabSafely(tab, workspaceId, options) {
      return this._moveTabToWorkspace(tab, workspaceId, options).catch(e => {
        this._warn("failed to move tab to another workspace", e);
        return null;
      });
    }

    _removeSafely(id) {
      return Promise.resolve(this.remove(id)).catch(e =>
        this._warn("failed to delete workspace", e)
      );
    }

    async _moveTabToWorkspace(
      tab,
      workspaceId,
      { copy = false, select = false, locationURI = null } = {}
    ) {
      const workspace = this._getWorkspaceById(workspaceId);
      if (!tab || !workspace || tab.closing) {
        return null;
      }

      const { TabStateFlusher } = ChromeUtils.importESModule(
        "resource:///modules/sessionstore/TabStateFlusher.sys.mjs"
      );
      if (await TabStateFlusher.flush(tab.linkedBrowser) === false) {
        throw new Error("Workspace tab state could not be flushed");
      }
      if (!tab.isConnected || tab.closing || this._getWorkspaceById(workspaceId) !== workspace) {
        return null;
      }

      const targetUserContextId = this._requireContainer(workspace);
      const sourceWasSelected = tab === gBrowser.selectedTab;
      const sourceWasPinned =
        tab.pinned ||
        (typeof SessionStore !== "undefined" &&
          SessionStore.getCustomTabValue(tab, PINNED_KEY) === "true");

      if (!copy && tab.userContextId === targetUserContextId) {
        this._setTabWorkspace(tab, workspaceId);
        this._apply();
        return tab;
      }

      let newTab = null;
      const currentURI =
        locationURI?.spec || tab.linkedBrowser?.currentURI?.spec || "";
      const isActuallyLoadingRealURL =
        currentURI &&
        !/^(about:blank|about:newtab|about:home)$/i.test(currentURI);
      const state = JSON.parse(SessionStore.getTabState(tab));
      if (!Array.isArray(state?.entries)) throw new Error("Tab history unavailable");
      const entries = state.entries;
      const isFreshNewTab = !isActuallyLoadingRealURL && !state.formdata &&
        (entries.length === 0 ||
         (entries.length === 1 && ["about:blank", "about:newtab", "about:home"].includes(entries[0].url)));

      if (isFreshNewTab) {
        newTab = gBrowser.addTrustedTab("about:newtab", {
          inBackground: !(select || sourceWasSelected),
          tabIndex: tab._tPos + 1,
          userContextId: targetUserContextId,
        });
        this._setTabWorkspace(newTab, workspaceId);
      } else {
        try {
          if (tab.userContextId !== targetUserContextId) delete state.storage;
          state.userContextId = targetUserContextId;
          state.pinned = false;
          state.hidden = false;
          if (workspaceId !== this._activeId) {
            delete state.groupId;
            delete state.splitViewId;
          }
          if (isActuallyLoadingRealURL) {
            const activeIndex =
              (state.index || state.entries.length || 1) - 1;
            const activeEntry = state.entries[activeIndex];
            if (
              !activeEntry ||
              /^(about:blank|about:newtab|about:home)$/i.test(activeEntry.url)
            ) {
              state.entries[activeIndex >= 0 ? activeIndex : 0] = {
                url: currentURI,
                title: currentURI,
              };
            } else if (activeEntry.url !== currentURI) {
              state.entries.push({ url: currentURI, title: currentURI });
              state.index = state.entries.length;
            }
          }
          state.extData = state.extData || {};
          state.extData[STORE_KEY] = workspaceId;
          if (sourceWasPinned) {
            state.extData[PINNED_KEY] = "true";
          } else {
            delete state.extData[PINNED_KEY];
          }

          newTab = gBrowser.addTrustedTab("about:blank", {
            inBackground: true,
            skipLoad: true,
            tabIndex: tab._tPos + 1,
            userContextId: targetUserContextId,
          });
          this._setTabWorkspace(newTab, workspaceId);
          SessionStore.setTabState(newTab, JSON.stringify(state));
          const restored = JSON.parse(SessionStore.getTabState(newTab));
          if (restored.userContextId !== targetUserContextId ||
              restored.entries?.length !== state.entries.length ||
              !restored.entries.every((entry, i) => entry.url === state.entries[i].url)) {
            throw new Error("Workspace tab history was not restored");
          }
        } catch (error) {
          if (newTab?.isConnected) gBrowser.removeTab(newTab, { animate: false });
          throw error;
        }
      }

      if (!newTab) {
        return null;
      }

      this._setTabWorkspace(newTab, workspaceId);
      // A tab that only changes container stays in its group; otherwise a
      // group holding just this tab would close with it.
      const group = tab.group;
      if (
        !copy &&
        group?.isConnected &&
        workspaceId === this._activeId &&
        newTab.group !== group
      ) {
        try {
          gBrowser.moveTabToExistingGroup(newTab, group);
        } catch (e) {
          this._warn("failed to keep a moved tab in its group", e);
        }
      }
      if (select || sourceWasSelected) {
        gBrowser.selectedTab = newTab;
      }
      if (!copy && tab.isConnected && !tab.closing) {
        gBrowser.removeTab(tab, { animate: false });
      }
      this._apply();
      return newTab;
    }

    _apply() {
      if (this._isCustomizing || this._removingWorkspace) {
        return;
      }
      if (!this._enabled) {
        for (const tab of gBrowser.tabs) {
          if (this._isHiddenByWorkspace(tab)) {
            gBrowser.showTab(tab);
          }
        }
        for (const group of gBrowser.tabGroups) {
          group.removeAttribute("collapsed");
          group.removeAttribute("hidden");
        }
        return;
      }

      // A container the user deleted is made again; save its id, or the next
      // start makes yet another one and leaves this one orphaned.
      if (this._ensureWorkspaceContainers()) {
        this._saveData();
      }

      if (!this._getIdentity(this._getWorkspaceById(this._activeId)?.containerId)) return;
      const selected = gBrowser.selectedTab;
      const selectedWorkspace = this._getTabWorkspace(selected);
      const activeTabs = [];
      const pinnedIsPublic = this._pinnedIsPublic;
      const groupsIsPublic = this._groupsIsPublic;

      for (const tab of gBrowser.tabs) {
        const workspaceId = this._getTabWorkspace(tab);
        const isPinnedSession =
          typeof SessionStore !== "undefined" &&
          SessionStore.getCustomTabValue(tab, PINNED_KEY) === "true";
        const isTabPinned = tab.pinned || isPinnedSession;
        const isTabGrouped = !!tab.group;

        if (
          workspaceId === this._activeId ||
          (pinnedIsPublic && isTabPinned) ||
          (groupsIsPublic && isTabGrouped)
        ) {
          if (!tab.hidden || this._isHiddenByWorkspace(tab)) {
            this._showWorkspaceTab(tab);
            activeTabs.push(tab);
          }
          if (pinnedIsPublic && isPinnedSession) {
            this._restorePinned(tab);
          }
          this._scheduleContainerRetarget(tab, workspaceId);
        } else if (tab.pinned) {
          this._rememberPinned(tab);
          gBrowser.unpinTab(tab);
        }
      }

      let nextSelected = activeTabs.find(tab => !tab.closing) || null;
      if (!nextSelected) {
        nextSelected = this._createWorkspaceTab(this._activeId, {
          select: false,
        });
      }

      if (
        nextSelected &&
        (!selected ||
          selectedWorkspace !== this._activeId ||
          selected.hidden ||
          selected.closing)
      ) {
        if (
          !selected ||
          (!(pinnedIsPublic && selected.pinned) &&
            !(groupsIsPublic && selected.group))
        ) {
          gBrowser.selectedTab = nextSelected;
        }
      }

      for (const tab of gBrowser.tabs) {
        if (this._getTabWorkspace(tab) !== this._activeId) {
          if (pinnedIsPublic && tab.pinned) {
            continue;
          }
          if (groupsIsPublic && tab.group) {
            continue;
          }
          this._hideWorkspaceTab(tab);
        }
      }

      for (const group of gBrowser.tabGroups) {
        const hasVisibleTab = group.tabs.some(tab => !tab.hidden);
        if (hasVisibleTab) {
          group.removeAttribute("collapsed");
          group.removeAttribute("hidden");
        } else {
          group.setAttribute("collapsed", "true");
          group.setAttribute("hidden", "true");
        }
      }
    }

    switchTo(id) {
      if (id === this._activeId) {
        return;
      }
      const workspace = this._getWorkspaceById(id);
      if (!workspace) return;
      this._requireContainer(workspace);
      this._activeId = id;
      this._saveActive();
      this._updateUI();
      this._apply();
    }

    create(name, emoji, color, shape) {
      const workspace = this._createWorkspace(name, emoji, color, shape);
      this.switchTo(workspace.id);
    }

    _createWorkspace(name, emoji, color, shape) {
      const index = this._workspaces.length;
      const workspace = {
        id: this._uuid(),
        name: this._normalizeName(name, "Workspace"),
        emoji: this._normalizeEmoji(emoji, this._defaultEmoji(index)),
        color: this._normalizeColor(color, this._defaultColor(index)),
        containerId: 0,
        shape: this._normalizeShape(shape, this._unusedShape()),
      };
      this._workspaces.push(workspace);
      try {
        this._requireContainer(workspace);
      } catch (error) {
        this._workspaces.splice(this._workspaces.indexOf(workspace), 1);
        throw error;
      }
      this._saveData();
      this._updateUI();
      return workspace;
    }

    ensureWorkspace(name, emoji, color) {
      const normalizedName = this._normalizeName(name, "Workspace");
      const existing = this._workspaces.find(
        workspace => workspace.name === normalizedName
      );
      if (existing) {
        return existing;
      }
      // Welcome selects the first workspace itself. Switching through the
      // others here would open a hidden new tab in each one.
      return this._createWorkspace(normalizedName, emoji, color);
    }

    _nearestColor(rgb) {
      if (!rgb) {
        return "";
      }
      let best = "";
      let bestDistance = Infinity;
      for (const [name, hex] of Object.entries(COLOR_VALUES)) {
        const value = Number.parseInt(hex.slice(1), 16);
        const distance =
          (rgb.r - (value >> 16)) ** 2 +
          (rgb.g - ((value >> 8) & 0xff)) ** 2 +
          (rgb.b - (value & 0xff)) ** 2;
        if (distance < bestDistance) {
          best = name;
          bestDistance = distance;
        }
      }
      return best;
    }

    _workspaceForImport({ title, emoji, color }, index) {
      const name = this._normalizeName(title, `Space ${index + 1}`);
      let workspace = this._workspaces.find(
        existing => existing.name === name
      );
      if (workspace) {
        return workspace;
      }
      const position = this._workspaces.length;
      workspace = {
        id: this._uuid(),
        name,
        emoji: this._normalizeEmoji(emoji, this._defaultEmoji(position)),
        color: this._nearestColor(color) || this._defaultColor(position),
        containerId: 0,
      };
      this._workspaces.push(workspace);
      try {
        this._requireContainer(workspace);
      } catch (error) {
        this._workspaces.splice(this._workspaces.indexOf(workspace), 1);
        throw error;
      }
      this._saveData();
      return workspace;
    }

    _workspaceURLs(workspaceId) {
      const urls = new Set();
      for (const tab of gBrowser.tabs) {
        if (this._getTabWorkspace(tab) === workspaceId) {
          urls.add(tab.linkedBrowser.currentURI.spec);
        }
      }
      return urls;
    }

    /**
     * Opens Arc's sidebar as Hilal tabs: each Space becomes a workspace with
     * its pinned tabs and Favorites become pinned tabs. Folders are kept only
     * in the bookmarks the migrator saves, as Hilal's tab lists do not show
     * tab groups yet. Tabs load only when selected. Called by the Arc
     * migrator.
     */
    importArcSpaces({ spaces = [], favorites = [] } = {}) {
      if (!this._enabled || PrivateBrowsingUtils.isWindowPrivate(window)) {
        return;
      }
      let budget = ARC_IMPORT_TAB_LIMIT;
      const flatten = nodes =>
        nodes.flatMap(node => (node.children ? flatten(node.children) : [node]));
      const openTabs = (nodes, workspace, known) => {
        const tabs = [];
        for (const node of flatten(nodes)) {
          if (budget <= 0) {
            break;
          }
          if (known.has(node.url)) {
            continue;
          }
          known.add(node.url);
          budget--;
          const tab = gBrowser.addTrustedTab(node.url, {
            createLazyBrowser: true,
            lazyTabTitle: node.title,
            inBackground: true,
            skipAnimation: true,
            userContextId: this._requireContainer(workspace),
          });
          this._setTabWorkspace(tab, workspace.id);
          tabs.push(tab);
        }
        return tabs;
      };

      const active =
        this._getWorkspaceById(this._activeId) || this._workspaces[0];
      if (active) {
        const known = this._workspaceURLs(active.id);
        for (const tab of openTabs(favorites, active, known)) {
          gBrowser.pinTab(tab);
        }
      }

      spaces.forEach((space, index) => {
        const workspace = this._workspaceForImport(space, index);
        openTabs(space.nodes, workspace, this._workspaceURLs(workspace.id));
      });

      this._updateUI();
      this._apply();
      return spaces.length;
    }

    rename(id, name, emoji, color, shape) {
      const workspace = this._getWorkspaceById(id);
      if (!workspace) {
        return;
      }
      workspace.name = this._normalizeName(name, workspace.name);
      workspace.emoji = this._normalizeEmoji(emoji, workspace.emoji);
      workspace.color = this._normalizeColor(color, workspace.color);
      if (shape !== undefined) {
        workspace.shape = this._normalizeShape(shape, this.shapeOf(workspace));
      }
      this._ensureWorkspaceContainers();
      this._saveData();
      this._updateUI();
    }

    reorderWorkspaces(sourceId, targetId) {
      const sourceIndex = this._workspaces.findIndex(w => w.id === sourceId);
      const targetIndex = this._workspaces.findIndex(w => w.id === targetId);
      if (sourceIndex === -1 || targetIndex === -1) {
        return;
      }
      const [moved] = this._workspaces.splice(sourceIndex, 1);
      this._workspaces.splice(targetIndex, 0, moved);
      this._saveData();
      this._updateUI();
    }

    moveWorkspaceByIndex(index, direction) {
      if (index === -1) {
        return;
      }
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= this._workspaces.length) {
        return;
      }
      const temp = this._workspaces[index];
      this._workspaces[index] = this._workspaces[targetIndex];
      this._workspaces[targetIndex] = temp;
      this._saveData();
      this._updateUI();
    }

    async remove(id) {
      const workspace = this._getWorkspaceById(id);
      const fallback = this._workspaces.find(candidate => candidate.id !== id);
      if (!workspace || !fallback) return;

      const windows = () => Array.from(Services.wm.getEnumerator("navigator:browser"));
      const managers = windows().map(win => win.gHilalWorkspaces).filter(Boolean);
      if (managers.some(manager => manager._removingWorkspace)) return;
      const belongs = (tab, manager) => !tab.closing &&
        ((workspace.containerId && tab.userContextId === workspace.containerId) ||
          manager?._getTabWorkspace(tab) === id);

      for (const manager of managers) manager._removingWorkspace = true;
      try {
        for (const win of windows()) {
          const manager = win.gHilalWorkspaces;
          for (const tab of Array.from(win.gBrowser?.tabs || [])) {
            if (!belongs(tab, manager)) continue;
            if (!manager || !(await manager._moveTabToWorkspace(tab, fallback.id, {
              select: tab.selected,
            }))) throw new Error("A workspace tab could not be moved");
          }
        }
        // A window, tab or workspace may have changed while SessionStore flushed.
        if (this._getWorkspaceById(id)?.containerId !== workspace.containerId ||
            !this._getWorkspaceById(fallback.id) ||
            windows().some(win => Array.from(win.gBrowser?.tabs || []).some(
              tab => belongs(tab, win.gHilalWorkspaces)))) {
          throw new Error("Workspace changed during deletion");
        }
        this._finishRemoval(id, fallback.id, workspace);
      } finally {
        for (const manager of managers) {
          manager._removingWorkspace = false;
          manager._apply();
        }
      }
    }

    _finishRemoval(id, fallbackId, workspace) {
      this._workspaces.splice(this._workspaces.findIndex(item => item.id === id), 1);
      if (this._activeId === id) {
        this._activeId = fallbackId;
        this._saveActive();
      }

      // Clean up host mappings from preference
      try {
        const prefName = "hilal.workspaces.host_mapping";
        const raw = Services.prefs.getStringPref(prefName, "{}");
        const parsed = JSON.parse(raw);
        let mapping = {};
        for (let obfHost of Object.keys(parsed)) {
          const deobfHost = this._deobfuscate(obfHost);
          if (deobfHost) {
            mapping[deobfHost] = parsed[obfHost];
          }
        }
        let mappingChanged = false;
        for (let host of Object.keys(mapping)) {
          let idx = mapping[host].indexOf(id);
          if (idx !== -1) {
            mapping[host].splice(idx, 1);
            mappingChanged = true;
          }
          if (mapping[host].length === 0) {
            delete mapping[host];
            mappingChanged = true;
          }
        }
        if (mappingChanged) {
          const obfMapping = {};
          for (let plainHost of Object.keys(mapping)) {
            const obfHost = this._obfuscate(plainHost);
            obfMapping[obfHost] = mapping[plainHost];
          }
          Services.prefs.setStringPref(prefName, JSON.stringify(obfMapping));
        }
      } catch (e) {
        this._warn("failed to clean up host mapping on deletion", e);
      }

      this._saveData();
      this._removeWorkspaceContainer(workspace);
      this._updateUI();
      this._apply();
    }

    _isEditableTarget(target) {
      if (!target) {
        return false;
      }
      const localName = target.localName;
      return (
        target.isContentEditable ||
        localName === "input" ||
        localName === "textarea" ||
        localName === "select" ||
        target.closest?.("input, textarea, select, [contenteditable='true']")
      );
    }

    _handleKeyDown(event) {
      if (!this._enabled || event.defaultPrevented) {
        return;
      }
      if (this._isEditableTarget(event.originalTarget || event.target)) {
        return;
      }

      if (
        event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.shiftKey &&
        /^Digit[1-9]$/.test(event.code)
      ) {
        const index = Number.parseInt(event.code.replace("Digit", ""), 10) - 1;
        const workspace = this._workspaces[index];
        if (workspace) {
          event.preventDefault();
          this.switchTo(workspace.id);
        }
      }

      if (
        event.altKey &&
        event.shiftKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        event.code === "KeyN"
      ) {
        event.preventDefault();
        this._showCreateDialog();
      }
    }

    _makeMozBtn(l10nId, type) {
      const button = document.createElement("moz-button");
      document.l10n.setAttributes(button, l10nId);
      if (type) {
        button.setAttribute("type", type);
      }
      return button;
    }

    _closeOpenSurfaces() {
      // A dialog that is still fading out goes at once as well.
      for (const overlay of document.querySelectorAll(
        "#hilal-ws-dialog-overlay"
      )) {
        overlay.remove();
      }
      document.getElementById("hilal-ws-menu")?.remove();
      document.getElementById("hilal-ws-context-menu")?.hidePopup();
      document.getElementById("hilal-ws-context-menu")?.remove();
    }

    _focusableElements(root) {
      return [...root.querySelectorAll("button, input, moz-button")].filter(
        element =>
          !element.disabled &&
          !element.hidden &&
          element.getAttribute("tabindex") !== "-1"
      );
    }

    _trapFocus(event, root) {
      if (event.key !== "Tab") {
        return;
      }
      const focusable = this._focusableElements(root);
      if (!focusable.length) {
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    // A workspace's color as CSS: a named color, or a color value stored as
    // it is (such as a hex seed).
    _colorValue(color) {
      if (COLOR_VALUES[color]) {
        return COLOR_VALUES[color];
      }
      return typeof color === "string" && /^#[0-9a-f]{3,8}$/i.test(color)
        ? color
        : COLOR_VALUES[DEFAULT_COLOR];
    }

    /**
     * A row or grid of choices that works as one radio group: Tab reaches
     * the chosen one, the arrow keys move and choose, as in any radio group.
     * A value of the user's own (choose(), or a selected one the list does not
     * offer) gets one more choice at the end.
     */
    _buildChoiceGroup({ id, labelId, values, selected, render, onSelect }) {
      const group = document.createElement("div");
      group.id = id;
      group.className = "hilal-ws-choice-group";
      group.setAttribute("role", "radiogroup");
      group.setAttribute("aria-labelledby", labelId);

      const choices = [];
      const select = (value, { focus = false } = {}) => {
        for (const choice of choices) {
          const on = choice.dataset.value === value;
          choice.classList.toggle("hilal-ws-choice-selected", on);
          choice.setAttribute("aria-checked", on ? "true" : "false");
          choice.tabIndex = on ? 0 : -1;
          if (on && focus) {
            choice.focus();
            choice.scrollIntoView({ block: "nearest" });
          }
        }
        onSelect(value);
      };

      const add = value => {
        const choice = document.createElement("button");
        choice.type = "button";
        choice.className = "hilal-ws-choice";
        choice.setAttribute("role", "radio");
        choice.dataset.value = value;
        render(choice, value);
        choice.addEventListener("click", () => select(value));
        choices.push(choice);
        group.appendChild(choice);
      };
      for (const value of new Set([...values, selected].filter(Boolean))) {
        add(value);
      }
      group.choose = value => {
        if (!choices.some(choice => choice.dataset.value === value)) {
          if (choices.length > values.length) {
            choices.pop().remove();
          }
          add(value);
        }
        select(value);
        choices
          .find(choice => choice.dataset.value === value)
          .scrollIntoView({ block: "nearest" });
      };

      group.addEventListener("keydown", event => {
        const index = choices.indexOf(event.target);
        if (index === -1) {
          return;
        }
        // Columns of the grid as laid out: the choices on the first row.
        const columns =
          choices.filter(c => c.offsetTop === choices[0].offsetTop).length ||
          1;
        const rtl = getComputedStyle(group).direction === "rtl";
        const step = {
          ArrowRight: rtl ? -1 : 1,
          ArrowLeft: rtl ? 1 : -1,
          ArrowDown: columns,
          ArrowUp: -columns,
          Home: -index,
          End: choices.length - 1 - index,
        }[event.key];
        if (step === undefined) {
          return;
        }
        event.preventDefault();
        const next = Math.min(Math.max(index + step, 0), choices.length - 1);
        select(choices[next].dataset.value, { focus: true });
      });

      for (const choice of choices) {
        const on = choice.dataset.value === selected;
        choice.classList.toggle("hilal-ws-choice-selected", on);
        choice.setAttribute("aria-checked", on ? "true" : "false");
        choice.tabIndex = on ? 0 : -1;
      }
      return group;
    }

    /**
     * The outline a pointer drew, as a soft closed shape on a 100 by 100 grid:
     * thinned out, centered, scaled to fill the grid and rounded. Null when
     * there is too little of it to make a shape.
     */
    _shapeFromStroke(points) {
      const xs = points.map(p => p.x);
      const ys = points.map(p => p.y);
      const left = Math.min(...xs);
      const top = Math.min(...ys);
      const width = Math.max(...xs) - left;
      const height = Math.max(...ys) - top;
      const area = Math.abs(
        points.reduce((sum, p, i) => {
          const next = points[(i + 1) % points.length];
          return sum + p.x * next.y - next.x * p.y;
        }, 0) / 2
      );
      if (Math.min(width, height) < 12 || area < 0.15 * width * height) {
        return null;
      }

      // Points closer together than this say nothing about the shape; a long
      // stroke is thinned out more, to 48 points at most.
      let step = Math.max(width, height) / 40;
      let kept;
      do {
        kept = [points[0]];
        for (const p of points) {
          const last = kept.at(-1);
          if (Math.hypot(p.x - last.x, p.y - last.y) >= step) {
            kept.push(p);
          }
        }
        step *= 1.25;
      } while (kept.length > 48);

      const scale = 96 / Math.max(width, height);
      const at = p => ({
        x: 50 + (p.x - left - width / 2) * scale,
        y: 50 + (p.y - top - height / 2) * scale,
      });
      const format = p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      const outline = kept.map(at);
      const middle = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      const start = middle(outline.at(-1), outline[0]);
      const curves = outline.map((p, i) => {
        const next = outline[(i + 1) % outline.length];
        return `Q${format(p)} ${format(middle(p, next))}`;
      });
      const shape = `path:M${format(start)}${curves.join("")}Z`;
      return DRAWN_SHAPE.test(shape) ? shape : null;
    }

    // A square to draw a workspace's shape in, with one stroke.
    _buildShapePad(onShape) {
      const SVG = "http://www.w3.org/2000/svg";
      const pad = document.createElement("div");
      pad.id = "hilal-ws-shape-pad";
      pad.hidden = true;
      const svg = document.createElementNS(SVG, "svg");
      svg.setAttribute("viewBox", "0 0 100 100");
      svg.setAttribute("aria-hidden", "true");
      const path = document.createElementNS(SVG, "path");
      svg.appendChild(path);
      const hint = document.createElement("span");
      hint.id = "hilal-ws-shape-pad-hint";
      hint.setAttribute("role", "status");
      document.l10n.setAttributes(hint, "hilal-ws-dialog-draw-hint");
      pad.append(svg, hint);

      let points = null;
      const add = event => {
        const box = svg.getBoundingClientRect();
        const clamp = value => Math.min(Math.max(value * 100, 0), 100);
        points.push({
          x: clamp((event.clientX - box.left) / box.width),
          y: clamp((event.clientY - box.top) / box.height),
        });
        path.setAttribute(
          "d",
          `M${points.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L")}`
        );
      };
      svg.addEventListener("pointerdown", event => {
        if (event.button !== 0) {
          return;
        }
        event.preventDefault();
        svg.setPointerCapture(event.pointerId);
        points = [];
        pad.removeAttribute("drawn");
        add(event);
      });
      svg.addEventListener("pointermove", event => {
        if (points) {
          add(event);
        }
      });
      svg.addEventListener("pointerup", event => {
        if (!points) {
          return;
        }
        add(event);
        const shape = this._shapeFromStroke(points);
        points = null;
        path.setAttribute("d", shape ? shape.slice(5) : "");
        pad.toggleAttribute("drawn", !!shape);
        document.l10n.setAttributes(
          hint,
          shape ? "hilal-ws-dialog-draw-done" : "hilal-ws-dialog-draw-retry"
        );
        if (shape) {
          onShape(shape);
        }
      });
      svg.addEventListener("pointercancel", () => {
        points = null;
        path.setAttribute("d", "");
      });
      return pad;
    }

    _buildDialog(titleText, initialWorkspace) {
      this._closeOpenSurfaces();

      const previousFocus = document.activeElement;
      const overlay = document.createElement("div");
      overlay.id = "hilal-ws-dialog-overlay";

      const box = document.createElement("div");
      box.id = "hilal-ws-dialog";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      box.setAttribute("aria-labelledby", "hilal-ws-dialog-title");
      // The body scrolls inside the box, which clips its scrollbar to the
      // rounded corners.
      const body = document.createElement("div");
      body.id = "hilal-ws-dialog-body";
      box.appendChild(body);

      let selectedEmoji = initialWorkspace.emoji;
      let selectedColor = initialWorkspace.color;
      let selectedShape = this.shapeOf(initialWorkspace);

      // The headline sits next to the workspace as it will look: its emoji
      // on its color, and the name typed so far.
      const header = document.createElement("div");
      header.id = "hilal-ws-dialog-header";
      const previewChip = document.createElement("span");
      previewChip.id = "hilal-ws-preview-chip";
      previewChip.setAttribute("aria-hidden", "true");
      const headings = document.createElement("div");
      headings.id = "hilal-ws-dialog-headings";
      const title = document.createElement("h3");
      title.id = "hilal-ws-dialog-title";
      document.l10n.setAttributes(title, titleText);
      const previewName = document.createElement("span");
      previewName.id = "hilal-ws-preview-name";
      previewName.setAttribute("aria-hidden", "true");
      headings.append(title, previewName);
      header.append(previewChip, headings);
      body.appendChild(header);

      const nameField = document.createElement("div");
      nameField.id = "hilal-ws-name-field";
      const nameLabel = document.createElement("label");
      document.l10n.setAttributes(nameLabel, "hilal-ws-dialog-name");
      nameLabel.htmlFor = "hilal-ws-name-input";
      const nameInput = document.createElement("input");
      nameInput.id = "hilal-ws-name-input";
      nameInput.type = "text";
      nameInput.maxLength = MAX_NAME_LENGTH;
      document.l10n.setAttributes(nameInput, "hilal-ws-dialog-name-input");
      nameInput.value = initialWorkspace.name;
      nameField.append(nameLabel, nameInput);
      body.appendChild(nameField);

      // The choices, as one group of segments.
      const choices = document.createElement("div");
      choices.id = "hilal-ws-choices";
      const addSection = (labelId, l10nId, group, own, ...rest) => {
        const section = document.createElement("div");
        section.className = "hilal-ws-section";
        const label = document.createElement("span");
        label.id = labelId;
        label.className = "hilal-ws-section-label";
        document.l10n.setAttributes(label, l10nId);
        // Next to the label: the way to something the list does not offer.
        const heading = document.createElement("div");
        heading.className = "hilal-ws-section-heading";
        heading.append(label, own);
        section.append(heading, group, ...rest);
        choices.appendChild(section);
      };

      const emojiGroup = this._buildChoiceGroup({
        id: "hilal-ws-emoji-grid",
        labelId: "hilal-ws-emoji-label",
        values: EMOJIS,
        selected: selectedEmoji,
        render: (choice, emoji) => {
          choice.classList.add("hilal-ws-emoji-choice");
          choice.dataset.emoji = emoji;
          choice.textContent = emoji;
          choice.setAttribute("aria-label", emoji);
        },
        onSelect: emoji => {
          selectedEmoji = emoji;
          updatePreview();
        },
      });
      const emojiInput = document.createElement("input");
      emojiInput.id = "hilal-ws-emoji-input";
      emojiInput.type = "text";
      emojiInput.autocomplete = "off";
      document.l10n.setAttributes(emojiInput, "hilal-ws-dialog-emoji-input");
      emojiInput.addEventListener("input", () => {
        const emoji = this._normalizeEmoji(emojiInput.value, "");
        if (emoji) {
          emojiGroup.choose(emoji);
        }
      });
      addSection(
        "hilal-ws-emoji-label",
        "hilal-ws-dialog-emoji",
        emojiGroup,
        emojiInput
      );

      const colorGroup = this._buildChoiceGroup({
        id: "hilal-ws-color-grid",
        labelId: "hilal-ws-color-label",
        values: HilalPalette.choices.map(choice => choice.id),
        selected: selectedColor,
        render: (choice, color) => {
          choice.classList.add("hilal-ws-color-choice");
          choice.dataset.color = color;
          choice.style.setProperty(
            "--hilal-ws-swatch",
            this._colorValue(color)
          );
          document.l10n.setAttributes(
            choice,
            "hilal-color-choice",
            HilalPalette.l10nArgs(color)
          );
        },
        onSelect: color => {
          selectedColor = color;
          updatePreview();
        },
      });
      const colorInput = document.createElement("input");
      colorInput.id = "hilal-ws-color-input";
      colorInput.type = "color";
      colorInput.value = this._colorValue(selectedColor);
      document.l10n.setAttributes(colorInput, "hilal-color-custom");
      colorInput.addEventListener("input", () =>
        colorGroup.choose(
          HilalPalette.find(colorInput.value)?.id || colorInput.value
        )
      );
      addSection(
        "hilal-ws-color-label",
        "hilal-ws-dialog-color",
        colorGroup,
        colorInput
      );

      const shapeGroup = this._buildChoiceGroup({
        id: "hilal-ws-shape-grid",
        labelId: "hilal-ws-shape-label",
        values: SHAPES,
        selected: selectedShape,
        render: (choice, shape) => {
          choice.classList.add("hilal-ws-shape-choice");
          choice.dataset.shape = shape;
          choice.style.setProperty(
            "--hilal-ws-tile-shape",
            this.shapeURL(shape)
          );
          choice.style.setProperty(
            "--hilal-ws-tilt",
            `${this.shapeTilt(shape)}deg`
          );
          if (SHAPES.includes(shape)) {
            document.l10n.setAttributes(
              choice,
              "hilal-ws-dialog-shape-choice",
              { number: SHAPES.indexOf(shape) + 1 }
            );
          } else {
            document.l10n.setAttributes(choice, "hilal-ws-dialog-shape-own");
          }
        },
        onSelect: shape => {
          if (shape !== selectedShape) {
            // The new shape turns into place.
            previewTurns++;
          }
          selectedShape = shape;
          updatePreview();
        },
      });
      const shapePad = this._buildShapePad(shape => shapeGroup.choose(shape));
      const drawButton = document.createElement("button");
      drawButton.id = "hilal-ws-draw-button";
      drawButton.type = "button";
      drawButton.setAttribute("aria-expanded", "false");
      drawButton.setAttribute("aria-controls", shapePad.id);
      document.l10n.setAttributes(drawButton, "hilal-ws-dialog-draw");
      drawButton.addEventListener("click", () => {
        shapePad.hidden = !shapePad.hidden;
        drawButton.setAttribute("aria-expanded", String(!shapePad.hidden));
        if (!shapePad.hidden) {
          shapePad.scrollIntoView({ block: "nearest" });
        }
      });
      addSection(
        "hilal-ws-shape-label",
        "hilal-ws-dialog-shape",
        shapeGroup,
        drawButton,
        shapePad
      );
      body.appendChild(choices);

      const actions = document.createElement("div");
      actions.id = "hilal-ws-dialog-actions";
      box.appendChild(actions);
      overlay.appendChild(box);

      const close = () => {
        if (overlay.hasAttribute("closing")) {
          return;
        }
        overlay.setAttribute("closing", "true");
        previousFocus?.focus?.();
        // The exit motion plays out first unless motion is reduced.
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        setTimeout(() => overlay.remove(), reduced ? 0 : 200);
      };
      const getName = () => nameInput.value.trim();
      const getEmoji = () => selectedEmoji;
      const getColor = () => selectedColor;
      const getShape = () => selectedShape;

      // The dialog takes the chosen color's hue, turning the short way round.
      let previewHue;
      let previewTurns = 0;
      const updatePreview = () => {
        const theme = window.MaterialYouTheme;
        const rgb = theme?.hexToRgb(this._colorValue(selectedColor));
        if (rgb) {
          let hue = theme.srgbToOklch(...rgb).H;
          if (previewHue !== undefined) {
            hue += Math.round((previewHue - hue) / 360) * 360;
          }
          previewHue = hue;
          box.style.setProperty("--ws-hue", hue.toFixed(1));
        }
        box.style.setProperty("--ws-shape", this.shapeURL(selectedShape));
        // Whole turns bring an upright shape back up; the others also rest on
        // a quarter turn.
        const tilt = this.shapeTilt(selectedShape);
        box.style.setProperty(
          "--ws-shape-turn",
          `${tilt + previewTurns * (tilt ? 90 : 360)}deg`
        );
        previewChip.textContent = selectedEmoji;
        previewName.textContent = getName() || nameInput.placeholder || "";
      };
      nameInput.addEventListener("input", updatePreview);
      updatePreview();

      overlay.addEventListener("click", event => {
        if (event.target === overlay) {
          close();
        }
      });
      overlay.addEventListener("keydown", event => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
        this._trapFocus(event, box);
      });

      document.documentElement.appendChild(overlay);
      nameInput.focus();
      nameInput.select();

      return {
        actions,
        nameInput,
        close,
        getName,
        getEmoji,
        getColor,
        getShape,
      };
    }

    _showCreateDialog() {
      const index = this._workspaces.length;
      const dialog = this._buildDialog("hilal-ws-dialog-new-title", {
        name: "Workspace",
        emoji: this._defaultEmoji(index),
        color: this._defaultColor(index),
        shape: this._unusedShape(),
      });
      const { actions, nameInput, close, getName, getEmoji, getColor, getShape } =
        dialog;
      document.l10n.formatValue("hilal-ws-dialog-default-name").then(name => {
        if (name && nameInput.value == "Workspace") {
          nameInput.value = name;
          nameInput.dispatchEvent(new Event("input"));
          nameInput.select();
        }
      });

      const cancelBtn = this._makeMozBtn("hilal-ws-dialog-cancel", "ghost");
      const createBtn = this._makeMozBtn("hilal-ws-dialog-create", "primary");
      const updateCreateState = () => {
        createBtn.disabled = !getName();
        nameInput.toggleAttribute("aria-invalid", !getName());
      };

      cancelBtn.addEventListener("click", close);
      createBtn.addEventListener("click", () => {
        if (getName()) {
          this.create(getName(), getEmoji(), getColor(), getShape());
          close();
        }
      });
      nameInput.addEventListener("input", updateCreateState);
      nameInput.addEventListener("keydown", event => {
        if (event.key === "Enter" && getName()) {
          createBtn.click();
        }
      });

      actions.appendChild(cancelBtn);
      actions.appendChild(createBtn);
      updateCreateState();
    }

    async _confirmDelete(workspace) {
      const [title, message] = await document.l10n.formatValues([
        { id: "hilal-ws-delete-title" },
        { id: "hilal-ws-delete-message", args: { name: workspace.name } },
      ]);
      return Services.prompt.confirm(window, title, message);
    }

    _showRenameDialog(workspace) {
      const dialog = this._buildDialog("hilal-ws-dialog-edit-title", workspace);
      const { actions, nameInput, close, getName, getEmoji, getColor, getShape } =
        dialog;

      const deleteBtn = this._makeMozBtn("hilal-ws-dialog-delete", "ghost");
      deleteBtn.id = "hilal-ws-dialog-delete";
      deleteBtn.disabled = this._workspaces.length <= 1;
      const cancelBtn = this._makeMozBtn("hilal-ws-dialog-cancel", "ghost");
      const saveBtn = this._makeMozBtn("hilal-ws-dialog-save", "primary");
      const updateSaveState = () => {
        saveBtn.disabled = !getName();
        nameInput.toggleAttribute("aria-invalid", !getName());
      };

      deleteBtn.addEventListener("click", async () => {
        if (await this._confirmDelete(workspace)) {
          this._removeSafely(workspace.id);
          close();
        }
      });
      cancelBtn.addEventListener("click", close);
      saveBtn.addEventListener("click", () => {
        if (getName()) {
          this.rename(
            workspace.id,
            getName(),
            getEmoji(),
            getColor(),
            getShape()
          );
          close();
        }
      });
      nameInput.addEventListener("input", updateSaveState);
      nameInput.addEventListener("keydown", event => {
        if (event.key === "Enter" && getName()) {
          saveBtn.click();
        }
      });

      actions.appendChild(deleteBtn);
      actions.appendChild(cancelBtn);
      actions.appendChild(saveBtn);
      updateSaveState();
    }

    _showWorkspaceMenu(workspace, anchor, event) {
      this._closeOpenSurfaces();

      const popup = document.createXULElement("menupopup");
      popup.id = "hilal-ws-context-menu";

      const currentTab = gBrowser.selectedTab;
      const currentWorkspace = this._getTabWorkspace(currentTab);

      const addMenuItem = (l10nId, handler, { disabled = false } = {}) => {
        const item = document.createXULElement("menuitem");
        document.l10n.setAttributes(item, l10nId);
        if (disabled) {
          item.setAttribute("disabled", "true");
        }
        item.addEventListener("command", () => {
          handler();
        });
        popup.appendChild(item);
        return item;
      };

      addMenuItem("hilal-ws-menu-switch", () => this.switchTo(workspace.id), {
        disabled: workspace.id === this._activeId,
      });

      addMenuItem(
        "hilal-ws-menu-move-tab",
        () => this._moveTabSafely(currentTab, workspace.id),
        { disabled: currentWorkspace === workspace.id }
      );

      addMenuItem("hilal-ws-menu-copy-tab", () =>
        this._moveTabSafely(currentTab, workspace.id, { copy: true })
      );

      popup.appendChild(document.createXULElement("menuseparator"));

      const wsIndex = this._workspaces.findIndex(w => w.id === workspace.id);
      addMenuItem("hilal-ws-menu-up", () => this.moveWorkspaceByIndex(wsIndex, -1), {
        disabled: wsIndex === 0,
      });
      addMenuItem("hilal-ws-menu-down", () => this.moveWorkspaceByIndex(wsIndex, 1), {
        disabled: wsIndex === this._workspaces.length - 1,
      });

      popup.appendChild(document.createXULElement("menuseparator"));

      addMenuItem("hilal-ws-menu-edit", () => this._showRenameDialog(workspace));

      addMenuItem(
        "hilal-ws-menu-delete",
        async () => {
          if (await this._confirmDelete(workspace)) {
            this._removeSafely(workspace.id);
          }
        },
        { disabled: this._workspaces.length <= 1 }
      );

      popup.addEventListener("popuphidden", () => {
        popup.remove();
      });

      const popupSet =
        document.getElementById("mainPopupSet") || document.documentElement;
      popupSet.appendChild(popup);

      popup.openPopup(anchor, "", 0, 0, true, false, event);
    }

    _getColorCSS() {
      return Object.entries(COLOR_VALUES)
        .map(
          ([color, value]) =>
            `.hilal-ws-color-${color} { --hilal-ws-accent: ${value}; }`
        )
        .join("\n");
    }

    _getCSS() {
      return `
        ${this._getColorCSS()}

        #hilal-workspace-strip {
          padding-inline: 0;
          padding-block: var(--space-xxsmall);
          border-bottom: var(--tabstrip-inner-border);
          box-sizing: border-box;
          flex-shrink: 0;
          overflow: hidden;
        }

        #hilal-ws-list {
          display: flex;
          flex-direction: row;
          flex-wrap: nowrap;
          gap: var(--space-xxsmall);
          align-items: center;
          padding-inline: 12px;
          padding-block: var(--space-xxsmall);
          overflow-x: auto;
          overflow-y: hidden;
          scrollbar-width: none;
          mask-image: linear-gradient(to right, transparent, black 12px, black calc(100% - 12px), transparent);
          -webkit-mask-image: linear-gradient(to right, transparent, black 12px, black calc(100% - 12px), transparent);
        }

        #hilal-ws-list::-webkit-scrollbar {
          display: none;
        }

        .hilal-ws-btn,
        #hilal-ws-add {
          appearance: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: var(--button-size-icon);
          height: var(--button-size-icon);
          border: 1px solid transparent;
          border-radius: var(--button-border-radius);
          background: var(--button-background-color-ghost);
          color: var(--toolbarbutton-icon-fill);
          cursor: pointer;
          font: inherit;
          font-size: var(--font-size-small);
          line-height: 1;
          box-sizing: border-box;
          padding: 0;
          flex-shrink: 0;
        }

        .hilal-ws-btn:hover,
        #hilal-ws-add:hover {
          background: var(--button-background-color-ghost-hover);
        }

        .hilal-ws-btn:focus-visible,
        #hilal-ws-add:focus-visible {
          outline: var(--focus-outline);
          outline-offset: var(--focus-outline-offset);
        }

        .hilal-ws-btn.hilal-ws-active {
          background: var(--button-background-color-ghost-selected);
          border-color: color-mix(in srgb, var(--hilal-ws-accent) 55%, transparent);
        }

        .hilal-ws-emoji {
          font-size: 16px;
          flex-shrink: 0;
        }

        .hilal-ws-label {
          display: none;
        }

        .hilal-ws-count {
          display: none;
        }

        .hilal-ws-btn.hilal-ws-drop-target {
          outline: var(--focus-outline);
          outline-offset: var(--focus-outline-offset);
        }

        :host(:not([expanded])) #hilal-workspace-strip {
          padding-inline: var(--space-xsmall);
        }

        :host(:not([expanded])) #hilal-ws-list {
          flex-direction: column;
          flex-wrap: nowrap;
          max-block-size: none;
          overflow: visible;
          padding-inline: 0;
          mask-image: none;
          -webkit-mask-image: none;
        }

        :host(:not([expanded])) .hilal-ws-btn,
        :host(:not([expanded])) #hilal-ws-add {
          width: var(--button-size-icon);
          height: var(--button-size-icon);
          padding: 0;
        }

        :host(:not([expanded])) .hilal-ws-label,
        :host(:not([expanded])) .hilal-ws-count {
          display: none;
        }
      `;
    }

    _buildUI() {
      const sidebarEl = document.querySelector("sidebar-main");
      if (!sidebarEl?.shadowRoot) {
        return;
      }

      this._shadowRoot = sidebarEl.shadowRoot;
      const wrap = this._shadowRoot.querySelector(".wrapper");
      if (!wrap) {
        return;
      }

      const style = document.createElement("style");
      style.id = "hilal-workspaces-style";
      style.textContent = this._getCSS();
      this._shadowRoot.appendChild(style);

      this._container = document.createElement("div");
      this._container.id = "hilal-workspace-strip";

      const list = document.createElement("div");
      list.id = "hilal-ws-list";
      list.setAttribute("role", "toolbar");
      list.setAttribute("aria-label", "Workspaces");
      this._container.appendChild(list);

      this._addBtn = document.createElement("button");
      this._addBtn.id = "hilal-ws-add";
      this._addBtn.type = "button";
      this._addBtn.title = "New workspace";
      this._addBtn.setAttribute("aria-label", "New workspace");
      this._addBtn.textContent = "+";
      this._addBtn.addEventListener("click", () => this._showCreateDialog());

      wrap.insertBefore(this._container, wrap.firstElementChild);
    }

    _countTabsForWorkspace(workspaceId) {
      let count = 0;
      for (const tab of gBrowser.tabs) {
        if (this._getTabWorkspace(tab) === workspaceId) {
          count++;
        }
      }
      return count;
    }

    _updateUI() {
      if (!this._container) {
        return;
      }
      const list = this._container.querySelector("#hilal-ws-list");
      if (!list) {
        return;
      }
      list.textContent = "";

      for (const workspace of this._workspaces) {
        const count = this._countTabsForWorkspace(workspace.id);
        const button = document.createElement("button");
        button.type = "button";
        button.className = [
          "hilal-ws-btn",
          `hilal-ws-color-${workspace.color}`,
          workspace.id === this._activeId ? "hilal-ws-active" : "",
        ]
          .filter(Boolean)
          .join(" ");
        if (workspace.color.startsWith("#")) {
          button.style.setProperty("--hilal-ws-accent", workspace.color);
        }
        button.dataset.wsId = workspace.id;
        button.title = `${workspace.name} (${count})`;
        button.setAttribute(
          "aria-label",
          `${workspace.name} workspace, ${count} tab${count === 1 ? "" : "s"}`
        );
        button.setAttribute(
          "aria-pressed",
          workspace.id === this._activeId ? "true" : "false"
        );
        if (workspace.id === this._activeId) {
          button.setAttribute("aria-current", "true");
        }

        const emojiSpan = document.createElement("span");
        emojiSpan.className = "hilal-ws-emoji";
        emojiSpan.setAttribute("aria-hidden", "true");
        emojiSpan.textContent = workspace.emoji || "\u{1F5C2}";
        button.appendChild(emojiSpan);

        const label = document.createElement("span");
        label.className = "hilal-ws-label";
        label.textContent = workspace.name;
        button.appendChild(label);

        const badge = document.createElement("span");
        badge.className = "hilal-ws-count";
        badge.textContent = String(count);
        badge.setAttribute("aria-hidden", "true");
        button.appendChild(badge);

        button.addEventListener("click", () => this.switchTo(workspace.id));
        button.addEventListener("dblclick", () =>
          this._showRenameDialog(workspace)
        );
        button.addEventListener("contextmenu", event => {
          event.preventDefault();
          this._showWorkspaceMenu(workspace, button, event);
        });
        button.setAttribute("draggable", "true");
        button.addEventListener("dragstart", event => {
          event.dataTransfer.setData(WS_DROP_TYPE, workspace.id);
          event.dataTransfer.effectAllowed = "move";
          button.style.opacity = "0.5";
        });
        button.addEventListener("dragend", () => {
          button.style.opacity = "";
        });
        button.addEventListener("dragover", event => {
          if (event.dataTransfer.types.includes(TAB_DROP_TYPE)) {
            event.preventDefault();
            event.dataTransfer.dropEffect = "move";
            button.classList.add("hilal-ws-drop-target");
          } else if (event.dataTransfer.types.includes(WS_DROP_TYPE)) {
            event.preventDefault();
            event.dataTransfer.dropEffect = "move";
            button.classList.add("hilal-ws-drop-target");
          }
        });
        button.addEventListener("dragleave", () => {
          button.classList.remove("hilal-ws-drop-target");
        });
        button.addEventListener("drop", event => {
          button.classList.remove("hilal-ws-drop-target");
          if (event.dataTransfer.types.includes(TAB_DROP_TYPE)) {
            const draggedTab = event.dataTransfer.mozGetDataAt(
              TAB_DROP_TYPE,
              0
            );
            if (draggedTab && gBrowser.isTab(draggedTab)) {
              event.preventDefault();
              this._moveTabSafely(draggedTab, workspace.id);
            }
          } else if (event.dataTransfer.types.includes(WS_DROP_TYPE)) {
            const draggedWsId = event.dataTransfer.getData(WS_DROP_TYPE);
            if (draggedWsId && draggedWsId !== workspace.id) {
              event.preventDefault();
              this.reorderWorkspaces(draggedWsId, workspace.id);
            }
          }
        });

        list.appendChild(button);
      }

      if (this._addBtn) {
        list.appendChild(this._addBtn);
      }

      const activeBtn = list.querySelector(".hilal-ws-active");
      if (activeBtn) {
        requestAnimationFrame(() => {
          activeBtn.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
            inline: "nearest",
          });
        });
      }
    }
  }

  function tryInit() {
    // Workspace state is stored in profile preferences.
    if (typeof gBrowser !== "undefined" &&
        window.toolbar.visible &&
        !PrivateBrowsingUtils.isWindowPrivate(window)) {
      window.gHilalWorkspaces = new HilalWorkspaces();
      window.gHilalWorkspaces.init();
    }
  }

  if (document.readyState === "complete") {
    tryInit();
  } else {
    window.addEventListener("load", tryInit, { once: true });
  }
})();
