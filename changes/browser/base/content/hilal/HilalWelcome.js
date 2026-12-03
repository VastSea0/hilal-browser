/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/* global Services, MigrationUtils, ChromeUtils */

(function () {
  "use strict";

  const { SearchService } = ChromeUtils.importESModule(
    "moz-src:///toolkit/components/search/SearchService.sys.mjs"
  );

  const HTML_NS = "http://www.w3.org/1999/xhtml";
  const CSS_HREF = "chrome://browser/content/hilal/HilalWelcome.css";
  const BRAND_LOGO_URL = "chrome://branding/content/about-logo@2x.png";
  const TIPPYTOP = "chrome://activity-stream/content/data/content/tippytop/images/";

  const PREF_SEEN = "hilal.welcome-screen.seen";
  const PREF_THEME = "layout.css.prefers-color-scheme.content-override";
  const PREF_TAB_LAYOUT = "hilal.tabs.layoutMode";
  const PREF_TOOLBAR_POSITION = "hilal.toolbar.position";
  const PREF_NEWTAB_MODE = "hilal.newtab.mode";
  const PREF_PRIVACY_LEVEL = "hilal.privacy.level";
  const PREF_WORKSPACES_ENABLED = "hilal.workspaces.enabled";

  // Values of layout.css.prefers-color-scheme.content-override.
  const THEMES = [
    { value: 2, key: "system", label: "System" },
    { value: 1, key: "light", label: "Light" },
    { value: 0, key: "dark", label: "Dark" },
  ];

  const TAB_LAYOUTS = [
    { value: "sidebar", label: "Sidebar", desc: "Everything in the sidebar, pages at full height and a search bar for new tabs" },
    { value: "vertical", label: "Vertical", desc: "Tabs in a sidebar on the left" },
    { value: "horizontal", label: "Horizontal", desc: "Tabs along the top of the window" },
  ];

  const PRIVACY_LEVELS = [
    {
      value: "standard",
      label: "Balanced",
      desc: "Strict tracking protection, HTTPS-only and tracking-link cleanup. Search suggestions are off.",
    },
    {
      value: "strict",
      label: "Strict",
      desc: "Also isolates sites from each other and turns off WebRTC. Some video calls may not work.",
    },
    {
      value: "extreme",
      label: "Maximum",
      desc: "Also resists fingerprinting and blocks JavaScript, camera, microphone and location. History is not saved. Many sites will not work.",
    },
  ];

  const STARTER_WORKSPACES = [
    { key: "personal", label: "Personal", emoji: "\u{1F3E0}", color: "blue" },
    { key: "work", label: "Work", emoji: "\u{1F4BC}", color: "orange" },
    { key: "social", label: "Social", emoji: "\u{1F3A8}", color: "pink" },
  ];


  // Small DOM builder: h("div", { class: "x", "data-l10n-id": "y" }, child, "text").
  function h(tag, attrs = {}, ...children) {
    const el = document.createElementNS(HTML_NS, tag);
    for (const [name, value] of Object.entries(attrs)) {
      if (value === false || value === null || value === undefined) {
        continue;
      }
      if (name.startsWith("on") && typeof value === "function") {
        el.addEventListener(name.slice(2), value);
      } else {
        el.setAttribute(name, value === true ? "" : String(value));
      }
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) {
        continue;
      }
      el.append(typeof child === "string" ? document.createTextNode(child) : child);
    }
    return el;
  }

  class HilalWelcome {
    constructor(workspacesController) {
      this._workspaces = workspacesController;
      this._step = -1;
      this._overlay = null;
      this._style = null;
      this._engines = [];

      const prefs = Services.prefs;
      this._theme = prefs.getIntPref(PREF_THEME, 2);
      // A new profile starts with the sidebar layout preselected.
      if (prefs.getStringPref(PREF_TAB_LAYOUT, "vertical") === "horizontal") {
        this._tabLayout = "horizontal";
      } else if (prefs.getStringPref(PREF_TOOLBAR_POSITION, "") === "top") {
        this._tabLayout = "vertical";
      } else {
        this._tabLayout = "sidebar";
      }
      const level = prefs.getStringPref(PREF_PRIVACY_LEVEL, "standard");
      this._privacy = PRIVACY_LEVELS.some(l => l.value === level) ? level : "standard";
      this._engine = null;
      this._createWorkspaces = true;
      this._makeDefault = false;
      // "arc" goes first when Arc is installed (see start()).
      this._steps = ["look", "privacy", "ready"];
      this._arcImported = false;
    }

    async start() {
      this._style = h("link", { id: "hilal-welcome-style", rel: "stylesheet", href: CSS_HREF });
      (document.head || document.documentElement).appendChild(this._style);

      this._overlay = h("div", {
        id: "hilal-welcome-overlay",
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "hw-title",
      });
      (document.body || document.documentElement).appendChild(this._overlay);
      document.documentElement.setAttribute("hilal-welcome-stage", "true");

      this._applyTheme();
      this._enginesReady = this._loadEngines();
      this._arcReady = this._arcMigrator().then(migrator => {
        if (migrator) {
          this._steps.unshift("arc");
        }
      });
      this._render({ focus: true });
    }

    // Arc's migrator, when Arc is installed on this computer (macOS and
    // Windows only).
    async _arcMigrator() {
      try {
        if (!MigrationUtils.availableMigratorKeys.includes("arc")) {
          return null;
        }
        return await MigrationUtils.getMigrator("arc");
      } catch (e) {
        return null;
      }
    }

    // Rendering

    _render({ focus = false } = {}) {
      const main = h("div", { class: "hw-main" }, this._stepContent());
      // Moving between steps slides the new one in from that side; picking
      // an option re-renders without replaying it.
      if (this._enterDirection) {
        main.setAttribute("data-enter", this._enterDirection > 0 ? "forward" : "back");
        this._enterDirection = 0;
      }
      this._overlay.replaceChildren(...[this._header(), main, this._footer()].filter(Boolean));
      this._attachTrafficLights();
      if (focus) {
        this._overlay.querySelector(".hw-primary")?.focus();
      }
    }

    _header() {
      const progress = h(
        "div",
        { class: "hw-progress", "aria-hidden": "true" },
        Array.from({ length: this._steps.length }, (_, i) =>
          h("span", {
            class: i < this._step ? "hw-progress-bar is-done" : i == this._step ? "hw-progress-bar is-done is-current" : "hw-progress-bar",
          })
        )
      );
      return h(
        "div",
        { class: "hw-header" },
        h("div", { class: "hw-traffic-slot" }),
        // Keep the middle grid cell filled so "Skip" stays on the right.
        this._step >= 0 ? progress : h("div"),
        h(
          "button",
          { type: "button", class: "hw-link", "data-l10n-id": "hilal-welcome-skip", onclick: () => this._dismiss() },
          "Skip setup"
        )
      );
    }

    _footer() {
      if (this._step < 0) {
        return null;
      }
      const last = this._step === this._steps.length - 1;
      return h(
        "div",
        { class: "hw-footer" },
        h(
          "div",
          { class: "hw-footer-inner" },
          h(
            "button",
            {
              type: "button",
              class: "hw-secondary",
              "data-l10n-id": "hilal-welcome-back",
              onclick: () => this._go(this._step - 1),
            },
            "Back"
          ),
          h(
            "span",
            {
              class: "hw-step-count",
              "data-l10n-id": "hilal-welcome-step",
              "data-l10n-args": JSON.stringify({ current: this._step + 1, total: this._steps.length }),
            },
            `Step ${this._step + 1} of ${this._steps.length}`
          ),
          h(
            "button",
            {
              type: "button",
              class: "hw-primary",
              "data-l10n-id": last ? "hilal-welcome-finish" : "hilal-welcome-next",
              onclick: () => (last ? this._finish() : this._go(this._step + 1)),
            },
            last ? "Start browsing" : "Continue"
          )
        )
      );
    }

    _stepContent() {
      switch (this._steps[this._step]) {
        case "arc":
          return this._arcStep();
        case "look":
          return this._lookStep();
        case "privacy":
          return this._privacyStep();
        case "ready":
          return this._readyStep();
        default:
          return this._introStep();
      }
    }

    _title(id, text, subId, subText) {
      return [
        h("h1", { id: "hw-title", class: "hw-title", "data-l10n-id": id }, text),
        subId ? h("p", { class: "hw-subtitle", "data-l10n-id": subId }, subText) : null,
      ];
    }

    _introStep() {
      return h(
        "div",
        { class: "hw-column hw-intro" },
        h("span", { class: "hw-logo-wrap" }, h("img", { class: "hw-logo", src: BRAND_LOGO_URL, alt: "" })),
        this._title(
          "hilal-welcome-intro-title",
          "Welcome to Hilal",
          "hilal-welcome-intro-sub",
          "A few choices and you are ready to browse."
        ),
        h(
          "button",
          {
            type: "button",
            class: "hw-primary",
            "data-l10n-id": "hilal-welcome-start",
            onclick: async () => {
              await this._arcReady;
              this._go(0);
            },
          },
          "Get started"
        )
      );
    }

    // People leaving Arc bring their Spaces in one click; each becomes a
    // workspace (HilalArcSidebar.sys.mjs).
    _arcStep() {
      const space = (color, i) => h("span", { class: "hw-arc-space", style: `--hw-space: ${color}; --i: ${i}` });
      return h(
        "div",
        { class: "hw-column hw-arc" },
        this._title(
          "hilal-welcome-arc-title",
          "Coming from Arc?",
          "hilal-welcome-arc-sub",
          "Bring your Spaces, pinned tabs and Favorites. Each Space becomes a workspace with its own color and logins."
        ),
        h(
          "div",
          { class: "hw-arc-art", "aria-hidden": "true" },
          h("div", { class: "hw-arc-spaces" }, ["#ff8a65", "#7986cb", "#4db6ac"].map(space)),
          h("span", { class: "hw-arc-arrow" }, "arrow_forward"),
          h("img", { class: "hw-arc-logo", src: BRAND_LOGO_URL, alt: "" })
        ),
        this._arcImported
          ? h(
              "p",
              { class: "hw-arc-done", role: "status", "data-l10n-id": "hilal-welcome-arc-done" },
              "Importing. Your Spaces show up as workspaces in the sidebar."
            )
          : h(
              "button",
              { type: "button", class: "hw-arc-import", "data-l10n-id": "hilal-welcome-arc-import", onclick: () => this._importArc() },
              "Import from Arc"
            )
      );
    }

    async _importArc() {
      const migrator = await this._arcMigrator();
      if (!migrator) {
        return;
      }
      try {
        const profiles = await migrator.getSourceProfiles();
        // A refresh-style import: everything Arc has, without the source
        // and profile pages; the window closes itself when done.
        MigrationUtils.showMigrationWizard(window, {
          entrypoint: MigrationUtils.MIGRATION_ENTRYPOINTS.FIRSTRUN,
          isStartupMigration: true,
          skipSourceSelection: true,
          migratorKey: "arc",
          migrator,
          profileId: profiles?.[0]?.id,
        });
        this._arcImported = true;
        // The Spaces become the workspaces; no starter ones on top.
        this._createWorkspaces = false;
        this._render();
      } catch (e) {
        console.error("HilalWelcome: could not import from Arc", e);
      }
    }

    _lookStep() {
      return h(
        "div",
        { class: "hw-column" },
        this._title(
          "hilal-welcome-look-title",
          "Choose your look",
          "hilal-welcome-look-sub",
          "You can change these later in Settings."
        ),
        this._group(
          "hilal-welcome-theme-label",
          "Theme",
          h(
            "div",
            { class: "hw-tiles hw-tiles-3", role: "radiogroup" },
            THEMES.map(theme =>
              this._tile({
                selected: this._theme === theme.value,
                preview: h("span", { class: `hw-preview hw-preview-${theme.key}` }),
                labelId: `hilal-welcome-theme-${theme.key}`,
                label: theme.label,
                onSelect: () => {
                  this._theme = theme.value;
                  this._applyTheme();
                  this._render();
                },
              })
            )
          )
        ),
        this._group(
          "hilal-welcome-tabs-label",
          "Tabs",
          h(
            "div",
            { class: "hw-tiles hw-tiles-3", role: "radiogroup" },
            TAB_LAYOUTS.map(layout =>
              this._tile({
                selected: this._tabLayout === layout.value,
                preview: h("span", { class: `hw-preview hw-preview-${layout.value}` }, h("span"), h("span")),
                labelId: `hilal-welcome-tabs-${layout.value}`,
                label: layout.label,
                descId: `hilal-welcome-tabs-${layout.value}-desc`,
                desc: layout.desc,
                onSelect: () => {
                  this._tabLayout = layout.value;
                  this._render();
                },
              })
            )
          )
        )
      );
    }

    _privacyStep() {
      const engines = this._engines.length
        ? h(
            "div",
            { class: "hw-list hw-list-grid", role: "radiogroup" },
            this._engines.map(engine =>
              this._row({
                selected: this._engine === engine,
                icon: engine.iconURL ? h("img", { class: "hw-row-icon", src: engine.iconURL, alt: "" }) : null,
                label: engine.name,
                onSelect: () => {
                  this._engine = engine;
                  this._render();
                },
              })
            )
          )
        : null;
      return h(
        "div",
        { class: "hw-column" },
        this._title(
          "hilal-welcome-privacy-title",
          "Privacy and search",
          "hilal-welcome-privacy-sub",
          "Stricter levels block more tracking but can break some sites."
        ),
        this._group(
          "hilal-welcome-privacy-label",
          "Protection level",
          h(
            "div",
            { class: "hw-list", role: "radiogroup" },
            PRIVACY_LEVELS.map(level =>
              this._row({
                selected: this._privacy === level.value,
                labelId: `hilal-welcome-privacy-${level.value}`,
                label: level.label,
                descId: `hilal-welcome-privacy-${level.value}-desc`,
                desc: level.desc,
                onSelect: () => {
                  this._privacy = level.value;
                  this._render();
                },
              })
            )
          )
        ),
        engines ? this._group("hilal-welcome-search-label", "Search engine", engines) : null
      );
    }

    _readyStep() {
      return h(
        "div",
        { class: "hw-column" },
        this._title(
          "hilal-welcome-ready-title",
          "Almost done",
          "hilal-welcome-ready-sub",
          "Set these up now or later from Settings."
        ),
        h(
          "div",
          { class: "hw-list" },
          this._switchRow({
            checked: this._createWorkspaces,
            labelId: "hilal-welcome-workspaces",
            label: "Create starter workspaces",
            descId: "hilal-welcome-workspaces-desc",
            desc: "Personal, Work and Social, each with its own cookies and logins.",
            onToggle: value => (this._createWorkspaces = value),
          }),
          this._switchRow({
            checked: this._makeDefault,
            labelId: "hilal-welcome-default",
            label: "Make Hilal your default browser",
            descId: "hilal-welcome-default-desc",
            desc: "Links from other apps will open here.",
            onToggle: value => (this._makeDefault = value),
          }),
          h(
            "div",
            { class: "hw-row hw-row-static" },
            this._rowText("hilal-welcome-import", "Import from another browser", "hilal-welcome-import-desc", "Bookmarks, history and passwords."),
            h(
              "button",
              { type: "button", class: "hw-secondary", "data-l10n-id": "hilal-welcome-import-button", onclick: () => this._import() },
              "Import"
            )
          )
        )
      );
    }

    // Controls

    _group(labelId, label, content) {
      return h(
        "div",
        { class: "hw-group" },
        h("h2", { class: "hw-group-label", "data-l10n-id": labelId }, label),
        content
      );
    }

    _rowText(labelId, label, descId, desc) {
      return h(
        "span",
        { class: "hw-row-text" },
        h("span", { class: "hw-row-label", "data-l10n-id": labelId }, label),
        desc ? h("span", { class: "hw-row-desc", "data-l10n-id": descId }, desc) : null
      );
    }

    _tile({ selected, preview, labelId, label, descId, desc, onSelect }) {
      return h(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": selected ? "true" : "false",
          class: selected ? "hw-tile is-selected" : "hw-tile",
          onclick: onSelect,
        },
        preview,
        this._rowText(labelId, label, descId, desc)
      );
    }

    _row({ selected, icon, labelId, label, descId, desc, onSelect }) {
      return h(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": selected ? "true" : "false",
          class: selected ? "hw-row is-selected" : "hw-row",
          onclick: onSelect,
        },
        h("span", { class: "hw-radio", "aria-hidden": "true" }),
        icon,
        labelId ? this._rowText(labelId, label, descId, desc) : h("span", { class: "hw-row-text" }, h("span", { class: "hw-row-label" }, label))
      );
    }

    _switchRow({ checked, labelId, label, descId, desc, onToggle }) {
      const row = h(
        "button",
        {
          type: "button",
          role: "switch",
          "aria-checked": checked ? "true" : "false",
          class: "hw-row",
        },
        this._rowText(labelId, label, descId, desc),
        h("span", { class: "hw-switch", "aria-hidden": "true" })
      );
      row.addEventListener("click", () => {
        const value = row.getAttribute("aria-checked") !== "true";
        row.setAttribute("aria-checked", value ? "true" : "false");
        onToggle(value);
      });
      return row;
    }

    // State

    async _go(step) {
      if (step < 0) {
        step = -1;
      }
      // The privacy step lists the search engines.
      if (this._steps[step] === "privacy") {
        await this._enginesReady;
      }
      const next = Math.min(step, this._steps.length - 1);
      this._enterDirection = next >= this._step ? 1 : -1;
      this._step = next;
      this._render({ focus: true });
    }

    _isDark() {
      if (this._theme === 0) {
        return true;
      }
      if (this._theme === 1) {
        return false;
      }
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }

    _applyTheme() {
      this._overlay?.setAttribute("data-theme", this._isDark() ? "dark" : "light");
    }

    async _loadEngines() {
      try {
        const engines = await SearchService.getVisibleEngines();
        this._engines = await Promise.all(
          engines
            // Site search engines are not useful as the default. Their names
            // are translated (Vikipedi), so match the id too.
            .filter(engine => !/wikipedia|ebay|amazon/i.test(`${engine.name} ${engine.id}`))
            .map(async engine => ({
              name: engine.name,
              engine,
              iconURL: await this._engineIcon(engine),
            }))
        );
        const current = await SearchService.getDefault();
        this._engine =
          this._engines.find(e => e.name.toLowerCase().includes("duckduckgo")) ||
          this._engines.find(e => e.engine === current) ||
          this._engines[0] ||
          null;
      } catch (e) {
        console.error("HilalWelcome: could not load search engines", e);
      }
    }

    async _engineIcon(engine) {
      const name = engine.name.toLowerCase();
      if (name.includes("duckduckgo")) {
        return `${TIPPYTOP}duckduckgo-com@2x.svg`;
      }
      if (name.includes("google")) {
        return `${TIPPYTOP}google-com@2x.png`;
      }
      if (name.includes("bing")) {
        return `${TIPPYTOP}bing-com@2x.svg`;
      }
      try {
        const url = (await engine.getIconURL(32)) || (await engine.getIconURL());
        if (url && /^(https|data|chrome|resource|moz-extension):/.test(url)) {
          return url;
        }
      } catch (e) {}
      return "chrome://global/skin/icons/search-glass.svg";
    }

    _import() {
      try {
        MigrationUtils.showMigrationWizard(window, { isStartupMigration: true });
      } catch (e) {
        console.error("HilalWelcome: could not open the import wizard", e);
      }
    }

    async _finish() {
      const prefs = Services.prefs;
      try {
        prefs.setIntPref(PREF_THEME, this._theme);
        // The shell reads its layout pref; native sidebar.* prefs stay as the
        // branding sets them so Firefox's own sidebar never comes back.
        // The sidebar layout is vertical tabs with the toolbar in the sidebar,
        prefs.setStringPref(PREF_TOOLBAR_POSITION, this._tabLayout === "sidebar" ? "sidebar" : "top");
        // and new tabs as a search bar over the page.
        prefs.setStringPref(PREF_NEWTAB_MODE, this._tabLayout === "sidebar" ? "commandbar" : "page");
        const mode = this._tabLayout === "horizontal" ? "horizontal" : "vertical";
        if (window.gHilalShell?.setTabMode) {
          window.gHilalShell.setTabMode(mode);
        } else {
          prefs.setStringPref(PREF_TAB_LAYOUT, mode);
        }
        prefs.setStringPref(PREF_PRIVACY_LEVEL, this._privacy);
      } catch (e) {
        console.error("HilalWelcome: could not save preferences", e);
      }

      if (this._engine?.engine) {
        try {
          const reason = SearchService.CHANGE_REASON.USER;
          await SearchService.setDefault(this._engine.engine, reason);
          await SearchService.setDefaultPrivate(this._engine.engine, reason);
        } catch (e) {
          console.error("HilalWelcome: could not set the search engine", e);
        }
      }

      if (this._createWorkspaces && this._workspaces?.ensureWorkspace) {
        try {
          prefs.setBoolPref(PREF_WORKSPACES_ENABLED, true);
          let first = null;
          // A new profile has one "Default" workspace holding the tabs open
          // now. It becomes the first starter workspace, so the user gets the
          // three workspaces this step offered instead of four.
          const existing = this._workspaces._workspaces;
          let reuse =
            existing?.length == 1 && existing[0].id == "default" && existing[0].name == "Default"
              ? existing[0]
              : null;
          for (const preset of STARTER_WORKSPACES) {
            const label =
              (await document.l10n.formatValue(`hilal-welcome-workspace-label-${preset.key}`)) ||
              preset.label;
            let workspace;
            if (reuse) {
              this._workspaces.rename(reuse.id, label, preset.emoji, preset.color);
              workspace = reuse;
              reuse = null;
            } else {
              workspace = this._workspaces.ensureWorkspace(label, preset.emoji, preset.color);
            }
            first ??= workspace;
          }
          if (first?.id) {
            this._workspaces.switchTo(first.id);
          }
        } catch (e) {
          console.error("HilalWelcome: could not create workspaces", e);
        }
      }

      if (this._makeDefault) {
        try {
          window.getShellService?.()?.setDefaultBrowser(false);
        } catch (e) {
          console.error("HilalWelcome: could not set the default browser", e);
        }
      }

      this._dismiss();
    }

    _dismiss() {
      try {
        Services.prefs.setBoolPref(PREF_SEEN, true);
      } catch (e) {
        console.error("HilalWelcome: could not save the seen pref", e);
      }
      this._restoreTrafficLights();
      // The welcome fades and opens up onto the browser.
      const overlay = this._overlay;
      if (overlay && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        overlay.setAttribute("leaving", "true");
        setTimeout(() => overlay.remove(), 360);
      } else {
        overlay?.remove();
      }
      this._overlay = null;
      this._style?.remove();
      this._style = null;
      document.documentElement.removeAttribute("hilal-welcome-stage");
      try {
        this._workspaces?._apply?.();
        this._workspaces?._updateUI?.();
      } catch (e) {
        console.error("HilalWelcome: could not refresh workspaces", e);
      }
    }

    // The overlay covers the titlebar, so the window buttons are moved
    // into its header while it is shown and put back afterwards.

    _attachTrafficLights() {
      const slot = this._overlay?.querySelector(".hw-traffic-slot");
      if (!slot) {
        return;
      }
      if (!this._trafficNode) {
        const node =
          document.querySelector("#hilal-traffic-lights-spacer .titlebar-buttonbox-container") ||
          document.querySelector(".titlebar-buttonbox-container");
        if (!node) {
          return;
        }
        this._trafficNode = node;
        this._trafficParent = node.parentNode;
        this._trafficNext = node.nextSibling;
      }
      slot.appendChild(this._trafficNode);
    }

    _restoreTrafficLights() {
      const node = this._trafficNode;
      const parent = this._trafficParent;
      if (node && parent?.isConnected) {
        const next = this._trafficNext;
        parent.insertBefore(node, next?.parentNode === parent ? next : null);
      }
      this._trafficNode = this._trafficParent = this._trafficNext = null;
    }
  }

  window.HilalWelcome = HilalWelcome;
})();
