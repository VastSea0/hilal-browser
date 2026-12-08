/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

"use strict";

// HilalNewTabChild answers the HilalNewTab:* events this page dispatches. They
// must bubble to reach the actor, which listens above the window.
(function () {
  // Theme

  const THEME_VARS = {
    accent: "--accent",
    primary: "--primary",
    bg: "--bg",
    surface: "--surface",
    surfaceHover: "--surface-high",
    border: "--outline",
    text: "--on-surface",
    textMuted: "--on-surface-variant",
  };

  function applyTheme(theme) {
    if (!theme) {
      return;
    }
    const root = document.documentElement;
    for (const [key, cssVar] of Object.entries(THEME_VARS)) {
      if (theme[key]) {
        root.style.setProperty(cssVar, theme[key]);
      }
    }
    // The browser's Material tokens (--primary, --surface-container, ...)
    // win over the older summary values above.
    for (const [name, value] of Object.entries(theme.tokens ?? {})) {
      if (name.startsWith("--")) {
        root.style.setProperty(name, value);
      }
    }
    // Glass window material: the browser shows this page over the window's
    // glass, so the page drops its own background (newtab.css).
    const glass = theme.tokens?.["--hilal-glass-mode"]?.trim();
    if (glass == "glass" || glass == "clear") {
      root.dataset.glass = glass;
    } else {
      delete root.dataset.glass;
    }
    if (typeof theme.isDark == "boolean") {
      root.style.colorScheme = theme.isDark ? "dark" : "light";
    }
    try {
      localStorage.setItem("hilal_newtab_theme", JSON.stringify(theme));
    } catch (e) {}
  }

  // Apply the last theme right away so the page does not flash.
  try {
    applyTheme(JSON.parse(localStorage.getItem("hilal_newtab_theme")));
  } catch (e) {}

  // The browser's accent, to tell whether one of the image's colors is in use.
  let themeColor = null;
  let onThemeColor = null;
  window.addEventListener("HilalNewTab:Theme", event => {
    applyTheme(event.detail);
    themeColor = event.detail?.color ?? null;
    onThemeColor?.();
  });
  window.dispatchEvent(
    new CustomEvent("HilalNewTab:GetTheme", { bubbles: true })
  );

  // Navigation goes through the shell so that bangs, address fixup and the
  // user's default search engine work the same as in the address bar.
  function navigate(input) {
    window.dispatchEvent(
      new CustomEvent("HilalNewTab:Navigate", { bubbles: true, detail: input })
    );
  }

  // Customization, kept in the hilal.newtab.* prefs. HilalNewTabChild sends
  // them when asked and again whenever they change, here or elsewhere.

  const root = document.documentElement;
  const DEFAULT_SETTINGS = {
    background: "none",
    color: "sage",
    image: "",
    imageURL: null,
    clockShapes: true,
    clockFormat: "auto",
    date: true,
    shortcuts: true,
    rows: 2,
    chips: true,
    seeds: [],
  };
  const BACKGROUND_COLORS = ["sage", "sky", "lavender", "rose", "sand", "slate"];
  let settings = { ...DEFAULT_SETTINGS };

  function applySettings(next) {
    const previous = settings;
    settings = { ...DEFAULT_SETTINGS, ...next };
    root.dataset.background =
      settings.background == "image" && !settings.imageURL
        ? "none"
        : settings.background;
    root.dataset.color = settings.color;
    root.style.setProperty(
      "--bg-image",
      settings.imageURL ? `url("${settings.imageURL}")` : "none"
    );
    root.classList.toggle("no-shapes", !settings.clockShapes);
    root.classList.toggle("no-date", !settings.date);
    root.classList.toggle("no-shortcuts", !settings.shortcuts);
    root.classList.toggle("no-chips", !settings.chips);
    if (previous.clockFormat != settings.clockFormat) {
      setTimeFormat();
      renderClock();
    }
    if (previous.rows != settings.rows) {
      renderShortcuts();
    }
    if (sheet.open) {
      syncSheet();
    }
    try {
      // Without the page's own blob: URL, which only lives as long as it.
      const { imageURL, ...cached } = settings;
      localStorage.setItem("hilal_newtab_settings", JSON.stringify(cached));
    } catch (e) {}
  }

  // Clock

  const hoursEl = document.getElementById("clock-hours");
  const minutesEl = document.getElementById("clock-minutes");
  const dateEl = document.getElementById("clock-date");
  const periodEl = document.getElementById("clock-period");
  let timeFormat;
  const dateFormat = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  function setTimeFormat() {
    const hourCycle = { 12: "h12", 24: "h23" }[settings.clockFormat];
    timeFormat = new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
      ...(hourCycle && { hourCycle }),
    });
  }

  function uses24Hour() {
    const { hourCycle } = timeFormat.resolvedOptions();
    return hourCycle == "h23" || hourCycle == "h24";
  }

  function renderClock() {
    const now = new Date();
    const parts = timeFormat.formatToParts(now);
    const hour = parts.find(p => p.type == "hour")?.value ?? "";
    const minute = parts.find(p => p.type == "minute")?.value ?? "";
    const period = parts.find(p => p.type == "dayPeriod")?.value;
    hoursEl.textContent = hour;
    minutesEl.textContent = minute;
    periodEl.textContent = period ?? "";
    dateEl.textContent = dateFormat.format(now);
    return now;
  }

  function tick() {
    const now = renderClock();
    setTimeout(tick, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()));
  }

  // The last settings, so a customized page does not flash the default one.
  try {
    const cached = JSON.parse(localStorage.getItem("hilal_newtab_settings"));
    if (cached && typeof cached == "object") {
      settings = { ...DEFAULT_SETTINGS, ...cached, imageURL: null };
    }
  } catch (e) {}
  setTimeFormat();
  tick();

  // Search

  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const searchClear = document.getElementById("search-clear");

  searchInput.addEventListener("input", () => {
    searchClear.hidden = !searchInput.value;
  });
  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    searchClear.hidden = true;
    searchInput.focus();
  });
  searchForm.addEventListener("submit", event => {
    event.preventDefault();
    const value = searchInput.value.trim();
    if (value) {
      navigate(value);
    }
  });

  for (const chip of document.querySelectorAll(".chip")) {
    chip.addEventListener("click", () => navigate(chip.dataset.url));
  }

  // Shortcuts

  const DEFAULT_SHORTCUTS = [
    { title: "Wikipedia", url: "https://www.wikipedia.org/" },
    { title: "YouTube", url: "https://www.youtube.com/" },
    { title: "Reddit", url: "https://www.reddit.com/" },
    { title: "GitHub", url: "https://github.com/" },
    { title: "Add-ons", url: "https://addons.mozilla.org/" },
  ];
  const MAX_SHORTCUTS = 12;

  function loadShortcuts() {
    try {
      const stored = JSON.parse(localStorage.getItem("hilal_shortcuts"));
      if (Array.isArray(stored)) {
        return stored.map(({ title, url }) => ({ title, url }));
      }
    } catch (e) {}
    return DEFAULT_SHORTCUTS.slice();
  }

  function saveShortcuts() {
    try {
      localStorage.setItem("hilal_shortcuts", JSON.stringify(shortcuts));
    } catch (e) {}
    requestSiteIcons();
  }

  let shortcuts = loadShortcuts();

  function normalizeUrl(value) {
    const url = value.trim();
    return /^[a-z][a-z0-9+.-]*:/i.test(url) ? url : `https://${url}`;
  }

  // The actor answers with Firefox's bundled large icons for popular sites;
  // other sites fall back to page-icon:, which reads Firefox's favicon cache,
  // so the page never contacts a shortcut's site just to draw its icon.
  let siteIcons = {};
  window.addEventListener("HilalNewTab:SiteIcons", event => {
    siteIcons = event.detail ?? {};
    renderShortcuts();
  });

  function requestSiteIcons() {
    window.dispatchEvent(
      new CustomEvent("HilalNewTab:GetSiteIcons", {
        bubbles: true,
        detail: shortcuts.map(shortcut => shortcut.url),
      })
    );
  }

  // Each shortcut sits on one of the Material 3 Expressive shapes.
  const TILE_SHAPES = [
    "cookie9", "clover4", "sunny", "gem", "puffy", "flower",
    "cookie6", "pentagon", "soft-burst", "square", "cookie12", "clover8",
  ];

  function createIcon(shortcut, index = 0) {
    const box = document.createElement("span");
    box.className = "tile-icon";
    const shape = document.createElement("span");
    shape.className = "hilal-shape tile-shape";
    shape.dataset.shape = TILE_SHAPES[index % TILE_SHAPES.length];
    box.append(shape);
    const letter = document.createElement("span");
    letter.className = "tile-letter";
    letter.textContent = (shortcut.title || "?").charAt(0).toUpperCase();
    const img = document.createElement("img");
    img.alt = "";
    // Sites without a cached icon get the 16px default globe, which the
    // letter looks better than.
    img.addEventListener("load", () => {
      if (img.naturalWidth > 16) {
        box.classList.add("has-image");
      }
    });
    const siteIcon = siteIcons[shortcut.url];
    // Bundled site icons are full tiles, not small glyphs.
    box.classList.toggle("rich", !!siteIcon);
    img.src = siteIcon ?? `page-icon:${shortcut.url}#size=64`;
    box.append(letter, img);
    return box;
  }

  // As many tiles as fit in one or two rows; the grid's columns are 96px
  // with a 4px gap. The width comes from a ResizeObserver, so drawing the
  // tiles never forces a layout; until then it is the page's own (.home).
  let shortcutsWidth = Math.min(720, window.innerWidth - 48);
  function shortcutColumns() {
    return Math.max(1, Math.floor((shortcutsWidth + 4) / 100));
  }

  function renderShortcuts() {
    const container = document.getElementById("shortcuts");
    container.replaceChildren();
    const capacity = shortcutColumns() * settings.rows;

    shortcuts.slice(0, capacity).forEach((shortcut, index) => {
      const tile = document.createElement("a");
      tile.className = "tile";
      tile.href = shortcut.url;
      tile.title = shortcut.url;

      const label = document.createElement("span");
      label.className = "tile-label";
      label.textContent = shortcut.title;

      const edit = document.createElement("button");
      edit.className = "icon-button tile-edit";
      document.l10n.setAttributes(edit, "hilal-newtab-edit-shortcut");
      edit.innerHTML = '<i aria-hidden="true">more_vert</i>';
      edit.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        openDialog(index);
      });

      tile.append(createIcon(shortcut, index), label, edit);
      container.append(tile);
    });

    if (shortcuts.length < Math.min(MAX_SHORTCUTS, capacity)) {
      const add = document.createElement("button");
      add.className = "tile tile-add";
      const icon = document.createElement("span");
      icon.className = "tile-icon";
      icon.innerHTML =
        '<span class="hilal-shape tile-shape" data-shape="circle"></span><i aria-hidden="true">add</i>';
      const label = document.createElement("span");
      label.className = "tile-label";
      document.l10n.setAttributes(label, "hilal-newtab-add-shortcut");
      add.append(icon, label);
      add.addEventListener("click", () => openDialog(-1));
      container.append(add);
    }
  }

  // Shortcut dialog

  const dialog = document.getElementById("shortcut-dialog");
  const form = document.getElementById("shortcut-form");
  const nameInput = document.getElementById("shortcut-name");
  const urlInput = document.getElementById("shortcut-url");
  const deleteButton = document.getElementById("dialog-delete");
  let editIndex = -1;

  function closeDialogAnimated(el) {
    if (!el.open || el.hasAttribute("closing")) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.close();
      return;
    }
    el.setAttribute("closing", "true");
    let finished = false;
    const done = event => {
      if (event && event.target != el) {
        return;
      }
      if (finished) {
        return;
      }
      finished = true;
      clearTimeout(timer);
      el.removeEventListener("animationend", done);
      el.removeAttribute("closing");
      el.close();
    };
    const timer = setTimeout(done, 300);
    el.addEventListener("animationend", done);
  }

  function openDialog(index) {
    editIndex = index;
    const shortcut = shortcuts[index];
    document.l10n.setAttributes(
      document.getElementById("dialog-title"),
      shortcut ? "hilal-newtab-dialog-edit-title" : "hilal-newtab-dialog-title"
    );
    nameInput.value = shortcut?.title ?? "";
    urlInput.value = shortcut?.url ?? "";
    deleteButton.hidden = !shortcut;
    dialog.removeAttribute("closing");
    dialog.showModal();
    nameInput.focus();
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const shortcut = {
      title: nameInput.value.trim(),
      url: normalizeUrl(urlInput.value),
    };
    if (editIndex >= 0) {
      shortcuts[editIndex] = shortcut;
    } else {
      shortcuts.push(shortcut);
    }
    saveShortcuts();
    renderShortcuts();
    closeDialogAnimated(dialog);
  });
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    closeDialogAnimated(dialog);
  });
  deleteButton.addEventListener("click", () => {
    shortcuts.splice(editIndex, 1);
    saveShortcuts();
    renderShortcuts();
    closeDialogAnimated(dialog);
  });
  document
    .getElementById("dialog-cancel")
    .addEventListener("click", () => closeDialogAnimated(dialog));

  let columns = shortcutColumns();
  new ResizeObserver(([entry]) => {
    shortcutsWidth = entry.contentRect.width;
    if (columns != shortcutColumns()) {
      columns = shortcutColumns();
      renderShortcuts();
    }
  }).observe(document.getElementById("shortcuts"));

  // Customize sheet

  const sheet = document.getElementById("customize-sheet");
  const sheetTemplate = document.getElementById("customize-sheet-template");
  const sheetContent = sheetTemplate.content;
  const customizeButton = document.getElementById("customize-button");
  const pickImageLabel = sheetContent.getElementById("pick-image-label");

  function setSetting(name, value) {
    window.dispatchEvent(
      new CustomEvent("HilalNewTab:SetSetting", {
        bubbles: true,
        detail: { name, value },
      })
    );
  }

  // The page changes at once; the prefs follow and come back the same.
  function update(changes) {
    applySettings({ ...settings, ...changes });
    for (const [name, value] of Object.entries(changes)) {
      setSetting(name, value);
    }
  }

  function pickImage() {
    window.dispatchEvent(
      new CustomEvent("HilalNewTab:PickImage", { bubbles: true })
    );
  }

  function backgroundChoice() {
    if (settings.background == "color") {
      return settings.color;
    }
    return settings.background == "image" && !settings.imageURL
      ? "none"
      : settings.background;
  }

  function syncSheet() {
    const choice = backgroundChoice();
    const hourCycle = uses24Hour() ? "24" : "12";
    for (const input of sheet.querySelectorAll("input")) {
      switch (input.name) {
        case "background":
          input.checked = input.value == choice;
          break;
        case "clockFormat":
          input.checked = input.value == hourCycle;
          break;
        case "rows":
          input.checked = Number(input.value) == settings.rows;
          input.disabled = !settings.shortcuts;
          break;
        default:
          input.checked = !!settings[input.name];
      }
    }
    sheet.classList.toggle("has-image", !!settings.imageURL);
    document.l10n.setAttributes(
      pickImageLabel,
      settings.imageURL
        ? "hilal-newtab-bg-change-image"
        : "hilal-newtab-bg-choose-image"
    );
    renderSeeds();
  }

  // Material You from the picked image: HilalNewTabParent takes up to four
  // seed colors from it, and the chosen one becomes the workspace's color.
  const seedsBox = sheetContent.getElementById("seeds");
  const seedSwatches = sheetContent.getElementById("seed-swatches");
  const useSeedButton = sheetContent.getElementById("use-seed");
  const useSeedLabel = sheetContent.getElementById("use-seed-label");
  let chosenSeed = null;

  function renderSeeds() {
    const seeds = settings.imageURL ? settings.seeds : [];
    seedsBox.hidden = !seeds.length;
    if (!seeds.includes(chosenSeed)) {
      chosenSeed = seeds.includes(themeColor) ? themeColor : (seeds[0] ?? null);
    }
    if (seedSwatches.dataset.seeds != seeds.join()) {
      seedSwatches.dataset.seeds = seeds.join();
      seedSwatches.replaceChildren(
        ...seeds.map((color, index) => {
          const label = document.createElement("label");
          label.className = "seed";
          const input = document.createElement("input");
          input.type = "radio";
          input.name = "seed";
          input.value = color;
          document.l10n.setAttributes(input, "hilal-newtab-seed", {
            number: index + 1,
          });
          const fill = document.createElement("span");
          fill.className = "hilal-shape seed-fill";
          fill.style.setProperty("--seed", color);
          const check = document.createElement("i");
          check.setAttribute("aria-hidden", "true");
          check.textContent = "check";
          fill.append(check);
          label.append(input, fill);
          return label;
        })
      );
    }
    for (const input of seedSwatches.querySelectorAll("input")) {
      input.checked = input.value == chosenSeed;
    }
    const inUse = !!chosenSeed && chosenSeed == themeColor;
    useSeedButton.disabled = inUse;
    document.l10n.setAttributes(
      useSeedLabel,
      inUse ? "hilal-newtab-seeds-in-use" : "hilal-newtab-seeds-apply"
    );
  }
  onThemeColor = () => {
    if (sheet.open) {
      renderSeeds();
    }
  };

  useSeedButton.addEventListener("click", () => {
    if (chosenSeed) {
      window.dispatchEvent(
        new CustomEvent("HilalNewTab:UseSeedColor", {
          bubbles: true,
          detail: chosenSeed,
        })
      );
    }
  });

  sheet.addEventListener("change", event => {
    const input = event.target;
    switch (input.name) {
      case "background":
        if (BACKGROUND_COLORS.includes(input.value)) {
          update({ background: "color", color: input.value });
        } else if (input.value == "image" && !settings.imageURL) {
          syncSheet();
          pickImage();
        } else {
          update({ background: input.value });
        }
        break;
      case "clockFormat":
        update({ clockFormat: input.value });
        break;
      case "seed":
        chosenSeed = input.value;
        renderSeeds();
        break;
      case "rows":
        update({ rows: Number(input.value) });
        break;
      default:
        update({ [input.name]: input.checked });
    }
  });

  // Without an image yet, its swatch picks one, also when clicked while
  // its radio is already selected by the keyboard.
  sheetContent.getElementById("swatch-image").addEventListener("click", event => {
    if (!settings.imageURL) {
      event.preventDefault();
      pickImage();
    }
  });
  sheetContent.getElementById("pick-image").addEventListener("click", pickImage);
  sheetContent.getElementById("sheet-reset").addEventListener("click", () => {
    applySettings({ ...DEFAULT_SETTINGS });
    window.dispatchEvent(
      new CustomEvent("HilalNewTab:ResetSettings", { bubbles: true })
    );
  });

  const closeSheet = () => {
    root.classList.remove("sheet-open");
    closeDialogAnimated(sheet);
  };
  sheetContent.getElementById("sheet-close").addEventListener("click", closeSheet);
  customizeButton.addEventListener("click", () => {
    // Keep the closed sheet out of the page's initial localization pass.
    if (sheetTemplate.isConnected) {
      sheetTemplate.replaceWith(sheetContent);
    }
    syncSheet();
    sheet.removeAttribute("closing");
    sheet.showModal();
    root.classList.add("sheet-open");
  });
  sheet.addEventListener("cancel", event => {
    event.preventDefault();
    closeSheet();
  });
  sheet.addEventListener("close", () => root.classList.remove("sheet-open"));
  // The backdrop is clear so the page shows what changes; a click on it
  // closes the sheet.
  sheet.addEventListener("click", event => {
    if (event.target != sheet) {
      return;
    }
    const rect = sheet.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      closeSheet();
    }
  });

  window.addEventListener("HilalNewTab:Settings", event =>
    applySettings(event.detail)
  );
  applySettings(settings);
  window.dispatchEvent(
    new CustomEvent("HilalNewTab:GetSettings", { bubbles: true })
  );

  renderShortcuts();
  requestSiteIcons();
})();
