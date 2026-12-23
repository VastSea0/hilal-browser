/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The shell's top bar layout: which items it shows, in which area and in
// which order, and the editor that changes it. Firefox's own customize mode
// edits #navigator-toolbox, which the shell hides, so it is not used.
// See docs/TOOLBAR-CUSTOMIZATION.md.

"use strict";

{
  const PREF = "hilal.toolbar.layout";
  const XHTML = "http://www.w3.org/1999/xhtml";

  const html = (tag, attrs = {}, ...children) => {
    const el = document.createElementNS(XHTML, tag);
    // Icons are Material Symbols ligatures; their text is not a label.
    if (tag == "i") {
      el.setAttribute("aria-hidden", "true");
    }
    for (const [k, v] of Object.entries(attrs)) {
      if (k == "l10n") {
        document.l10n.setAttributes(el, ...(Array.isArray(v) ? v : [v]));
      } else if (k.startsWith("on")) {
        el.addEventListener(k.slice(2), v);
      } else if (v !== false && v != null) {
        el.setAttribute(k, v === true ? "" : v);
      }
    }
    el.append(...children.filter(c => c != null && c !== ""));
    return el;
  };
  const command = id => () => document.getElementById(id)?.doCommand();

  const HilalToolbarLayout = {
    AREAS: ["start", "url", "end"],

    // el: an element the shell builds and keeps; command: a button made here
    // only while the item is placed. areas limits where an item may go.
    ITEMS: {
      back: { icon: "arrow_back", el: "hilal-back-btn", group: "nav" },
      forward: { icon: "arrow_forward", el: "hilal-forward-btn", group: "nav" },
      reload: { icon: "refresh", el: "hilal-reload-btn", group: "nav" },
      home: { icon: "home", group: "nav", command: () => BrowserCommands.home() },
      "new-tab": { icon: "add", group: "nav", command: command("cmd_newNavigatorTab") },
      "copy-url": { icon: "content_copy", el: "hilal-url-copy-btn", group: "page" },
      palette: { icon: "palette", el: "hilal-url-theme-btn", group: "page" },
      boost: { icon: "bolt", el: "hilal-url-boost-btn", group: "page" },
      "zoom-out": { icon: "zoom_out", group: "page", command: command("cmd_fullZoomReduce") },
      "zoom-in": { icon: "zoom_in", group: "page", command: command("cmd_fullZoomEnlarge") },
      find: { icon: "search", group: "page", command: command("cmd_find") },
      print: { icon: "print", group: "page", command: command("cmd_print") },
      screenshot: { icon: "screenshot_region", group: "page", command: command("Browser:Screenshot") },
      bookmarks: { icon: "bookmarks", group: "tools", command: () => SidebarController.toggle("viewBookmarksSidebar") },
      history: { icon: "history", group: "tools", command: () => SidebarController.toggle("viewHistorySidebar") },
      downloads: { icon: "download", el: "hilal-downloads-slot", group: "tools" },
      passwords: { icon: "key", group: "tools", command: () => LoginHelper.openPasswordManager(window, { entryPoint: "mainmenu" }) },
      settings: { icon: "settings", group: "tools", command: () => openPreferences() },
      "new-window": { icon: "open_in_new", group: "tools", command: command("cmd_newNavigator") },
      "private-window": { icon: "domino_mask", group: "tools", command: command("Tools:PrivateBrowsing") },
      fullscreen: { icon: "fullscreen", group: "tools", command: command("View:FullScreen") },
      extensions: { icon: "extension", el: "hilal-extensions-slot", group: "window", areas: ["start", "end"] },
      "mode-switch": { icon: "view_sidebar", el: "hilal-layout-mode-btn", group: "window" },
      "sidebar-toggle": { icon: "dock_to_left", el: "hilal-sidebar-toggle-btn", group: "window" },
      // The main menu is the only way to some commands on Windows and Linux.
      menu: { icon: "menu", el: "hilal-native-slot", group: "window", removable: false, areas: ["start", "end"] },
      spacer: { icon: "space_bar", group: "window", repeat: true, areas: ["start", "end"] },
    },

    GROUPS: ["nav", "page", "tools", "window"],

    PRESETS: {
      default: {
        start: ["back", "forward", "reload"],
        url: ["copy-url", "palette", "boost"],
        end: ["extensions", "mode-switch", "sidebar-toggle", "downloads", "menu"],
      },
      minimal: {
        start: ["back"],
        url: ["boost"],
        end: ["extensions", "menu"],
      },
      classic: {
        start: ["back", "forward", "reload", "home"],
        url: ["palette", "boost"],
        end: ["extensions", "bookmarks", "history", "downloads", "menu"],
      },
      power: {
        start: ["back", "forward", "reload", "home", "new-tab"],
        url: ["copy-url", "palette", "boost", "zoom-out", "zoom-in"],
        end: ["screenshot", "print", "extensions", "mode-switch", "sidebar-toggle", "downloads", "menu"],
      },
    },

    allowed(id, area) {
      const item = this.ITEMS[id];
      return !!item && (!item.areas || item.areas.includes(area));
    },

    // Turns whatever is stored into a layout the shell can draw: known items
    // only, each once (spaces excepted), the menu always somewhere.
    normalize(data) {
      const source = data?.areas || this.PRESETS.default;
      const seen = new Set();
      const areas = {};
      for (const area of this.AREAS) {
        areas[area] = [];
        for (const id of Array.isArray(source[area]) ? source[area] : []) {
          if (typeof id != "string" || !this.allowed(id, area)) {
            continue;
          }
          if (!this.ITEMS[id].repeat && seen.has(id)) {
            continue;
          }
          seen.add(id);
          areas[area].push(id);
        }
      }
      if (!seen.has("menu")) {
        areas.end.push("menu");
      }
      return {
        areas,
        options: {
          urlbar: data?.options?.urlbar == "fill" ? "fill" : "center",
          buttons: data?.options?.buttons == "compact" ? "compact" : "comfortable",
        },
      };
    },

    read() {
      let data = null;
      try {
        data = JSON.parse(Services.prefs.getStringPref(PREF, "") || "null");
      } catch (e) {
        console.warn("Hilal: unreadable toolbar layout, using the default", e);
      }
      return this.normalize(data);
    },

    write(layout) {
      Services.prefs.setStringPref(
        PREF,
        JSON.stringify({ version: 1, areas: layout.areas, options: layout.options })
      );
    },

    same(a, b) {
      return JSON.stringify(a) == JSON.stringify(b);
    },

    presetName(layout) {
      return Object.keys(this.PRESETS).find(name => this.same(this.PRESETS[name], layout.areas)) || null;
    },

    init() {
      if (this._initialized) {
        return;
      }
      this._initialized = true;
      this.apply();
      const observer = () => {
        if (!this.editor) {
          this.apply();
        }
      };
      Services.prefs.addObserver(PREF, observer);
      window.addEventListener("unload", () => Services.prefs.removeObserver(PREF, observer), { once: true });

      document.getElementById("hilal-topbar")?.addEventListener("contextmenu", e => this.onTopbarContextMenu(e));
    },

    areaElement(area) {
      return document.getElementById(
        { start: "hilal-nav-group", url: "hilal-url-actions", end: "hilal-top-right-group" }[area]
      );
    },

    // Items that are not placed wait here, so the shell's listeners and
    // Firefox's references to them stay valid.
    stash() {
      let stash = document.getElementById("hilal-toolbar-stash");
      if (!stash) {
        stash = html("div", { id: "hilal-toolbar-stash", hidden: true });
        document.getElementById("hilal-header-shell")?.appendChild(stash);
      }
      return stash;
    },

    async labels() {
      if (!this._labels) {
        const ids = Object.keys(this.ITEMS);
        this._labels = document.l10n
          .formatValues(ids.map(id => ({ id: `hilal-tbitem-${id}` })))
          .then(values => Object.fromEntries(ids.map((id, i) => [id, values[i] || id])));
      }
      return this._labels;
    },

    nodeFor(id) {
      const item = this.ITEMS[id];
      if (!item) {
        return null;
      }
      if (id == "spacer") {
        return html("div", { class: "hilal-tb-spacer", "data-hilal-item": "spacer" });
      }
      let node = document.getElementById(item.el || `hilal-tb-${id}`);
      if (!node && item.command) {
        node = html(
          "button",
          {
            id: `hilal-tb-${id}`,
            class: "circle transparent small hilal-btn",
            onclick: () => item.command(),
          },
          html("i", {}, item.icon)
        );
        this.labels().then(labels => {
          node.title = labels[id];
          node.setAttribute("aria-label", labels[id]);
        });
      }
      node?.setAttribute("data-hilal-item", id);
      return node;
    },

    // Puts every placed item into its area in order and parks the rest.
    apply(layout = this.read()) {
      const root = document.documentElement;
      root.setAttribute("hilal-urlbar", layout.options.urlbar);
      root.setAttribute("hilal-toolbar-buttons", layout.options.buttons);
      if (!this.areaElement("start")) {
        return;
      }
      const stash = this.stash();
      // Mark every item the shell built, so ones the layout leaves out are
      // found and parked too.
      for (const [id, item] of Object.entries(this.ITEMS)) {
        if (item.el) {
          document.getElementById(item.el)?.setAttribute("data-hilal-item", id);
        }
      }
      const wanted = new Map(this.AREAS.map(area => [area, layout.areas[area].map(id => this.nodeFor(id)).filter(Boolean)]));
      const placed = new Set([...wanted.values()].flat());
      for (const area of this.AREAS) {
        const el = this.areaElement(area);
        for (const child of [...el.children]) {
          if (!child.hasAttribute("data-hilal-item") || placed.has(child)) {
            continue;
          }
          if (child.getAttribute("data-hilal-item") == "spacer") {
            child.remove();
          } else {
            stash.appendChild(child);
          }
        }
      }
      for (const area of this.AREAS) {
        // Children that are not items (the private window badge) stay first.
        this.areaElement(area).append(...wanted.get(area));
      }
      document.getElementById("hilal-url-actions")?.toggleAttribute("empty", !wanted.get("url").length);
    },

    onTopbarContextMenu(event) {
      if (
        this.editor ||
        event.target.closest("#hilal-url-input, #hilal-workspaces-bar, #hilal-layout-mode-btn, #hilal-extensions-slot, toolbarbutton")
      ) {
        return;
      }
      event.preventDefault();
      document.getElementById("hilal-toolbar-menu")?.remove();
      const closeMenu = () => {
        document.removeEventListener("mousedown", dismiss, true);
        document.removeEventListener("keydown", dismiss, true);
        if (window.gHilalShell?.closeWithAnimation) {
          window.gHilalShell.closeWithAnimation(menu);
        } else {
          menu.remove();
        }
      };
      const menu = html(
        "div",
        { id: "hilal-toolbar-menu", role: "menu" },
        html(
          "button",
          {
            role: "menuitem",
            onclick: () => {
              closeMenu();
              this.openEditor();
            },
          },
          html("i", {}, "dashboard_customize"),
          html("span", { l10n: "hilal-customize-open" })
        )
      );
      menu.style.insetInlineStart = `${Math.min(event.clientX, window.innerWidth - 260)}px`;
      menu.style.top = `${event.clientY}px`;
      document.documentElement.appendChild(menu);
      const dismiss = e => {
        if (e.type == "keydown" ? e.key == "Escape" : !menu.contains(e.target)) {
          closeMenu();
        }
      };
      document.addEventListener("mousedown", dismiss, true);
      document.addEventListener("keydown", dismiss, true);
      menu.querySelector("button").focus();
    },

    // ---- Editor ----

    async openEditor() {
      if (this.editor) {
        this.editor.sheet.querySelector(".hcz-done")?.focus();
        return;
      }
      for (const id of ["hilal-app-menu", "hilal-color-panel", "hilal-toolbar-menu"]) {
        const panel = document.getElementById(id);
        if (panel) {
          if (window.gHilalShell?.closeWithAnimation) {
            window.gHilalShell.closeWithAnimation(panel);
          } else {
            panel.remove();
          }
        }
      }
      const original = this.read();
      this.editor = {
        original,
        layout: structuredClone(original),
        pins: new Map(),
        labels: await this.labels(),
      };
      const root = document.documentElement;
      root.setAttribute("hilal-customizing", "true");

      // The sheet sits right under the top bar and pushes the page down, so
      // items have a short way to travel and nothing is covered. It stays
      // out of #hilal-header-shell, whose Beer CSS restyles every button.
      // In the sidebar layout the top bar lives in the sidebar, so the sheet
      // floats over the page beside it.
      const sheet = this.buildSheet();
      this.editor.sheet = sheet;
      this.editor.tab = "items";
      if (root.hasAttribute("hilal-sidebar-toolbar")) {
        sheet.setAttribute("floating", "true");
        root.append(sheet);
      } else {
        document.getElementById("hilal-header-shell").after(sheet);
      }

      this.editor.onKey = e => {
        if (e.key == "Escape" && !e.defaultPrevented) {
          e.preventDefault();
          this.closeEditor(false);
        }
      };
      document.addEventListener("keydown", this.editor.onKey, true);
      this.renderEditor();
      sheet.focus();
    },

    closeEditor(save) {
      const editor = this.editor;
      if (!editor) {
        return;
      }
      document.removeEventListener("keydown", editor.onKey, true);
      if (!save) {
        // Extensions are pinned through CustomizableUI right away; undo that.
        for (const [id, area] of editor.pins) {
          CustomizableUI.addWidgetToArea(id, area);
        }
      }
      this.editor = null;
      document.documentElement.removeAttribute("hilal-customizing");
      for (const zone of document.querySelectorAll(".hilal-tb-dropzone")) {
        zone.remove();
      }
      if (window.gHilalShell) {
        gHilalShell.closeWithAnimation(editor.sheet);
      } else {
        editor.sheet.remove();
      }
      const layout = save ? editor.layout : editor.original;
      if (save && !this.same(layout, editor.original)) {
        this.write(layout);
      }
      this.apply(layout);
    },

    announce(l10nId, item) {
      const status = this.editor?.sheet.querySelector(".hcz-status");
      if (status) {
        document.l10n.setAttributes(status, l10nId, { item: this.editor.labels[item] || item });
      }
    },

    // Moves or adds an item. from is null for items taken from the sheet.
    move(id, from, toArea, toIndex) {
      const areas = this.editor.layout.areas;
      if (!this.allowed(id, toArea)) {
        return false;
      }
      if (from) {
        areas[from.area].splice(from.index, 1);
        if (from.area == toArea && from.index < toIndex) {
          toIndex--;
        }
      }
      const at = Math.max(0, Math.min(toIndex, areas[toArea].length));
      areas[toArea].splice(at, 0, id);
      this.renderEditor({ area: toArea, index: at });
      this.announce(from ? "hilal-customize-moved" : "hilal-customize-added", id);
      return true;
    },

    remove(area, index) {
      const id = this.editor.layout.areas[area][index];
      if (this.ITEMS[id]?.removable === false) {
        this.announce("hilal-customize-menu-locked", id);
        return;
      }
      this.editor.layout.areas[area].splice(index, 1);
      const left = this.editor.layout.areas[area];
      this.renderEditor(left.length ? { area, index: Math.min(index, left.length - 1) } : null);
      this.announce("hilal-customize-removed", id);
    },

    addToEnd(id) {
      const end = this.editor.layout.areas.end;
      // New items go in front of the menu so it stays at the edge.
      const menuAt = end.indexOf("menu");
      this.move(id, null, "end", menuAt == -1 ? end.length : menuAt);
    },

    renderEditor(focus) {
      const editor = this.editor;
      for (const area of this.AREAS) {
        const host = this.areaElement(area);
        let zone = host.querySelector(":scope > .hilal-tb-dropzone");
        if (!zone) {
          zone = html("div", { class: "hilal-tb-dropzone", "data-area": area, role: "list" });
          document.l10n.setAttributes(zone, `hilal-customize-area-${area}`);
          this.bindDropTarget(zone, area);
          host.appendChild(zone);
        }
        zone.replaceChildren(...editor.layout.areas[area].map((id, index) => this.chip(id, area, index)));
        zone.toggleAttribute("empty", !editor.layout.areas[area].length);
      }
      this.renderSheet();
      if (focus) {
        document.querySelector(
          `.hilal-tb-dropzone[data-area="${focus.area}"] > .hilal-tb-chip:nth-child(${focus.index + 1})`
        )?.focus();
      }
    },

    chip(id, area, index) {
      const item = this.ITEMS[id];
      const label = this.editor.labels[id];
      const removable = item.removable !== false;
      const chip = html(
        "div",
        {
          class: `hilal-tb-chip${id == "spacer" ? " hilal-tb-chip-spacer" : ""}`,
          role: "listitem",
          tabindex: "0",
          draggable: "true",
          title: label,
          "aria-label": label,
          "data-item": id,
        },
        html("i", {}, item.icon),
        removable
          ? html(
              "button",
              {
                class: "hilal-tb-chip-remove",
                tabindex: "-1",
                l10n: ["hilal-customize-remove", { item: label }],
                onclick: e => {
                  e.stopPropagation();
                  this.remove(area, index);
                },
              },
              html("i", {}, "close")
            )
          : html("span", { class: "hilal-tb-chip-lock" }, html("i", {}, "lock"))
      );
      chip.addEventListener("dragstart", e => {
        this.editor.drag = { id, from: { area, index } };
        e.dataTransfer.setData("text/x-hilal-toolbar-item", id);
        e.dataTransfer.effectAllowed = "move";
        requestAnimationFrame(() => chip.classList.add("dragging"));
      });
      chip.addEventListener("dragend", () => this.endDrag());
      chip.addEventListener("keydown", e => this.onChipKey(e, area, index));
      return chip;
    },

    onChipKey(e, area, index) {
      const areas = this.editor.layout.areas;
      const id = areas[area][index];
      const rtl = document.documentElement.matches(":dir(rtl)");
      const step = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1 }[e.key];
      if (e.key == "Delete" || e.key == "Backspace") {
        e.preventDefault();
        this.remove(area, index);
      } else if (step && e.altKey) {
        // Alt+arrows move the item, crossing into the next area at the ends.
        e.preventDefault();
        const order = this.AREAS;
        let toArea = area;
        let toIndex = index + step;
        if (toIndex < 0 || toIndex >= areas[area].length) {
          const next = order[order.indexOf(area) + step];
          if (!next) {
            return;
          }
          toArea = next;
          toIndex = step > 0 ? 0 : areas[next].length;
          if (!this.allowed(id, toArea)) {
            return;
          }
          this.move(id, { area, index }, toArea, toIndex);
          return;
        }
        this.move(id, { area, index }, area, step > 0 ? toIndex + 1 : toIndex);
      } else if (step) {
        e.preventDefault();
        const chips = [...document.querySelectorAll(".hilal-tb-chip")];
        chips[chips.indexOf(e.currentTarget) + step]?.focus();
      }
    },

    bindDropTarget(zone, area) {
      zone.addEventListener("dragover", e => {
        const drag = this.editor?.drag;
        if (!drag || !this.allowed(drag.id, area)) {
          return;
        }
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        zone.classList.add("drag-over");
        this.showMarker(zone, this.dropIndex(zone, e.clientX));
      });
      zone.addEventListener("dragleave", e => {
        if (!zone.contains(e.relatedTarget)) {
          zone.classList.remove("drag-over");
          zone.querySelector(".hilal-tb-marker")?.remove();
        }
      });
      zone.addEventListener("drop", e => {
        const drag = this.editor?.drag;
        if (!drag) {
          return;
        }
        e.preventDefault();
        const index = this.dropIndex(zone, e.clientX);
        this.endDrag();
        this.move(drag.id, drag.from, area, index);
      });
    },

    dropIndex(zone, x) {
      const rtl = document.documentElement.matches(":dir(rtl)");
      const chips = [...zone.querySelectorAll(":scope > .hilal-tb-chip")];
      const at = chips.findIndex(chip => {
        const r = chip.getBoundingClientRect();
        const mid = r.left + r.width / 2;
        return rtl ? x > mid : x < mid;
      });
      return at == -1 ? chips.length : at;
    },

    showMarker(zone, index) {
      let marker = zone.querySelector(".hilal-tb-marker");
      if (!marker) {
        marker = html("div", { class: "hilal-tb-marker" });
      }
      const chips = zone.querySelectorAll(":scope > .hilal-tb-chip");
      if (marker.nextSibling != (chips[index] || null) || !marker.isConnected) {
        zone.insertBefore(marker, chips[index] || null);
      }
    },

    endDrag() {
      if (this.editor) {
        this.editor.drag = null;
      }
      for (const el of document.querySelectorAll(".hilal-tb-marker")) {
        el.remove();
      }
      for (const el of document.querySelectorAll(".drag-over, .dragging")) {
        el.classList.remove("drag-over", "dragging");
      }
    },

    buildSheet() {
      const tab = (name, icon) =>
        html(
          "button",
          {
            class: "hcz-tab",
            role: "tab",
            id: `hcz-tab-${name}`,
            "data-tab": name,
            "aria-controls": `hcz-panel-${name}`,
            onclick: () => {
              this.editor.tab = name;
              this.renderSheet();
            },
          },
          html("i", {}, icon),
          html("span", { l10n: `hilal-customize-tab-${name}` })
        );
      const panel = (name, ...children) =>
        html("div", { class: "hcz-panel", role: "tabpanel", id: `hcz-panel-${name}`, "aria-labelledby": `hcz-tab-${name}` }, ...children);

      const tabs = html(
        "div",
        { class: "hcz-tabs", role: "tablist" },
        tab("items", "widgets"),
        tab("layouts", "dashboard"),
        tab("extensions", "extension"),
        tab("appearance", "tune")
      );
      tabs.addEventListener("keydown", e => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (!step) {
          return;
        }
        const all = [...tabs.children];
        const next = all[(all.indexOf(e.target.closest(".hcz-tab")) + step + all.length) % all.length];
        next.click();
        next.focus();
      });

      const sheet = html(
        "div",
        { id: "hilal-customize-sheet", role: "region", tabindex: "-1", "aria-labelledby": "hcz-title" },
        html(
          "div",
          { class: "hcz-header" },
          html("i", { class: "hcz-hero" }, "dashboard_customize"),
          html("h2", { id: "hcz-title", class: "hcz-title", l10n: "hilal-customize-title" }),
          tabs,
          html(
            "div",
            { class: "hcz-actions" },
            html(
              "button",
              { class: "hcz-text-btn hcz-reset", onclick: () => this.applyPreset("default") },
              html("i", {}, "restart_alt"),
              html("span", { l10n: "hilal-customize-reset" })
            ),
            html("button", { class: "hcz-tonal-btn hcz-cancel", onclick: () => this.closeEditor(false) }, html("span", { l10n: "hilal-customize-cancel" })),
            html(
              "button",
              { class: "hcz-filled-btn hcz-done", onclick: () => this.closeEditor(true) },
              html("i", {}, "check"),
              html("span", { l10n: "hilal-customize-done" })
            )
          )
        ),
        panel("items", html("p", { class: "hcz-hint", l10n: "hilal-customize-desc" }), html("div", { class: "hcz-palette" })),
        panel("layouts", html("div", { class: "hcz-presets", role: "radiogroup", "aria-labelledby": "hcz-tab-layouts" })),
        panel("extensions", html("div", { class: "hcz-ext-list" })),
        panel(
          "appearance",
          html(
            "div",
            { class: "hcz-options" },
            this.segmentedRow("urlbar", "hilal-customize-urlbar", [
              ["center", "hilal-customize-urlbar-center", "width_normal"],
              ["fill", "hilal-customize-urlbar-fill", "width_full"],
            ]),
            this.segmentedRow("buttons", "hilal-customize-buttons", [
              ["comfortable", "hilal-customize-buttons-comfortable", "density_medium"],
              ["compact", "hilal-customize-buttons-compact", "density_small"],
            ])
          )
        ),
        html("div", { class: "hcz-status", role: "status", "aria-live": "polite" })
      );

      // Dropping an item back on the sheet takes it off the toolbar.
      sheet.addEventListener("dragover", e => {
        const drag = this.editor?.drag;
        if (drag?.from && this.ITEMS[drag.id].removable !== false) {
          e.preventDefault();
          sheet.classList.add("drag-remove");
        }
      });
      sheet.addEventListener("dragleave", e => {
        if (!sheet.contains(e.relatedTarget)) {
          sheet.classList.remove("drag-remove");
        }
      });
      sheet.addEventListener("drop", e => {
        const drag = this.editor?.drag;
        sheet.classList.remove("drag-remove");
        if (drag?.from) {
          e.preventDefault();
          this.endDrag();
          this.remove(drag.from.area, drag.from.index);
        }
      });
      return sheet;
    },

    segmentedRow(option, l10nId, choices) {
      return html(
        "div",
        { class: "hcz-option" },
        html("span", { class: "hcz-option-label", l10n: l10nId }),
        html(
          "div",
          { class: "hcz-segmented", role: "radiogroup", "data-option": option },
          ...choices.map(([value, label, icon]) =>
            html(
              "button",
              {
                class: "hcz-segment",
                role: "radio",
                "data-value": value,
                onclick: () => {
                  this.editor.layout.options[option] = value;
                  this.apply({ ...this.read(), options: this.editor.layout.options });
                  this.renderSheet();
                },
              },
              html("i", {}, icon),
              html("span", { l10n: label })
            )
          )
        )
      );
    },

    applyPreset(name) {
      this.editor.layout.areas = structuredClone(this.PRESETS[name]);
      this.renderEditor();
      this.announce("hilal-customize-preset-applied", name);
    },

    renderSheet() {
      const { sheet, layout, labels, tab } = this.editor;
      const current = this.presetName(layout);
      for (const button of sheet.querySelectorAll(".hcz-tab")) {
        const selected = button.dataset.tab == tab;
        button.setAttribute("aria-selected", selected ? "true" : "false");
        button.tabIndex = selected ? 0 : -1;
      }
      for (const panel of sheet.querySelectorAll(".hcz-panel")) {
        panel.hidden = panel.id != `hcz-panel-${tab}`;
      }

      const presets = sheet.querySelector(".hcz-presets");
      presets.replaceChildren(
        ...Object.entries(this.PRESETS).map(([name, areas]) => {
          // A sketch of the bar: one dot per button, the address bar as a pill.
          const icons = list =>
            html("span", { class: "hcz-mini-dots" }, ...list.filter(id => id != "spacer").map(() => html("span", { class: "hcz-mini-dot" })));
          return html(
            "button",
            {
              class: "hcz-preset",
              role: "radio",
              "aria-checked": current == name ? "true" : "false",
              onclick: () => this.applyPreset(name),
            },
            html(
              "span",
              { class: "hcz-mini" },
              icons(areas.start),
              html("span", { class: "hcz-mini-url" }, icons(areas.url)),
              icons(areas.end)
            ),
            html("span", { class: "hcz-preset-name", l10n: `hilal-customize-preset-${name}` })
          );
        })
      );

      const placed = new Set(Object.values(layout.areas).flat());
      const palette = sheet.querySelector(".hcz-palette");
      const tiles = [];
      for (const group of this.GROUPS) {
        for (const [id, item] of Object.entries(this.ITEMS)) {
          if (item.group != group || (placed.has(id) && !item.repeat)) {
            continue;
          }
          const tile = html(
            "button",
            {
              class: "hcz-tile",
              draggable: "true",
              "data-item": id,
              onclick: () => this.addToEnd(id),
            },
            html("span", { class: "hcz-tile-icon" }, html("i", {}, item.icon)),
            html("span", { class: "hcz-tile-label" }, labels[id])
          );
          tile.addEventListener("dragstart", e => {
            this.editor.drag = { id, from: null };
            e.dataTransfer.setData("text/x-hilal-toolbar-item", id);
            e.dataTransfer.effectAllowed = "copyMove";
          });
          tile.addEventListener("dragend", () => this.endDrag());
          tiles.push(tile);
        }
      }
      palette.replaceChildren(
        ...(tiles.length ? tiles : [html("p", { class: "hcz-empty", l10n: "hilal-customize-items-empty" })])
      );

      this.renderExtensions();

      for (const group of sheet.querySelectorAll(".hcz-segmented")) {
        const value = layout.options[group.dataset.option];
        for (const seg of group.children) {
          seg.setAttribute("aria-checked", seg.dataset.value == value ? "true" : "false");
        }
      }
    },

    renderExtensions() {
      const list = this.editor.sheet.querySelector(".hcz-ext-list");
      const ids = [
        ...CustomizableUI.getWidgetIdsInArea("nav-bar"),
        ...CustomizableUI.getWidgetIdsInArea(CustomizableUI.AREA_ADDONS),
      ].filter(id => id.endsWith("-browser-action"));
      if (!ids.length) {
        list.replaceChildren(html("p", { class: "hcz-empty", l10n: "hilal-customize-extensions-empty" }));
        return;
      }
      list.replaceChildren(
        ...ids.map(id => {
          const widget = CustomizableUI.getWidget(id);
          const node = widget?.forWindow(window)?.node;
          const label = widget?.label || node?.getAttribute("label") || id;
          const iconNode = node?.querySelector(".toolbarbutton-icon");
          const image = iconNode ? getComputedStyle(iconNode).listStyleImage : "";
          const pinned = CustomizableUI.getPlacementOfWidget(id)?.area == "nav-bar";
          const icon = html("span", { class: "hcz-ext-icon" });
          if (image && image != "none") {
            icon.style.backgroundImage = image;
          } else {
            icon.append(html("i", {}, "extension"));
          }
          return html(
            "label",
            { class: "hcz-ext-row" },
            icon,
            html("span", { class: "hcz-ext-name" }, label),
            html("input", {
              type: "checkbox",
              role: "switch",
              class: "hcz-switch",
              checked: pinned,
              l10n: ["hilal-customize-pin", { item: label }],
              onchange: e => {
                const pins = this.editor.pins;
                if (!pins.has(id)) {
                  pins.set(id, CustomizableUI.getPlacementOfWidget(id)?.area || CustomizableUI.AREA_ADDONS);
                }
                CustomizableUI.addWidgetToArea(id, e.target.checked ? "nav-bar" : CustomizableUI.AREA_ADDONS);
              },
            })
          );
        })
      );
    },
  };

  window.HilalToolbarLayout = HilalToolbarLayout;
}
