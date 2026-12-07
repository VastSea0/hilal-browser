/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

"use strict";

let registeredFixes = [];
let registeredBoosts = [];
let registeredAutoBoost = null;
let registeredThemeExtractor = null;
let activePort = null;
let queue = Promise.resolve();
let latestAutoBoost = {
  mode: "off",
  darken: true,
  isDarkTheme: false,
  hue: 265,
  excluded: [],
  boostedHosts: [],
};

function buildStyleSyncScript(cssText, styleId = "__hilal_boost_style__") {
  const serialized = JSON.stringify(cssText || "");
  const idJson = JSON.stringify(styleId);
  return `(function() {
    const css = ${serialized};
    const id = ${idJson};
    let el = document.getElementById(id);
    if (!css) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement("style");
      el.id = id;
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.textContent !== css) {
      el.textContent = css;
    }
  })();`;
}

function normalizeHost(hostname) {
  return (hostname || "").toLowerCase().replace(/^www\./, "");
}

function hostMatchesBoost(tabHost, boostHost) {
  if (!tabHost || !boostHost) return false;
  return tabHost === boostHost || tabHost.endsWith("." + boostHost);
}

async function applyFixes(fixes) {
  const previous = registeredFixes;
  registeredFixes = [];
  await Promise.all(previous.map(script => script.unregister().catch(() => {})));
  for (const fix of fixes || []) {
    const options = {
      matches: fix.matches,
      runAt: fix.runAt || "document_idle",
      allFrames: false,
    };
    if (fix.css) {
      options.css = [{ code: fix.css }];
    }
    if (fix.js) {
      options.js = [{ code: fix.js }];
    }
    try {
      registeredFixes.push(await browser.contentScripts.register(options));
    } catch (e) {
      console.error(`Hilal live: site fix ${fix.id} was not applied`, e);
    }
  }
}

async function applyBoosts(boosts) {
  const previous = registeredBoosts;
  registeredBoosts = [];
  await Promise.all(previous.map(script => script.unregister().catch(() => {})));

  const list = boosts || [];
  for (const boost of list) {
    if (!boost.css || !boost.matches || !boost.matches.length) continue;
    try {
      registeredBoosts.push(
        await browser.contentScripts.register({
          matches: boost.matches,
          runAt: "document_start",
          allFrames: false,
          js: [{ code: buildStyleSyncScript(boost.css, "__hilal_boost_style__") }],
        })
      );
    } catch (e) {
      console.error(`Hilal live: boost for ${boost.host} was not registered`, e);
    }
  }

  try {
    const tabs = await browser.tabs.query({});
    for (const tab of tabs) {
      if (!tab.id || !tab.url || !/^https?:\/\//i.test(tab.url)) continue;
      let tabHost = "";
      try {
        tabHost = normalizeHost(new URL(tab.url).hostname);
      } catch (_) {
        continue;
      }
      const matched = list.filter(b => hostMatchesBoost(tabHost, b.host));
      const css = matched.map(b => b.css).filter(Boolean).join("\n\n");
      await browser.tabs.executeScript(tab.id, {
        code: buildStyleSyncScript(css, "__hilal_boost_style__"),
        runAt: "document_idle",
      }).catch(() => {});
    }
  } catch (e) {
    console.error("Hilal live: active tab boost sync failed", e);
  }
}

function buildAutoBoostScript(cfg) {
  const cfgJson = JSON.stringify(cfg);
  return `(function() {
    const cfg = ${cfgJson};
    const id = "__hilal_autoboost_style__";
    function removeStyle() {
      const existing = document.getElementById(id);
      if (existing) existing.remove();
    }
    if (!cfg || cfg.mode === "off") {
      removeStyle();
      return;
    }
    const host = (location.hostname || "").toLowerCase().replace(/^www\\./, "");
    if (!host) {
      removeStyle();
      return;
    }
    const matchesAny = (list) => (list || []).some(h => host === h || host.endsWith("." + h));
    if (matchesAny(cfg.boostedHosts) || matchesAny(cfg.excluded) || document.getElementById("__hilal_boost_style__")) {
      removeStyle();
      return;
    }

    function parseRgb(str) {
      const m = /rgba?\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)(?:\\s*,\\s*([\\d.]+))?/.exec(str || "");
      if (!m) return null;
      const a = m[4] !== undefined ? parseFloat(m[4]) : 1;
      if (a < 0.08) return null;
      return [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10)];
    }

    function pageIsAlreadyDark() {
      const rootStyle = document.documentElement ? getComputedStyle(document.documentElement) : null;
      const bodyStyle = document.body ? getComputedStyle(document.body) : null;
      const rgb = (bodyStyle && parseRgb(bodyStyle.backgroundColor)) || (rootStyle && parseRgb(rootStyle.backgroundColor));
      if (rgb) {
        const lum = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
        return lum < 0.36;
      }
      const metaScheme = document.querySelector('meta[name="color-scheme"]');
      if (metaScheme && /dark/i.test(metaScheme.content || "") && !/light/i.test(metaScheme.content || "")) {
        return true;
      }
      return false;
    }

    if (cfg.mode === "compatible" && pageIsAlreadyDark()) {
      removeStyle();
      return;
    }

    const h = Number(cfg.hue || 265).toFixed(0);
    const hLink = ((Number(cfg.hue || 265) + 28) % 360).toFixed(0);
    const shouldDarken = Boolean(cfg.isDarkTheme && cfg.darken);
    let css = "";
    if (shouldDarken) {
      css = ":root { color-scheme: dark !important; --hilal-ab-bg: oklch(0.195 0.022 " + h + "); --hilal-ab-box: oklch(0.242 0.028 " + h + "); --hilal-ab-fg: oklch(0.915 0.016 " + h + "); --hilal-ab-link: oklch(0.810 0.095 " + hLink + "); --hilal-ab-line: oklch(0.330 0.030 " + h + "); }" +
        "html, body { background-color: var(--hilal-ab-bg) !important; color: var(--hilal-ab-fg) !important; }" +
        "header, nav, aside, table, pre, code, blockquote, [class*='card'], [class*='infobox'] { background-color: var(--hilal-ab-box) !important; border-color: var(--hilal-ab-line) !important; color: var(--hilal-ab-fg) !important; }" +
        "p, li, td, th, dd, dt, span { color: var(--hilal-ab-fg); }" +
        "a, a * { color: var(--hilal-ab-link) !important; }";
    } else {
      css = ":root { --hilal-ab-bg: oklch(0.972 0.018 " + h + "); --hilal-ab-box: oklch(0.934 0.028 " + h + "); --hilal-ab-fg: oklch(0.230 0.028 " + h + "); --hilal-ab-link: oklch(0.420 0.115 " + hLink + "); }" +
        "html, body { background-color: var(--hilal-ab-bg) !important; color: var(--hilal-ab-fg) !important; }" +
        "a, a * { color: var(--hilal-ab-link) !important; }";
    }

    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement("style");
      el.id = id;
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.textContent !== css) el.textContent = css;
  })();`;
}

async function applyAutoBoost(config) {
  latestAutoBoost = config || latestAutoBoost;
  if (registeredAutoBoost) {
    await registeredAutoBoost.unregister().catch(() => {});
    registeredAutoBoost = null;
  }
  const scriptCode = buildAutoBoostScript(latestAutoBoost);
  if (latestAutoBoost.mode !== "off") {
    try {
      registeredAutoBoost = await browser.contentScripts.register({
        matches: ["http://*/*", "https://*/*"],
        runAt: "document_idle",
        allFrames: false,
        js: [{ code: scriptCode }],
      });
    } catch (e) {
      console.error("Hilal live: autoBoost script registration failed", e);
    }
  }
  try {
    const tabs = await browser.tabs.query({});
    for (const tab of tabs) {
      if (!tab.id || !tab.url || !/^https?:\/\//i.test(tab.url)) continue;
      await browser.tabs.executeScript(tab.id, {
        code: scriptCode,
        runAt: "document_idle",
      }).catch(() => {});
    }
  } catch (_) {}
}

function buildThemeColorExtractorScript() {
  return `(function() {
    function toHex(str) {
      if (!str) return null;
      const trimmed = str.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
      if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
        return ("#" + trimmed[1] + trimmed[1] + trimmed[2] + trimmed[2] + trimmed[3] + trimmed[3]).toUpperCase();
      }
      const m = /rgba?\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)(?:\\s*,\\s*([\\d.]+))?/.exec(trimmed);
      if (!m) return null;
      if (m[4] !== undefined && parseFloat(m[4]) < 0.25) return null;
      const r = Math.min(255, parseInt(m[1], 10));
      const g = Math.min(255, parseInt(m[2], 10));
      const b = Math.min(255, parseInt(m[3], 10));
      return "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("").toUpperCase();
    }

    function isColorful(hex) {
      if (!hex || hex.length !== 7) return false;
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      return (max - min) >= 24;
    }

    function extract() {
      const metas = Array.from(document.querySelectorAll('meta[name="theme-color"]'));
      for (const meta of metas) {
        const media = meta.getAttribute("media");
        if (media && !window.matchMedia(media).matches) continue;
        const hex = toHex(meta.getAttribute("content"));
        if (hex && isColorful(hex)) return hex;
      }
      const candidates = [
        document.querySelector("header"),
        document.querySelector("nav"),
        document.querySelector("a[href]"),
        document.querySelector("button"),
      ];
      for (const el of candidates) {
        if (!el) continue;
        const st = getComputedStyle(el);
        const bgHex = toHex(st.backgroundColor);
        if (bgHex && isColorful(bgHex)) return bgHex;
        const fgHex = toHex(st.color);
        if (fgHex && isColorful(fgHex)) return fgHex;
      }
      return null;
    }

    const detected = extract();
    browser.runtime.sendMessage({
      type: "hilalSiteThemeColor",
      url: location.href,
      host: (location.hostname || "").toLowerCase().replace(/^www\\./, ""),
      color: detected || "",
    }).catch(() => {});
  })();`;
}

async function ensureThemeExtractor() {
  if (registeredThemeExtractor) return;
  try {
    registeredThemeExtractor = await browser.contentScripts.register({
      matches: ["http://*/*", "https://*/*"],
      runAt: "document_idle",
      allFrames: false,
      js: [{ code: buildThemeColorExtractorScript() }],
    });
  } catch (e) {
    console.error("Hilal live: theme color extractor registration failed", e);
  }
}

function buildZapperScript(msg) {
  const payload = JSON.stringify({
    host: msg.host || "",
    boostId: msg.boostId || "",
    hintText: msg.hintText || "Tap elements to Zap them",
    countTemplate: msg.countTemplate || "%d zapped",
    undoText: msg.undoText || "Undo",
    unzapAllText: msg.unzapAllText || "Unzap all",
    doneText: msg.doneText || "Done",
    initialCount: Number(msg.initialCount || 0),
    dissolve: msg.dissolve !== false,
  });

  return `(function() {
    const cfg = ${payload};
    const existing = document.getElementById("__hilal_zapper_bar__");
    if (existing) existing.remove();

    function cssEscapeIdent(str) {
      return (window.CSS && CSS.escape) ? CSS.escape(str) : str.replace(/[^a-zA-Z0-9_-]/g, "\\\\$&");
    }

    function computeSelector(el) {
      if (!el || el.nodeType !== 1) return null;
      if (el.id && !/^\\d/.test(el.id) && el.id.length < 64) {
        return "#" + cssEscapeIdent(el.id);
      }
      const parts = [];
      let cur = el;
      let depth = 0;
      while (cur && cur.nodeType === 1 && cur !== document.body && cur !== document.documentElement && depth < 5) {
        let seg = cur.tagName.toLowerCase();
        if (cur.id && !/^\\d/.test(cur.id) && cur.id.length < 64) {
          parts.unshift("#" + cssEscapeIdent(cur.id));
          break;
        }
        const classes = Array.from(cur.classList || [])
          .filter(c => c && c.length < 40 && !/^(active|open|show|visible|selected|hover|focus)$/i.test(c))
          .slice(0, 2);
        if (classes.length > 0) {
          seg += "." + classes.map(cssEscapeIdent).join(".");
        }
        const parent = cur.parentElement;
        if (parent) {
          const sameTag = Array.from(parent.children).filter(sib => sib.tagName === cur.tagName);
          if (sameTag.length > 1) {
            seg += ":nth-of-type(" + (sameTag.indexOf(cur) + 1) + ")";
          }
        }
        parts.unshift(seg);
        if (document.querySelectorAll(parts.join(" > ")).length === 1) break;
        cur = parent;
        depth++;
      }
      return parts.join(" > ");
    }

    let totalCount = cfg.initialCount;
    const sessionStack = [];

    const bar = document.createElement("div");
    bar.id = "__hilal_zapper_bar__";
    bar.style.cssText = "position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:2147483647;" +
      "max-width:94vw;background:rgba(20,18,26,0.94);color:#fff;padding:8px 12px 8px 16px;border-radius:999px;" +
      "font:600 13px/1.3 system-ui,-apple-system,sans-serif;display:flex;align-items:center;gap:8px;flex-wrap:wrap;" +
      "box-shadow:0 10px 32px rgba(0,0,0,0.42);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,0.18);";

    const label = document.createElement("span");
    label.style.cssText = "margin-right:4px;white-space:nowrap;";

    const btnCss = "all:unset;cursor:pointer;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,0.14);font-weight:600;white-space:nowrap;";
    const primaryBtnCss = "all:unset;cursor:pointer;padding:6px 14px;border-radius:999px;background:#D0BCFF;color:#381E72;font-weight:700;white-space:nowrap;";

    const undoBtn = document.createElement("button");
    undoBtn.textContent = cfg.undoText;
    undoBtn.style.cssText = btnCss;

    const unzapAllBtn = document.createElement("button");
    unzapAllBtn.textContent = cfg.unzapAllText;
    unzapAllBtn.style.cssText = btnCss;

    const doneBtn = document.createElement("button");
    doneBtn.textContent = cfg.doneText;
    doneBtn.style.cssText = primaryBtnCss;

    function updateUi() {
      label.textContent = totalCount > 0 ? cfg.countTemplate.replace("%d", String(totalCount)).replace("%1$d", String(totalCount)) : cfg.hintText;
      undoBtn.style.display = sessionStack.length > 0 ? "inline-block" : "none";
      unzapAllBtn.style.display = totalCount > 0 ? "inline-block" : "none";
    }
    updateUi();

    bar.appendChild(label);
    bar.appendChild(undoBtn);
    bar.appendChild(unzapAllBtn);
    bar.appendChild(doneBtn);
    document.documentElement.appendChild(bar);

    function cleanup() {
      document.removeEventListener("click", onClickCapture, true);
      bar.remove();
    }

    undoBtn.addEventListener("click", function(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      const last = sessionStack.pop();
      if (!last) return;
      totalCount = Math.max(0, totalCount - 1);
      last.el.style.removeProperty("display");
      last.el.style.removeProperty("opacity");
      last.el.style.removeProperty("transform");
      last.el.style.removeProperty("filter");
      last.el.style.removeProperty("transition");
      updateUi();
      browser.runtime.sendMessage({
        type: "hilalElementUnzapped",
        host: cfg.host,
        boostId: cfg.boostId,
        selector: last.selector,
      }).catch(() => {});
    }, true);

    unzapAllBtn.addEventListener("click", function(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      while (sessionStack.length > 0) {
        const item = sessionStack.pop();
        item.el.style.removeProperty("display");
        item.el.style.removeProperty("opacity");
        item.el.style.removeProperty("transform");
        item.el.style.removeProperty("filter");
        item.el.style.removeProperty("transition");
      }
      totalCount = 0;
      updateUi();
      browser.runtime.sendMessage({
        type: "hilalAllElementsUnzapped",
        host: cfg.host,
        boostId: cfg.boostId,
      }).catch(() => {});
    }, true);

    doneBtn.addEventListener("click", function(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      cleanup();
    }, true);

    function onClickCapture(ev) {
      if (bar.contains(ev.target)) return;
      ev.preventDefault();
      ev.stopPropagation();
      ev.stopImmediatePropagation();
      const target = ev.target;
      if (!target || target === document.body || target === document.documentElement) {
        return;
      }
      const selector = computeSelector(target);
      if (!selector) return;

      sessionStack.push({ el: target, selector: selector });
      totalCount += 1;
      updateUi();

      const hideNow = () => {
        target.style.setProperty("display", "none", "important");
      };

      if (cfg.dissolve) {
        target.style.setProperty("transition", "transform 220ms cubic-bezier(0.2, 0, 0, 1), opacity 220ms ease, filter 220ms ease", "important");
        target.style.setProperty("transform", "scale(0.92)", "important");
        target.style.setProperty("filter", "blur(6px)", "important");
        target.style.setProperty("opacity", "0", "important");
        setTimeout(hideNow, 220);
      } else {
        hideNow();
      }

      browser.runtime.sendMessage({
        type: "hilalElementZapped",
        host: cfg.host,
        boostId: cfg.boostId,
        selector: selector,
      }).catch(() => {});
    }

    document.addEventListener("click", onClickCapture, true);
  })();`;
}

function buildFocusPickerScript(msg) {
  const payload = JSON.stringify({
    host: msg.host || "",
    boostId: msg.boostId || "",
    hintText: msg.hintText || "Tap the article or section to focus on",
    autoText: msg.autoText || "Focus article",
    cancelText: msg.cancelText || "Cancel",
  });

  return `(function() {
    const cfg = ${payload};
    const existing = document.getElementById("__hilal_zapper_bar__");
    if (existing) existing.remove();

    function cssEscapeIdent(str) {
      return (window.CSS && CSS.escape) ? CSS.escape(str) : str.replace(/[^a-zA-Z0-9_-]/g, "\\\\$&");
    }

    function computeSelector(el) {
      if (!el || el.nodeType !== 1) return null;
      if (el.id && !/^\\d/.test(el.id) && el.id.length < 64) {
        return "#" + cssEscapeIdent(el.id);
      }
      const tag = el.tagName.toLowerCase();
      if (tag === "article" || tag === "main") return tag;
      const role = el.getAttribute("role");
      if (role === "main") return '[role="main"]';
      const classes = Array.from(el.classList || []).filter(c => c && c.length < 40).slice(0, 2);
      if (classes.length > 0) return tag + "." + classes.map(cssEscapeIdent).join(".");
      return tag;
    }

    function findBestArticleSelector() {
      const candidates = ["#mw-content-text", "article", '[role="main"]', "main", ".post-content", ".article-body", "#content"];
      for (const sel of candidates) {
        const el = document.querySelector(sel);
        if (el && (el.textContent || "").trim().length > 120) return sel;
      }
      return "main, article";
    }

    const bar = document.createElement("div");
    bar.id = "__hilal_zapper_bar__";
    bar.style.cssText = "position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:2147483647;" +
      "max-width:94vw;background:rgba(20,18,26,0.94);color:#fff;padding:8px 12px 8px 16px;border-radius:999px;" +
      "font:600 13px/1.3 system-ui,-apple-system,sans-serif;display:flex;align-items:center;gap:8px;flex-wrap:wrap;" +
      "box-shadow:0 10px 32px rgba(0,0,0,0.42);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,0.18);";

    const label = document.createElement("span");
    label.textContent = cfg.hintText;

    const autoBtn = document.createElement("button");
    autoBtn.textContent = cfg.autoText;
    autoBtn.style.cssText = "all:unset;cursor:pointer;padding:6px 14px;border-radius:999px;background:#D0BCFF;color:#381E72;font-weight:700;";

    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = cfg.cancelText;
    cancelBtn.style.cssText = "all:unset;cursor:pointer;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,0.14);font-weight:600;";

    bar.appendChild(label);
    bar.appendChild(autoBtn);
    bar.appendChild(cancelBtn);
    document.documentElement.appendChild(bar);

    function cleanup() {
      document.removeEventListener("click", onClickCapture, true);
      bar.remove();
    }

    function commitSelector(selector) {
      cleanup();
      if (!selector) return;
      browser.runtime.sendMessage({
        type: "hilalElementFocused",
        host: cfg.host,
        boostId: cfg.boostId,
        selector: selector,
      }).catch(() => {});
    }

    autoBtn.addEventListener("click", function(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      commitSelector(findBestArticleSelector());
    }, true);

    cancelBtn.addEventListener("click", function(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      cleanup();
    }, true);

    function onClickCapture(ev) {
      if (bar.contains(ev.target)) return;
      ev.preventDefault();
      ev.stopPropagation();
      ev.stopImmediatePropagation();
      let target = ev.target;
      while (target && target !== document.body && (target.textContent || "").trim().length < 80 && target.parentElement && target.parentElement !== document.body) {
        target = target.parentElement;
      }
      if (!target || target === document.documentElement) {
        cleanup();
        return;
      }
      commitSelector(computeSelector(target));
    }

    document.addEventListener("click", onClickCapture, true);
  })();`;
}

async function runInActiveTab(code) {
  try {
    const tabs = await browser.tabs.query({ active: true });
    const targetTab = tabs.find(t => t.url && /^https?:\/\//i.test(t.url)) || tabs[0];
    if (!targetTab || !targetTab.id) return;
    await browser.tabs.executeScript(targetTab.id, {
      code,
      runAt: "document_idle",
    });
  } catch (e) {
    console.error("Hilal live: active tab script failed", e);
  }
}

browser.runtime.onMessage.addListener(msg => {
  if (!msg || !activePort) return;
  if (msg.type === "hilalElementZapped") {
    activePort.postMessage({
      type: "elementZapped",
      host: msg.host,
      boostId: msg.boostId || "",
      selector: msg.selector,
    });
  } else if (msg.type === "hilalElementUnzapped") {
    activePort.postMessage({
      type: "elementUnzapped",
      host: msg.host,
      boostId: msg.boostId || "",
      selector: msg.selector,
    });
  } else if (msg.type === "hilalAllElementsUnzapped") {
    activePort.postMessage({
      type: "allElementsUnzapped",
      host: msg.host,
      boostId: msg.boostId || "",
    });
  } else if (msg.type === "hilalElementFocused") {
    activePort.postMessage({
      type: "elementFocused",
      host: msg.host,
      boostId: msg.boostId || "",
      selector: msg.selector,
    });
  } else if (msg.type === "hilalSiteThemeColor") {
    activePort.postMessage({
      type: "siteThemeColor",
      url: msg.url || "",
      host: msg.host || "",
      color: msg.color || "",
    });
  }
});

ensureThemeExtractor();

let retryDelay = 1000;

function connect() {
  const port = browser.runtime.connectNative("hilal");
  activePort = port;
  port.onMessage.addListener(message => {
    retryDelay = 1000;
    if (!message) return;
    if (message.type === "siteFixes") {
      queue = queue.then(() => applyFixes(message.fixes));
    } else if (message.type === "boosts") {
      queue = queue.then(() => applyBoosts(message.boosts));
    } else if (message.type === "autoBoost") {
      queue = queue.then(() => applyAutoBoost(message.config));
    } else if (message.type === "startZapper") {
      runInActiveTab(buildZapperScript(message));
    } else if (message.type === "startFocusPicker") {
      runInActiveTab(buildFocusPickerScript(message));
    }
  });
  port.onDisconnect.addListener(() => {
    if (activePort === port) activePort = null;
    setTimeout(connect, retryDelay);
    retryDelay = Math.min(retryDelay * 2, 60000);
  });
}

connect();
