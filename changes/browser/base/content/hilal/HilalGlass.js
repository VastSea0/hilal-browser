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
  const PREF_MODE = "hilal.glass.mode";
  const PREF_MICA = "widget.windows.mica";
  const MODES = new Set(["glass", "clear"]);

  const HilalGlass = {
    mode: "off",
    backend: "css",

    init() {
      this.backend = this.detectBackend();
      document.documentElement.setAttribute("hilal-glass-backend", this.backend);
      this.onPrefChange = () => this.apply();
      Services.prefs.addObserver(PREF_MODE, this.onPrefChange);
      window.addEventListener("unload", () => this.uninit(), { once: true });
      this.apply();
    },

    uninit() {
      Services.prefs.removeObserver(PREF_MODE, this.onPrefChange);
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

    apply() {
      const value = Services.prefs.getStringPref(PREF_MODE, "off");
      this.mode = MODES.has(value) ? value : "off";
      const root = document.documentElement;
      const on = this.mode != "off";

      if (on) {
        root.setAttribute("hilal-glass", this.mode);
      } else {
        root.removeAttribute("hilal-glass");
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

      if (on) {
        GlassPill.attach();
      } else {
        GlassPill.detach();
      }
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
    y: { x: 0, v: 0 },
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

    // The list's box in its parent's coordinates, and the selected row's
    // box in the list's.
    measure() {
      const row = this.list.querySelector(".hilal-tab-pill.active:not(.hilal-tab-leaving)");
      if (!row || !row.getClientRects().length) {
        return null;
      }
      const parent = this.list.parentNode;
      const parentBox = parent.getBoundingClientRect();
      const listBox = this.list.getBoundingClientRect();
      const rowBox = row.getBoundingClientRect();
      return {
        top: listBox.top - parentBox.top - parent.clientTop + parent.scrollTop,
        left: listBox.left - parentBox.left - parent.clientLeft + parent.scrollLeft,
        width: listBox.width,
        height: listBox.height,
        x: rowBox.left - listBox.left,
        y: rowBox.top - listBox.top,
        rowWidth: rowBox.width,
        rowHeight: rowBox.height,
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
        this.pill.style.left = `${box.x}px`;
        this.pill.style.width = `${box.rowWidth}px`;

        const shown = !this.pill.hidden && this.target;
        this.pill.hidden = false;
        if (shown && !animateNow) {
          // Scrolled or resized: the rows moved under the pill, so move the
          // spring with them instead of animating.
          this.y.x += box.y - this.target.y;
          this.target = { y: box.y, h: box.rowHeight };
          if (!this.frame) {
            this.y.x = box.y;
            this.h = { x: box.rowHeight, v: 0 };
            this.render(0);
          }
          return;
        }
        this.target = { y: box.y, h: box.rowHeight };
        if (!shown || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          this.y = { x: box.y, v: 0 };
          this.h = { x: box.rowHeight, v: 0 };
          this.render(0);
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
        springStep(this.y, target.y, dt, this.TRAVEL_STIFFNESS, this.TRAVEL_DAMPING);
        springStep(this.h, target.h, dt, this.SIZE_STIFFNESS, this.SIZE_DAMPING);
        const settled =
          Math.abs(this.y.x - target.y) < 0.25 && Math.abs(this.y.v) < 4 &&
          Math.abs(this.h.x - target.h) < 0.25 && Math.abs(this.h.v) < 4;
        if (settled) {
          this.y = { x: target.y, v: 0 };
          this.h = { x: target.h, v: 0 };
          this.render(0);
          this.frame = 0;
          return;
        }
        this.render(this.y.v);
        this.frame = window.requestAnimationFrame(tick);
      };
      this.frame = window.requestAnimationFrame(tick);
    },

    // Position and size go in through transform and height only, so a moving
    // pill never lays out anything but itself.
    render(velocity) {
      const stretch = Math.min(Math.abs(velocity) * this.STRETCH_PER_PX_S, this.MAX_STRETCH);
      const scaleY = 1 + stretch;
      const scaleX = 1 - stretch * 0.45;
      this.pill.style.height = `${this.h.x}px`;
      this.pill.style.transform =
        `translateY(${this.y.x}px) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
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
