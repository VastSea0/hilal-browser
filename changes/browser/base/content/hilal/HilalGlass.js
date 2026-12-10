/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this file,
 * You can obtain one at http://mozilla.org/MPL/2.0/. */

// The glass window material (hilal.glass.mode: "off", "glass" or "clear").
//
// Each platform gets the cheapest glass it has:
// - macOS: a window-sized element with the -moz-sidebar appearance gives the
//   widget a vibrancy region, which widget/cocoa/liquid-glass.patch draws
//   with NSGlassEffectView on macOS 26+ (NSVisualEffectView before). The
//   window server composites it; Gecko only paints a translucent tint.
// - Windows 11: Gecko's own Mica backdrop, drawn by DWM.
// - Linux and older Windows: a CSS finish (tint, sheen, rims), no blur.
//
// The selected tab gets a glass pill that springs between rows, after
// BitChord's GlassSelectionPill: a damped spring stepped at 240 Hz, with
// squash and stretch from its speed. It only runs while the pill moves.

"use strict";

(() => {
  const PREF_BRANCH = "hilal.glass.";
  const PREF_MODE = "hilal.glass.mode";
  const PREF_OPACITY = "hilal.glass.opacity";
  const PREF_GRADIENT = "hilal.glass.gradient";
  const PREF_MICA = "widget.windows.mica";
  const PREF_POPOVERS = "widget.macos.native-popovers";
  const MODES = new Set(["glass", "clear"]);
  // Tints laid over the glass; HilalGlass.css holds their colors.
  const GRADIENTS = ["none", "workspace", "aurora", "sunset", "ocean"];
  const FIXED_GRADIENTS = new Set(["aurora", "sunset", "ocean"]);
  const DEFAULT_OPACITY = 36;

  const HilalGlass = {
    mode: "off",
    backend: "css",

    init() {
      this.backend = this.detectBackend();
      document.documentElement.setAttribute("hilal-glass-backend", this.backend);
      this.onPrefChange = () => this.apply();
      Services.prefs.addObserver(PREF_BRANCH, this.onPrefChange);
      window.addEventListener("unload", () => this.uninit(), { once: true });
      this.apply({ startup: true });
      // The tab browser exists once the window has loaded.
      if (document.readyState == "complete") {
        this.watchNewTabs();
      } else {
        window.addEventListener("load", () => this.watchNewTabs(), { once: true });
      }
    },

    uninit() {
      Services.prefs.removeObserver(PREF_BRANCH, this.onPrefChange);
      if (this.tabsListener) {
        gBrowser.removeTabsProgressListener(this.tabsListener);
      }
      if (this.onTabOpen) {
        gBrowser.tabContainer.removeEventListener("TabOpen", this.onTabOpen);
        gBrowser.tabContainer.removeEventListener("TabSelect", this.onTabSelect);
      }
      GlassPill.detach();
    },

    detectBackend() {
      switch (AppConstants.platform) {
        case "macosx":
          // Darwin 25 is macOS 26, the first with Liquid Glass.
          return parseInt(Services.sysinfo.getProperty("version"), 10) >= 25
            ? "liquid"
            : "vibrant";
        case "win":
          return "mica";
        default:
          return "css";
      }
    },

    apply({ startup = false } = {}) {
      const value = Services.prefs.getStringPref(PREF_MODE, "off");
      this.mode = MODES.has(value) ? value : "off";
      const root = document.documentElement;
      const on = this.mode != "off";

      if (on) {
        root.setAttribute("hilal-glass", this.mode);
      } else {
        root.removeAttribute("hilal-glass");
      }

      // How much of the tint covers the glass, and which colors it runs
      // through. HilalGlass.css adds a little more for clear glass and in
      // dark mode, where text needs it.
      root.style.setProperty("--hilal-glass-alpha", `${this.opacity()}%`);
      // Pages that take the shell's tokens (the new tab page) learn the
      // mode and gradient from these.
      root.style.setProperty("--hilal-glass-mode", this.mode);
      const rawGradient = Services.prefs.getStringPref(PREF_GRADIENT, "none");
      const gradient = GRADIENTS.includes(rawGradient) ? rawGradient : "none";
      root.style.setProperty("--hilal-glass-gradient", gradient);
      if (gradient != "none") {
        root.setAttribute("hilal-glass-gradient", gradient);
      } else {
        root.removeAttribute("hilal-glass-gradient");
      }

      if (AppConstants.platform == "macosx") {
        this.ensureBackdrop();
      }

      // Mica is a global pref; only touch it when it disagrees, so other
      // windows observing it are not woken for nothing.
      if (this.backend == "mica" &&
          Services.prefs.getBoolPref(PREF_MICA, false) != on) {
        if (on) {
          Services.prefs.setBoolPref(PREF_MICA, true);
        } else {
          Services.prefs.clearUserPref(PREF_MICA);
        }
      }

      // Anchored panels as NSPopovers, which macOS 26 draws as Liquid
      // Glass. Upstream keeps this pref experimental, so only glass mode on
      // a system with Liquid Glass turns it on.
      if (this.backend == "liquid" &&
          Services.prefs.getBoolPref(PREF_POPOVERS, false) != on) {
        if (on) {
          Services.prefs.setBoolPref(PREF_POPOVERS, true);
        } else {
          Services.prefs.clearUserPref(PREF_POPOVERS);
        }
      }

      if (on) {
        GlassPill.attach();
      } else {
        GlassPill.detach();
      }

      if (!startup) {
        this.watchNewTabs();
        this.syncPanelCard();
        // Open new tab pages pick up the mode, tint and gradient without
        // triggering Boost reloads on every tint slider move.
        window.MaterialYouTheme?.broadcastTheme?.({ force: true, glassOnly: true });
      } else if (on) {
        window.MaterialYouTheme?.broadcastTheme?.({ force: true, glassOnly: true });
      }
    },

    // Picking an accent color while a fixed preset gradient (aurora, sunset,
    // ocean) is active would otherwise leave the glass frame unchanged.
    onAccentPicked() {
      if (this.mode == "off") {
        return;
      }
      const gradient = Services.prefs.getStringPref(PREF_GRADIENT, "none");
      if (FIXED_GRADIENTS.has(gradient)) {
        Services.prefs.setStringPref(PREF_GRADIENT, "workspace");
      }
    },

    syncPanelCard() {
      const card = document.querySelector("#hilal-color-panel .hcp-glass-card");
      if (!card) {
        return;
      }
      for (const b of card.querySelectorAll(".hcp-segmented .hcp-segment")) {
        b.setAttribute("aria-checked", b.dataset.value == this.mode);
      }
      const options = card.querySelector(".hcp-rows");
      if (options) {
        options.hidden = this.mode == "off";
      }
      const pct = this.opacity();
      const slider = card.querySelector(".hcp-glass-slider");
      if (slider && Number(slider.value) !== pct) {
        slider.value = String(pct);
      }
      const out = card.querySelector(".hcp-glass-value");
      if (out) {
        out.textContent = `${pct}%`;
      }
      const rawGradient = Services.prefs.getStringPref(PREF_GRADIENT, "none");
      const gradient = GRADIENTS.includes(rawGradient) ? rawGradient : "none";
      for (const b of card.querySelectorAll(".hcp-glass-gradients .hcp-swatch")) {
        b.setAttribute("aria-checked", b.dataset.value == gradient);
      }
    },

    // The new tab page shows the window's glass through itself. Its browser
    // has to be transparent for that; Firefox resets the attribute on every
    // navigation before telling tabs progress listeners, so this sets it
    // after, for new tab pages only. Websites keep their own background.
    isNewTabPage(uri) {
      const spec = uri?.spec?.split(/[?#]/, 1)[0];
      return spec == "about:newtab" || spec == "about:home" ||
        spec == "chrome://browser/content/hilal/newtab/newtab.html";
    },

    syncBrowser(browser, uri = browser.currentURI) {
      const want = this.mode != "off" && this.isNewTabPage(uri);
      if (want) {
        browser.setAttribute("transparent", "true");
        browser.setAttribute("hilal-glass-page", "true");
      } else if (browser.hasAttribute("hilal-glass-page")) {
        browser.removeAttribute("hilal-glass-page");
        browser.removeAttribute("transparent");
      }
    },

    watchNewTabs() {
      if (!window.gBrowser) {
        return;
      }
      if (!this.tabsListener) {
        this.tabsListener = {
          onLocationChange: (browser, webProgress, request, location) => {
            if (webProgress.isTopLevel) {
              this.syncBrowser(browser, location);
            }
          },
        };
        gBrowser.addTabsProgressListener(this.tabsListener);
      }
      if (!this.onTabOpen) {
        // Preloaded about:newtab tabs are swapped in without firing
        // onLocationChange, so sync on open and select as well.
        this.onTabOpen = event => {
          const browser = event.target?.linkedBrowser;
          if (browser) {
            this.syncBrowser(browser);
          }
        };
        this.onTabSelect = () => {
          if (gBrowser.selectedBrowser) {
            this.syncBrowser(gBrowser.selectedBrowser);
          }
        };
        gBrowser.tabContainer.addEventListener("TabOpen", this.onTabOpen);
        gBrowser.tabContainer.addEventListener("TabSelect", this.onTabSelect);
      }
      for (const browser of gBrowser.browsers) {
        this.syncBrowser(browser);
      }
      if (gBrowser.preloadedBrowser) {
        this.syncBrowser(gBrowser.preloadedBrowser);
      }
    },

    opacity() {
      const value = Services.prefs.getIntPref(PREF_OPACITY, DEFAULT_OPACITY);
      return Math.min(100, Math.max(0, value));
    },

    // The Glass card of the color panel (palette button): material, tint
    // opacity and gradient. HilalShell.openThemePicker adds it.
    buildPanelCard() {
      const html = (tag, attrs = {}, ...children) => {
        const el = document.createElementNS("http://www.w3.org/1999/xhtml", tag);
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
      const check = (group, value) => {
        for (const b of group.children) {
          b.setAttribute("aria-checked", b.dataset.value == value);
        }
      };

      const modes = html("div", { class: "hcp-segmented", role: "radiogroup" });
      for (const value of ["off", "glass", "clear"]) {
        modes.append(
          html(
            "button",
            {
              class: "hcp-segment",
              role: "radio",
              "data-value": value,
              "aria-checked": value == this.mode ? "true" : "false",
              onclick: () => {
                prefs.setStringPref(PREF_MODE, value);
                check(modes, value);
                options.hidden = value == "off";
              },
            },
            html("i", { "aria-hidden": "true" }, "check"),
            html("span", { l10n: `hilal-glass-panel-${value}` })
          )
        );
      }

      const value = html("output", { class: "hcp-glass-value" }, `${this.opacity()}%`);
      const slider = html("input", {
        type: "range",
        class: "hcp-glass-slider",
        min: "0",
        max: "100",
        step: "1",
        value: String(this.opacity()),
        l10n: "hilal-glass-panel-opacity-slider",
        oninput: e => {
          value.textContent = `${e.target.value}%`;
          prefs.setIntPref(PREF_OPACITY, Number(e.target.value));
        },
      });

      const current = prefs.getStringPref(PREF_GRADIENT, "none");
      const gradients = html("div", { class: "hcp-swatches hcp-glass-gradients", role: "radiogroup" });
      for (const name of GRADIENTS) {
        gradients.append(
          html(
            "button",
            {
              class: "hcp-swatch",
              role: "radio",
              "data-value": name,
              "data-gradient": name,
              "aria-checked": name == current ? "true" : "false",
              l10n: `hilal-glass-gradient-${name}`,
              onclick: () => {
                prefs.setStringPref(PREF_GRADIENT, name);
                check(gradients, name);
              },
            },
            html("i", { "aria-hidden": "true" }, "check")
          )
        );
      }

      const options = html(
        "div",
        { class: "hcp-rows", hidden: this.mode == "off" },
        html(
          "label",
          { class: "hcp-glass-row" },
          html("span", { class: "hcp-row-title", l10n: "hilal-glass-panel-opacity" }),
          value
        ),
        slider,
        html("span", { class: "hcp-row-title", l10n: "hilal-glass-panel-gradient" }),
        gradients
      );

      return html(
        "section",
        { class: "hcp-card hcp-glass-card" },
        html("h3", { class: "hcp-title", l10n: "hilal-glass-panel-title" }),
        modes,
        options
      );
    },

    // The element that owns the window's glass region. It stays in the DOM
    // and CSS only gives it the native appearance while glass is on.
    ensureBackdrop() {
      if (document.getElementById("hilal-glass-backdrop")) {
        return;
      }
      const backdrop = document.createElement("div");
      backdrop.id = "hilal-glass-backdrop";
      backdrop.setAttribute("aria-hidden", "true");
      document.body.prepend(backdrop);
    },
  };

  // A spring stepped with semi-implicit Euler at no more than 1/240 s, so a
  // long frame cannot make it blow up.
  function springStep(state, target, dt, stiffness, damping) {
    let left = dt;
    while (left > 0) {
      const step = Math.min(left, 1 / 240);
      const accel = -stiffness * (state.x - target) - damping * state.v;
      state.v += accel * step;
      state.x += state.v * step;
      left -= step;
    }
  }

  const GlassPill = {
    // Travel slightly underdamped so the pill settles with a small
    // overshoot; size critically damped so rows never look wrong.
    TRAVEL_STIFFNESS: 300,
    TRAVEL_DAMPING: 30,
    SIZE_STIFFNESS: 420,
    SIZE_DAMPING: 41,
    // Stretch along the motion by speed, capped like a drop of water.
    STRETCH_PER_PX_S: 0.00018,
    MAX_STRETCH: 0.14,

    list: null,
    pill: null,
    x: { x: 0, v: 0 },
    y: { x: 0, v: 0 },
    w: { x: 0, v: 0 },
    h: { x: 0, v: 0 },
    target: null,
    frame: 0,
    lastTime: 0,

    attach() {
      if (this.pill) {
        if (this.list.isConnected) {
          this.sync(false);
          return;
        }
        // The shell rebuilt its sidebar.
        this.detach();
      }
      const list = document.getElementById("hilal-tab-list");
      if (!list) {
        // The shell builds the sidebar once the window has loaded.
        if ((this.tries = (this.tries || 0) + 1) <= 40) {
          clearTimeout(this.retry);
          this.retry = setTimeout(() => {
            if (HilalGlass.mode != "off") {
              this.attach();
            }
          }, 250);
        }
        return;
      }
      this.tries = 0;
      this.list = list;
      // The pill sits under the rows in a track that clips it to the list.
      this.track = document.createElement("div");
      this.track.id = "hilal-glass-pill-track";
      this.track.setAttribute("aria-hidden", "true");
      this.pill = document.createElement("div");
      this.pill.id = "hilal-glass-pill";
      this.pill.hidden = true;
      this.track.append(this.pill);
      list.before(this.track);
      document.documentElement.setAttribute("hilal-glass-pill", "true");

      this.onSelect = () => this.sync(true);
      this.onScroll = () => this.sync(false);
      gBrowser.tabContainer.addEventListener("TabSelect", this.onSelect);
      list.addEventListener("scroll", this.onScroll, { passive: true });
      this.resizeObserver = new ResizeObserver(this.onScroll);
      this.resizeObserver.observe(list);
      // Rows come and go as tabs open, close and move between folders.
      this.mutationObserver = new MutationObserver(this.onSelect);
      this.mutationObserver.observe(list, {
        childList: true,
        subtree: true,
        attributeFilter: ["class"],
      });
      this.sync(false);
    },

    detach() {
      clearTimeout(this.retry);
      if (!this.pill) {
        return;
      }
      window.cancelAnimationFrame(this.frame);
      this.frame = 0;
      gBrowser.tabContainer.removeEventListener("TabSelect", this.onSelect);
      this.list.removeEventListener("scroll", this.onScroll);
      this.resizeObserver.disconnect();
      this.mutationObserver.disconnect();
      this.track.remove();
      document.documentElement.removeAttribute("hilal-glass-pill");
      this.list = this.track = this.pill = this.target = null;
    },

    // The list's layout box in its parent's coordinates, and the selected
    // row's layout box in the list's. Using offset* avoids capturing transient
    // transforms (workspace slide animations, compact sidebar slide, active press).
    measure() {
      const row = this.list.querySelector(".hilal-tab-pill.active:not(.hilal-tab-leaving)");
      if (!row || row.classList.contains("sort-lifted") || !row.offsetWidth || !row.offsetHeight) {
        return null;
      }
      if (!this.list.offsetWidth || !this.list.offsetHeight) {
        return null;
      }
      return {
        top: this.list.offsetTop,
        left: this.list.offsetLeft,
        width: this.list.offsetWidth,
        height: this.list.offsetHeight,
        x: row.offsetLeft - this.list.scrollLeft,
        y: row.offsetTop - this.list.scrollTop,
        rowWidth: row.offsetWidth,
        rowHeight: row.offsetHeight,
      };
    },

    sync(animate) {
      if (!this.pill) {
        return;
      }
      // Coalesce bursts (one render touches many rows) into one measure.
      this.pendingAnimate ||= animate;
      if (this.pending) {
        return;
      }
      this.pending = true;
      window.requestAnimationFrame(() => {
        const animateNow = this.pendingAnimate;
        this.pending = this.pendingAnimate = false;
        if (!this.pill) {
          return;
        }
        if (!this.list.isConnected) {
          this.attach();
          return;
        }
        const box = this.measure();
        if (!box) {
          this.pill.hidden = true;
          this.target = null;
          return;
        }
        Object.assign(this.track.style, {
          top: `${box.top}px`,
          left: `${box.left}px`,
          width: `${box.width}px`,
          height: `${box.height}px`,
        });

        const shown = !this.pill.hidden && this.target;
        this.pill.hidden = false;
        if (shown && !animateNow) {
          // Scrolled or resized: the rows moved under the pill, so move the
          // spring with them instead of animating.
          this.x.x += box.x - this.target.x;
          this.y.x += box.y - this.target.y;
          this.target = { x: box.x, y: box.y, w: box.rowWidth, h: box.rowHeight };
          if (!this.frame) {
            this.x.x = box.x;
            this.y.x = box.y;
            this.w = { x: box.rowWidth, v: 0 };
            this.h = { x: box.rowHeight, v: 0 };
            this.render(0, 0);
          }
          return;
        }
        this.target = { x: box.x, y: box.y, w: box.rowWidth, h: box.rowHeight };
        if (!shown || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          this.x = { x: box.x, v: 0 };
          this.y = { x: box.y, v: 0 };
          this.w = { x: box.rowWidth, v: 0 };
          this.h = { x: box.rowHeight, v: 0 };
          this.render(0, 0);
          return;
        }
        this.start();
      });
    },

    start() {
      if (this.frame) {
        return;
      }
      this.lastTime = performance.now();
      const tick = now => {
        const dt = Math.min((now - this.lastTime) / 1000, 1 / 20);
        this.lastTime = now;
        const target = this.target;
        if (!target || !this.pill) {
          this.frame = 0;
          return;
        }
        springStep(this.x, target.x, dt, this.TRAVEL_STIFFNESS, this.TRAVEL_DAMPING);
        springStep(this.y, target.y, dt, this.TRAVEL_STIFFNESS, this.TRAVEL_DAMPING);
        springStep(this.w, target.w, dt, this.SIZE_STIFFNESS, this.SIZE_DAMPING);
        springStep(this.h, target.h, dt, this.SIZE_STIFFNESS, this.SIZE_DAMPING);
        const settled =
          Math.abs(this.x.x - target.x) < 0.25 && Math.abs(this.x.v) < 4 &&
          Math.abs(this.y.x - target.y) < 0.25 && Math.abs(this.y.v) < 4 &&
          Math.abs(this.w.x - target.w) < 0.25 && Math.abs(this.w.v) < 4 &&
          Math.abs(this.h.x - target.h) < 0.25 && Math.abs(this.h.v) < 4;
        if (settled) {
          this.x = { x: target.x, v: 0 };
          this.y = { x: target.y, v: 0 };
          this.w = { x: target.w, v: 0 };
          this.h = { x: target.h, v: 0 };
          this.render(0, 0);
          this.frame = 0;
          return;
        }
        this.render(this.x.v, this.y.v);
        this.frame = window.requestAnimationFrame(tick);
      };
      this.frame = window.requestAnimationFrame(tick);
    },

    // Position and size go in through transform, width and height only, so a
    // moving pill never lays out anything but itself.
    render(vx, vy) {
      const speed = Math.hypot(vx, vy);
      const stretch = Math.min(speed * this.STRETCH_PER_PX_S, this.MAX_STRETCH);
      const horizontal = Math.abs(vx) > Math.abs(vy);
      const scaleX = horizontal ? 1 + stretch : 1 - stretch * 0.45;
      const scaleY = horizontal ? 1 - stretch * 0.45 : 1 + stretch;
      this.pill.style.width = `${this.w.x}px`;
      this.pill.style.height = `${this.h.x}px`;
      this.pill.style.transform =
        `translate(${this.x.x}px, ${this.y.x}px) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
      this.pill.toggleAttribute("moving", stretch > 0.002);
    },
  };

  window.gHilalGlass = HilalGlass;

  if (document.readyState == "loading") {
    window.addEventListener("DOMContentLoaded", () => HilalGlass.init(), { once: true });
  } else {
    HilalGlass.init();
  }
})();
