/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

"use strict";

let registeredFixes = [];
let registeredBoosts = [];
let activePort = null;
let queue = Promise.resolve();

function buildStyleSyncScript(cssText) {
  const serialized = JSON.stringify(cssText || "");
  return `(function() {
    const css = ${serialized};
    const id = "__hilal_boost_style__";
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
          js: [{ code: buildStyleSyncScript(boost.css) }],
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
      const matched = list.find(b => hostMatchesBoost(tabHost, b.host));
      const css = matched ? matched.css : "";
      await browser.tabs.executeScript(tab.id, {
        code: buildStyleSyncScript(css),
        runAt: "document_idle",
      }).catch(() => {});
    }
  } catch (e) {
    console.error("Hilal live: active tab boost sync failed", e);
  }
}

function buildZapperScript(host, hintText, cancelText) {
  const hostJson = JSON.stringify(host);
  const hintJson = JSON.stringify(hintText);
  const cancelJson = JSON.stringify(cancelText);
  return `(function() {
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

    const bar = document.createElement("div");
    bar.id = "__hilal_zapper_bar__";
    bar.style.cssText = "position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:2147483647;" +
      "background:rgba(18,18,22,0.92);color:#fff;padding:10px 16px;border-radius:999px;" +
      "font:600 13px/1.3 system-ui,-apple-system,sans-serif;display:flex;align-items:center;gap:12px;" +
      "box-shadow:0 8px 28px rgba(0,0,0,0.38);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,0.16);";

    const label = document.createElement("span");
    label.textContent = ${hintJson};
    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = ${cancelJson};
    cancelBtn.style.cssText = "all:unset;cursor:pointer;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,0.16);font-weight:600;";

    bar.appendChild(label);
    bar.appendChild(cancelBtn);
    document.documentElement.appendChild(bar);

    function cleanup() {
      document.removeEventListener("click", onClickCapture, true);
      bar.remove();
    }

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
      if (target === document.body || target === document.documentElement) {
        cleanup();
        return;
      }
      const selector = computeSelector(target);
      cleanup();
      if (selector) {
        target.style.setProperty("display", "none", "important");
        browser.runtime.sendMessage({
          type: "hilalElementZapped",
          host: ${hostJson},
          selector: selector
        }).catch(() => {});
      }
    }

    document.addEventListener("click", onClickCapture, true);
  })();`;
}

async function startZapper(msg) {
  try {
    const tabs = await browser.tabs.query({ active: true });
    const targetTab = tabs.find(t => t.url && /^https?:\/\//i.test(t.url)) || tabs[0];
    if (!targetTab || !targetTab.id) return;
    await browser.tabs.executeScript(targetTab.id, {
      code: buildZapperScript(
        msg.host || "",
        msg.hintText || "Tap any element to hide it",
        msg.cancelText || "Cancel"
      ),
      runAt: "document_idle",
    });
  } catch (e) {
    console.error("Hilal live: element zapper failed to start", e);
  }
}

browser.runtime.onMessage.addListener(msg => {
  if (msg && msg.type === "hilalElementZapped" && activePort) {
    activePort.postMessage({
      type: "elementZapped",
      host: msg.host,
      selector: msg.selector,
    });
  }
});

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
    } else if (message.type === "startZapper") {
      startZapper(message);
    }
  });
  port.onDisconnect.addListener(() => {
    if (activePort === port) activePort = null;
    setTimeout(connect, retryDelay);
    retryDelay = Math.min(retryDelay * 2, 60000);
  });
}

connect();
