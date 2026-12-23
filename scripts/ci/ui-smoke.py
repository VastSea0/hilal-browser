#!/usr/bin/env python3
"""Launch a packaged Hilal build and check the browser chrome through Marionette.

Runs on Linux, macOS and Windows with only the Python standard library, so CI
can test release packages on real runners without a Firefox source tree.

    python3 scripts/ci/ui-smoke.py --binary path/to/hilal --out ui-smoke

Writes screenshots, report.json and summary.md into --out. Exits non-zero when
a check fails.
"""

import argparse
import base64
import json
import os
import platform
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import time
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")


class MarionetteError(Exception):
    pass


class Marionette:
    def __init__(self, port, timeout=90, poll_interval=0.5):
        deadline = time.time() + timeout
        last_error = None
        while time.time() < deadline:
            try:
                self.sock = socket.create_connection(("127.0.0.1", port), timeout=10)
                break
            except OSError as e:
                last_error = e
                time.sleep(poll_interval)
        else:
            raise MarionetteError(f"could not connect to Marionette: {last_error}")
        self.sock.settimeout(120)
        self.buf = b""
        self.msg_id = 0
        self._read()  # server hello

    def _read(self):
        while b":" not in self.buf:
            self._recv()
        length, self.buf = self.buf.split(b":", 1)
        length = int(length)
        while len(self.buf) < length:
            self._recv()
        data, self.buf = self.buf[:length], self.buf[length:]
        return json.loads(data)

    def _recv(self):
        chunk = self.sock.recv(1 << 20)
        if not chunk:
            raise MarionetteError("Marionette connection closed")
        self.buf += chunk

    def send(self, name, params=None):
        self.msg_id += 1
        data = json.dumps([0, self.msg_id, name, params or {}]).encode()
        self.sock.sendall(str(len(data)).encode() + b":" + data)
        while True:
            msg = self._read()
            if msg[0] == 1 and msg[1] == self.msg_id:
                break
        _, _, error, result = msg
        if error:
            raise MarionetteError(f"{name}: {error.get('error')}: {error.get('message')}")
        return result

    def script(self, source, args=None, asynchronous=False):
        command = "WebDriver:ExecuteAsyncScript" if asynchronous else "WebDriver:ExecuteScript"
        result = self.send(command, {"script": source, "args": args or []})
        return result.get("value") if isinstance(result, dict) else result

    def context(self, name):
        self.send("Marionette:SetContext", {"value": name})

    def screenshot(self, path):
        result = self.send("WebDriver:TakeScreenshot", {"full": False, "hash": False})
        Path(path).write_bytes(base64.b64decode(result["value"]))


USER_PREFS = {
    "browser.shell.checkDefaultBrowser": False,
    "browser.startup.homepage_override.mstone": "ignore",
    "browser.aboutwelcome.enabled": False,
    "datareporting.policy.dataSubmissionEnabled": False,
    "app.update.disabledForTesting": True,
    "browser.sessionstore.resume_from_crash": False,
    "toolkit.startup.max_resumed_crashes": -1,
    "dom.disable_open_during_load": False,
}

# Collects the state of the Hilal shell; runs in the chrome window.
STATE_JS = r"""
const doc = document;
const rect = el => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  return {
    x: Math.round(r.x), y: Math.round(r.y),
    w: Math.round(r.width), h: Math.round(r.height),
    display: cs.display, visibility: cs.visibility,
  };
};
const buttons = {};
for (const cls of ["titlebar-min", "titlebar-max", "titlebar-restore", "titlebar-close"]) {
  const el = doc.querySelector("#hilal-traffic-lights-spacer ." + cls) ||
             doc.querySelector("#hilal-welcome-overlay ." + cls);
  buttons[cls] = rect(el);
}
const root = doc.documentElement;
return {
  platform: AppConstants.platform,
  version: AppConstants.MOZ_APP_VERSION_DISPLAY,
  customtitlebar: root.hasAttribute("customtitlebar"),
  sizemode: root.getAttribute("sizemode"),
  tabMode: root.getAttribute("data-tab-mode"),
  window: { w: window.innerWidth, h: window.innerHeight },
  shell: !!window.gHilalShell,
  shellErrors: window.gHilalShell?.startupErrors || [],
  headerShell: rect(doc.getElementById("hilal-header-shell")),
  // Firefox's own chrome; with the shell running neither may take up room.
  nativeNavBar: rect(doc.getElementById("nav-bar")),
  nativeSidebar: rect(doc.querySelector("sidebar-main")),
  locale: Services.locale.appLocaleAsBCP47,
  topbar: rect(doc.getElementById("hilal-topbar")),
  urlbar: rect(doc.querySelector("#hilal-header-shell input, #hilal-url-input")),
  welcome: !!doc.getElementById("hilal-welcome-overlay"),
  buttonBox: rect(doc.querySelector("#hilal-welcome-overlay .titlebar-buttonbox-container") ||
                  doc.querySelector("#hilal-traffic-lights-spacer .titlebar-buttonbox-container")),
  buttons,
  tabs: gBrowser.tabs.length,
  selectedURL: gBrowser.selectedBrowser.currentURI.spec,
};
"""

# Errors logged from chrome code since startup, Hilal files first.
ERRORS_JS = r"""
const out = [];
for (const m of Services.console.getMessageArray() || []) {
  let e;
  try { e = m.QueryInterface(Ci.nsIScriptError); } catch (_) { continue; }
  if (e.flags & Ci.nsIScriptError.warningFlag) continue;
  if (!e.sourceName || !/^(chrome|resource):/.test(e.sourceName)) continue;
  out.push({ source: e.sourceName, line: e.lineNumber, message: e.errorMessage });
}
return out;
"""


SHAPE_PIXELS_JS = r"""
const resolve = arguments[arguments.length - 1];
const [x, y, w, h] = arguments[0];
const wg = gBrowser.selectedBrowser.browsingContext.currentWindowGlobal;
wg.drawSnapshot(new DOMRect(x, y, w, h), 1, "rgb(255,0,255)").then(bitmap => {
  const canvas = document.createElementNS("http://www.w3.org/1999/xhtml", "canvas");
  canvas.width = Math.ceil(w);
  canvas.height = Math.ceil(h);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0);
  // Top middle is inside every cookie shape and above the digits; the
  // corner of the box is outside it.
  const inside = Array.from(ctx.getImageData(Math.round(w / 2), Math.round(h * 0.12), 1, 1).data);
  const corner = Array.from(ctx.getImageData(1, 1, 1, 1).data);
  resolve({ inside, corner });
}, e => resolve({ error: String(e) }));
"""

# Drives a tab list with synthesized keys. "setup" opens three background
# tabs and leaves keyboard focus on the second; "keys" moves focus, selects,
# closes and cleans up.
TAB_KEYS_JS = r"""
const resolve = arguments[arguments.length - 1];
const [listId, phase] = arguments;
const list = document.getElementById(listId);
const rows = () => [...list.children].filter(r => r._tab && !r.classList.contains('hilal-tab-leaving'));
const rowOf = tab => rows().find(r => r._tab == tab);
const on = tab => !!tab && document.activeElement == rowOf(tab);
const key = k => document.activeElement.dispatchEvent(
  new KeyboardEvent('keydown', {key: k, bubbles: true, cancelable: true}));
const wait = ms => new Promise(r => setTimeout(r, ms));
const size = el => { const q = el.getBoundingClientRect(); return [Math.round(q.width), Math.round(q.height)]; };
const horizontal = list.getAttribute('aria-orientation') == 'horizontal';
(async () => {
  const out = {};
  if (phase == 'setup') {
    const mgr = gHilalWorkspaces;
    window._smokeKeyOrig = gBrowser.selectedTab;
    window._smokeKeyTabs = [1, 2, 3].map(() => {
      const t = gBrowser.addTab('about:blank', {triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal()});
      if (mgr?._activeId) mgr._setTabWorkspace(t, mgr._activeId);
      return t;
    });
    gHilalShell.renderTabs();
    const [a, b] = window._smokeKeyTabs;
    const r = rows();
    out.tablist = list.getAttribute('role');
    out.rows = r.length;
    out.roles = r.every(x => x.getAttribute('role') == 'tab' && x.hasAttribute('aria-selected'));
    out.tabStops = r.filter(x => x.tabIndex == 0).length;
    out.selectedIsStop = rowOf(gBrowser.selectedTab)?.tabIndex == 0;
    out.named = r.every(x => !!document.getElementById(x.getAttribute('aria-labelledby'))?.textContent);
    rowOf(a)?.focus({focusVisible: true});
    key(horizontal ? 'ArrowRight' : 'ArrowDown');
    out.arrowNext = on(b);
    rowOf(b)?.focus({focusVisible: true});
    out.stopMoved = rowOf(b)?.tabIndex == 0 && rows().filter(x => x.tabIndex == 0).length == 1;
    await wait(300);
    const row = rowOf(b), cs = getComputedStyle(row);
    out.ring = row.matches(':focus-visible') && cs.outlineStyle == 'solid' && parseFloat(cs.outlineWidth) >= 2;
    const close = row.querySelector('.hilal-htab-close-btn, .hilal-tab-close-btn');
    out.closeOpacity = parseFloat(getComputedStyle(close).opacity);
    out.closeSize = size(close);
    const sound = row.querySelector('.hilal-htab-sound-btn');
    if (sound) {
      sound.style.display = 'inline-flex';
      out.soundSize = size(sound);
      sound.style.display = 'none';
    }
  } else {
    const [a, b, c] = window._smokeKeyTabs;
    rowOf(b)?.focus({focusVisible: true});
    key('Home');
    out.home = document.activeElement == rows()[0];
    key('End');
    out.end = on(c);
    key(horizontal ? 'ArrowLeft' : 'ArrowUp');
    out.back = on(b);
    // Moving the focused tab re-inserts its row; focus has to stay on it.
    gBrowser.moveTabTo(b, {tabIndex: gBrowser.tabs.length - 1});
    gHilalShell.scheduleRenderTabs();
    await wait(300);
    gHilalShell.renderTabs();
    out.moved = rows().at(-1)?._tab == b;
    out.survives = on(b);
    key('Enter');
    await wait(500);
    out.enterSelects = gBrowser.selectedTab == b;
    out.enterKeepsFocus = on(b);
    key('Delete');
    await wait(800);
    out.deleteCloses = !b.isConnected || !!b.closing;
    const active = document.activeElement;
    out.focusAfterDelete = list.contains(active) && active.getAttribute('role') == 'tab' && !!active._tab;
    gBrowser.selectedTab = window._smokeKeyOrig;
    for (const t of [a, c]) {
      if (t.isConnected) gBrowser.removeTab(t, {animate: false});
    }
    document.activeElement?.blur?.();
  }
  resolve(out);
})().catch(e => resolve({error: String(e)}));
"""

ADDONS_JS = r"""
const resolve = arguments[arguments.length - 1];
const { AddonManager } = ChromeUtils.importESModule("resource://gre/modules/AddonManager.sys.mjs");
AddonManager.getAllAddons().then(
  list => resolve(list.map(a => ({ id: a.id, version: a.version, type: a.type, active: a.isActive }))),
  e => resolve([{ id: "error", type: String(e), active: false }])
);
"""

POLICIES_JS = r"""
const active = Services.policies.getActivePolicies() || {};
const status = { 0: "inactive", 1: "active", 2: "failed" }[Services.policies.status] || String(Services.policies.status);
const key = Services.urlFormatter.formatURL("%GOOGLE_SAFEBROWSING_API_KEY%");
const { AddonSettings } = ChromeUtils.importESModule("resource://gre/modules/addons/AddonSettings.sys.mjs");
return {
  requireSigning: AddonSettings.REQUIRE_SIGNING,
  status,
  names: Object.keys(active),
  updateURL: active.AppUpdateURL ? String(active.AppUpdateURL.spec || active.AppUpdateURL) : null,
  updatesDisabled: !!active.DisableAppUpdate || !Services.policies.isAllowed("appUpdate"),
  safebrowsingKey: !!key && !key.includes("no-google-safebrowsing-api-key") && !key.startsWith("%"),
};
"""


# Runs in the new tab page: what it shows, then whether an inline script or
# a javascript: link can run there.
NEWTAB_CSP_JS = r"""
const imgs = [...document.querySelectorAll("#shortcuts img")];
const result = {
  csp: document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content || null,
  tiles: document.querySelectorAll("#shortcuts .tile:not(.tile-add)").length,
  icons: imgs.length,
  iconsLoaded: imgs.filter(i => i.complete && i.naturalWidth > 0).length,
  clock: document.getElementById("clock-hours")?.textContent + ":" + document.getElementById("clock-minutes")?.textContent,
  iconFont: document.fonts.check('24px "Material Symbols Outlined"'),
  titleBefore: document.title,
};
const link = document.createElement("a");
link.href = 'javascript:document.title="javascript: link ran";void 0';
document.body.append(link);
link.click();
link.remove();
const script = document.createElement("script");
script.textContent = 'document.title = "inline script ran"';
document.body.append(script);
script.remove();
return result;
"""


# Builds the style sheet of a hostile shared boost and lets Firefox's CSS
# parser say whether any rule in it would load a resource.
SHARED_BOOST_JS = r"""
const { gHilalBoostsManager: mgr } = ChromeUtils.importESModule(
  "resource:///modules/hilal/boosts/HilalBoostsManager.sys.mjs");
const { nsHilalBoostStyles } = ChromeUtils.importESModule(
  "resource:///modules/hilal/boosts/HilalBoostStyles.sys.mjs");
const leak = "http://127.0.0.1:9/";
const payload = {
  customCSS: `input[value^='a']{background:\\75 rl(${leak}a)} @\\69mport '${leak}b.css';`,
  zapSelectors: [`@import '${leak}c.css';a`, `x{} input{border-image:url(${leak}d) 1} y`, "div.ad\\:banner"],
  focusSelectors: [`z) {} input{mask-image:url(${leak}e)} :is(q`, "#\\31 main"],
};
const css = data => decodeURIComponent(
  new nsHilalBoostStyles().getStyleForBoost(data, "smoke.example").uri.spec.split(",").slice(1).join(","));
const loads = text => {
  if (/@import/i.test(text)) return true;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(text);
  const all = [];
  const walk = rules => { for (const r of rules) { all.push(r.cssText); if (r.cssRules) walk(r.cssRules); } };
  walk(sheet.cssRules);
  return all.some(t => /url\(|image\(|image-set\(/i.test(t));
};
const raw = { ...mgr.getEmptyBoostEntry().boostData, ...payload };
const data = mgr.boostDataFromShared(payload, "smoke");
return {
  rawLoads: loads(css(raw)),
  loads: loads(css(data)),
  kept: data.zapSelectors.join() == "div.ad\\:banner" && data.focusSelectors.join() == "#\\31 main",
  zap: data.zapSelectors, focus: data.focusSelectors, customCSS: data.customCSS,
};
"""


# Sends the Boosts parent actor of the selected tab the messages a
# compromised content process could send about another site.
FORGED_BOOST_MESSAGES_JS = r"""
const resolve = arguments[arguments.length - 1];
(async () => {
  const { gHilalBoostsManager: mgr } = ChromeUtils.importESModule(
    "resource:///modules/hilal/boosts/HilalBoostsManager.sys.mjs");
  const other = mgr.createNewBoost("forged.example");
  other.boostEntry.boostData.changeWasMade = true;
  mgr.saveBoostToStore(other);
  mgr.makeBoostActiveForDomain("forged.example", other.id);
  const actor = gBrowser.selectedBrowser.browsingContext.currentWindowGlobal.getActor("HilalBoosts");
  const leaked = await actor.receiveMessage({ name: "HilalBoost:GetBoostForDomain", data: "forged.example" });
  await actor.receiveMessage({ name: "HilalBoost:ZapSelector", data: {
    action: "add", domain: "forged.example", mode: "zap", selector: "div.forged" } });
  const injected = mgr.loadActiveBoostFromStore("forged.example").boostEntry.boostData.zapSelectors.includes("div.forged");
  mgr.deleteBoost(other);
  return { leaked: !!leaked, injected };
})().then(resolve, e => resolve({ error: String(e) }));
"""


# Opens the Boost editor from the address bar on the selected (unboosted)
# site, measures the window and picks a color on its wheel.
BOOST_EDITOR_JS = r"""
const resolve = arguments[arguments.length - 1];
(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // With no Boosts for the site, the button opens the editor directly.
  document.getElementById("hilal-boosts-menu")?.remove();
  document.getElementById("hilal-url-boost-btn").click();
  let ed = null;
  for (let i = 0; i < 60 && !ed?.boostEditor?.codeEditorReady; i++) {
    await wait(250);
    ed = Services.wm.getMostRecentWindow("Hilal:BoostEditor");
  }
  if (!ed) {
    return { error: "no editor" };
  }
  await wait(800);
  window._smokeBoostEditor = ed;
  const d = ed.document;
  const content = d.getElementById("hilal-boost-filter-wrapper");
  const tools = d.querySelector(".hb-tiles").getBoundingClientRect();
  const share = d.getElementById("hilal-boost-share").getBoundingClientRect();
  const { availTop, availHeight } = ed.screen;
  const result = {
    size: [ed.outerWidth, ed.outerHeight],
    inner: [ed.innerWidth, ed.innerHeight],
    top: ed.screenY,
    screen: [availTop, availHeight],
    onScreen: ed.screenY >= availTop && ed.screenY + ed.outerHeight <= availTop + availHeight,
    scrolls: content.scrollHeight > content.clientHeight + 1,
    toolsShown: tools.bottom <= ed.innerHeight && share.bottom <= ed.innerHeight,
    site: d.getElementById("hilal-boost-site").textContent,
    before: gBrowser.selectedBrowser.browsingContext.hilalBoostsData,
  };
  const wheel = d.querySelector(".hilal-boost-color-picker-gradient");
  const box = wheel.getBoundingClientRect();
  const at = { bubbles: true, button: 0, view: ed,
    clientX: box.left + box.width * 0.8, clientY: box.top + box.height * 0.35 };
  for (const type of ["mousedown", "mouseup", "click"]) {
    wheel.dispatchEvent(new ed.MouseEvent(type, at));
  }
  for (let i = 0; i < 20 && !gBrowser.selectedBrowser.browsingContext.hilalBoostsData; i++) {
    await wait(250);
  }
  result.after = gBrowser.selectedBrowser.browsingContext.hilalBoostsData;
  result.colorOn = d.getElementById("hilal-boost-disable").checked;
  d.getElementById("hilal-boost-controls").click();
  await wait(500);
  result.withSliders = ed.outerHeight;
  return result;
})().then(resolve, e => resolve({ error: String(e) }));
"""

# Deletes the Boost the editor check made, which closes the editor.
BOOST_EDITOR_CLEANUP_JS = r"""
const resolve = arguments[arguments.length - 1];
(async () => {
  const ed = window._smokeBoostEditor;
  delete window._smokeBoostEditor;
  ed.document.getElementById("cmd_hilalBoostDelete").doCommand();
  const bc = gBrowser.selectedBrowser.browsingContext;
  for (let i = 0; i < 20 && (!ed.closed || bc.hilalBoostsData); i++) {
    await new Promise(r => setTimeout(r, 250));
  }
  return { closed: ed.closed, boosted: bc.hilalBoostsData };
})().then(resolve, e => resolve({ error: String(e) }));
"""

# Asks Google's Safe Browsing API for its threat lists with the key built into
# the browser. The response is 200 only when Google accepts the key. The key
# itself is never returned, so it does not end up in the report.
SAFEBROWSING_API_JS = r"""
const resolve = arguments[arguments.length - 1];
const key = Services.urlFormatter.formatURL("%GOOGLE_SAFEBROWSING_API_KEY%");
fetch("https://safebrowsing.googleapis.com/v4/threatLists?key=" + encodeURIComponent(key))
  .then(async r => {
    let lists = 0, error = null;
    try {
      const body = await r.json();
      lists = (body.threatLists || []).length;
      error = body.error ? body.error.status || body.error.message : null;
    } catch (_) {}
    resolve({ status: r.status, lists, error });
  })
  .catch(e => resolve({ status: 0, lists: 0, error: String(e) }));
"""


# Runs the Arc import end to end on a made-up StorableSidebar.json: bookmarks
# under an "Arc" toolbar folder, a workspace per Space, Favorites as pinned
# tabs and folders as tab groups. Everything it makes is removed again.
ARC_IMPORT_JS = r"""
const resolve = arguments[arguments.length - 1];
(async () => {
  const { MigrationUtils } = ChromeUtils.importESModule("resource:///modules/MigrationUtils.sys.mjs");
  const HilalArcSidebar = ChromeUtils.importESModule("resource:///modules/HilalArcSidebar.sys.mjs");
  const { PlacesUtils } = ChromeUtils.importESModule("resource://gre/modules/PlacesUtils.sys.mjs");
  const mgr = gHilalWorkspaces;
  const root = PathUtils.join(PathUtils.tempDir, "hilal-arc-smoke-" + Date.now());
  const userData = PathUtils.join(root, "Arc", "User Data");
  await IOUtils.makeDirectory(userData, { createAncestors: true });
  const tab = (id, url, title) => [id, { id, childrenIds: [], data: { tab: { savedURL: url, savedTitle: title } } }];
  await IOUtils.writeJSON(PathUtils.join(root, "Arc", "StorableSidebar.json"), { version: 1, sidebar: { containers: [
    { global: {} },
    { spaces: ["s1", { id: "s1", title: "Arc smoke", profile: { default: true },
        newContainerIDs: [{ unpinned: {} }, "un", { pinned: {} }, "pin"],
        customInfo: { iconType: { emoji_v2: "\u{1F680}" } } },
        "s2", { id: "s2", title: "Other Arc profile", profile: { custom: { _0: { directoryBasename: "Profile 1" } } },
          newContainerIDs: [{ pinned: {} }, "other"] }],
      topAppsContainerIDs: [{ default: true }, "fav"],
      items: [
        "pin", { id: "pin", childrenIds: ["t1", "f1"], data: { itemContainer: {} } },
        "other", { id: "other", childrenIds: ["other-tab"], data: { itemContainer: {} } },
        ...tab("other-tab", "https://example.com/other-profile", "Other profile"),
        "un", { id: "un", childrenIds: [], data: { itemContainer: {} } },
        ...tab("t1", "https://example.com/arc-one", "Arc one"),
        "f1", { id: "f1", title: "Arc folder", childrenIds: ["t2", "t3"], data: { list: {} } },
        ...tab("t2", "https://example.com/arc-two", "Arc two"),
        ...tab("t3", "https://example.com/arc-three", "Arc three"),
        "fav", { id: "fav", childrenIds: ["t4"], data: { itemContainer: {} } },
        ...tab("t4", "https://example.com/arc-fav", "Arc fav"),
      ] },
  ] } });

  const activeBefore = mgr._activeId;
  const tabsBefore = new Set(gBrowser.tabs);
  const result = { registered: MigrationUtils.migratorExists("arc") };
  const resource = await HilalArcSidebar.getArcSidebarResource(userData, "Default");
  result.secondProfileAvailable = !!(await HilalArcSidebar.getArcSidebarResource(userData, "Profile 1"));
  result.resource = !!resource;
  if (resource) {
    result.migrated = await new Promise(done => resource.migrate(done));
  }
  const ws = mgr._workspaces.find(w => w.name == "Arc smoke");
  const added = gBrowser.tabs.filter(t => !tabsBefore.has(t));
  const urls = t => t.linkedBrowser.currentURI.spec;
  result.onlySelectedProfile = !mgr._workspaces.some(w => w.name == "Other Arc profile")
    && !added.some(t => urls(t).includes("other-profile"));
  result.workspace = ws ? { emoji: ws.emoji, container: ws.containerId } : null;
  result.activeKept = mgr._activeId == activeBefore;
  result.spaceTabs = ws ? added.filter(t => mgr._getTabWorkspace(t) == ws.id).map(urls).sort() : [];
  result.spaceTabsInContainer = ws ? added.filter(t => mgr._getTabWorkspace(t) == ws.id).every(t => t.userContextId == ws.containerId) : false;
  result.spaceTabsHidden = ws ? added.filter(t => mgr._getTabWorkspace(t) == ws.id).every(t => t.hidden) : false;
  result.lazy = added.every(t => !t.linkedPanel);
  result.pinned = added.filter(t => t.pinned).map(urls);
  const group = added.find(t => t.group)?.group;
  result.group = group ? { label: group.label, tabs: group.tabs.map(urls).sort() } : null;
  const toolbar = await PlacesUtils.promiseBookmarksTree(PlacesUtils.bookmarks.toolbarGuid);
  const arcFolder = (toolbar.children || []).find(c => c.title == "Arc");
  result.bookmarks = arcFolder ? arcFolder.children.map(c => [c.title, (c.children || []).length]) : null;

  // A second import must not open the same tabs again.
  if (resource) {
    const again = await HilalArcSidebar.getArcSidebarResource(userData, "Default");
    const count = gBrowser.tabs.length;
    await new Promise(done => again.migrate(done));
    result.reimportAddsNoTabs = gBrowser.tabs.length == count;
    const retried = await PlacesUtils.promiseBookmarksTree(PlacesUtils.bookmarks.toolbarGuid);
    result.reimportKeepsBookmarks = JSON.stringify(toolbar.children) == JSON.stringify(retried.children);
  }
  window.hilalArcSmoke = { ws, tabsBefore, activeBefore, root };
  if (ws) {
    mgr.switchTo(ws.id);
    await new Promise(r => setTimeout(r, 1000));
  }
  return result;
})().then(resolve, e => resolve({ error: String(e), stack: e.stack }));
"""

ARC_CLEANUP_JS = r"""
const resolve = arguments[arguments.length - 1];
(async () => {
  const { PlacesUtils } = ChromeUtils.importESModule("resource://gre/modules/PlacesUtils.sys.mjs");
  const mgr = gHilalWorkspaces;
  const { ws, tabsBefore, activeBefore, root } = window.hilalArcSmoke || {};
  if (!tabsBefore) {
    return false;
  }
  mgr.switchTo(activeBefore);

  for (const t of gBrowser.tabs.filter(t => !tabsBefore.has(t))) {
    gBrowser.removeTab(t, { animate: false });
  }
  if (ws) {
    await mgr.remove(ws.id);
  }
  for (const c of (await PlacesUtils.promiseBookmarksTree(PlacesUtils.bookmarks.toolbarGuid)).children || []) {
    if (c.title == "Arc") {
      await PlacesUtils.bookmarks.remove(c.guid);
    }
  }
  await IOUtils.remove(root, { recursive: true });
  delete window.hilalArcSmoke;
  return !mgr._workspaces.some(w => w.name == "Arc smoke") && mgr._activeId == activeBefore
    && !gBrowser.selectedTab.hidden;
})().then(resolve, e => resolve(String(e)));
"""

# Turns workspaces off and on again from the pref the Settings switch writes.
# Off must hide the workspace bar, list every tab in the shell and ignore the
# workspace shortcuts; on must bring the split back.
WORKSPACES_TOGGLE_JS = r"""
const resolve = arguments[arguments.length - 1];
(async () => {
  const PREF = "hilal.workspaces.enabled";
  const mgr = gHilalWorkspaces;
  const wait = () => new Promise(r => setTimeout(r, 800));
  const bar = () => document.getElementById("hilal-workspaces-bar");
  const barShown = () => { const b = bar(); return !!b && !b.hidden && b.getBoundingClientRect().width > 0; };
  const listed = () => new Set(Array.from(document.querySelectorAll(
    "#hilal-tab-list > *, #hilal-horizontal-tab-list > *"))
    .filter(el => el._tab && !el.classList.contains("hilal-tab-leaving")).map(el => el._tab));
  const activeBefore = mgr._activeId;
  mgr.create("Toggle smoke", null, null);
  const ws = mgr._workspaces.find(w => w.name == "Toggle smoke");
  const other = gBrowser.addTrustedTab("about:blank", { inBackground: true });
  mgr._setTabWorkspace(other, ws.id);
  mgr.switchTo(activeBefore);
  await wait();
  const result = { barBefore: barShown(), hiddenBefore: other.hidden, listedBefore: listed().has(other) };
  Services.prefs.setBoolPref(PREF, false);
  await wait();
  result.barOff = barShown();
  result.hiddenOff = other.hidden;
  result.listedOff = listed().has(other);
  document.getElementById("key_hilalNextWorkspace")?.doCommand();
  await wait();
  result.shortcutIgnored = mgr._activeId == activeBefore;
  Services.prefs.setBoolPref(PREF, true);
  await wait();
  result.barOn = barShown();
  result.hiddenOn = other.hidden;
  result.listedOn = listed().has(other);
  gBrowser.removeTab(other, { animate: false });
  await mgr.remove(ws.id);
  mgr.switchTo(activeBefore);
  result.cleanedUp = !mgr._workspaces.some(w => w.name == "Toggle smoke") && mgr._activeId == activeBefore;
  return result;
})().then(resolve, e => {
  Services.prefs.setBoolPref("hilal.workspaces.enabled", true);
  resolve({ error: String(e), stack: e.stack });
});
"""

# Makes a tab group the way the tab context menu does and drives its header
# in the sidebar tab list: collapse, expand, the group editor and ungroup.
TAB_GROUPS_SETUP_JS = r"""
const resolve = arguments[arguments.length - 1];
(async () => {
  const wait = () => new Promise(r => setTimeout(r, 800));
  const page = t => "data:text/html," + encodeURIComponent(`<title>${t}</title>${t}`);
  const outside = gBrowser.selectedTab;
  const a = gBrowser.addTrustedTab(page("Group one"), { inBackground: true });
  const b = gBrowser.addTrustedTab(page("Group two"), { inBackground: true });
  const group = gBrowser.addTabGroup([a, b], { label: "Smoke group", color: "blue" });
  gBrowser.selectedTab = outside;
  window._hilalSmokeGroup = { a, b, group };
  await wait();
  const list = document.getElementById("hilal-tab-list");
  const rows = Array.from(list.children).filter(el => !el.classList.contains("hilal-tab-leaving"));
  const header = rows.find(el => el._group == group);
  return {
    header: !!header,
    label: header?.querySelector(".hilal-tab-group-label")?.textContent,
    order: header ? [rows[rows.indexOf(header) + 1]?._tab == a, rows[rows.indexOf(header) + 2]?._tab == b] : [],
    inGroup: rows.filter(el => el.classList.contains("in-group")).length,
    // Grouped rows hang off the group's rail, so their favicons sit further in.
    indented: rows.find(el => el._tab == a)?.querySelector(".hilal-tab-icon").getBoundingClientRect().left
      > rows.find(el => el._tab == outside)?.querySelector(".hilal-tab-icon").getBoundingClientRect().left,
    // A folder in the group's color, open while the group is.
    colored: !!header && getComputedStyle(header.querySelector(".hilal-tab-group-icon")).color != getComputedStyle(list).color,
    folder: header?.querySelector(".hilal-tab-group-icon")?.textContent,
  };
})().then(resolve, e => resolve({ error: String(e), stack: e.stack }));
"""

TAB_GROUPS_JS = r"""
const resolve = arguments[arguments.length - 1];
(async () => {
  const wait = () => new Promise(r => setTimeout(r, 800));
  const raf = () => new Promise(r => requestAnimationFrame(r));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { a, b, group } = window._hilalSmokeGroup;
  const list = document.getElementById("hilal-tab-list");
  const rows = () => Array.from(list.children).filter(el => !el.classList.contains("hilal-tab-leaving"));
  const header = () => rows().find(el => el._group == group);
  const listed = tab => rows().some(el => el._tab == tab);
  const result = {};
  header().click();
  await raf();
  await raf();
  result.collapseAnimated = reduced || list.querySelectorAll(".hilal-tab-leaving").length >= 2;
  await wait();
  result.collapsed = group.collapsed && !listed(a) && !listed(b)
    && header()?.querySelector(".hilal-tab-group-count")?.textContent == "2";
  header().click();
  await wait();
  result.expanded = !group.collapsed && listed(a) && listed(b);
  const panel = gBrowser.tabGroupMenu.querySelector("panel");
  const shown = new Promise(r => panel.addEventListener("popupshown", r, { once: true }));
  header().querySelector(".hilal-tab-group-more").click();
  await Promise.race([shown, wait()]);
  result.editor = panel.state == "open" && panel.anchorNode == header() && gBrowser.tabGroupMenu.activeGroup == group;
  panel.hidePopup();
  await wait();
  group.ungroupTabs();
  await raf();
  await raf();
  result.ungroupHeaderAnimated = reduced || list.querySelectorAll(".hilal-tab-group-header.hilal-tab-leaving").length >= 1;
  await wait();
  result.ungrouped = !header() && listed(a) && listed(b)
    && !rows().some(el => el.classList.contains("in-group"));
  gBrowser.removeTab(a, { animate: false });
  gBrowser.removeTab(b, { animate: false });
  delete window._hilalSmokeGroup;
  return result;
})().then(resolve, e => resolve({ error: String(e), stack: e.stack }));
"""

# The workspace dialog: its shape, its parts and its radio groups, which Tab
# reaches once each and the arrow keys move through.
WS_DIALOG_PARTS_JS = r"""
const resolve = arguments[arguments.length - 1];
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const mgr = gHilalWorkspaces;
  mgr._showCreateDialog();
  await sleep(300);
  const d = document.getElementById('hilal-ws-dialog');
  const key = (el, k, extra = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra }));
  const groups = [...d.querySelectorAll('[role=radiogroup]')];
  const result = {
    radius: getComputedStyle(d).borderTopLeftRadius,
    // A scrollbar on the dialog itself would paint over its round corners.
    scrollbarClipped: getComputedStyle(d).overflowY == 'hidden' && d.scrollHeight <= d.clientHeight
      && getComputedStyle(document.getElementById('hilal-ws-dialog-body')).overflowY == 'auto',
    nameFocused: document.activeElement?.id == 'hilal-ws-name-input',
    emoji: d.querySelectorAll('#hilal-ws-emoji-grid [role=radio]').length,
    colors: d.querySelectorAll('#hilal-ws-color-grid [role=radio]').length,
    shapes: d.querySelectorAll('#hilal-ws-shape-grid [role=radio]').length,
    // Tab reaches one choice per group, the chosen one.
    oneTabStop: groups.every(g => [...g.children].filter(c => c.getAttribute('tabindex') == '0').length == 1),
    labelled: groups.every(g => document.getElementById(g.getAttribute('aria-labelledby'))?.textContent),
    buttons: [...d.querySelectorAll('moz-button')].map(b => b.getAttribute('type')),
  };
  const grid = document.getElementById('hilal-ws-shape-grid');
  const chosen = () => grid.querySelector('[aria-checked=true]');
  const before = chosen();
  before.focus();
  key(before, 'ArrowRight');
  const after = chosen();
  result.arrowChooses = after != before && document.activeElement == after
    && d.style.getPropertyValue('--ws-shape').includes(after.dataset.shape);
  key(after, 'Escape');
  await sleep(500);
  result.escapeCloses = !document.getElementById('hilal-ws-dialog-overlay');
  resolve(result);
})().catch(e => resolve({ error: String(e) }));
"""

# A shape chosen in the workspace dialog is saved, drawn in the switcher and
# kept when the workspace is edited.
WS_SHAPE_JS = r"""
const resolve = arguments[arguments.length - 1];
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const mgr = gHilalWorkspaces;
  const first = mgr._activeId;
  const result = {};
  // Workspaces saved before shapes existed have none and get a default.
  result.oldDataDefault = mgr.shapeOf({ id: 'ws-old', name: 'Old', emoji: '\u{1F5C2}', color: 'blue' });
  mgr._showCreateDialog();
  await sleep(300);
  const d = document.getElementById('hilal-ws-dialog');
  const input = document.getElementById('hilal-ws-name-input');
  input.value = 'Shape smoke';
  input.dispatchEvent(new Event('input'));
  d.querySelector('#hilal-ws-shape-grid [data-shape="clover8"]').click();
  d.querySelector('moz-button[type=primary]').click();
  await sleep(800);
  const ws = mgr._workspaces.find(w => w.name == 'Shape smoke');
  const saved = () => JSON.parse(Services.prefs.getStringPref('hilal.workspaces.data')).find(w => w.id == ws?.id);
  const chip = () => document.querySelector(`#hilal-workspaces-bar .hilal-ws-chip[data-workspace-id="${ws?.id}"]`);
  result.saved = saved()?.shape;
  result.active = mgr._activeId == ws?.id;
  result.chipShape = chip()?.style.getPropertyValue('--hilal-ws-shape') || null;
  result.chipMask = chip() ? getComputedStyle(chip(), '::before').maskImage : null;
  result.chipFill = chip() ? getComputedStyle(chip(), '::before').backgroundColor : null;
  // Editing keeps the shape: in the dialog, and through rename() without one.
  mgr._showRenameDialog(ws);
  await sleep(300);
  result.editShows = document.querySelector('#hilal-ws-shape-grid [aria-checked=true]')?.dataset.shape;
  document.querySelector('#hilal-ws-emoji-grid [data-emoji]:nth-child(3)').click();
  document.querySelector('#hilal-ws-dialog moz-button[type=primary]').click();
  await sleep(500);
  mgr.rename(ws.id, 'Shape smoke 2', ws.emoji, ws.color);
  result.afterEdit = saved()?.shape;
  mgr.switchTo(first);
  await sleep(300);
  await mgr.remove(ws.id);
  result.cleanedUp = !mgr._workspaces.some(w => w.id == ws.id) && mgr._activeId == first;
  resolve(result);
})().catch(e => resolve({ error: String(e) }));
"""

# Firefox's tab group editor, opened next to a folder, in Hilal's look.
# "open" makes a folder and opens its editor; "close" closes and removes it.
FOLDER_EDITOR_JS = r"""
const resolve = arguments[arguments.length - 1];
const [phase] = arguments;
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const menu = gBrowser.tabGroupMenu;
  const panel = menu.panel;
  if (phase == 'close') {
    menu.close();
    await sleep(400);
    const group = window._smokeFolder;
    if (group?.isConnected) {
      gBrowser.removeTabGroup(group, { animate: false, isUserTriggered: false });
    }
    await sleep(300);
    resolve({ closed: panel.state == 'closed', removed: !group?.isConnected });
    return;
  }
  const tab = gBrowser.addTrustedTab('about:blank', { inBackground: true });
  const group = gBrowser.addTabGroup([tab], { label: 'Smoke folder', color: 'green' });
  window._smokeFolder = group;
  gHilalShell.renderTabs();
  await sleep(400);
  const shown = new Promise(r => panel.addEventListener('popupshown', r, { once: true }));
  gHilalShell.openGroupEditor(group, gHilalShell.groupHeaderFor(group));
  await Promise.race([shown, sleep(2000)]);
  await sleep(300);
  const cs = (sel, pseudo) => { const el = panel.querySelector(sel); return el ? getComputedStyle(el, pseudo) : null; };
  const root = getComputedStyle(document.documentElement);
  const swatch = cs('input:checked + .tab-group-editor-swatch');
  resolve({
    open: panel.state,
    // Hilal's popup surface and radius
    background: getComputedStyle(panel).getPropertyValue('--panel-background-color').trim(),
    radius: getComputedStyle(panel).getPropertyValue('--panel-border-radius').trim(),
    popupRadius: root.getPropertyValue('--hilal-popup-radius').trim(),
    headline: cs('#tab-group-editor-title-edit')?.fontSize,
    folderIcon: cs('.panel-header', '::before')?.content,
    nameRadius: cs('#tab-group-name')?.borderTopLeftRadius,
    swatchWidth: swatch?.width,
    chosenSwatchRadius: swatch?.borderTopLeftRadius,
    rowIcon: cs('#tabGroupEditor_ungroupTabs', '::before')?.content,
    rowBackground: cs('#tabGroupEditor_ungroupTabs')?.backgroundColor,
    deleteColor: cs('#tabGroupEditor_deleteGroup')?.color,
    // Firefox's hidden suggestions section stays hidden.
    suggestionsHidden: cs('#tab-group-suggestions-container')?.display == 'none',
  });
})().catch(e => resolve({ error: String(e) }));
"""


# The shell draws Material glyphs on Firefox's downloads, menu and extensions
# buttons. Firefox's own layer (download progress ring and animations, menu
# badges, the extensions attention dot) has to stay visible over them; hiding
# it left an empty downloads button after every download.
TOOLBAR_INDICATORS_JS = r"""
const resolve = arguments[arguments.length - 1];
const dl = document.getElementById('downloads-button');
const menu = document.getElementById('PanelUI-menu-button');
const ext = document.getElementById('unified-extensions-button');
const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
const shows = el => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility == 'visible';
};
const inside = (el, box) => {
  const a = el.getBoundingClientRect(), b = box.getBoundingClientRect();
  return a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1;
};
const glyph = () => {
  const cs = getComputedStyle(dl, '::before');
  return cs.display == 'none' ? 'none' : cs.visibility;
};
const saved = [[dl, 'progress'], [dl, 'attention'], [menu, 'badge-status'], [ext, 'attention']]
  .map(([el, a]) => [el, a, el?.getAttribute(a)]);
(async () => {
  const out = {};
  if (!dl || !menu || !ext) {
    return { missing: { dl: !!dl, menu: !!menu, ext: !!ext } };
  }
  dl.hidden = false;
  out.idle = glyph() == 'visible';
  dl.setAttribute('progress', 'true');
  await frame();
  out.progress = glyph() == 'hidden' && shows(document.getElementById('downloads-indicator-progress-outer'));
  dl.removeAttribute('progress');
  dl.setAttribute('attention', 'success');
  await frame();
  out.finished = glyph() == 'visible' && !document.getElementById('downloads-indicator-icon').checkVisibility({ visibilityProperty: true });
  dl.setAttribute('attention', 'severe');
  menu.setAttribute('badge-status', 'update-available');
  ext.setAttribute('attention', 'true');
  await frame();
  const dlBadge = dl.querySelector('.toolbarbutton-badge');
  const menuBadge = menu.querySelector('.toolbarbutton-badge');
  out.downloadWarning = shows(dlBadge) && inside(dlBadge, dl);
  out.menuBadge = shows(menuBadge) && inside(menuBadge, menu);
  out.extensionDot = getComputedStyle(ext.querySelector('.toolbarbutton-icon')).backgroundImage.includes('gradient');
  // Firefox waits for the start animation to end before it shows the next one.
  dl.removeAttribute('attention');
  DownloadsIndicatorView.showEventNotification('start');
  const deadline = Date.now() + 5000;
  while (dl.hasAttribute('notification') && Date.now() < deadline) {
    await new Promise(r => setTimeout(r, 100));
  }
  out.animationEnds = !dl.hasAttribute('notification');
  return out;
})().then(resolve, e => resolve({ error: String(e) })).finally(() => {
  for (const [el, a, v] of saved) {
    if (!el) continue;
    if (v == null) el.removeAttribute(a); else el.setAttribute(a, v);
  }
});
"""


def check_toolbar_indicators(m):
    return m.script(TOOLBAR_INDICATORS_JS, asynchronous=True)


def wait_for(m, js, timeout=60, interval=0.5, *, asynchronous=False):
    deadline = time.time() + timeout
    while time.time() < deadline:
        if m.script(js, asynchronous=asynchronous):
            return True
        time.sleep(interval)
    return False


def save_window_snapshot(m, window_property, path):
    """Capture a secondary window without Marionette retaining it after close."""
    shot = m.script("""
      const resolve = arguments[arguments.length - 1];
      window[arguments[0]].browsingContext.currentWindowGlobal.drawSnapshot(null, 1, "white")
        .then(bitmap => {
          const canvas = document.createElementNS("http://www.w3.org/1999/xhtml", "canvas");
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
          canvas.getContext("2d").drawImage(bitmap, 0, 0);
          bitmap.close();
          return canvas.toDataURL("image/png").split(",")[1];
        }).then(resolve, error => resolve({ error: String(error) }));
    """, [window_property], asynchronous=True)
    if not isinstance(shot, str):
        print("Window screenshot failed:", shot, flush=True)
        return False
    path.write_bytes(base64.b64decode(shot))
    return True


def os_screenshot(path):
    """Grab the whole screen, which includes popups Marionette cannot draw."""
    try:
        if sys.platform.startswith("linux") and shutil.which("import"):
            subprocess.run(["import", "-window", "root", str(path)], check=True, timeout=30)
            return True
        # A full-screen capture on a developer's Mac would record whatever
        # else is open, so only CI runners take one.
        if sys.platform == "darwin" and os.environ.get("GITHUB_ACTIONS") == "true":
            subprocess.run(["screencapture", "-x", str(path)], check=True, timeout=30)
            return True
        if sys.platform == "win32":
            ps = (
                "Add-Type -AssemblyName System.Windows.Forms,System.Drawing;"
                "$b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds;"
                "$i=New-Object System.Drawing.Bitmap $b.Width,$b.Height;"
                "$g=[System.Drawing.Graphics]::FromImage($i);"
                "$g.CopyFromScreen($b.Location,[System.Drawing.Point]::Empty,$b.Size);"
                f"$i.Save('{path}')"
            )
            subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True, timeout=30)
            return True
    except (OSError, subprocess.SubprocessError) as e:
        print("screen capture failed:", e, flush=True)
    return False


def windows_split_wallpaper(width, height):
    """On a Windows runner, show a wallpaper that is red above and blue below.

    Mica tints the window with the blurred wallpaper behind it, so with this
    wallpaper the glass frame turns reddish at the top and bluish at the
    bottom, while a solid frame stays one color. Runners otherwise have a
    plain wallpaper that hides whether Mica draws at all.
    """
    if sys.platform != "win32" or os.environ.get("GITHUB_ACTIONS") != "true":
        return False
    width, height = int(width), int(height)
    path = Path(tempfile.gettempdir()) / "hilal-split-wallpaper.bmp"
    ps = (
        "Add-Type -AssemblyName System.Drawing;"
        f"$i=New-Object System.Drawing.Bitmap {width},{height};"
        "$g=[System.Drawing.Graphics]::FromImage($i);"
        f"$g.FillRectangle([System.Drawing.Brushes]::Red,0,0,{width},{height // 2});"
        f"$g.FillRectangle([System.Drawing.Brushes]::Blue,0,{height // 2},{width},{height - height // 2});"
        f"$i.Save('{path}',[System.Drawing.Imaging.ImageFormat]::Bmp);"
        "Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize'"
        " -Name EnableTransparency -Value 1 -Type DWord;"
        "Add-Type -Namespace W -Name U -MemberDefinition '[DllImport(\"user32.dll\",CharSet=CharSet.Unicode)]"
        "public static extern bool SystemParametersInfo(int a,int b,string c,int d);';"
        f"[W.U]::SystemParametersInfo(20,0,'{path}',3) | Out-Null"
    )
    try:
        subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True, timeout=60)
        return True
    except (OSError, subprocess.SubprocessError) as e:
        print("could not set the wallpaper:", e, flush=True)
        return False


def windows_screen_pixels(points):
    """Colors of the screen at the given device-pixel points, on Windows."""
    coords = ";".join(f"{int(x)},{int(y)}" for x, y in points)
    ps = (
        "Add-Type -AssemblyName System.Windows.Forms,System.Drawing;"
        "$b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds;"
        "$i=New-Object System.Drawing.Bitmap $b.Width,$b.Height;"
        "$g=[System.Drawing.Graphics]::FromImage($i);"
        "$g.CopyFromScreen($b.Location,[System.Drawing.Point]::Empty,$b.Size);"
        f"'{coords}'.Split(';') | ForEach-Object {{ $p=$_.Split(','); $c=$i.GetPixel([int]$p[0],[int]$p[1]);"
        " \"$($c.R),$($c.G),$($c.B)\" }"
    )
    try:
        out = subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True, timeout=60,
                             capture_output=True, text=True).stdout
        return [[int(v) for v in line.split(",")] for line in out.split() if line.count(",") == 2]
    except (OSError, subprocess.SubprocessError, ValueError) as e:
        print("could not read screen pixels:", e, flush=True)
        return []


def windows_hit_test(m, points):
    """What Windows says is at each point of the window: "client" takes clicks,
    "caption" moves the window instead (and a double click maximizes it).
    The window buttons have codes of their own, which Snap Layouts needs."""
    import ctypes
    from ctypes import wintypes

    window = m.script("""
      return {
        handle: window.docShell.treeOwner.QueryInterface(Ci.nsIInterfaceRequestor)
                      .getInterface(Ci.nsIBaseWindow).nativeHandle,
        x: window.mozInnerScreenX, y: window.mozInnerScreenY, scale: window.devicePixelRatio,
      };
    """)
    ctypes.windll.user32.SetProcessDPIAware()
    send = ctypes.windll.user32.SendMessageW
    send.argtypes = [wintypes.HWND, wintypes.UINT, wintypes.WPARAM, wintypes.LPARAM]
    send.restype = ctypes.c_ssize_t
    names = {1: "client", 2: "caption", 8: "minimize", 9: "maximize", 20: "close"}
    WM_NCHITTEST = 0x84
    result = {}
    for name, x, y in points:
        sx, sy = (round((window[axis] + v) * window["scale"]) & 0xFFFF for axis, v in (("x", x), ("y", y)))
        hit = send(int(window["handle"], 16), WM_NCHITTEST, 0, (sy << 16) | sx)
        result[name] = names.get(hit, hit)
    return result


def expected_window_hit(name):
    """What windows_hit_test should say for a control of the browser window."""
    for button, hit in (("min", "minimize"), ("max", "maximize"), ("restore", "maximize"), ("close", "close")):
        if f"titlebar-{button}" in name.split():
            return hit
    return "client"


def click_on(m, selector):
    """A real left click in the middle of an element of the browser window."""
    point = m.script("""
      const el = document.querySelector(arguments[0]);
      if (!el?.checkVisibility()) return null;
      const r = el.getBoundingClientRect();
      const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2);
      return el.contains(document.elementFromPoint(x, y)) ? { x, y } : null;
    """, [selector])
    if not point:
        return False
    m.send("WebDriver:PerformActions", {"actions": [{
        "type": "pointer", "id": "smoke-mouse", "parameters": {"pointerType": "mouse"},
        "actions": [
            {"type": "pointerMove", "x": point["x"], "y": point["y"]},
            {"type": "pointerDown", "button": 0},
            {"type": "pointerUp", "button": 0},
        ],
    }]})
    m.send("WebDriver:ReleaseActions", {})
    return True


# The middle of every visible control, and whether it is part of an area that
# moves the window. The nearest element that says drag or no-drag decides.
WINDOW_DRAG_JS = r"""
const drags = el => {
  for (; el; el = el.parentElement) {
    const value = getComputedStyle(el).getPropertyValue('-moz-window-dragging');
    if (value == 'drag' || value == 'no-drag') return value == 'drag';
  }
  return false;
};
const roots = arguments[0].flatMap(s => [...document.querySelectorAll(s)]);
const controls = roots.flatMap(root => [root, ...root.querySelectorAll('*')]).filter(el =>
  el.matches('button, input, a, toolbarbutton, [role=button], [role=tab]') && el.checkVisibility({ visibilityProperty: true }));
return controls.map(el => {
  const r = el.getBoundingClientRect();
  const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2);
  const name = el.id || el.dataset.workspaceId || String(el.className).slice(0, 60);
  return [name, x, y, drags(el), !!r.width && el.contains(document.elementFromPoint(x, y))];
});
"""

# Where each tab shows in the layout with a sidebar and a tab strip, before
# and after a pointer drags a tab onto a folder, back out and onto the sidebar.
DUAL_LAYOUT_JS = r"""
const resolve = arguments[arguments.length - 1];
const [phase] = arguments;
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const rows = id => [...document.getElementById(id).children].filter(r => !r.matches('.hilal-tab-leaving'));
  const row = (id, tab) => rows(id).find(r => r._tab === tab);
  const where = () => {
    gHilalShell.renderTabs();
    const side = rows('hilal-tab-list').map(r => r._tab).filter(Boolean);
    const top = rows('hilal-horizontal-tab-list').map(r => r._tab).filter(Boolean);
    return {
      once: gBrowser.visibleTabs.every(t => side.includes(t) != top.includes(t)) &&
            side.length + top.length == gBrowser.visibleTabs.length,
      sideIsKept: side.every(t => t.pinned || t.group),
      topIsLoose: top.every(t => !t.pinned && !t.group),
      folderInSide: rows('hilal-tab-list').some(r => r._group && !r._tab),
      side: side.length, top: top.length,
    };
  };
  if (phase == 'close') {
    for (const t of window.hilalDualTest || []) if (t.isConnected && !t.closing) gBrowser.removeTab(t, { animate: false });
    delete window.hilalDualTest;
    return true;
  }
  const mgr = gHilalWorkspaces;
  gHilalShell.setTabMode('dual', false);
  const add = () => mgr._createWorkspaceTab(mgr._activeId, { select: false });
  const pinned = add(), foldered = add(), loose = add();
  window.hilalDualTest = [pinned, foldered, loose];
  gBrowser.pinTab(pinned);
  const group = gBrowser.addTabGroup([foldered], { label: 'Dual' });
  await sleep(700);
  const result = { shown: where() };
  const drag = async (from, x, y) => {
    const b = from.getBoundingClientRect();
    const at = (type, cx, cy, target) => target.dispatchEvent(new PointerEvent(type, {
      button: type == 'pointermove' ? -1 : 0, buttons: type == 'pointerup' ? 0 : 1,
      clientX: cx, clientY: cy, pointerId: 1, bubbles: true, cancelable: true }));
    const sx = b.left + 30, sy = b.top + b.height / 2;
    at('pointerdown', sx, sy, from);
    for (let i = 1; i <= 6; i++) {
      at('pointermove', sx + (x - sx) * i / 6, sy + (y - sy) * i / 6, window);
      await sleep(30);
    }
    const marked = document.querySelectorAll('[sort-destination]').length;
    at('pointerup', x, y, window);
    await sleep(700);
    return marked;
  };
  const middle = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const header = rows('hilal-tab-list').find(r => r._group && !r._tab);
  result.marked = await drag(row('hilal-horizontal-tab-list', loose), ...middle(header));
  result.intoFolder = loose.group === group;
  const strip = document.getElementById('hilal-horizontal-tabs').getBoundingClientRect();
  await drag(row('hilal-tab-list', loose), strip.left + strip.width * 0.6, strip.top + strip.height / 2);
  result.outOfFolder = !loose.group && !loose.pinned;
  const sidebar = document.getElementById('hilal-sidebar').getBoundingClientRect();
  await drag(row('hilal-horizontal-tab-list', loose), sidebar.left + sidebar.width / 2, sidebar.top + sidebar.height * 0.7);
  result.pinnedInSidebar = loose.pinned;
  result.cleared = !document.querySelector('[sort-destination]');
  result.after = where();
  return result;
})().then(resolve, e => resolve({ error: String(e) }));
"""

# A workspace with a typed emoji, a mixed color and a drawn shape: each is
# checked, saved and shown.
WS_CUSTOM_JS = r"""
const resolve = arguments[arguments.length - 1];
const [phase] = arguments;
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const mgr = gHilalWorkspaces;
  const $ = id => document.getElementById(id);
  const type = (id, value) => {
    $(id).value = value;
    $(id).dispatchEvent(new Event('input'));
  };
  if (phase == 'open') {
    window.hilalCustomTest = mgr._activeId;
    mgr._showCreateDialog();
    await sleep(500);
    type('hilal-ws-name-input', 'Custom smoke');
    type('hilal-ws-emoji-input', 'x\u{1FAA9}');
    type('hilal-ws-color-input', '#123abc');
    $('hilal-ws-draw-button').click();
    await sleep(600);
    const r = $('hilal-ws-shape-pad').querySelector('svg').getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }
  const dialog = $('hilal-ws-dialog'), actions = $('hilal-ws-dialog-actions').getBoundingClientRect();
  const box = dialog.getBoundingClientRect();
  const result = {
    buttonsInReach: actions.top >= box.top && actions.bottom <= box.bottom + 1,
    drawn: $('hilal-ws-shape-pad').hasAttribute('drawn'),
  };
  dialog.querySelector('moz-button[type=primary]').click();
  await sleep(800);
  const saved = JSON.parse(Services.prefs.getStringPref('hilal.workspaces.data')).find(w => w.name == 'Custom smoke');
  Object.assign(result, { emoji: saved?.emoji, color: saved?.color, shape: saved?.shape?.slice(0, 6) });
  const chip = document.querySelector(`#hilal-workspaces-bar .hilal-ws-chip[data-workspace-id="${saved?.id}"]`);
  result.chipMask = chip ? getComputedStyle(chip, '::before').maskImage.slice(0, 24) : null;
  result.rejects = !mgr._isShape('path:M1 1"/><script>Z') && !mgr._isShape('nope') &&
    mgr._normalizeEmoji('<b>', '-') == '-' && mgr._shapeFromStroke([{ x: 1, y: 1 }, { x: 2, y: 2 }]) === null;
  mgr.switchTo(window.hilalCustomTest);
  await sleep(300);
  await mgr.remove(saved.id);
  delete window.hilalCustomTest;
  return result;
})().then(resolve, e => resolve({ error: String(e) }));
"""


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def extension_snapshot(m):
    return m.script(r"""
      const done = arguments[arguments.length - 1];
      ChromeUtils.requestProcInfo().then(parent => {
        const processes = [parent, ...parent.children].map(p => ({
          pid: p.pid, childID: p.childID, type: p.type, memoryBytes: p.memory,
        }));
        const errors = [];
        for (const msg of Services.console.getMessageArray() || []) {
          try {
            const e = msg.QueryInterface(Ci.nsIScriptError);
            if (!/NS_ERROR_OUT_OF_MEMORY|terminated by timeout/.test(e.errorMessage)) continue;
            const uri = Services.io.newURI(e.sourceName);
            const extension = uri.scheme == "moz-extension" ? WebExtensionPolicy.getByURI(uri)?.id : null;
            const global = e.innerWindowID && WindowGlobalParent.getByInnerWindowId(e.innerWindowID);
            errors.push({file: uri.filePath, extension, inner: e.innerWindowID,
              current: e.innerWindowID ? !!global?.isCurrentGlobal : null, message: e.errorMessage});
          } catch (_) {}
        }
        done({processes, errors});
      }, error => done({error: String(error)}));
    """, asynchronous=True)


def windows_startup_memory(m):
    """Windows reports private committed bytes here, including nonresident pages."""
    samples = []
    start = time.monotonic()
    for second in range(0, 21, 2):
        time.sleep(max(0, start + second - time.monotonic()))
        snapshot = extension_snapshot(m)
        if "error" in snapshot:
            return {"error": snapshot["error"], "samples": samples}
        processes = snapshot["processes"]
        samples.append({"seconds": round(time.monotonic() - start, 2),
                        "privateBytes": sum(p["memoryBytes"] for p in processes),
                        "processes": processes})
    return {"peakMiB": round(max(s["privateBytes"] for s in samples) / 2**20),
            "samples": samples}


def classify_extension_errors(lines, report):
    """Keep unexplained errors fatal, including ones without native process logs."""
    module = "resource://gre/modules/ExtensionContent.sys.mjs"
    closed = {tab["childID"]: tab["pid"] for tab in report.get("closing_tabs", [])
              if tab.get("childID")}
    normal_exit = set(report.get("normal_child_exits", []))
    filters_healthy = any(c["name"] == "uBlock Origin filters after closing tabs" and c["ok"]
                          for c in report["checks"])
    shutting_down = set()
    interrupted = set()
    plain = []
    native = {}
    phase = "startup"
    for index, line in enumerate(lines):
        if line.startswith("Hilal smoke "):
            phase = line.removeprefix("Hilal smoke ")
        if phase == "starting short-lived tabs":
            shutdown = re.search(r"D/Process MaybeBeginShutDown\((\d+)\) shutdown starting", line)
            if shutdown:
                child = int(shutdown[1])
                if child in closed and child in normal_exit:
                    shutting_down.add(closed[child])
        process = re.search(r"\[Child (\d+): Main Thread\]: ([WE])/PageMessages ", line)
        pid = int(process[1]) if process else None
        if process and process[2] == "W" and pid in shutting_down and "Script terminated by timeout" in line:
            # Gecko prints the source of a multiline script warning after its stack.
            stack = lines[index + 1] if index + 1 < len(lines) else ""
            if module in line or stack.startswith("@" + module + ":"):
                interrupted.add(pid)
        if "NS_ERROR_OUT_OF_MEMORY" not in line or "ExtensionContent.sys.mjs" not in line:
            continue
        detail = {"phase": phase, "message": line}
        if process and process[2] == "E":
            detail["pid"] = pid
            cancelled = (filters_healthy and phase == "starting short-lived tabs" and
                         pid in interrupted and module in line and "nsIXPCComponents_Utils.evalInSandbox" in line)
            native[index] = (detail, cancelled)
            interrupted.discard(pid)
        else:
            plain.append((index, detail))

    # Gecko writes both an unprefixed console line and its PID-tagged log
    # entry. A console-only error must still fail the test.
    matched = set()
    unexplained = [d for d, cancelled in native.values() if not cancelled]
    for index, detail in plain:
        nearby = [i for i in native if i not in matched and abs(i - index) <= 8 and
                  detail["phase"] == native[i][0]["phase"]]
        if len(nearby) == 1:
            matched.add(nearby[0])
        else:
            unexplained.append(detail)
    return unexplained, [d for d, cancelled in native.values() if cancelled]


def write_filter_fixture(directory):
    for name in ("hilal-smoke-allowed", "hilal-smoke-blocked"):
        (directory / name).write_text("ok")
    (directory / "filter-probe.html").write_text("""<!doctype html><title>Filter probe</title>
      <script>
      async function probe() {
        const get = path => fetch(path, {cache: "no-store"}).then(r => r.ok, () => false);
        const [allowed, blocked] = await Promise.all([get("hilal-smoke-allowed"), get("hilal-smoke-blocked")]);
        document.documentElement.dataset.result = JSON.stringify({allowed, blocked});
        if (!allowed || blocked) setTimeout(probe, 400);
      }
      probe();
      </script>""")


def workspace_account(m, workspace_id, site, assign=""):
    return m.script("""
      const [workspace, url, assignment, done] = arguments;
      const manager = gHilalWorkspaces;
      const initial = manager._activeId;
      let tab;
      (async () => {
        try {
          manager.switchTo(workspace);
          tab = manager._createWorkspaceTab(workspace);
          tab.linkedBrowser.loadURI(Services.io.newURI(url + "account.html#" + assignment),
            {triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal()});
          const deadline = Date.now() + 10000;
          while (!tab.linkedBrowser.contentTitle?.startsWith("account:")) {
            if (Date.now() > deadline) throw new Error("Workspace account page did not load");
            await new Promise(resolve => setTimeout(resolve, 50));
          }
          return {account: tab.linkedBrowser.contentTitle, container: tab.userContextId,
                  workspace: manager._getTabWorkspace(tab)};
        } finally {
          if (tab?.isConnected) gBrowser.removeTab(tab, {animate: false});
          manager.switchTo(initial);
        }
      })().then(done, error => done({error: String(error)}));
    """, [workspace_id, site, assign], asynchronous=True)


def check_safebrowsing_warning(m, port):
    chrome = m.send("WebDriver:GetWindowHandle")
    chrome = chrome["value"] if isinstance(chrome, dict) else chrome

    def handles():
        m.context("content")
        result = m.send("WebDriver:GetWindowHandles")
        return set(result["value"] if isinstance(result, dict) else result)

    base = f"http://itisatrap.org:{port}"
    prior = handles()
    m.context("chrome")
    m.send("WebDriver:SwitchToWindow", {"handle": chrome})
    m.script("""
      // Marionette disables malware checks for general web automation.
      Services.prefs.clearUserPref("browser.safebrowsing.malware.enabled");
      Services.prefs.setStringPref("network.dns.localDomains", "itisatrap.org");
      const oldTab = gBrowser.selectedTab;
      const tab = gBrowser.addTrustedTab("about:blank", {userContextId: oldTab.userContextId});
      window._hilalSafeBrowsingProbe = {oldTab, tab};
      gBrowser.selectedTab = tab;
    """)
    try:
        fresh = handles() - prior
        if len(fresh) != 1:
            return {"error": f"Expected one fixture tab, found {len(fresh)}"}
        handle = fresh.pop()
        m.send("WebDriver:SwitchToWindow", {"handle": handle})

        def navigate(path):
            try:
                m.send("WebDriver:Navigate", {"url": base + path})
            except MarionetteError:
                # WebDriver can report a failed navigation for an error page.
                pass

        navigate("/index.html")
        https_only = wait_for(m, 'return document.documentURI.startsWith("about:httpsonlyerror?")', 10)
        m.context("chrome")
        m.send("WebDriver:SwitchToWindow", {"handle": chrome})
        m.script("""
          const probe = window._hilalSafeBrowsingProbe;
          probe.principal = Services.scriptSecurityManager.createContentPrincipal(
            Services.io.newURI(arguments[0]), probe.tab.linkedBrowser.contentPrincipal.originAttributes);
          Services.perms.addFromPrincipal(probe.principal, "https-only-load-insecure",
            Ci.nsIHttpsOnlyModePermission.LOAD_INSECURE_ALLOW_SESSION, Ci.nsIPermissionManager.EXPIRE_SESSION);
        """, [base])
        m.context("content")
        m.send("WebDriver:SwitchToWindow", {"handle": handle})
        navigate("/index.html")
        clean = m.script("return document.title") == "Hilal colors"
        navigate("/firefox/its-an-attack.html")
        warning = wait_for(m, """
          return document.documentURI.startsWith("about:blocked?")
            && new URL(document.documentURI).searchParams.get("e") == "malwareBlocked"
        """, 10)
        return {"https_only": https_only, "clean": clean, "warning": bool(warning),
                "page": m.script("return document.documentURI")}
    except (OSError, MarionetteError) as error:
        return {"error": str(error)}
    finally:
        m.context("chrome")
        m.send("WebDriver:SwitchToWindow", {"handle": chrome})
        m.script("""
          const {oldTab, tab, principal} = window._hilalSafeBrowsingProbe;
          if (principal) Services.perms.removeFromPrincipal(principal, "https-only-load-insecure");
          Services.prefs.clearUserPref("network.dns.localDomains");
          gBrowser.selectedTab = oldTab;
          gBrowser.removeTab(tab);
          delete window._hilalSafeBrowsingProbe;
        """)


def prepare_crash_recovery(m, workspace_ids, site):
    return m.script("""
      const [ids, site, done] = arguments;
      (async () => {
        const { SessionSaver } = ChromeUtils.importESModule(
          "resource:///modules/sessionstore/SessionSaver.sys.mjs");
        const { TabStateFlusher } = ChromeUtils.importESModule(
          "resource:///modules/sessionstore/TabStateFlusher.sys.mjs");
        const manager = gHilalWorkspaces;
        const tabs = [ids[0], ids[0], ids[1]].map((id, i) => {
          manager.switchTo(id);
          const tab = manager._createWorkspaceTab(id);
          tab.linkedBrowser.loadURI(Services.io.newURI(site + "index.html?recovery=" + i),
            {triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal()});
          return tab;
        });
        manager.switchTo(ids[0]);
        const group = gBrowser.addTabGroup(tabs.slice(0, 2), {label: "Recovery group"});
        gBrowser.selectedTab = tabs[0];
        const privateWindow = OpenBrowserWindow({private: true});
        await new Promise(resolve => privateWindow.addEventListener("load", resolve, {once: true}));
        const privateTab = privateWindow.gBrowser.addTrustedTab(site + "index.html?recovery=private");
        const browsers = [...tabs, privateTab].map(tab => tab.linkedBrowser);
        const deadline = Date.now() + 15000;
        while (browsers.some((browser, i) =>
          !browser.currentURI.spec.endsWith("?recovery=" + (i === 3 ? "private" : i)) ||
          browser.webProgress.isLoadingDocument)) {
          if (Date.now() > deadline) throw new Error("Recovery pages did not load");
          await new Promise(resolve => setTimeout(resolve, 50));
        }
        if ((await Promise.all(browsers.map(browser => TabStateFlusher.flush(browser)))).includes(false)) {
          throw new Error("Recovery tabs did not flush");
        }
        Services.prefs.clearUserPref("browser.sessionstore.resume_from_crash");
        Services.prefs.clearUserPref("browser.startup.page");
        Services.prefs.clearUserPref("toolkit.startup.max_resumed_crashes");
        Services.prefs.savePrefFile(Services.dirsvc.get("PrefF", Ci.nsIFile));
        const written = new Promise(resolve => {
          const observer = () => {
            Services.obs.removeObserver(observer, "sessionstore-state-write-complete");
            resolve();
          };
          Services.obs.addObserver(observer, "sessionstore-state-write-complete");
        });
        await SessionSaver.run();
        await written;
        const { SessionFile } = ChromeUtils.importESModule(
          "resource:///modules/sessionstore/SessionFile.sys.mjs");
        const recovery = await IOUtils.readJSON(SessionFile.Paths.recovery, {decompress: true});
        const saved = recovery.windows.flatMap(win =>
          win.tabs.flatMap(tab => tab.entries.map(entry => entry.url)));
        if (![0, 1, 2].every(i => saved.includes(site + "index.html?recovery=" + i)) ||
            saved.includes(site + "index.html?recovery=private")) {
          throw new Error("The on-disk recovery file did not contain the expected public tabs");
        }
        return {pid: Services.appinfo.processID, ids, group: group.id,
                containers: tabs.map(tab => tab.userContextId)};
      })().then(done, error => done({error: String(error)}));
    """, [workspace_ids, site], asynchronous=True)


def check_extension_filter(m, site, install=False):
    """Exercise the bundled extension using a rule in the disposable profile."""
    dashboard = m.script('return WebExtensionPolicy.getByID("uBlock0@raymondhill.net")?.getURL("1p-filters.html")')
    if not dashboard:
        return {"ok": False, "stage": "extension unavailable"}
    chrome = m.send("WebDriver:GetWindowHandle")
    chrome = chrome["value"] if isinstance(chrome, dict) else chrome

    def handles():
        m.context("content")
        result = m.send("WebDriver:GetWindowHandles")
        return set(result["value"] if isinstance(result, dict) else result)

    prior = handles()
    m.context("chrome")
    m.send("WebDriver:SwitchToWindow", {"handle": chrome})
    m.script("""
      window._hilalFilterOriginal = gBrowser.selectedTab;
      const tab = gBrowser.addTrustedTab("about:blank", {
        userContextId: gBrowser.selectedTab.userContextId,
      });
      window._hilalFilterProbe = tab;
      gBrowser.selectedTab = tab;
    """)
    try:
        fresh = handles() - prior
        if len(fresh) != 1:
            raise MarionetteError(f"Expected one new filter test tab, found {len(fresh)}")
        m.send("WebDriver:SwitchToWindow", {"handle": fresh.pop()})
        if install:
            lists = dashboard.replace("1p-filters.html", "3p-filters.html")
            m.send("WebDriver:Navigate", {"url": lists})
            stats = """return document.querySelector(
              '#lists .checked[data-key="urlhaus-1"] .leafstats'
            )?.textContent"""
            wait_for(m, stats, 15)
            urlhaus = m.script(stats) or ""
            print("URLhaus filter counts:", urlhaus, flush=True)
            # The dashboard localizes the order and thousands separators of
            # the used and total counts. A six-digit count would indicate
            # the large URL list that uBlock Origin shipped before 1.78.0.
            numbers = re.sub(r"(?<=\d)[.,\u00a0\u202f](?=\d)", "", urlhaus)
            counts = re.findall(r"\d+", numbers)
            if len(counts) != 2 or not all(0 < int(count) < 100_000 for count in counts):
                return {"ok": False, "stage": "load URLhaus rules", "stats": urlhaus}
            m.send("WebDriver:Navigate", {"url": dashboard})
            # uBlock creates an empty one-line editor before its asynchronous
            # read completes. It renders the saved filters with two trailing
            # newlines, including on a fresh profile with no personal filters.
            if not wait_for(m, "return document.querySelectorAll('#userFilters .CodeMirror-line').length >= 3", 15):
                return {"ok": False, "stage": "load saved personal filters",
                        "document": m.script("return [document.location.protocol, document.location.pathname, document.title]")}
            m.script(r"""
              const input = document.getElementById("importFilePicker");
              const data = new DataTransfer();
              data.items.add(new File(["/hilal-smoke-blocked$xmlhttprequest\n"], "rule.txt", {type:"text/plain"}));
              input.files = data.files;
              input.dispatchEvent(new Event("change", {bubbles:true}));
              const enable = document.querySelector("#enableMyFilters input");
              if (!enable.checked) enable.click();
            """)
            if not wait_for(m, "return !document.getElementById('userFiltersApply').disabled", 5):
                return {"ok": False, "stage": "import personal rule"}
            m.script("document.getElementById('userFiltersApply').click()")
            if not wait_for(m, "return document.getElementById('userFiltersApply').disabled", 10):
                return {"ok": False, "stage": "save personal rule"}
        m.send("WebDriver:Navigate", {"url": site + "filter-probe.html"})
        ok = wait_for(m, """
          // The new document may not have its root element yet.
          const result = JSON.parse(document.documentElement?.dataset.result || "{}");
          return result.allowed === true && result.blocked === false;
        """, 10)
        return {"ok": ok, "stage": "page requests", "result": m.script("return document.documentElement?.dataset.result")}
    finally:
        m.context("chrome")
        m.send("WebDriver:SwitchToWindow", {"handle": chrome})
        m.script("""
          if (window._hilalFilterOriginal?.isConnected) gBrowser.selectedTab = window._hilalFilterOriginal;
          if (window._hilalFilterProbe?.isConnected) gBrowser.removeTab(window._hilalFilterProbe);
          delete window._hilalFilterOriginal;
          delete window._hilalFilterProbe;
        """)


def check_drm(m, site):
    """Verify Widevine/PlayReady DRM prefs, Settings UI, infobar and EME license request."""
    chrome = m.send("WebDriver:GetWindowHandle")
    chrome = chrome["value"] if isinstance(chrome, dict) else chrome

    def handles():
        m.context("content")
        result = m.send("WebDriver:GetWindowHandles")
        return set(result["value"] if isinstance(result, dict) else result)

    result = {}
    m.context("chrome")
    m.send("WebDriver:SwitchToWindow", {"handle": chrome})
    result["prefs"] = m.script(r"""
      const { AppConstants } = ChromeUtils.importESModule("resource://gre/modules/AppConstants.sys.mjs");
      const toolbar = document.getElementById("notifications-toolbar");
      const tabbox = document.getElementById("tabbrowser-tabbox");
      const out = {
        platform: AppConstants.platform,
        emeEnabled: Services.prefs.getBoolPref("media.eme.enabled", false),
        uiEnabled: Services.prefs.getBoolPref("browser.eme.ui.enabled", false),
        widevineVisible: Services.prefs.getBoolPref("media.gmp-widevinecdm.visible", false),
        widevineEnabled: Services.prefs.getBoolPref("media.gmp-widevinecdm.enabled", false),
        notificationsMounted: !!toolbar && !!tabbox && toolbar.parentNode === tabbox,
      };
      if (AppConstants.platform === "win") {
        out.playreadyEnabled = Services.prefs.getBoolPref("media.eme.playready.enabled", false);
        out.mfcdmOriginFilter = Services.prefs.getIntPref("media.eme.mfcdm.origin-filter.enabled", -1);
      }
      return out;
    """)

    prior = handles()
    m.context("chrome")
    m.send("WebDriver:SwitchToWindow", {"handle": chrome})
    m.script("""
      window._hilalDrmOriginal = gBrowser.selectedTab;
      const tab = gBrowser.addTrustedTab("about:blank", {
        userContextId: gBrowser.selectedTab.userContextId,
      });
      window._hilalDrmProbe = tab;
      gBrowser.selectedTab = tab;
    """)
    try:
        fresh = handles() - prior
        if len(fresh) != 1:
            raise MarionetteError(f"Expected one new DRM test tab, found {len(fresh)}")
        probe_handle = fresh.pop()
        m.send("WebDriver:SwitchToWindow", {"handle": probe_handle})

        # 1. Settings > general-drm opens Tabs and browsing with the DRM toggle visible and checked.
        m.send("WebDriver:Navigate", {"url": "about:preferences#general-drm"})
        m.context("chrome")
        m.send("WebDriver:SwitchToWindow", {"handle": chrome})
        settings_ok = wait_for(m, """
          const doc = window._hilalDrmProbe?.linkedBrowser?.contentDocument;
          const el = doc?.getElementById("playDRMContent");
          return !!el && el.getBoundingClientRect().height > 0;
        """, 15)
        result["settings"] = m.script("""
          const browser = window._hilalDrmProbe?.linkedBrowser;
          const doc = browser?.contentDocument;
          const el = doc?.getElementById("playDRMContent");
          return {
            url: browser?.currentURI?.spec || "",
            found: !!el,
            visible: !!el && el.getBoundingClientRect().height > 0,
            checked: el ? Boolean(el.checked ?? el.hasAttribute("checked")) : false,
          };
        """)
        result["settings"]["ok"] = bool(settings_ok)

        # 2. Disabling DRM shows the #notifications-toolbar infobar, and its Enable DRM button turns EME back on.
        m.context("content")
        m.send("WebDriver:SwitchToWindow", {"handle": probe_handle})
        m.send("WebDriver:Navigate", {"url": site + "index.html"})
        m.context("chrome")
        m.send("WebDriver:SwitchToWindow", {"handle": chrome})
        m.script('Services.prefs.setBoolPref("media.eme.enabled", false);')
        m.context("content")
        m.send("WebDriver:SwitchToWindow", {"handle": probe_handle})
        m.script(r"""
          const done = arguments[arguments.length - 1];
          navigator.requestMediaKeySystemAccess("com.widevine.alpha", [{
            initDataTypes: ["cenc"],
            videoCapabilities: [{ contentType: 'video/mp4; codecs="avc1.42E01E"' }],
          }]).then(() => done("unexpected"), e => done(String(e)));
        """, asynchronous=True)
        m.context("chrome")
        m.send("WebDriver:SwitchToWindow", {"handle": chrome})
        infobar_shown = wait_for(m, """
          const nb = gBrowser.getNotificationBox(window._hilalDrmProbe.linkedBrowser);
          const n = nb?.getNotificationWithValue("drmContentDisabled");
          const r = n?.getBoundingClientRect();
          return !!r && r.width > 0 && r.height > 0;
        """, 10)
        infobar = m.script(r"""
          const done = arguments[arguments.length - 1];
          (async () => {
            const nb = gBrowser.getNotificationBox(window._hilalDrmProbe.linkedBrowser);
            const n = nb?.getNotificationWithValue("drmContentDisabled");
            const r = n?.getBoundingClientRect();
            const out = {
              shown: !!r && r.width > 0 && r.height > 0,
              w: r ? Math.round(r.width) : 0,
              h: r ? Math.round(r.height) : 0,
              reenabled: false,
            };
            const btn = n?.buttonContainer?.querySelector("button");
            if (btn) {
              for (let i = 0; i < 40 && btn.disabled; i++) {
                await new Promise(x => setTimeout(x, 100));
              }
              btn.click();
              for (let i = 0; i < 40 && !Services.prefs.getBoolPref("media.eme.enabled", false); i++) {
                await new Promise(x => setTimeout(x, 100));
              }
              out.reenabled = Services.prefs.getBoolPref("media.eme.enabled", false);
            }
            done(out);
          })().catch(e => done({ error: String(e) }));
        """, asynchronous=True) or {}
        infobar["waitOk"] = bool(infobar_shown)
        result["infobar"] = infobar
        if not infobar.get("reenabled"):
            m.script('Services.prefs.setBoolPref("media.eme.enabled", true);')

        # 3. Widevine CDM downloads via GMPInstallManager and registers com.widevine.alpha.
        result["install"] = m.script(r"""
          const done = arguments[arguments.length - 1];
          (async () => {
            const out = {};
            if (!Services.prefs.getStringPref("media.gmp-widevinecdm.version", "")) {
              const { GMPInstallManager } = ChromeUtils.importESModule(
                "resource://gre/modules/GMPInstallManager.sys.mjs"
              );
              const mgr = new GMPInstallManager();
              out.install = await mgr.simpleCheckAndInstall();
            } else {
              out.install = { status: "already-installed" };
            }
            let cdms = [];
            for (let i = 0; i < 20; i++) {
              cdms = await ChromeUtils.getGMPContentDecryptionModuleInformation();
              if (cdms.some(c => c.keySystemName === "com.widevine.alpha")) break;
              await new Promise(x => setTimeout(x, 500));
            }
            out.widevineVersion = Services.prefs.getStringPref("media.gmp-widevinecdm.version", "");
            out.keySystems = cdms.map(c => c.keySystemName);
            if (typeof ChromeUtils.getWMFContentDecryptionModuleInformation === "function") {
              try {
                const wmf = await ChromeUtils.getWMFContentDecryptionModuleInformation();
                out.wmfKeySystems = wmf.map(c => c.keySystemName);
              } catch (e) {
                out.wmfError = String(e);
              }
            }
            done(out);
          })().catch(e => done({ error: String(e) }));
        """, asynchronous=True) or {}

        # 4. EME API generates a Widevine license request in a secure context.
        m.context("content")
        m.send("WebDriver:SwitchToWindow", {"handle": probe_handle})
        m.send("WebDriver:Navigate", {"url": site + "index.html"})
        result["eme"] = m.script(r"""
          const done = arguments[arguments.length - 1];
          (async () => {
            const out = { secureContext: window.isSecureContext };
            const access = await navigator.requestMediaKeySystemAccess("com.widevine.alpha", [{
              initDataTypes: ["cenc"],
              videoCapabilities: [{ contentType: 'video/mp4; codecs="avc1.42E01E"' }],
              audioCapabilities: [{ contentType: 'audio/mp4; codecs="mp4a.40.2"' }],
            }]);
            out.keySystem = access.keySystem;
            const keys = await access.createMediaKeys();
            const session = keys.createSession("temporary");
            const msg = await new Promise((resolve, reject) => {
              session.addEventListener(
                "message",
                ev => resolve({ type: ev.messageType, bytes: ev.message.byteLength }),
                { once: true }
              );
              const pssh = new Uint8Array([
                0x00,0x00,0x00,0x34, 0x70,0x73,0x73,0x68, 0x00,0x00,0x00,0x00,
                0xed,0xef,0x8b,0xa9, 0x79,0xd6,0x4a,0xce, 0xa3,0xc8,0x27,0xdc, 0xd5,0x1d,0x21,0xed,
                0x00,0x00,0x00,0x14, 0x08,0x01,0x12,0x10,
                0x10,0x77,0xef,0xec, 0xc0,0xb2,0x4d,0x02, 0xac,0xe3,0x3c,0x1e, 0x52,0xe2,0xfb,0x4b
              ]);
              session.generateRequest("cenc", pssh).catch(reject);
              setTimeout(() => reject(new Error("timeout waiting for license-request")), 15000);
            });
            out.message = msg;
            done(out);
          })().catch(e => done({ error: String(e) }));
        """, asynchronous=True) or {}
        return result
    finally:
        m.context("chrome")
        m.send("WebDriver:SwitchToWindow", {"handle": chrome})
        m.script("""
          Services.prefs.setBoolPref("media.eme.enabled", true);
          if (window._hilalDrmOriginal?.isConnected) gBrowser.selectedTab = window._hilalDrmOriginal;
          if (window._hilalDrmProbe?.isConnected) gBrowser.removeTab(window._hilalDrmProbe);
          delete window._hilalDrmOriginal;
          delete window._hilalDrmProbe;
        """)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--binary", required=True)
    parser.add_argument("--expect-executable", help="expected running browser executable basename")
    parser.add_argument("--out", default="ui-smoke")
    parser.add_argument("--timeout", type=int, default=120)
    parser.add_argument("--pref", action="append", default=[], metavar="NAME=JSON",
                        help="extra pref for the test profile, e.g. browser.tabs.inTitlebar=1")
    parser.add_argument("--expect-updates", choices=["hilal", "disabled", "any"], default="hilal",
                        help="hilal: updates come from Hilal's server; disabled: Flatpak and other package managers")
    parser.add_argument("--locale", help="app locale to run in, e.g. tr")
    parser.add_argument("--no-restart", action="store_true", help="skip the restart check")
    parser.add_argument("--crash-recovery", action="store_true",
                        help="exercise recovery after killing this native test browser")
    parser.add_argument("--require-safebrowsing", action="store_true",
                        help="fail when the build has no Google Safe Browsing key")
    args = parser.parse_args()

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    profile = Path(tempfile.mkdtemp(prefix="hilal-smoke-"))
    port = free_port()
    prefs = dict(USER_PREFS, **{"marionette.port": port})
    if args.locale:
        prefs["intl.locale.requested"] = args.locale
    for item in args.pref:
        name, value = item.split("=", 1)
        prefs[name] = json.loads(value)
    (profile / "user.js").write_text(
        "".join(f"user_pref({json.dumps(k)}, {json.dumps(v)});\n" for k, v in prefs.items())
    )

    (out / "browser.log").write_bytes(b"")
    log = open(out / "browser.log", "a")
    env = dict(os.environ, MOZ_CRASHREPORTER_DISABLE="1", MOZ_DISABLE_AUTO_SAFE_MODE="1")
    # Match extension errors from the content process to Firefox's own process
    # shutdown notifications without changing script or shutdown timeouts.
    env["MOZ_LOG"] = ",".join(x for x in [env.get("MOZ_LOG"), "timestamp,Process:4,PageMessages:2"] if x)
    cmd = [args.binary, "-no-remote", "-marionette", "-remote-allow-system-access",
           "-purgecaches", "-profile", str(profile)]
    print("Launching:", " ".join(cmd), flush=True)
    proc = subprocess.Popen(cmd, stdout=log, stderr=subprocess.STDOUT, env=env)

    checks = []
    report = {"host": platform.platform(), "checks": checks}

    def check(name, ok, detail=None, known_issue=None):
        """known_issue: a tracked bug; the check is reported but does not fail the run."""
        status = "PASS" if ok else ("WARN" if known_issue else "FAIL")
        if not log.closed:
            print(f"Hilal smoke completed {name}", file=log, flush=True)
        checks.append({"name": name, "ok": bool(ok), "status": status, "detail": detail,
                       "known_issue": known_issue})
        print(f"{status} {name}" + (f": {known_issue or detail}" if detail and not ok else ""), flush=True)

    # Records whether the selected tab is in the active workspace, to find
    # the step that leaves it in another one.
    def probe_workspace(step):
        try:
            report.setdefault("workspace_probe", []).append([step, m.script("""
              const mgr = gHilalWorkspaces, t = gBrowser.selectedTab;
              return { active: mgr._activeId, tab: mgr._getTabWorkspace(t), hidden: t.hidden,
                       container: t.userContextId, url: t.linkedBrowser.currentURI.spec,
                       visible: gBrowser.visibleTabs.length,
                       tabs: gBrowser.tabs.map(x => [mgr._getTabWorkspace(x), x.userContextId, x.hidden,
                         x.selected, x.linkedBrowser.currentURI.spec.slice(0, 40), !!x.owner, !!x.successor]) };
            """)])
        except MarionetteError as e:
            report.setdefault("workspace_probe", []).append([step, str(e)])

    try:
        m = Marionette(port, timeout=args.timeout)
        m.send("WebDriver:NewSession", {"capabilities": {"alwaysMatch": {"acceptInsecureCerts": True}}})
        m.send("WebDriver:SetTimeouts", {"script": 60000})
        m.context("chrome")

        check("browser window opened", wait_for(m, "return typeof gBrowser != 'undefined' && !!gBrowser.selectedBrowser", 60))
        if args.expect_executable:
            executable = m.script('return Services.dirsvc.get("XREExeF", Ci.nsIFile).leafName')
            check("browser runs under the packaged Hilal executable",
                  executable == args.expect_executable, executable)
        check("Hilal shell started", wait_for(m, "return !!document.getElementById('hilal-header-shell')", 60))
        time.sleep(2)

        state = m.script(STATE_JS)
        report["first_run"] = state
        m.screenshot(out / "01-first-run.png")
        check("welcome screen shown on first run", state["welcome"])

        check("welcome displays the packaged Hilal icon", wait_for(m, """
          const logo = document.querySelector("#hilal-welcome-overlay .hw-logo");
          if (!logo?.complete || logo.naturalWidth !== 256 || !logo.getBoundingClientRect().width) {
            return false;
          }
          const canvas = document.createElementNS("http://www.w3.org/1999/xhtml", "canvas");
          canvas.width = canvas.height = 32;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(logo, 0, 0, 32, 32);
          const pixel = (x, y) => ctx.getImageData(x, y, 1, 1).data;
          const center = pixel(16, 16);
          return pixel(0, 0)[3] < 8 && center[3] === 255 && center[2] > center[0] &&
                 pixel(8, 16)[0] > center[0] + 32;
        """, 10))

        is_mac = state["platform"] == "macosx"

        def check_window_buttons(label, s):
            b = s["buttons"]
            if not s["customtitlebar"]:
                check(f"{label}: system titlebar in use, no own window buttons", b["titlebar-close"] is None or b["titlebar-close"]["display"] == "none" or b["titlebar-close"]["w"] == 0)
                return
            if is_mac:
                box = s["buttonBox"]
                check(f"{label}: macOS traffic lights have room", box and box["w"] > 0 and box["display"] != "none", box)
                return
            maxish = b["titlebar-restore"] if s["sizemode"] == "maximized" else b["titlebar-max"]
            for name, r in (("minimize", b["titlebar-min"]), ("maximize/restore", maxish), ("close", b["titlebar-close"])):
                visible = r and r["w"] > 0 and r["h"] > 0 and r["display"] != "none" and r["visibility"] == "visible"
                inside = visible and 0 <= r["x"] and r["x"] + r["w"] <= s["window"]["w"] + 1 and r["y"] < 80
                check(f"{label}: {name} button visible", visible, r)
                check(f"{label}: {name} button inside the top of the window", inside, r)

        check_window_buttons("welcome", state)
        if args.locale:
            check(f"running in {args.locale}", state["locale"] == args.locale, state["locale"])
        if args.locale == "tr":
            # Hilal's own strings, one per feature, must not fall back to English.
            english = {
                "browser/browser.ftl": {
                    "hilal-welcome-start": "Get started",
                    "hilal-newtab-add-shortcut": "Add shortcut",
                    "hilal-shell-workspaces": "Workspaces",
                    "hilal-color-panel-follow-site": "Use the site's color",
                    "hilal-app-menu-report": "Report a Problem",
                    "hilal-auto-boost-title": "Automatic boosts",
                },
                "browser/preferences/preferences.ftl": {
                    "hilal-auto-colors-header": None,
                },
            }
            values = m.script("""
              const [files] = arguments;
              const out = {};
              for (const [file, ids] of Object.entries(files)) {
                const l10n = new Localization([file], true);
                out[file] = Object.fromEntries(ids.map(id => [id, l10n.formatValueSync(id)]));
              }
              return out;
            """, [{f: list(ids) for f, ids in english.items()}])
            untranslated = {
                id: v for f, ids in english.items() for id, v in values[f].items()
                if not v or v == id or (ids[id] and v == ids[id])
            }
            check("Hilal strings are translated", not untranslated, untranslated)

        def check_shell(label, s):
            """The Hilal shell is what users see, not Firefox's own chrome."""
            hs, nav, side = s["headerShell"], s["nativeNavBar"], s["nativeSidebar"]
            check(f"{label}: Hilal top bar shown", bool(hs and hs["w"] > 200 and hs["h"] > 0 and hs["display"] != "none"), hs)
            hidden = lambda r: not r or r["w"] == 0 or r["h"] == 0 or r["display"] == "none" or r["visibility"] != "visible"
            check(f"{label}: Firefox's own toolbar hidden", hidden(nav), nav)
            check(f"{label}: Firefox's own sidebar hidden", hidden(side), side)
            check(f"{label}: shell started without errors", not s["shellErrors"], s["shellErrors"])

        # Go through the welcome screen the way a user does: Start, then Next
        # on every step and Finish, keeping the default choices.
        welcome_steps = []
        for step in range(6):
            if not m.script("return !!document.getElementById('hilal-welcome-overlay')"):
                break
            m.screenshot(out / f"01-welcome-{step}.png")
            welcome_steps.append(m.script("""
              const o = document.getElementById('hilal-welcome-overlay');
              const f = o.querySelector('.hw-footer-inner');
              const c = f?.querySelector('.hw-step-count');
              const center = r => r.left + r.width / 2;
              return {
                countOffset: c ? Math.round(Math.abs(center(f.getBoundingClientRect()) - center(c.getBoundingClientRect()))) : 0,
                siteSearch: /wikipedia|vikipedi/i.test(o.textContent),
              };
            """))
            m.script("document.querySelector('#hilal-welcome-overlay .hw-primary')?.click()")
            time.sleep(1)
        check("welcome screen finishes", wait_for(m, "return !document.getElementById('hilal-welcome-overlay')", 15))
        check("welcome step count is centered", all(w["countOffset"] <= 2 for w in welcome_steps), welcome_steps)
        check("welcome offers no site search (Wikipedia) as the default engine",
              not any(w["siteSearch"] for w in welcome_steps), welcome_steps)
        if sys.platform == "win32":
            memory = windows_startup_memory(m)
            report["after_welcome_memory"] = memory
            if "peakMiB" in memory:
                peak = memory["peakMiB"]
                print(f"Windows private commit after welcome (sampled peak): {peak} MiB", flush=True)
                if peak >= 1500:
                    print(f"::warning::Windows private commit after welcome reached {peak} MiB")
            else:
                print("Could not measure first-run memory:", memory["error"])
        # People with Arc installed get a first step that brings their Spaces
        # over in one click. The runners have no Arc, so a stand-in migrator
        # shows the step and the wizard call is recorded, not opened.
        arc_step = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const calls = [];
            const show = MigrationUtils.showMigrationWizard;
            MigrationUtils.showMigrationWizard = (win, options) => {
              calls.push(options);
              if (calls.length == 2) Services.obs.notifyObservers(null, "hilal-arc-spaces-imported", "1");
            };
            try {
              const w = new HilalWelcome(gHilalWorkspaces);
              w._arcMigrator = async () => ({ getSourceProfiles: async () => [{ id: "Default" }, { id: "Profile 1" }] });
              await w.start();
              await w._arcReady;
              await w._go(0);
              const shown = !!w._overlay.querySelector(".hw-arc-import");
              await w._importArc();
              const cancelled = w._createWorkspaces && !!w._overlay.querySelector(".hw-arc-import");
              await w._importArc();
              const result = {
                cancelled, steps: [...w._steps], shown,
                key: calls[0]?.migratorKey, auto: calls[0]?.skipSourceSelection,
                profile: calls[0]?.profileId, starterWorkspaces: w._createWorkspaces,
                done: !!w._overlay.querySelector(".hw-arc-done"),
              };
              w._restoreTrafficLights();
              w._overlay.remove();
              w._style.remove();
              document.documentElement.removeAttribute("hilal-welcome-stage");
              return result;
            } finally {
              MigrationUtils.showMigrationWizard = show;
            }
          })().then(resolve, e => resolve({ error: String(e) }));
        """, asynchronous=True) or {}
        report["welcome_arc"] = arc_step
        check("welcome offers Arc import first when Arc is installed and leaves profile and category selection to the wizard",
              arc_step.get("steps") == ["arc", "look", "privacy", "ready"] and arc_step.get("shown")
              and arc_step.get("key") == "arc" and not arc_step.get("auto") and not arc_step.get("profile")
              and arc_step.get("starterWorkspaces") is False and arc_step.get("cancelled"), arc_step)

        time.sleep(2)
        state = m.script(STATE_JS)
        report["after_welcome"] = state
        m.screenshot(out / "01-after-welcome.png")
        check_shell("after welcome", state)

        # The window is one frame tinted by the workspace and the page floats
        # on it: no other surface may paint over the frame, and the page has
        # a shadow but no outline.
        frame = m.script(r"""
          const css = el => el && getComputedStyle(el);
          const root = css(document.documentElement);
          const page = css(gBrowser.selectedBrowser.closest('.browserContainer'));
          const clear = id => { const c = css(document.getElementById(id) || document.querySelector(id)); return !!c && c.backgroundColor == 'rgba(0, 0, 0, 0)'; };
          const ws = gHilalWorkspaces?._workspaces.find(w => w.id == gHilalWorkspaces._activeId);
          return {
            gradient: root.backgroundImage.startsWith('linear-gradient'),
            hue: root.getPropertyValue('--hilal-hue').trim(),
            overFrame: ['body', 'browser', 'hilal-header-shell', 'hilal-sidebar'].filter(id => !clear(id)),
            pageShadow: page?.boxShadow || '',
            pageBorder: page?.borderTopWidth,
            heading: document.getElementById('hilal-tabs-label')?.textContent,
            workspace: ws?.name || null,
            footer: [...document.querySelectorAll('#hilal-sidebar-footer .hilal-footer-btn')].map(b => [b.id, !b.hidden, Services.prefs.getBoolPref(b.dataset.pref, b.dataset.default == 'true')]),
          };
        """)
        report["frame"] = frame
        check("window frame is tinted by the workspace and nothing paints over it",
              frame["gradient"] and frame["hue"] and not frame["overFrame"], frame)
        check("page floats on the frame with a shadow and no outline",
              frame["pageShadow"] not in ("", "none") and frame["pageBorder"] == "0px", frame)
        check("sidebar heading names the active workspace",
              frame["workspace"] and frame["heading"] == frame["workspace"], frame)
        check("sidebar buttons follow their settings from the first window on",
              frame["footer"] and all(shown == wanted for _, shown, wanted in frame["footer"]), frame)
        # Where the selected tab ends up relative to the active workspace,
        # to tell which step leaves it outside (see the workspace checks).
        original_rect = m.send("WebDriver:GetWindowRect")
        was_maximized = m.script("return document.documentElement.getAttribute('sizemode')") == "maximized"
        try:
            m.send("WebDriver:SetWindowRect", {"width": 560, "height": 500})
            reachable = m.script("""
              const ids = ["hilal-url-input", "PanelUI-menu-button", "unified-extensions-button"];
              return ids.every(id => {
                const box = document.getElementById(id).getBoundingClientRect();
                return box.width > 0 && box.left >= 0 && box.right <= window.innerWidth;
              });
            """)
            check("narrow window keeps the address field and menus visible", reachable)
            m.screenshot(out / "02-narrow-toolbar.png")
        finally:
            # Putting a maximized window's rect back leaves a normal window
            # that starts above the screen on Windows, which cut off the top
            # of every later screenshot there.
            if was_maximized:
                m.send("WebDriver:MaximizeWindow")
            else:
                m.send("WebDriver:SetWindowRect", original_rect)
        if was_maximized:
            screen_top = m.script("""
              return {sizemode: document.documentElement.getAttribute("sizemode"),
                      top: window.mozInnerScreenY, availTop: screen.availTop};
            """)
            check("maximized window is maximized again after the narrow window check and starts at the top of the screen",
                  screen_top["sizemode"] == "maximized" and screen_top["top"] >= screen_top["availTop"] - 1,
                  screen_top)

        after_welcome_ws = m.script("""
          const mgr = gHilalWorkspaces, t = gBrowser.selectedTab;
          return {
            active: mgr._activeId, tab: mgr._getTabWorkspace(t), hidden: t.hidden,
            container: t.userContextId, label: t.label,
            preload: !!gBrowser.preloadedBrowser,
            tabs: gBrowser.tabs.map(x => [mgr._getTabWorkspace(x), x.userContextId, x.hidden, x.selected]),
          };
        """)
        check("after welcome: selected tab is in the active workspace",
              after_welcome_ws["tab"] == after_welcome_ws["active"] and not after_welcome_ws["hidden"],
              after_welcome_ws)
        check("welcome leaves only the active workspace's tab open",
              len(after_welcome_ws["tabs"]) == 1, after_welcome_ws)
        check("no spare new tab is loaded outside the workspace containers",
              not after_welcome_ws["preload"], after_welcome_ws)
        workspaces = m.script("return gHilalWorkspaces._workspaces.map(w => [w.name, w.emoji])")
        check("welcome makes the three starter workspaces it offers, no extra Default one",
              len(workspaces) == 3 and "Default" not in [w[0] for w in workspaces], workspaces)
        chips = m.script("return [...document.querySelectorAll('#hilal-workspaces-bar .hilal-ws-chip[data-workspace-id]')].map(c => [c.title, c.getAttribute('aria-pressed')])")
        chips_ok = bool(chips) and all(t and "${" not in t for t, _ in chips) and [p for _, p in chips].count("true") == 1
        if args.locale == "tr":
            chips_ok = chips_ok and not any("right-click" in t for t, _ in chips)
        check("workspace buttons have translated tooltips and mark the active one", chips_ok, chips)

        # Icons are font ligatures ("arrow_back"); a screen reader must get the
        # button's title instead of the ligature text.
        unnamed = m.script(r"""
          const visible = [...document.querySelectorAll('#hilal-header-shell button, #hilal-sidebar button')]
            .filter(b => b.checkVisibility());
          const name = b => b.getAttribute('aria-label') || b.title ||
            [...b.childNodes].filter(n => !(n.nodeType == 1 && n.getAttribute('aria-hidden') == 'true'))
              .map(n => n.textContent).join('').trim();
          return visible.filter(b => !name(b) || [...b.querySelectorAll('i')].some(i => i.getAttribute('aria-hidden') != 'true'))
            .map(b => b.id || b.className);
        """)
        check("toolbar buttons are named by their label, not the icon text", not unnamed, unnamed)

        sidebar_layout = m.script(r"""
          const rect = el => el?.getBoundingClientRect();
          const page = rect(gBrowser.selectedBrowser.closest('.browserContainer'));
          const field = rect(document.getElementById('hilal-url-container'));
          const sidebar = rect(document.getElementById('hilal-sidebar'));
          return {
            pref: Services.prefs.getStringPref('hilal.toolbar.position', ''),
            attr: document.documentElement.hasAttribute('hilal-sidebar-toolbar'),
            inSidebar: document.getElementById('hilal-header-shell').parentNode.id == 'hilal-sidebar',
            endAtBottom: document.getElementById('hilal-top-right-group').parentNode.id == 'hilal-sidebar-footer',
            pageTop: page && Math.round(page.top),
            fieldInSidebar: !!field && !!sidebar && field.width > 150 && field.left >= sidebar.left && field.right <= sidebar.right + 1,
          };
        """)
        report["sidebar_layout"] = sidebar_layout
        check("welcome sets up the sidebar layout: toolbar in the sidebar, page at full height",
              sidebar_layout["pref"] == "sidebar" and sidebar_layout["attr"] and sidebar_layout["inSidebar"]
              and sidebar_layout["endAtBottom"] and sidebar_layout["fieldInSidebar"]
              and sidebar_layout["pageTop"] is not None and sidebar_layout["pageTop"] < 24, sidebar_layout)

        for mode, position in (("sidebar", "sidebar"), ("vertical", "top"), ("dual", "top"), ("horizontal", "top")):
            m.script("Services.prefs.setStringPref('hilal.toolbar.position', arguments[1]); gHilalShell.setTabMode(arguments[0], false)",
                     ["vertical" if mode == "sidebar" else mode, position])
            time.sleep(1)
            s = m.script(STATE_JS)
            report[f"mode_{mode}"] = s
            m.screenshot(out / f"02-mode-{mode}.png")
            if mode == "sidebar":
                os_screenshot(out / "02-mode-sidebar-window.png")
            check(f"{mode} tabs: top bar laid out", s["topbar"] and s["topbar"]["w"] > 200 and s["topbar"]["h"] > 0, s["topbar"])
            check_window_buttons(f"{mode} tabs", s)
            if mode in ("dual", "horizontal"):
                line = m.script("const b = document.querySelector('#hilal-topbar-workspaces-slot #hilal-workspaces-bar'); return b ? getComputedStyle(b).borderBottomWidth : null")
                check(f"{mode} tabs: no divider line under the workspace switcher", line == "0px", line)
            if mode == "horizontal":
                pill = m.script("return document.getElementById('hilal-ws-dropdown-pill')?.title || null")
                pill_ok = bool(pill) and "${" not in pill and "Current Workspace" not in pill
                if args.locale == "tr":
                    pill_ok = pill_ok and "Click" not in pill
                check("horizontal tabs: workspace switcher has a translated tooltip", pill_ok, pill)
        # Back to the layout the welcome set up.
        m.script("Services.prefs.setStringPref('hilal.toolbar.position', 'sidebar'); gHilalShell.setTabMode('vertical', false)")

        # The same shortcut hides the toolbar wherever it is placed.
        accel = "\ue03d" if is_mac else "\ue009"
        key_shortcut = {"actions": [{
            "type": "key", "id": "compact-toolbar-keyboard",
            "actions": [{"type": action, "value": key} for action, key in (
                ("keyDown", accel), ("keyDown", "\ue00a"), ("keyDown", "t"),
                ("keyUp", "t"), ("keyUp", "\ue00a"), ("keyUp", accel),
            )],
        }]}
        for position in ("sidebar", "top"):
            m.script("""
              Services.prefs.setStringPref("hilal.toolbar.position", arguments[0]);
              gBrowser.selectedBrowser.focus();
            """, [position])
            try:
                m.send("WebDriver:PerformActions", key_shortcut)
                hidden = wait_for(m, """
                  const root = document.documentElement;
                  const bar = document.getElementById("hilal-header-shell");
                  const edge = document.getElementById("hilal-compact-edge-topbar");
                  return root.hasAttribute("hilal-compact-topbar") &&
                    bar.getBoundingClientRect().bottom <= edge.getBoundingClientRect().top &&
                    edge.parentElement === (root.hasAttribute("hilal-sidebar-toolbar") ?
                      document.getElementById("hilal-sidebar") : document.body);
                """, 5)
                m.screenshot(out / f"02-compact-toolbar-{position}.png")
                m.send("WebDriver:PerformActions", key_shortcut)
                restored = wait_for(m, """
                  return !document.documentElement.hasAttribute("hilal-compact-topbar") &&
                    document.getElementById("hilal-header-shell").getBoundingClientRect().bottom > 0;
                """, 5)
                check(f"compact mode: the shortcut hides and restores the toolbar at {position}",
                      hidden and restored)
            finally:
                m.send("WebDriver:ReleaseActions", {})
                m.script("Services.prefs.clearUserPref('hilal.compact.hide_toolbox')")
        m.script("Services.prefs.setStringPref('hilal.toolbar.position', 'sidebar')")

        # Both tab lists work from the keyboard and keep focus through renders.
        for mode, list_id in (("vertical", "hilal-tab-list"), ("horizontal", "hilal-horizontal-tab-list")):
            m.script("gHilalShell.setTabMode(arguments[0], false)", [mode])
            time.sleep(1)
            keys = m.script(TAB_KEYS_JS, [list_id, "setup"], asynchronous=True) or {}
            m.screenshot(out / f"02-tab-keys-{mode}.png")
            keys.update(m.script(TAB_KEYS_JS, [list_id, "keys"], asynchronous=True) or {})
            report[f"tab_keys_{mode}"] = keys
            check(f"{mode} tabs: rows form a tab list with one Tab stop",
                  keys.get("tablist") == "tablist" and keys.get("roles") and keys.get("named")
                  and keys.get("tabStops") == 1 and keys.get("selectedIsStop") and keys.get("stopMoved"), keys)
            check(f"{mode} tabs: keyboard focus shows a ring and the close button",
                  keys.get("ring") and keys.get("closeOpacity", 0) > 0.5, keys)
            sizes = [keys.get("closeSize")] + ([keys.get("soundSize")] if mode == "horizontal" else [])
            check(f"{mode} tabs: close{' and mute' if mode == 'horizontal' else ''} buttons are at least 24px",
                  all(s and min(s) >= 24 for s in sizes), sizes)
            check(f"{mode} tabs: arrow keys, Home and End move focus",
                  keys.get("arrowNext") and keys.get("home") and keys.get("end") and keys.get("back"), keys)
            check(f"{mode} tabs: focus stays on its tab when the list re-renders",
                  keys.get("moved") and keys.get("survives"), keys)
            check(f"{mode} tabs: Enter selects and Delete closes the focused tab",
                  keys.get("enterSelects") and keys.get("enterKeepsFocus") and keys.get("deleteCloses")
                  and keys.get("focusAfterDelete"), keys)
            m.script("""
              const manager = gHilalWorkspaces;
              const selected = gBrowser.selectedTab;
              const tab = manager._createWorkspaceTab(manager._activeId, { select: false });
              window.hilalMiddleClickTest = { tab, selected };
              gHilalShell.renderTabs();
            """)
            try:
                point = m.script("""
                  const [listId, done] = arguments;
                  const list = document.getElementById(listId);
                  const { tab } = window.hilalMiddleClickTest;
                  const getRow = () => [...list.children].find(el => el._tab === tab);
                  (async () => {
                    const animations = [list, ...list.children]
                      .flatMap(el => el.getAnimations())
                      .filter(anim => Number.isFinite(anim.effect.getComputedTiming().endTime));
                    await Promise.allSettled(animations.map(anim => anim.finished));
                    const row = getRow();
                    row.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
                    const title = row.querySelector(".hilal-tab-title, .hilal-htab-title");
                    const rect = title.getBoundingClientRect();
                    const x = Math.round(rect.left + rect.width / 2);
                    const y = Math.round(rect.top + rect.height / 2);
                    return { x, y, onTarget: row.contains(document.elementFromPoint(x, y)) };
                  })().then(done, error => done({ error: String(error) }));
                """, [list_id], asynchronous=True)
                closed = False
                if point.get("onTarget"):
                    m.send("WebDriver:PerformActions", {"actions": [{
                        "type": "pointer", "id": "smoke-mouse",
                        "parameters": {"pointerType": "mouse"},
                        "actions": [
                            {"type": "pointerMove", "x": point["x"], "y": point["y"]},
                            {"type": "pointerDown", "button": 1},
                            {"type": "pointerUp", "button": 1},
                        ],
                    }]})
                    closed = wait_for(m, """
                      const { tab } = window.hilalMiddleClickTest;
                      return tab.closing || !tab.isConnected;
                    """, 3)
                selected = m.script("return gBrowser.selectedTab === window.hilalMiddleClickTest.selected")
                check(f"{mode} tabs: a middle click closes the target without selecting it",
                      closed and selected, {**point, "closed": closed, "selectionKept": selected})
                m.screenshot(out / f"02-middle-click-{mode}.png")
            finally:
                m.send("WebDriver:ReleaseActions", {})
                m.script("""
                  const { tab } = window.hilalMiddleClickTest;
                  if (tab.isConnected && !tab.closing) {
                    gBrowser.removeTab(tab, { animate: false });
                  }
                  delete window.hilalMiddleClickTest;
                """)
        # Part of the bars moves the window, which on Windows takes the first
        # click. No control may lie in such a part, in any layout.
        for mode in ("vertical", "dual", "horizontal"):
            m.script("gHilalShell.setTabMode(arguments[0], false)", [mode])
            time.sleep(0.7)
            controls = m.script(WINDOW_DRAG_JS, [["#hilal-header-shell", "#hilal-sidebar"]])
            report[f"window_drag_{mode}"] = controls
            dragged = [c[0] for c in controls if c[3]]
            check(f"{mode} layout: no button moves the window instead of taking a click",
                  len(controls) > 8 and not dragged, dragged or len(controls))
            if sys.platform == "win32":
                hits = windows_hit_test(m, [c[:3] for c in controls if c[4]])
                report[f"window_hits_{mode}"] = hits
                wrong = {name: hit for name, hit in hits.items() if hit != expected_window_hit(name)}
                check(f"{mode} layout: Windows sends the first click to every button",
                      len(hits) > 8 and not wrong, wrong or len(hits))
            button, opened = ((".hilal-ws-add", "#hilal-ws-dialog-overlay") if mode != "horizontal"
                              else ("#hilal-ws-dropdown-pill", "#hilal-workspaces-dropdown-menu"))
            clicked = click_on(m, button)
            check(f"{mode} layout: one click on the workspace button opens it",
                  clicked and wait_for(m, f"return !!document.querySelector('{opened}')?.checkVisibility()", 5), clicked)
            surface = m.script(WINDOW_DRAG_JS, [[opened]])
            check(f"{mode} layout: nothing in what it opened moves the window",
                  surface and not any(c[3] for c in surface), [c[0] for c in surface if c[3]] or len(surface))
            m.script("""
              gHilalWorkspaces._closeOpenSurfaces();
              const menu = document.getElementById('hilal-workspaces-dropdown-menu');
              if (menu) menu.style.display = 'none';
            """)
            time.sleep(0.3)

        dual = m.script(DUAL_LAYOUT_JS, ["run"], asynchronous=True) or {}
        report["dual_layout"] = dual
        m.screenshot(out / "02-dual-layout.png")
        m.script(DUAL_LAYOUT_JS, ["close"], asynchronous=True)
        shown = dual.get("shown") or {}
        check("dual layout: every tab shows once, pinned tabs and folders in the sidebar and the rest on top",
              shown.get("once") and shown.get("sideIsKept") and shown.get("topIsLoose") and shown.get("folderInSide")
              and shown.get("side") == 2 and shown.get("top", 0) >= 1 and (dual.get("after") or {}).get("once"), dual)
        check("dual layout: tabs drag between the tab strip, folders and the sidebar",
              dual.get("marked") == 1 and dual.get("intoFolder") and dual.get("outOfFolder")
              and dual.get("pinnedInSidebar") and dual.get("cleared"), dual)
        m.script("gHilalShell.setTabMode(arguments[0], false)", ["vertical"])

        # Settings change the layout and density through prefs while the
        # window is open.
        m.script("Services.prefs.setStringPref('hilal.sidebar.density', 'compact'); Services.prefs.setStringPref('hilal.tabs.layoutMode', 'dual')")
        time.sleep(0.5)
        live = m.script("return [document.documentElement.getAttribute('hilal-sidebar-density'), gHilalShell.tabMode]")
        check("sidebar follows layout and density settings", live == ["compact", "dual"], live)

        # Recently closed (Arc's archive): closed tabs are listed above the
        # tabs, can be searched and open again; the session comes back on
        # the next start by default.
        closed = m.script(r"""
          const r = arguments[arguments.length - 1];
          (async () => {
            const sleep = ms => new Promise(x => setTimeout(x, ms));
            const out = { startupPage: Services.prefs.getDefaultBranch('').getIntPref('browser.startup.page') };
            const a = gBrowser.addTrustedTab('about:robots', { inBackground: true });
            const b = gBrowser.addTrustedTab('about:mozilla', { inBackground: true });
            await sleep(1500);
            gBrowser.removeTab(a);
            gBrowser.removeTab(b);
            await sleep(500);
            document.getElementById('hilal-closed-btn').click();
            await sleep(500);
            const panel = document.getElementById('hilal-closed-panel');
            out.rows = panel?.querySelectorAll('.hcl-row').length ?? 0;
            const search = panel.querySelector('.hcl-search');
            search.value = 'gort';
            search.dispatchEvent(new Event('input'));
            await sleep(100);
            out.filtered = panel.querySelectorAll('.hcl-row').length;
            const tabs = gBrowser.tabs.length;
            panel.querySelector('.hcl-row').click();
            await sleep(1500);
            out.reopened = gBrowser.tabs.length == tabs + 1 &&
              gBrowser.selectedBrowser.currentURI.spec == 'about:robots';
            out.panelClosed = !document.getElementById('hilal-closed-panel');
            gBrowser.removeTab(gBrowser.selectedTab, { skipSessionStore: true });
            return out;
          })().then(r, e => r(String(e)));
        """, asynchronous=True) or {}
        report["recently_closed"] = closed
        check("the session comes back on start, and closed tabs can be found and reopened from Recently closed",
              isinstance(closed, dict) and closed.get("startupPage") == 3 and closed.get("rows", 0) >= 2
              and closed.get("filtered") == 1 and closed.get("reopened") and closed.get("panelClosed"), closed)

        # Dragging the sidebar's edge sets its width for every window; a
        # double click goes back to the default.
        resized = m.script(r"""
          gHilalShell.setTabMode('vertical', false);
          const r = arguments[arguments.length - 1];
          (async () => {
            // The sidebar animates to its new width first.
            await new Promise(res => setTimeout(res, 700));
            const h = document.getElementById('hilal-sidebar-resizer');
            const sb = document.getElementById('hilal-sidebar');
            const before = sb.getBoundingClientRect().width;
            const b = h.getBoundingClientRect();
            const x = b.left + 3, y = b.top + 200;
            h.dispatchEvent(new PointerEvent('pointerdown', { button: 0, clientX: x, clientY: y, pointerId: 1, bubbles: true }));
            for (let i = 1; i <= 10; i++) {
              h.dispatchEvent(new PointerEvent('pointermove', { clientX: x + i * 6, clientY: y, pointerId: 1, bubbles: true }));
              await new Promise(res => setTimeout(res, 20));
            }
            h.dispatchEvent(new PointerEvent('pointerup', { clientX: x + 60, clientY: y, pointerId: 1, bubbles: true }));
            await new Promise(res => setTimeout(res, 300));
            const result = { before, after: sb.getBoundingClientRect().width, pref: Services.prefs.getIntPref('hilal.sidebar.width', 0) };
            h.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
            await new Promise(res => setTimeout(res, 500));
            result.reset = sb.getBoundingClientRect().width;
            result.prefAfterReset = Services.prefs.getIntPref('hilal.sidebar.width', 0);
            return result;
          })().then(r, e => r(String(e)));
        """, asynchronous=True) or {}
        report["sidebar_resize"] = resized
        check("dragging the sidebar edge widens it and keeps the width; a double click resets it",
              isinstance(resized, dict) and resized.get("after", 0) > resized.get("before", 0) + 40
              and resized.get("pref") == round(resized.get("after", 0))
              and resized.get("reset") == resized.get("before") and resized.get("prefAfterReset") == 0, resized)
        m.script("Services.prefs.clearUserPref('hilal.sidebar.density'); Services.prefs.setStringPref('hilal.tabs.layoutMode', 'vertical')")

        # Auto-archive (Arc): a tab unused for longer than the setting closes
        # into the session's closed tabs; pinned and fresh tabs stay.
        archive = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const sleep = ms => new Promise(x => setTimeout(x, ms));
            Services.prefs.setStringPref("hilal.tabs.archiveAfter", "12h");
            const old = Date.now() - 13 * 3600e3;
            const stale = gBrowser.addTrustedTab("about:robots", { inBackground: true });
            const pinned = gBrowser.addTrustedTab("about:mozilla", { inBackground: true });
            const fresh = gBrowser.addTrustedTab("about:license", { inBackground: true });
            gBrowser.pinTab(pinned);
            await sleep(800);
            stale.updateLastAccessed(old);
            pinned.updateLastAccessed(old);
            const closed = SessionStore.getClosedTabCountForWindow(window);
            const archived = gHilalTabArchive.sweep();
            // The session records a closed tab after its last state flush.
            for (let i = 0; i < 20 && SessionStore.getClosedTabCountForWindow(window) < closed + archived; i++) {
              await sleep(100);
            }
            const out = {
              archived,
              staleGone: !stale.isConnected,
              pinnedKept: pinned.isConnected,
              freshKept: fresh.isConnected,
              inClosed: SessionStore.getClosedTabCountForWindow(window) == closed + archived,
            };
            Services.prefs.clearUserPref("hilal.tabs.archiveAfter");
            gBrowser.unpinTab(pinned);
            gBrowser.removeTabs([pinned, fresh], { animate: false });
            return out;
          })().then(resolve, e => resolve({ error: String(e) }));
        """, asynchronous=True) or {}
        report["auto_archive"] = archive
        check("auto-archive closes a long-unused tab into Recently closed and keeps pinned and fresh tabs",
              archive.get("archived", 0) >= 1 and archive.get("staleGone") and archive.get("pinnedKept")
              and archive.get("freshKept") and archive.get("inClosed"), archive)

        # Glass window material: the pref marks the root, gives the selected
        # tab a glass pill that springs to the next selected row, and on
        # macOS turns on the window-sized element whose -moz-sidebar
        # appearance liquid-glass.patch draws as NSGlassEffectView. Turning
        # it off puts the solid frame back.
        # On Windows, read the frame right of the page above and below the
        # middle of a red-over-blue wallpaper: solid, then as glass with no
        # tint, so only what DWM draws behind the window shows. Runners have
        # no GPU, and there DWM draws Mica's plain fallback color instead of
        # the blurred wallpaper, so the wallpaper showing through is only
        # reported; what must hold is that the frame is handed to DWM (not
        # Gecko's solid frame, not a black hole).
        mica_probe = None
        if windows_split_wallpaper(*m.script("return [screen.width * devicePixelRatio, screen.height * devicePixelRatio]")):
            time.sleep(2)
            geometry = m.script("""
              const d = devicePixelRatio, x = (mozInnerScreenX + innerWidth - 4) * d;
              return [[x, (mozInnerScreenY + innerHeight * 0.2) * d], [x, (mozInnerScreenY + innerHeight * 0.8) * d]];
            """)
            mica_probe = {"points": geometry, "solid": windows_screen_pixels(geometry)}
        m.script("Services.prefs.setStringPref('hilal.glass.mode', 'glass')")
        time.sleep(1)
        m.screenshot(out / "02-glass.png")
        os_screenshot(out / "02-glass-window.png")
        if mica_probe:
            mica_probe["mica"] = m.script("return matchMedia('(-moz-windows-mica)').matches")
            m.script("Services.prefs.setIntPref('hilal.glass.opacity', 0)")
            time.sleep(1.5)
            mica_probe["untinted"] = windows_screen_pixels(mica_probe["points"])
            os_screenshot(out / "02-glass-untinted-window.png")
            m.script("Services.prefs.clearUserPref('hilal.glass.opacity')")
            time.sleep(0.5)
        if mica_probe and len(mica_probe["solid"]) == 2 and len(mica_probe["untinted"]) == 2:
            solid, untinted = mica_probe["solid"], mica_probe["untinted"]
            mica_probe["changed"] = sum(abs(a - b) for s_, u_ in zip(solid, untinted) for a, b in zip(s_, u_))
            # Red minus blue at the top, less the same at the bottom.
            tilt = lambda c: (c[0][0] - c[0][2]) - (c[1][0] - c[1][2])
            mica_probe["wallpaperTilt"] = tilt(untinted) - tilt(solid)
            report["mica_probe"] = mica_probe
            check("Windows glass hands the frame to the system's Mica backdrop",
                  mica_probe["mica"] and mica_probe["changed"] >= 24
                  and min(min(c) for c in untinted) >= 96, mica_probe)
            print(f"INFO Mica shows the wallpaper: {mica_probe['wallpaperTilt'] >= 6} "
                  f"(tilt {mica_probe['wallpaperTilt']}; runners without a GPU draw a plain color)", flush=True)
        glass = m.script(r"""
          const r = arguments[arguments.length - 1];
          (async () => {
            const sleep = ms => new Promise(x => setTimeout(x, ms));
            const root = document.documentElement;
            const onRow = () => {
              const pill = document.getElementById('hilal-glass-pill');
              const row = document.querySelector('#hilal-tab-list .hilal-tab-pill.active');
              if (!pill || pill.hidden || !row) return false;
              const p = pill.getBoundingClientRect(), a = row.getBoundingClientRect();
              return Math.abs(p.top - a.top) < 2 && Math.abs(p.height - a.height) < 2 &&
                Math.abs(p.left - a.left) < 2 && Math.abs(p.width - a.width) < 2;
            };
            const settle = async () => {
              for (let i = 0; i < 30 && !onRow(); i++) await sleep(100);
              return onRow();
            };
            const backdrop = document.getElementById('hilal-glass-backdrop');
            const result = {
              attr: root.getAttribute('hilal-glass'),
              backend: root.getAttribute('hilal-glass-backend'),
              backdrop: backdrop ? getComputedStyle(backdrop).display + ' ' + getComputedStyle(backdrop).appearance : null,
              onFirstRow: await settle(),
            };
            const first = gBrowser.selectedTab;
            const tab = gBrowser.addTrustedTab('about:blank', { inBackground: false });
            await sleep(60);
            result.moving = !!document.getElementById('hilal-glass-pill')?.hasAttribute('moving');
            result.onNewRow = await settle();
            gBrowser.selectedTab = first;
            gBrowser.removeTab(tab);

            // Pinned tabs 2D horizontal spring, workspace slide alignment, and
            // hiding the background pill while dragging (.sort-lifted).
            const p1 = gBrowser.addTrustedTab('about:blank', { inBackground: true });
            const p2 = gBrowser.addTrustedTab('about:blank', { inBackground: true });
            gBrowser.pinTab(p1);
            gBrowser.pinTab(p2);
            gBrowser.selectedTab = p1;
            const onPinned1 = await settle();
            gBrowser.selectedTab = p2;
            const onPinned2 = await settle();
            gBrowser.selectedTab = first;
            gBrowser.removeTab(p1);
            gBrowser.removeTab(p2);
            const backOnFullRow = await settle();
            result.pinned2D = !!(onPinned1 && onPinned2 && backOnFullRow);

            const track = document.getElementById('hilal-glass-pill-track');
            const list = document.getElementById('hilal-tab-list');
            gHilalShell.slideTabList(1);
            gHilalShell.renderTabs();
            const slides = [track, list].map(el => el.getAnimations().find(
              animation => animation.effect.getKeyframes()[0]?.transform?.startsWith('translateX(')
            ));
            const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (!reducedMotion && slides.every(Boolean)) {
              await Promise.all(slides.map(animation => animation.ready));
              result.slideStartDelta = Math.abs(slides[0].startTime - slides[1].startTime);
              await Promise.all(slides.map(animation => animation.finished));
            }
            await new Promise(resolve => requestAnimationFrame(resolve));
            result.slideTrackDelta = Math.abs(
              track.getBoundingClientRect().left - list.getBoundingClientRect().left
            );
            result.slideAligned = (reducedMotion || result.slideStartDelta === 0) &&
              result.slideTrackDelta < 2 && await settle();

            const activeRow = document.querySelector('#hilal-tab-list .hilal-tab-pill.active');
            activeRow?.classList.add('sort-lifted');
            await sleep(80);
            const hiddenWhileDragging = !!document.getElementById('hilal-glass-pill')?.hidden;
            activeRow?.classList.remove('sort-lifted');
            result.dragHidesPill = !!(hiddenWhileDragging && await settle());

            // Tint opacity and gradient, the color panel's Glass card, and
            // the new tab page shown over the window's glass.
            let accentSpam = 0;
            const spamObs = () => { accentSpam++; };
            Services.obs.addObserver(spamObs, 'hilal-accent-changed');
            try {
              Services.prefs.setIntPref('hilal.glass.opacity', 0);
              await sleep(100);
              result.zeroAlphaClear = /\/\s*0\)/.test(getComputedStyle(root).backgroundImage);
              Services.prefs.setIntPref('hilal.glass.opacity', 70);
              Services.prefs.setStringPref('hilal.glass.gradient', 'aurora');
              await sleep(200);
            } finally {
              Services.obs.removeObserver(spamObs, 'hilal-accent-changed');
            }
            result.sliderNoAccentSpam = accentSpam === 0;
            result.alpha = root.style.getPropertyValue('--hilal-glass-alpha');
            result.gradient = root.getAttribute('hilal-glass-gradient');

            // Color panel swatches must work in global accent mode too, and
            // picking an accent while a fixed gradient (aurora) is active
            // must switch to workspace so the chosen color shows on the glass.
            const prevAccentMode = Services.prefs.getStringPref('hilal.theme.accentMode', 'workspace');
            const prevGlobal = Services.prefs.getStringPref('hilal.theme.globalAccentColor', '#af51f5');
            Services.prefs.setStringPref('hilal.theme.accentMode', 'global');
            Services.prefs.setStringPref('hilal.theme.globalAccentColor', '#37adff');
            await sleep(150);
            const tertiaryBefore = root.style.getPropertyValue('--tertiary-container');
            gHilalShell.openThemePicker(document.getElementById('hilal-url-theme-btn') || document.getElementById('hilal-url-container'));
            await sleep(400);
            const colorPanel = document.getElementById('hilal-color-panel');
            result.panelCard = !!colorPanel?.querySelector('.hcp-glass-card input[type=range]');
            colorPanel?.querySelector('.hcp-swatches:not(.hcp-glass-gradients) .hcp-swatch[data-color="green"]')?.click();
            await sleep(200);
            result.globalSwatchWorked =
              Services.prefs.getStringPref('hilal.theme.globalAccentColor') == '#51cd00' &&
              Services.prefs.getStringPref('hilal.glass.gradient') == 'workspace' &&
              root.style.getPropertyValue('--tertiary-container') != tertiaryBefore;
            colorPanel?._dismissEvents?.abort();
            colorPanel?.remove();
            Services.prefs.setStringPref('hilal.theme.accentMode', prevAccentMode);
            Services.prefs.setStringPref('hilal.theme.globalAccentColor', prevGlobal);

            // Boost / site accent overrides a fixed gradient while on that tab.
            Services.prefs.setStringPref('hilal.glass.gradient', 'aurora');
            await sleep(100);
            gHilalShell.setBoostAccent(gBrowser.selectedBrowser, '#ff613d');
            await sleep(150);
            result.siteColorOverridesGlass = root.hasAttribute('hilal-site-color');
            gHilalShell.setBoostAccent(gBrowser.selectedBrowser, null);
            await sleep(100);

            // Boosts standalone dialog theme keeps opaque --hilal-segment in glass mode.
            const { gHilalBoostsManager } = ChromeUtils.importESModule(
              'resource:///modules/hilal/boosts/HilalBoostsManager.sys.mjs'
            );
            const dummyDoc = document.implementation.createHTMLDocument('');
            gHilalBoostsManager.applyShellTheme(window, dummyDoc);
            const boostSeg = dummyDoc.documentElement.style.getPropertyValue('--hilal-segment');
            const boostTert = dummyDoc.documentElement.style.getPropertyValue('--tertiary-container');
            result.boostDialogOpaque = !!(boostSeg && !boostSeg.includes('transparent') && boostTert);

            // Bookmarks sidebar panel receives glass attribute and live-updates accent & colorScheme.
            await SidebarController.show('viewBookmarksSidebar');
            await sleep(250);
            const sbDoc = document.getElementById('sidebar')?.contentDocument;
            const sbBefore = sbDoc?.documentElement?.style.getPropertyValue('--primary');
            gHilalShell.setWorkspaceAccent('orange');
            await sleep(150);
            const sbAfter = sbDoc?.documentElement?.style.getPropertyValue('--primary');
            const sbGlass = sbDoc?.documentElement?.getAttribute('hilal-glass');
            const sbScheme = sbDoc?.documentElement?.style.colorScheme;
            SidebarController.hide();
            gHilalShell.setWorkspaceAccent('blue');
            await sleep(100);
            result.sidebarPanelLiveSync = !!(sbBefore && sbAfter && sbBefore != sbAfter && sbGlass == 'glass' && sbScheme);

            const newTab = gBrowser.addTrustedTab('about:newtab', { inBackground: false });
            for (let i = 0; i < 30 && !newTab.linkedBrowser.hasAttribute('hilal-glass-page'); i++) await sleep(100);
            result.newTabGlass = newTab.linkedBrowser.getAttribute('transparent') == 'true';
            gBrowser.selectedTab = first;
            gBrowser.removeTab(newTab);
            Services.prefs.clearUserPref('hilal.glass.opacity');
            Services.prefs.clearUserPref('hilal.glass.gradient');
            Services.prefs.setStringPref('hilal.glass.mode', 'clear');
            await sleep(200);
            result.clear = root.getAttribute('hilal-glass');
            Services.prefs.clearUserPref('hilal.glass.mode');
            await sleep(300);
            result.off = root.getAttribute('hilal-glass');
            result.pillRemoved = !document.getElementById('hilal-glass-pill');
            result.activeRowSolid = getComputedStyle(document.querySelector('#hilal-tab-list .hilal-tab-pill.active') || root).backgroundColor;
            return result;
          })().then(r, e => r(String(e)));
        """, asynchronous=True) or {}
        report["glass"] = glass
        expected_backend = {"darwin": ("liquid", "vibrant"), "win32": ("mica",)}.get(sys.platform, ("css",))
        check("glass mode marks the window for its platform's backend and solid mode removes it",
              isinstance(glass, dict) and glass.get("attr") == "glass" and glass.get("clear") == "clear"
              and glass.get("off") is None and glass.get("backend") in expected_backend
              and (sys.platform != "darwin" or glass.get("backdrop") == "block auto"), glass)
        check("glass tint opacity and gradient apply, the color panel has a Glass card, and the new tab page is shown over the glass",
              isinstance(glass, dict) and glass.get("alpha") == "70%" and glass.get("gradient") == "aurora"
              and glass.get("panelCard") and glass.get("newTabGlass")
              and glass.get("zeroAlphaClear") and glass.get("sliderNoAccentSpam")
              and glass.get("globalSwatchWorked") and glass.get("siteColorOverridesGlass")
              and glass.get("boostDialogOpaque") and glass.get("sidebarPanelLiveSync"), glass)
        check("the selected tab's glass pill sits on its row and springs to a newly selected tab",
              isinstance(glass, dict) and glass.get("onFirstRow") and glass.get("onNewRow")
              and glass.get("pinned2D") and glass.get("slideAligned") and glass.get("dragHidesPill")
              and glass.get("pillRemoved"), glass)

        # Arc's gesture: a two-finger swipe across the sidebar (horizontal
        # wheel events) switches workspaces, once per swipe.
        swipe = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const sleep = ms => new Promise(x => setTimeout(x, ms));
            const m = gHilalWorkspaces, side = document.getElementById('hilal-sidebar');
            const list = document.getElementById('hilal-tab-list');
            const wheel = (dx, dy = 0) => side.querySelector('#hilal-tab-list').dispatchEvent(new WheelEvent('wheel', { deltaX: dx, deltaY: dy, deltaMode: 0, bubbles: true, cancelable: true }));
            const ids = m._workspaces.map(w => w.id);
            if (m._activeId != ids[0]) { m.switchTo(ids[0]); await sleep(500); }
            const out = { start: ids.indexOf(m._activeId), count: ids.length };
            // A short swipe follows the fingers, then springs back.
            for (let i = 0; i < 3; i++) { wheel(15); await sleep(16); }
            out.followed = list.style.transform;
            await sleep(500);
            out.short = { index: ids.indexOf(m._activeId), transform: list.style.transform };
            // A long swipe switches once, even with momentum after it.
            for (let i = 0; i < 12; i++) { wheel(25); await sleep(16); }
            await sleep(600);
            out.long = ids.indexOf(m._activeId);
            const tab = gBrowser.selectedTab;
            out.inContainer = !tab.hidden && m._getTabWorkspace(tab) == ids[1] &&
              tab.userContextId == m._workspaces[1].containerId;
            // Vertical scrolling never switches.
            for (let i = 0; i < 12; i++) { wheel(3, 40); await sleep(16); }
            await sleep(400);
            out.vertical = ids.indexOf(m._activeId);
            // Swiping the other way goes back.
            for (let i = 0; i < 8; i++) { wheel(-25); await sleep(16); }
            await sleep(600);
            out.back = ids.indexOf(m._activeId);
            return out;
          })().then(resolve, e => resolve({ error: String(e) }));
        """, asynchronous=True) or {}
        report["workspace_swipe"] = swipe
        check("first visit to a starter workspace opens a tab in its container",
              swipe.get("inContainer"), swipe)
        check("a swipe across the sidebar follows the fingers and switches workspaces once; vertical scrolling does not",
              swipe.get("count", 0) >= 2 and swipe.get("followed") and swipe.get("short") == {"index": 0, "transform": ""}
              and swipe.get("long") == 1 and swipe.get("vertical") == 1 and swipe.get("back") == 0, swipe)

        # Tab previews on hover: a card with the page's thumbnail and title
        # beside a background tab's row.
        preview = m.script(r"""
          const r = arguments[arguments.length - 1];
          (async () => {
            const sleep = ms => new Promise(x => setTimeout(x, ms));
            const tab = gBrowser.addTrustedTab("about:robots", { inBackground: true });
            await sleep(1500);
            const row = [...document.querySelectorAll(".hilal-tab-pill, .hilal-htab")].find(el => el._tab == tab && el.getClientRects().length);
            row.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
            await sleep(1200);
            const card = document.getElementById("hilal-tab-preview");
            const out = {
              shown: !!card && !card.hidden,
              title: card?.querySelector(".htp-title").textContent,
              thumb: !!card?.querySelector(".htp-thumb canvas"),
              beside: card && card.getBoundingClientRect().left >= row.getBoundingClientRect().right - 2,
            };
            gBrowser.removeTab(tab, { animate: false });
            return out;
          })().then(r, e => r({ error: String(e) }));
        """, asynchronous=True) or {}
        report["tab_preview"] = preview
        check("hovering a background tab shows its preview card with a thumbnail beside the row",
              preview.get("shown") and preview.get("thumb") and preview.get("beside"), preview)

        # Media controls (Arc): a background tab's media gets a card above the
        # sidebar footer with play/pause, next where the site offers it, and a
        # jump to the tab. CI has no audio device, so a stand-in with the
        # MediaController shape drives the card.
        media = m.script(r"""
          const r = arguments[arguments.length - 1];
      (async () => {
        const sleep = ms => new Promise(x => setTimeout(x, ms));
        const home = gBrowser.selectedTab;
        const tab = gBrowser.addTrustedTab("about:robots", { inBackground: true });
        await sleep(1000);
        // A stand-in with the MediaController shape: the card only uses these.
        const calls = [];
        const stub = Object.assign(new EventTarget(), {
          isActive: true, isPlaying: true, supportedKeys: ["play", "pause", "nexttrack"],
          getMetadata: () => ({ title: "Test tone", artist: "Hilal" }),
          play() { calls.push("play"); this.isPlaying = true; this.dispatchEvent(new Event("playbackstatechange")); },
          pause() { calls.push("pause"); this.isPlaying = false; this.dispatchEvent(new Event("playbackstatechange")); },
          nextTrack() { calls.push("next"); }, prevTrack() { calls.push("prev"); },
        });
        gHilalMedia.track(tab, stub);
        const card = document.getElementById("hilal-media-card");
        const out = {
          inSidebar: !!card?.closest("#hilal-sidebar"), shown: card && !card.hidden,
          title: card.querySelector(".hmc-title").textContent, subtitle: card.querySelector(".hmc-subtitle").textContent,
          prevHidden: card.querySelector(".hmc-prev").hidden, nextShown: !card.querySelector(".hmc-next").hidden,
        };
        card.querySelector(".hmc-play").click();
        out.pauseIcon = card.querySelector(".hmc-play").textContent.trim();
        card.querySelector(".hmc-next").click();
        card.querySelector(".hmc-play").click();
        out.calls = calls.join(",");
        card.querySelector(".hmc-source").click();
        await sleep(300);
        out.jumped = gBrowser.selectedTab == tab;
        gHilalMedia.track(null);
        out.hiddenAfter = card.hidden;
        gBrowser.selectedTab = home;
        gBrowser.removeTab(tab, { animate: false });
        return out;
      })().then(r, e => r("ERR " + e + e.stack));
        """, asynchronous=True) or {}
        report["media_controls"] = media
        check("media controls show a background tab's track in the sidebar and drive its playback",
              media.get("inSidebar") and media.get("shown") and media.get("title") == "Test tone"
              and media.get("prevHidden") and media.get("nextShown") and media.get("calls") == "pause,next,play"
              and media.get("jumped") and media.get("hiddenAfter"), media)

        # No scrollbar beside the tabs, even with classic scrollbars; a list
        # longer than the sidebar fades at its edge instead.
        scroll = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const m = gHilalWorkspaces;
            const extra = [];
            for (let i = 0; i < 30; i++) extra.push(m._createWorkspaceTab(m._activeId, { select: false }));
            await new Promise(r => setTimeout(r, 600));
            const list = document.getElementById('hilal-tab-list');
            list.scrollTop = 0;
            for (let i = 0; i < 10 && !list.hasAttribute('overflow-after'); i++) {
              await new Promise(r => window.requestAnimationFrame(r));
            }
            await window.promiseDocumentFlushed(() => {});
            const result = {
              burstRendered: extra.every(tab => Array.from(list.children).some(row => row._tab === tab)),
              gutter: list.offsetWidth - list.clientWidth,
              scrollbar: getComputedStyle(list).scrollbarWidth,
              longer: list.scrollHeight > list.clientHeight,
              fadeAfter: list.hasAttribute('overflow-after'),
            };
            list.scrollTop = list.scrollHeight;
            for (let i = 0; i < 10 && !list.hasAttribute('overflow-before'); i++) {
              await new Promise(r => window.requestAnimationFrame(r));
            }
            result.fadeAtBottom = list.hasAttribute('overflow-before') && !list.hasAttribute('overflow-after');
            list.scrollTop = 0;
            for (const t of extra) gBrowser.removeTab(t, { animate: false });
            return result;
          })().then(resolve, e => resolve({ error: String(e) }));
        """, asynchronous=True) or {}
        check("the tab list shows no scrollbar and fades at an edge with more tabs",
              scroll.get("gutter") == 0 and scroll.get("scrollbar") == "none" and scroll.get("longer")
              and scroll.get("burstRendered") and scroll.get("fadeAfter") and scroll.get("fadeAtBottom"), scroll)

        membership = m.script("""
          const rows = Array.from({length: 500}, () => ({}));
          const map = new Map(rows.map(row => [row, {}]));
          let reads = 0;
          const visible = new Proxy(rows, {get(array, key) {
            if (typeof key == "string" && /^[0-9]+$/.test(key)) reads++;
            return Reflect.get(array, key);
          }});
          gHilalShell.retireTabElements(null, map, visible);
          return {reads, retained: map.size};
        """)
        check("500 unchanged tab rows use a single membership pass",
              membership == {"reads": 500, "retained": 500}, membership)

        # Load a page in the content process.
        page = "data:text/html;charset=utf-8,<title>Hilal smoke</title><h1 style='font:48px sans-serif'>Hilal smoke page</h1>"
        m.script("gBrowser.selectedBrowser.loadURI(Services.io.newURI(arguments[0]), {triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal()})", [page])
        check("page loads in a tab", wait_for(m, "return gBrowser.selectedBrowser.contentTitle == 'Hilal smoke'", 30))
        probe_workspace('page loaded')
        time.sleep(1)
        m.screenshot(out / "03-page.png")

        # Typing shows suggestions a screen reader can follow; Escape closes
        # them, and a second Escape puts the page address back.
        m.script("""
          const input = document.getElementById('hilal-url-input');
          input.focus();
          input.value = 'hilal smoke typed';
          input.dispatchEvent(new Event('input'));
        """)
        shown = wait_for(m, "return document.getElementById('hilal-search-dropdown').style.display == 'flex'", 10)
        typed = m.script("""
          const input = document.getElementById('hilal-url-input');
          const esc = () => input.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
          const open = {
            expanded: input.getAttribute('aria-expanded'),
            role: input.getAttribute('role'),
            options: document.querySelectorAll('#hilal-search-dropdown [role=option]').length,
          };
          esc();
          const afterFirst = { expanded: input.getAttribute('aria-expanded'), value: input.value };
          esc();
          const afterSecond = input.value;
          input.blur();
          return { open, afterFirst, afterSecond, url: gBrowser.currentURI.spec };
        """)
        check("address bar suggestions are exposed as a combobox",
              shown and typed["open"]["expanded"] == "true" and typed["open"]["role"] == "combobox" and typed["open"]["options"] > 0, typed)
        check("Escape closes suggestions, then restores the page address",
              typed["afterFirst"] == {"expanded": "false", "value": "hilal smoke typed"} and typed["afterSecond"] == typed["url"], typed)

        current_query = m.script("""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const shell = gHilalShell, pending = new Map();
            const history = shell.queryPlacesHistory;
            shell.queryPlacesHistory = q => new Promise(done => pending.set(q, done));
            try {
              const old = shell.fetchAndRenderSuggestions("old query");
              const next = shell.fetchAndRenderSuggestions("new query");
              pending.get("new query")([]); await next;
              pending.get("old query")([]); await old;
              const newest = shell._suggestions[0]?.query == "new query";
              const dismissed = shell.fetchAndRenderSuggestions("dismissed query");
              shell.hideSuggestions();
              pending.get("dismissed query")([]); await dismissed;
              return newest && !shell._suggestions.length;
            } finally {
              shell.queryPlacesHistory = history;
              shell.hideSuggestions();
            }
          })().then(resolve, e => resolve(String(e)));
        """, asynchronous=True)
        check("late results preserve the latest search and respect dismissal", current_query is True, current_query)

        # The welcome's sidebar layout turns a new tab into a search bar over
        # the page: what is entered there opens in a new tab, Escape opens none.
        bar = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const earlier = gBrowser.addTrustedTab('about:blank#recent', { inBackground: true });
            await new Promise(r => setTimeout(r, 300));
            const before = gBrowser.tabs.length;
            BrowserCommands.openTab({});
            await new Promise(r => setTimeout(r, 500));
            const result = {
              mode: Services.prefs.getStringPref('hilal.newtab.mode', ''),
              opened: !!document.getElementById('hilal-command-bar'),
              noTabYet: gBrowser.tabs.length == before,
              // Empty, it lists the tabs used last.
              recent: gHilalShell._suggestions.some(item => item.type == 'tab' && item.tab == earlier),
            };
            const input = document.getElementById('hilal-url-input');
            input.value = 'about:robots';
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
            await new Promise(r => setTimeout(r, 1500));
            Object.assign(result, {
              newTab: gBrowser.tabs.length == before + 1,
              url: gBrowser.currentURI.spec,
              closed: !document.getElementById('hilal-command-bar'),
              fieldBack: document.getElementById('hilal-url-container')?.parentNode?.id == 'hilal-topbar',
            });
            BrowserCommands.openTab({});
            // Browser actions are found by name and chosen first. The query
            // is the start of each word of the action's name in the browser's
            // own language ("new priv" in English).
            const actionName = (await HilalToolbarLayout.labels())['private-window'] || 'New private window';
            input.value = actionName.split(/\s+/).map(word => word.slice(0, 4)).join(' ');
            input.dispatchEvent(new Event('input'));
            // Results settle after the live search suggestions come back.
            for (let i = 0; i < 40 && gHilalShell._suggestions[0]?.type != 'action'; i++) {
              await new Promise(r => setTimeout(r, 200));
            }
            const first = gHilalShell._suggestions[0];
            result.action = first?.type == 'action' && gHilalShell._selectedSuggestionIndex == 0 ? first.label : null;
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            const closeDeadline = Date.now() + 1000;
            while (document.getElementById('hilal-command-bar') && Date.now() < closeDeadline) {
              await new Promise(r => setTimeout(r, 25));
            }
            result.escapeCloses = !document.getElementById('hilal-command-bar') && gBrowser.tabs.length == before + 1;
            gBrowser.removeTab(gBrowser.selectedTab);
            gBrowser.removeTab(earlier);
            return result;
          })().then(resolve, e => resolve({ error: String(e) }));
        """, asynchronous=True) or {}
        report["command_bar"] = bar
        check("new tab opens a search bar over the page and its result in a new tab",
              bar.get("mode") == "commandbar" and bar.get("opened") and bar.get("noTabYet") and bar.get("recent") and bar.get("newTab")
              and bar.get("url") == "about:robots" and bar.get("closed") and bar.get("fieldBack"), bar)
        check("Escape closes the search bar without opening a tab", bar.get("escapeCloses"), bar)
        check("the search bar finds browser actions by name", bool(bar.get("action")), bar)

        # A page open in a tab is offered once, as that tab, not again from
        # history.
        dupes = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const url = 'http://127.0.0.1:9/hilal-smoke-dupe';
            await PlacesUtils.history.insert({ url, title: 'Hilal smoke dupe', visits: [{ date: new Date() }] });
            const tab = gBrowser.addTrustedTab(url, { inBackground: true });
            for (let i = 0; i < 50 && tab.linkedBrowser.currentURI.spec != url; i++) {
              await new Promise(r => setTimeout(r, 100));
            }
            BrowserCommands.openTab({});
            await new Promise(r => setTimeout(r, 500));
            const input = document.getElementById('hilal-url-input');
            input.value = 'hilal-smoke-dupe';
            input.dispatchEvent(new Event('input'));
            for (let i = 0; i < 40 && !gHilalShell._suggestions.some(s => s.type == 'history' || s.type == 'tab'); i++) {
              await new Promise(r => setTimeout(r, 200));
            }
            await new Promise(r => setTimeout(r, 800));
            const rows = gHilalShell._suggestions.filter(s => (s.url || s.sub) == url).map(s => s.type);
            // A pointer resting over the results does not pick a row; one
            // that moves does.
            const row = document.querySelectorAll('#hilal-search-dropdown .hilal-search-item')[1];
            const move = (x, y) => row?.dispatchEvent(new MouseEvent('mousemove', { screenX: x, screenY: y, bubbles: true }));
            const before = gHilalShell._selectedSuggestionIndex;
            move(400, 300);
            move(400, 300);
            const resting = gHilalShell._selectedSuggestionIndex;
            move(420, 310);
            const moved = gHilalShell._selectedSuggestionIndex;
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            gBrowser.removeTab(tab);
            await PlacesUtils.history.remove(url);
            return { rows, hover: { row: !!row, before, resting, moved } };
          })().then(resolve, e => resolve({ error: String(e) }));
        """, asynchronous=True) or {}
        check("a page open in a tab is offered once in the search bar", dupes.get("rows") == ["tab"], dupes)
        hover = dupes.get("hover") or {}
        check("a resting pointer leaves the chosen result alone; moving it picks the row under it",
              hover.get("row") and hover.get("resting") == hover.get("before") and hover.get("moved") == 1, dupes)

        # The new tab page, for those who keep it.
        m.script("Services.prefs.setStringPref('hilal.newtab.mode', 'page')")
        before = m.script("return gBrowser.tabs.length")
        m.script("gHilalShell.openNewTab()")
        check("new tab opens", wait_for(m, f"return gBrowser.tabs.length == {before + 1}", 10))
        probe_workspace('new tab opened')
        time.sleep(2)
        m.screenshot(out / "04-new-tab.png")
        check("new tab page loads", "newtab" in m.script("return gBrowser.selectedBrowser.currentURI.spec") or "hilal" in m.script("return gBrowser.selectedBrowser.currentURI.spec"),
              m.script("return gBrowser.selectedBrowser.currentURI.spec"))

        # The clock's shapes are masks; if they fail to load, the digits float
        # on nothing (CSS masks are fetched with CORS).
        chrome_handle = m.send("WebDriver:GetWindowHandle")
        chrome_handle = chrome_handle.get("value", chrome_handle) if isinstance(chrome_handle, dict) else chrome_handle
        m.context("content")
        handles = m.send("WebDriver:GetWindowHandles")
        handles = handles.get("value", handles) if isinstance(handles, dict) else handles
        rect = clock = None
        for handle in reversed(handles):
            m.send("WebDriver:SwitchToWindow", {"handle": handle})
            rect = m.script("const e = document.querySelector('.clock-hours'); if (!e) return null; const r = e.getBoundingClientRect(); const s = getComputedStyle(e.querySelector('.clock-shape')); return [r.x, r.y, r.width, r.height, s.maskImage, s.clipPath]")
            if rect:
                clock = m.script("""
                  const period = document.getElementById('clock-period');
                  const format = new Intl.DateTimeFormat(undefined, {hour: 'numeric'}).resolvedOptions();
                  return {
                    locale: format.locale,
                    hourCycle: format.hourCycle,
                    period: period.textContent,
                    inClock: !!period.closest('.clock'),
                    chip: document.querySelector('.clock-date').textContent.trim(),
                  };
                """)
                newtab_csp = m.script(NEWTAB_CSP_JS)
                # A javascript: link runs after the click returns.
                time.sleep(1)
                newtab_csp["titleAfter"] = m.script("return document.title")
                break
        m.context("chrome")
        m.send("WebDriver:SwitchToWindow", {"handle": chrome_handle})
        if rect:
            report["newtab_csp"] = newtab_csp
            check("new tab shows its shortcuts and clock under its CSP",
                  newtab_csp["csp"] and newtab_csp["tiles"] > 0 and newtab_csp["iconsLoaded"] == newtab_csp["icons"]
                  and newtab_csp["clock"] and newtab_csp["iconFont"], newtab_csp)
            check("new tab CSP blocks inline scripts and javascript: links",
                  newtab_csp["titleAfter"] == newtab_csp["titleBefore"], newtab_csp)
        # drawSnapshot paints a mask that failed to load as if there were none,
        # while the screen hides the element, so also require no mask at all.
        pixels = m.script(SHAPE_PIXELS_JS, [rect[:4]], asynchronous=True) if rect else {"error": "no clock on the new tab page"}
        drawn = "inside" in pixels and sum(abs(a - b) for a, b in zip(pixels["inside"][:3], pixels["corner"][:3])) > 24
        if rect:
            pixels["mask"], pixels["clip"] = rect[4], rect[5]
        drawn = drawn and rect[4] == "none" and "hilal-shape" in rect[5]
        check("new tab clock shapes are drawn", drawn, pixels)
        # In 12-hour locales AM/PM belongs to the clock, not the date chip
        # ("Monday, November 23 PM"). CI runs en-US, which is 12h; local runs may
        # resolve to plain "en" in other regions, which is still 12h.
        if args.locale == "tr":
            clock_ok = bool(clock) and not clock["period"] and clock["inClock"]
        else:
            clock_ok = bool(clock) and clock["locale"].startswith("en") and clock["hourCycle"] in ("h11", "h12") \
                and bool(clock["period"]) and clock["inClock"] and clock["period"] not in clock["chip"]
        check("new tab clock keeps AM/PM with the time, not on the date", clock_ok, clock)

        # The page follows its hilal.newtab.* prefs while open (they change
        # from its Customize sheet or from Settings), and the sheet opens on
        # it, translated.
        m.script("""
          Services.prefs.setBoolPref('hilal.newtab.date', false);
          Services.prefs.setStringPref('hilal.newtab.background.color', 'rose');
          Services.prefs.setStringPref('hilal.newtab.background', 'color');
        """)
        time.sleep(1)
        custom = None
        m.context("content")
        for handle in reversed(handles):
            m.send("WebDriver:SwitchToWindow", {"handle": handle})
            if m.script("return !!document.getElementById('customize-button')"):
                custom = m.script("""
                  const resolve = arguments[arguments.length - 1];
                  (async () => {
                    const root = document.documentElement;
                    const result = {
                      background: root.dataset.background,
                      color: root.dataset.color,
                      dateHidden: document.querySelector('.clock-date').getBoundingClientRect().height == 0,
                      controlsDeferred: document.getElementById('sheet-title') === null,
                    };
                    document.getElementById('customize-button').click();
                    await new Promise(r => setTimeout(r, 800));
                    const sheet = document.getElementById('customize-sheet');
                    result.open = sheet.open;
                    result.title = document.getElementById('sheet-title').textContent;
                    result.swatches = sheet.querySelectorAll('.swatch').length;
                    result.checked = sheet.querySelector('input[name=background]:checked')?.value;
                    result.dateSwitch = sheet.querySelector('input[name=date]').checked;
                    result.labels = [...sheet.querySelectorAll('.swatch-label, .segment-row > span, .segmented span')]
                      .filter(l => !l.textContent.trim()).length;
                    return result;
                  })().then(resolve, e => resolve({ error: String(e) }));
                """, asynchronous=True)
                if custom.get("open"):
                    element = m.send("WebDriver:FindElement", {
                        "using": "css selector", "value": "#customize-sheet input[name=date]"
                    })
                    element = element.get("value", element)
                    m.send("WebDriver:ElementClick", {"id": element["element-6066-11e4-a52e-4f735466cecf"]})
                break
        m.context("chrome")
        m.send("WebDriver:SwitchToWindow", {"handle": chrome_handle})
        check("a trusted Customize click updates the new-tab date preference",
              bool(custom and custom.get("open")) and
              wait_for(m, 'return Services.prefs.getBoolPref("hilal.newtab.date")', 10))
        time.sleep(0.5)
        m.screenshot(out / "04-new-tab-customize.png")
        if custom and custom.get("open"):
            m.context("content")
            m.send("WebDriver:SwitchToWindow", {"handle": handle})
            m.script("document.getElementById('sheet-close').click()")
            settled = wait_for(m, """
              const sheet = document.getElementById("customize-sheet");
              return !sheet.open && !sheet.hasAttribute("closing") &&
                !document.documentElement.classList.contains("sheet-open");
            """, 5)
            check("closing the Customize sheet clears its animated state", settled)
            m.context("chrome")
            m.send("WebDriver:SwitchToWindow", {"handle": chrome_handle})
        m.script("""
          for (const name of ['date', 'background', 'background.color']) {
            Services.prefs.clearUserPref('hilal.newtab.' + name);
          }
        """)
        report["newtab_customize"] = custom
        title = {"tr": "Özelleştir"}.get(args.locale, "Customize")
        check("a new tab customization pref changes the open page, and the Customize sheet opens",
              bool(custom) and custom.get("background") == "color" and custom.get("color") == "rose"
              and custom.get("dateHidden") and custom.get("controlsDeferred")
              and custom.get("open") and custom.get("title") == title
              and custom.get("swatches") == 9 and custom.get("checked") == "rose"
              and custom.get("dateSwitch") is False and custom.get("labels") == 0, custom)

        image_recovery = m.script("""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const {importBackgroundImage, resetSettings} =
              ChromeUtils.importESModule("resource:///actors/HilalNewTabParent.sys.mjs");
            const dir = PathUtils.join(PathUtils.profileDir, "hilal-newtab");
            const old = "background-101.jpg";
            await IOUtils.makeDirectory(dir, {ignoreExisting: true});
            await IOUtils.write(PathUtils.join(dir, old), new Uint8Array([1]));
            Services.prefs.setStringPref("hilal.newtab.background.image", old);
            try {
              await importBackgroundImage(window, PathUtils.join(dir, "absent"));
              return false;
            } catch {
              const kept = Services.prefs.getStringPref("hilal.newtab.background.image") === old &&
                await IOUtils.exists(PathUtils.join(dir, old));
              await resetSettings();
              return kept && !(await IOUtils.exists(dir));
            }
          })().then(resolve, e => resolve(String(e)));
        """, asynchronous=True)
        check("failed wallpaper import preserves the selected file and reset clears it", image_recovery is True, image_recovery)

        # Material You from the background image: seeds come from its vivid
        # colors (grays only from a gray image), and a custom seed stays the
        # workspace's color when the workspaces are read back.
        seeds = m.script("""
          const { extractSeedColors } = ChromeUtils.importESModule("resource:///actors/HilalNewTabParent.sys.mjs");
          const image = (...colors) => {
            const data = new Uint8ClampedArray(64 * 4 * colors.length);
            colors.forEach(([r, g, b], c) => {
              for (let i = 0; i < 64; i++) data.set([r, g, b, 255], (c * 64 + i) * 4);
            });
            return { data };
          };
          const hue = hex => {
            const n = parseInt(hex.slice(1), 16);
            return MaterialYouTheme.srgbToOklch(n >> 16, (n >> 8) & 255, n & 255).H;
          };
          const mixed = extractSeedColors(image([200, 40, 40], [128, 128, 128], [40, 80, 200], [128, 128, 128]));
          const gray = extractSeedColors(image([120, 120, 120], [130, 130, 130]));
          const mgr = gHilalWorkspaces;
          const before = mgr._getWorkspaceById(mgr._activeId).color;
          gHilalShell.setWorkspaceAccent("#336699");
          mgr._loadData();
          const kept = mgr._getWorkspaceById(mgr._activeId).color;
          gHilalShell.setWorkspaceAccent(before);
          return { mixed, mixedHues: mixed.map(hue).map(Math.round), gray, kept, theme: kept && MaterialYouTheme.hexToRgb(kept) };
        """)
        report["newtab_seeds"] = seeds
        check("background image seeds prefer vivid colors and a custom seed stays the workspace color",
              len(seeds.get("mixed") or []) == 2 and len(seeds.get("gray") or []) == 1
              and seeds.get("kept") == "#336699", seeds)

        m.script("gBrowser.removeTab(gBrowser.selectedTab)")
        check("tab closes", wait_for(m, f"return gBrowser.tabs.length == {before}", 10))
        probe_workspace('tab closed')

        # Both tab lists show a mute button for muted or noisy tabs and draw
        # pinned tabs as favicon tiles without a close button (#47).
        tab_state = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          const tab = gBrowser.addTrustedTab("about:blank");
          gBrowser.selectedTab = tab;
          tab.toggleMuteAudio();
          gBrowser.pinTab(tab);
          const shown = el => !!el && el.checkVisibility();
          const look = mode => new Promise(done => {
            gHilalShell.setTabMode(mode, false);
            setTimeout(() => {
              const row = [...document.querySelectorAll(".hilal-tab-pill, .hilal-htab")]
                .find(r => r.tab == tab && r.checkVisibility());
              const sound = row?.querySelector(".hilal-tab-sound-btn, .hilal-htab-sound-btn");
              done({
                pinned: row?.hasAttribute("pinned"),
                tile: shown(row?.querySelector(".hilal-tab-favicon, .hilal-htab-favicon"))
                  && !shown(row?.querySelector(".hilal-tab-title, .hilal-htab-title"))
                  && row.getBoundingClientRect().width < 64,
                close: shown(row?.querySelector(".hilal-tab-close-btn, .hilal-htab-close-btn")),
                sound: shown(sound) && sound.textContent.trim(),
              });
            }, 400);
          });
          (async () => {
            const vertical = await look("vertical");
            const horizontal = await look("horizontal");
            gHilalShell.setTabMode("vertical", false);
            await new Promise(r => setTimeout(r, 300));
            [...document.querySelectorAll(".hilal-tab-pill")].find(r => r.tab == tab)
              ?.querySelector(".hilal-tab-sound-btn")?.click();
            const unmuted = !tab.muted;
            gBrowser.unpinTab(tab);
            gBrowser.removeTab(tab);
            resolve({ vertical, horizontal, unmuted });
          })();
        """, asynchronous=True)
        want = {"pinned": True, "tile": True, "close": False, "sound": "volume_off"}
        check("pinned and muted tabs are favicon tiles with a mute button in both tab lists",
              tab_state["vertical"] == want and tab_state["horizontal"] == want and tab_state["unmuted"],
              tab_state)

        # Release-critical pieces that only show up in a running browser.
        addons = None
        deadline = time.time() + 30
        while time.time() < deadline:
            addons = m.script(ADDONS_JS, asynchronous=True)
            if any(a["id"] == "uBlock0@raymondhill.net" and a["active"] for a in addons):
                break
            time.sleep(1)
        report["addons"] = addons
        check("bundled uBlock Origin is installed and active",
              any(a["id"] == "uBlock0@raymondhill.net" and a["active"] for a in addons), addons)

        # The shell borrows pinned extension buttons from CustomizableUI. An
        # unpinned button must go back to CustomizableUI, not be destroyed,
        # or pinning it again shows nothing.
        pin_js = r"""
          const resolve = arguments[arguments.length - 1];
          const id = "ublock0_raymondhill_net-browser-action";
          const where = () => {
            const node = document.getElementById(id);
            return node ? (node.closest('#hilal-extensions-slot') ? 'shell' : 'firefox') : 'gone';
          };
          const states = [];
          const step = area => new Promise(done => {
            CustomizableUI.addWidgetToArea(id, area);
            setTimeout(() => { states.push(where()); done(); }, 500);
          });
          (async () => {
            await step("nav-bar");
            await step(CustomizableUI.AREA_ADDONS);
            await step("nav-bar");
            CustomizableUI.addWidgetToArea(id, CustomizableUI.AREA_ADDONS);
            resolve(states);
          })();
        """
        pins = m.script(pin_js, asynchronous=True)
        check("an extension pinned, unpinned and pinned again shows in the top bar each time it is pinned",
              pins == ["shell", "firefox", "shell"], pins)

        indicators = check_toolbar_indicators(m)
        check("downloads, menu and extensions buttons show Firefox's progress, badges and attention dot over their icons",
              isinstance(indicators, dict) and len(indicators) == 7 and all(v is True for v in indicators.values()), indicators)

        # Firefox's customize mode edits the toolbar the shell hides; every
        # way into it opens the shell's own editor instead.
        customize = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          const tabs = gBrowser.tabs.length;
          document.getElementById("cmd_CustomizeToolbars").doCommand();
          setTimeout(() => {
            const sheet = document.getElementById("hilal-customize-sheet");
            resolve({
              editor: !!sheet && document.documentElement.hasAttribute("hilal-customizing"),
              firefoxMode: document.documentElement.hasAttribute("customizing"),
              tabsAdded: gBrowser.tabs.length - tabs,
              zones: [...document.querySelectorAll(".hilal-tb-dropzone")].map(z => z.dataset.area),
              tiles: document.querySelectorAll(".hcz-tile").length,
              presets: document.querySelectorAll(".hcz-preset").length,
              untranslated: [...(sheet?.querySelectorAll("[data-l10n-id]") || [])]
                .filter(e => !e.textContent.trim() && !e.getAttribute("aria-label") && !e.title)
                .map(e => e.getAttribute("data-l10n-id")),
              // In the sidebar layout the sheet floats beside the sidebar,
              // and the bottom row's real buttons give way to the chips.
              sidebarLayout: document.documentElement.hasAttribute("hilal-sidebar-toolbar"),
              sheetBeside: (() => {
                const box = sheet?.getBoundingClientRect();
                const side = document.getElementById("hilal-sidebar")?.getBoundingClientRect();
                return !!box && !!side && box.left >= side.right && box.width >= 400 && box.right <= window.innerWidth;
              })(),
              footerButtonsShown: [...document.querySelectorAll("#hilal-sidebar-footer #hilal-top-right-group > [data-hilal-item]")]
                .filter(e => e.checkVisibility()).length,
            });
          }, 1000);
        """, asynchronous=True)
        check("Customize toolbar opens Hilal's editor, not Firefox's customize mode",
              customize["editor"] and not customize["firefoxMode"] and customize["tabsAdded"] == 0
              and customize["zones"] == ["start", "url", "end"] and customize["tiles"] > 0
              and customize["presets"] == 4 and not customize["untranslated"], customize)
        if customize.get("sidebarLayout"):
            check("in the sidebar layout the toolbar editor floats beside the sidebar and only chips show in its bottom row",
                  customize.get("sheetBeside") and customize.get("footerButtonsShown") == 0, customize)
        m.screenshot(out / "11-customize-editor.png")

        # Edits in the editor reach every window only when saved.
        layout = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          const L = HilalToolbarLayout;
          const shown = area => [...L.areaElement(area).children]
            .map(c => c.getAttribute("data-hilal-item")).filter(Boolean);
          const chips = () => [...document.querySelectorAll('.hilal-tb-dropzone[data-area="start"] > .hilal-tb-chip')];
          chips()[2].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", altKey: true, bubbles: true }));
          document.querySelector('.hcz-tile[data-item="home"]').click();
          L.remove("end", L.editor.layout.areas.end.indexOf("menu"));
          document.querySelector('.hcz-segmented[data-option="buttons"] [data-value="compact"]').click();
          const beforeSave = Services.prefs.getStringPref("hilal.toolbar.layout", "");
          document.querySelector(".hcz-done").click();
          const win = OpenBrowserWindow();
          win.addEventListener("load", () => setTimeout(() => {
            const other = win.HilalToolbarLayout;
            const result = {
              beforeSave,
              start: shown("start"),
              end: shown("end"),
              compact: document.documentElement.getAttribute("hilal-toolbar-buttons"),
              otherStart: [...other.areaElement("start").children].map(c => c.getAttribute("data-hilal-item")).filter(Boolean),
              editorClosed: !document.documentElement.hasAttribute("hilal-customizing"),
            };
            win.close();
            Services.prefs.clearUserPref("hilal.toolbar.layout");
            setTimeout(() => {
              result.resetStart = shown("start");
              resolve(result);
            }, 300);
          }, 2000), { once: true });
        """, asynchronous=True)
        check("toolbar edits are saved on Done, keep the menu, and show in new windows",
              layout["beforeSave"] == "" and layout["editorClosed"]
              and layout["start"] == ["back", "reload", "forward"]
              and layout["end"][-2:] == ["home", "menu"] and layout["compact"] == "compact"
              and layout["otherStart"] == layout["start"]
              and layout["resetStart"] == ["back", "forward", "reload"], layout)
        # Unknown !words are not bangs and stay in the search (#45).
        bang_search = m.script(r"""
          const { HilalBangs } = ChromeUtils.importESModule("resource:///modules/HilalBangs.sys.mjs");
          const { UrlbarUtils } = ChromeUtils.importESModule("moz-src:///browser/components/urlbar/UrlbarUtils.sys.mjs");
          const { SearchService } = ChromeUtils.importESModule("moz-src:///toolkit/components/search/SearchService.sys.mjs");
          const engine = SearchService.defaultEngine;
          const q = s => new URL(UrlbarUtils.getSearchQueryUrl(engine, s)[0]).searchParams;
          const terms = s => [...q(s).values()].join(" ");
          return {
            unknown: terms("!important css"),
            alone: terms("!important"),
            known: HilalBangs.resolveQuery("!g kittens", { fallbackToDuckDuckGo: true })?.url || "",
          };
        """)
        check("unknown !words are searched as typed and known bangs still resolve",
              "!important css" in bang_search["unknown"] and "!important" in bang_search["alone"]
              and "kittens" in bang_search["known"], bang_search)
        locales = m.script("return Services.locale.availableLocales")
        report["locales"] = locales
        check("Turkish is built in", "tr" in locales, locales)
        arc = m.script(ARC_IMPORT_JS, asynchronous=True) or {}
        m.screenshot(out / "02-arc-import.png")
        arc["cleanedUp"] = m.script(ARC_CLEANUP_JS, asynchronous=True)
        report["arc_import"] = arc
        if not sys.platform.startswith("linux"):
            check("Arc is offered in the import wizard", arc.get("registered"), arc)
        check("Arc import saves Spaces and Favorites as bookmarks",
              arc.get("migrated") and arc.get("bookmarks") == [["Favorites", 1], ["Arc smoke", 2]], arc)
        check("Arc import makes a workspace per Space with its pinned tabs, in its container",
              arc.get("workspace") and arc["workspace"]["emoji"] == "\U0001F680"
              and arc.get("spaceTabs") == ["https://example.com/arc-one", "https://example.com/arc-three",
                                           "https://example.com/arc-two"]
              and arc.get("spaceTabsInContainer") and arc.get("spaceTabsHidden") and arc.get("activeKept"), arc)
        # Hilal's tab lists do not draw tab groups, so folders stay bookmarks only.
        check("Arc import pins Favorites, makes no hidden tab groups and loads nothing up front",
              arc.get("pinned") == ["https://example.com/arc-fav"] and arc.get("lazy")
              and arc.get("group") is None, arc)
        check("importing from Arc twice does not open its tabs twice", arc.get("reimportAddsNoTabs"), arc)
        check("Arc imports only the selected profile", arc.get("secondProfileAvailable") and arc.get("onlySelectedProfile"), arc)
        check("retrying Arc import preserves the bookmark tree", arc.get("reimportKeepsBookmarks"), arc)
        check("Arc import test cleaned up after itself", arc.get("cleanedUp"), arc)
        groups = m.script(TAB_GROUPS_SETUP_JS, asynchronous=True) or {}
        m.screenshot(out / "02-tab-groups.png")
        groups.update(m.script(TAB_GROUPS_JS, asynchronous=True) or {})
        report["tab_groups"] = groups
        check("a tab group shows as a folder in its color, open, with its name above its tabs",
              groups.get("header") and groups.get("label") == "Smoke group"
              and groups.get("order") == [True, True] and groups.get("inGroup") == 2 and groups.get("indented")
              and groups.get("colored") and groups.get("folder") == "folder_open", groups)
        check("clicking a group header collapses and expands the group",
              groups.get("collapsed") and groups.get("expanded"), groups)
        check("collapsing a multi-tab group animates its tabs out",
              groups.get("collapseAnimated"), groups)
        check("the group header opens Firefox's group editor next to it", groups.get("editor"), groups)
        check("ungrouping removes the header and keeps the tabs", groups.get("ungrouped"), groups)
        check("ungrouping animates the group header out",
              groups.get("ungroupHeaderAnimated"), groups)

        # New groups made by hand: the new folder button and Firefox's "Add
        # tab to new group". Firefox would open its editor next to the hidden
        # native tab strip, where it closes at once and cancels the group.
        made = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const sleep = ms => new Promise(r => setTimeout(r, ms));
            const panel = gBrowser.tabGroupMenu.querySelector('panel');
            const result = {};
            document.getElementById('hilal-newgroup-btn').click();
            await sleep(1200);
            const folder = gBrowser.selectedTab.group;
            result.button = { grouped: !!folder, editor: panel.state, header: !!(folder && gHilalShell.groupHeaderFor(folder)) };
            // Closing the editor without Cancel keeps the group.
            gBrowser.tabGroupMenu.close();
            await sleep(600);
            result.button.kept = !!folder?.isConnected;
            const tab = gBrowser.addTrustedTab('about:blank', { inBackground: true });
            await sleep(300);
            TabContextMenu.contextTab = tab;
            TabContextMenu.contextTabs = [tab];
            TabContextMenu.moveTabsToNewGroup();
            await sleep(1200);
            result.menu = { grouped: !!tab.group, editor: panel.state };
            gBrowser.tabGroupMenu.close();
            await sleep(600);
            result.menu.kept = !!tab.group?.isConnected;
            for (const group of [folder, tab.group]) {
              if (group?.isConnected) {
                gBrowser.removeTabGroup(group, { animate: false, isUserTriggered: false });
              }
            }
            await sleep(300);
            return result;
          })().then(resolve, e => resolve({ error: String(e) }));
        """, asynchronous=True) or {}
        report["new_groups"] = made
        button, menu = made.get("button") or {}, made.get("menu") or {}
        check("the new folder button makes a group and opens its editor next to the folder",
              button.get("grouped") and button.get("editor") in ("open", "showing") and button.get("header") and button.get("kept"), made)
        check("Add tab to new group keeps the group and opens its editor",
              menu.get("grouped") and menu.get("editor") in ("open", "showing") and menu.get("kept"), made)

        folder = m.script(FOLDER_EDITOR_JS, ["open"], asynchronous=True) or {}
        os_screenshot(out / "02-folder-editor.png")
        folder.update(m.script(FOLDER_EDITOR_JS, ["close"], asynchronous=True) or {})
        report["folder_editor"] = folder
        try:
            name_radius = round(float((folder.get("nameRadius") or "").removesuffix("px")))
        except ValueError:
            name_radius = 0
        check("the folder editor uses Hilal's popup surface, headline, field, swatches and action rows",
              folder.get("open") == "open" and "oklch" in folder.get("background", "")
              and folder.get("radius") == folder.get("popupRadius")
              and folder.get("headline") == "20px" and folder.get("folderIcon") == '"folder"'
              and name_radius in (12, 16) and folder.get("swatchWidth") == "28px"
              and folder.get("chosenSwatchRadius") == "9px" and folder.get("rowIcon") == '"folder_off"'
              and folder.get("suggestionsHidden") and folder.get("removed"), folder)

        # Tabs and folders rearrange by dragging: inside a folder, into one
        # (at its end or on its header), out of one, before a folder, whole
        # folders, and to the end of the list.
        moves = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const sleep = ms => new Promise(x => setTimeout(x, ms));
            const m = gHilalWorkspaces;
            const mk = n => { const t = m._createWorkspaceTab(m._activeId, { select: false }); t.setAttribute('hxname', n); return t; };
            const L1 = mk('L1'), A = mk('A'), B = mk('B'), C = mk('C'), L2 = mk('L2'), D = mk('D'), E = mk('E');
            await sleep(300);
            const G = gBrowser.addTabGroup([A, B, C], { label: 'G', insertBefore: A });
            const H = gBrowser.addTabGroup([D, E], { label: 'H', insertBefore: D });
            gHilalShell.renderTabs();
            await sleep(500);
            const tabs = [L1, A, B, C, L2, D, E];
            const order = () => tabs.slice().sort((x, y) => x._tPos - y._tPos)
              .map(t => t.getAttribute('hxname') + (t.group ? '' + (t.group === G ? 'g' : 'h') : '')).join(' ');
            const list = document.getElementById('hilal-tab-list');
            const row = item => [...list.children].find(p => p._tab === item || (!p._tab && p._group === item));
            const fire = (el, type, x, y, dt) => el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, dataTransfer: dt }));
            const drag = async (fromItem, toEl, where) => {
              gHilalShell.renderTabs(); for (const a of document.getAnimations()) { try { a.finish(); } catch (e) {} } await sleep(150);
              const src = row(fromItem), dst = typeof toEl == 'string' ? list : row(toEl);
              if (!src || !dst) return 'missing row';
              const dt = new DataTransfer();
              fire(src, 'dragstart', 0, 0, dt);
              const rect = dst === list ? { left: 0, top: 0, width: 0, height: 0 } : dst.getBoundingClientRect();
              const y = where == 'before' ? rect.top + 2 : where == 'into' ? rect.top + rect.height * 0.7 : rect.top + rect.height - 2;
              const x = rect.left + 30;
              fire(dst, 'dragover', x, y, dt);
              fire(dst, 'drop', x, y, dt);
              fire(src, 'dragend', 0, 0, dt);
              await sleep(250);
              return order();
            };
            const out = { start: order() };
            out['1 C before A (inside folder)'] = await drag(C, A, 'before');
            out['2 L2 after B, the folder end, joins it'] = await drag(L2, B, 'after');
            out['3 L1 into folder H via header'] = await drag(L1, H, 'into');
            out['4 A before folder H (leading edge)'] = await drag(A, H, 'before');
            out['5 D (in H) before A (loose) leaves H'] = await drag(D, A, 'before');
            out['6 folder H before C'] = await drag(H, C, 'before');
            out['7 folder G before L1 (inside H)'] = await drag(G, L1, 'before');
            out['8 B to list end'] = await drag(B, 'list', 'after');
            out['9 E onto itself'] = await drag(E, E, 'before');
            for (const t of tabs) gBrowser.removeTab(t, { animate: false });
            return out;
          })().then(resolve, e => resolve({ error: String(e) }));
        """, asynchronous=True) or {}
        report["tab_drag"] = moves
        expected = {
            "1 C before A (inside folder)": "L1 Cg Ag Bg L2 Dh Eh",
            "2 L2 after B, the folder end, joins it": "L1 Cg Ag Bg L2g Dh Eh",
            "3 L1 into folder H via header": "Cg Ag Bg L2g L1h Dh Eh",
            "4 A before folder H (leading edge)": "Cg Bg L2g A L1h Dh Eh",
            "5 D (in H) before A (loose) leaves H": "Cg Bg L2g D A L1h Eh",
            "6 folder H before C": "L1h Eh Cg Bg L2g D A",
            "7 folder G before L1 (inside H)": "Cg Bg L2g L1h Eh D A",
            "8 B to list end": "Cg L2g L1h Eh D A B",
            "9 E onto itself": "Cg L2g L1h Eh D A B",
        }
        check("dragging moves tabs within, into and out of folders, and whole folders",
              all(moves.get(k) == v for k, v in expected.items()), moves)

        # In the sidebar the pointer sorts rows directly (the rows slide aside
        # as one is dragged): inside a folder, at a folder's end indented or
        # flush, to the top, a whole folder, and Escape to cancel. The click
        # that ends a drag does not select the tab.
        sorting = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const sleep = ms => new Promise(x => setTimeout(x, ms));
            const m = gHilalWorkspaces;
            const mk = n => { const t = m._createWorkspaceTab(m._activeId, { select: false }); t.setAttribute('hxname', n); return t; };
            const L1 = mk('L1'), A = mk('A'), B = mk('B'), C = mk('C'), L2 = mk('L2'), D = mk('D');
            await sleep(300);
            const G = gBrowser.addTabGroup([A, B, C], { label: 'G', insertBefore: A });
            const tabs = [L1, A, B, C, L2, D];
            const order = () => tabs.slice().sort((x, y) => x._tPos - y._tPos).map(t => t.getAttribute('hxname') + (t.group ? 'g' : '')).join(' ');
            const list = document.getElementById('hilal-tab-list');
            const settle = async () => { gHilalShell.renderTabs(); for (const a of document.getAnimations()) { try { a.finish(); } catch (e) {} } await sleep(200); };
            const rowOf = item => [...list.children].find(p => p._tab === item || (!p._tab && p._group === item));
            const pe = (target, type, x, y) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: type == 'pointerup' ? 0 : 1, pointerId: 1, isPrimary: true }));
            const sortTo = async (item, toY, toX = null, cancel = false) => {
              await settle();
              const row = rowOf(item);
              const b = row.getBoundingClientRect();
              const x0 = b.left + 60, y0 = b.top + b.height / 2;
              const x1 = toX ?? x0;
              pe(row, 'pointerdown', x0, y0);
              for (let i = 1; i <= 8; i++) { pe(window, 'pointermove', x0 + (x1 - x0) * i / 8, y0 + (toY - y0) * i / 8); await sleep(16); }
              const lifted = list.querySelectorAll('.sort-lifted').length;
              if (cancel) { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }
              else pe(window, 'pointerup', x1, toY);
              await sleep(350);
              return order();
            };
            const y = (item, f) => { const b = rowOf(item).getBoundingClientRect(); return b.top + b.height * f; };
            const out = { start: order() };
            await settle();
            out.c_above_a = await sortTo(C, y(A, 0.2));
            out.l2_into_g_end_indented = await sortTo(L2, y(L2, 0.5) - 8, list.getBoundingClientRect().left + 60);
            out.l2_out_flush = await sortTo(L2, y(L2, 0.5) - 8, list.getBoundingClientRect().left + 10);
            out.a_to_top = await sortTo(A, y(L1, 0.1));
            out.folder_below_d = await sortTo(G, y(D, 0.95));
            const sel = gBrowser.selectedTab;
            out.cancel = await sortTo(L1, y(D, 0.9), null, true);
            out.selectionKept = gBrowser.selectedTab === sel;
            for (const t of tabs) gBrowser.removeTab(t, { animate: false });
            return out;
          })().then(resolve, e => resolve({ error: String(e) }));
        """, asynchronous=True) or {}
        report["tab_sort"] = sorting
        sort_expected = {
            "c_above_a": "L1 Cg Ag Bg L2 D",
            "l2_into_g_end_indented": "L1 Cg Ag Bg L2g D",
            "l2_out_flush": "L1 Cg Ag Bg L2 D",
            "a_to_top": "A L1 Cg Bg L2 D",
            "folder_below_d": "A L1 L2 D Cg Bg",
            "cancel": "A L1 L2 D Cg Bg",
        }
        check("dragging a tab or folder in the sidebar slides the others aside and drops it where it was let go",
              all(sorting.get(k) == v for k, v in sort_expected.items()) and sorting.get("selectionKept"), sorting)

        # The same with a real mouse: pressing on a tab's title must not
        # start the platform's own text or image drag, which cancels the
        # pointer and leaves the row behind.
        real = {}
        try:
            pos = m.script(r"""
              const ws = gHilalWorkspaces;
              const a = ws._createWorkspaceTab(ws._activeId, { select: false });
              const b = ws._createWorkspaceTab(ws._activeId, { select: false });
              const c = ws._createWorkspaceTab(ws._activeId, { select: false });
              window.__realDrag = [a, b, c];
              gHilalShell.renderTabs();
              for (const an of document.getAnimations()) { try { an.finish(); } catch (e) {} }
              const row = t => [...document.getElementById('hilal-tab-list').children].find(r => r._tab === t).getBoundingClientRect();
              const ra = row(a), rc = row(c);
              return { x: Math.round(ra.left + 60), from: Math.round(rc.top + rc.height / 2), to: Math.round(ra.top + 4) };
            """)
            m.script("window.__realLog = []; for (const t of ['dragstart', 'pointercancel']) window.addEventListener(t, () => window.__realLog.push(t), { capture: true });")
            moves = [{"type": "pointerMove", "x": pos["x"], "y": pos["from"]}, {"type": "pointerDown", "button": 0}]
            for i in range(1, 11):
                moves.append({"type": "pointerMove", "x": pos["x"] + 3, "y": int(pos["from"] + (pos["to"] - pos["from"]) * i / 10), "duration": 30})
            m.send("WebDriver:PerformActions", {"actions": [{"type": "pointer", "id": "smoke-mouse", "parameters": {"pointerType": "mouse"}, "actions": moves}]})
            real["lifted"] = m.script("return !!document.querySelector('#hilal-tab-list .sort-lifted') && !!gHilalShell._sort;")
            m.send("WebDriver:PerformActions", {"actions": [{"type": "pointer", "id": "smoke-mouse", "parameters": {"pointerType": "mouse"}, "actions": [{"type": "pointerUp", "button": 0}]}]})
            m.send("WebDriver:ReleaseActions", {})
            time.sleep(0.6)
            real.update(m.script(r"""
              const [a, b, c] = window.__realDrag;
              const result = { firstIsC: c._tPos < a._tPos && a._tPos < b._tPos, cancelled: window.__realLog.includes('pointercancel') };
              for (const t of window.__realDrag) gBrowser.removeTab(t, { animate: false });
              return result;
            """))
        except MarionetteError as e:
            real["error"] = str(e)
        report["tab_sort_real_mouse"] = real
        check("a real mouse drag lifts the tab, follows the pointer and drops it there",
              real.get("lifted") and real.get("firstIsC") and not real.get("cancelled"), real)
        toggle = m.script(WORKSPACES_TOGGLE_JS, asynchronous=True) or {}
        report["workspaces_toggle"] = toggle
        check("turning workspaces off hides the bar, lists every tab and ignores workspace shortcuts",
              toggle.get("barBefore") and toggle.get("hiddenBefore") and not toggle.get("listedBefore")
              and not toggle.get("barOff") and not toggle.get("hiddenOff") and toggle.get("listedOff")
              and toggle.get("shortcutIgnored"), toggle)
        check("turning workspaces back on brings the bar and the split back",
              toggle.get("barOn") and toggle.get("hiddenOn") and not toggle.get("listedOn")
              and toggle.get("cleanedUp"), toggle)
        split = m.script("""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const page = t => "data:text/html," + encodeURIComponent(`<title>${t}</title><body style='background:#ddd'>${t}`);
            const a = gBrowser.addTrustedTab(page("Split one"), { inBackground: false });
            const b = gBrowser.addTrustedTab(page("Split two"), { inBackground: true });
            const view = gBrowser.addTabSplitView([a, b]);
            gBrowser.selectedTab = a;
            await new Promise(r => setTimeout(r, 1500));
            const rect = t => { const r = t.linkedBrowser.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
            const shell = document.getElementById("hilal-header-shell")?.getBoundingClientRect();
            return { made: !!view, menu: !!document.getElementById("context_moveTabToSplitView"),
                     a: rect(a), b: rect(b), shell: shell ? shell.height : 0,
                     badge: !!document.querySelector(".split-tab, [data-split-id]:not([data-split-id=''])") };
          })().then(resolve, e => resolve({ error: String(e) }));
        """, asynchronous=True) or {}
        m.screenshot(out / "02-split-view.png")
        report["split_view"] = split
        a, b = split.get("a") or {}, split.get("b") or {}
        check("split view shows two tabs side by side under the Hilal shell",
              split.get("made") and split.get("menu") and a.get("w", 0) > 150 and b.get("w", 0) > 150
              and a.get("h", 0) > 200 and b.get("h", 0) > 200 and a["x"] + a["w"] <= b["x"] + 4
              and split.get("shell", 0) > 0 and split.get("badge"), split)
        m.script("""
          for (const t of gBrowser.tabs.filter(t => t.splitview)) { gBrowser.removeTab(t, { animate: false }); }
        """)

        # Peek (Arc) / Glance (Zen): a link shown as a card over the page,
        # out of the tab list, with its parent still marked; it opens as a
        # tab or closes with Escape. Alt-click and the context menu call open().
        peek = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const sleep = ms => new Promise(x => setTimeout(x, ms));
            const parent = gBrowser.selectedTab;
            const tab = gHilalPeek.open("about:robots", parent);
            await sleep(900);
            const area = gBrowser.tabpanels.getBoundingClientRect();
            const card = document.getElementById(tab.linkedPanel).getBoundingClientRect();
            const out = {
              card: card.left > area.left + 20 && card.right < area.right - 20 && card.top > area.top,
              selected: gBrowser.selectedTab == tab,
              hidden: ![...document.querySelectorAll("#hilal-tab-list .hilal-tab-pill")].some(p => p._tab == tab),
              controls: document.querySelectorAll("#hilal-peek-controls button").length,
              contextItem: !!document.getElementById("context-hilal-peek"),
            };
            document.querySelectorAll("#hilal-peek-controls button")[1].click();
            await sleep(300);
            out.expanded = gBrowser.selectedTab == tab && !tab.splitview && !tab.hasAttribute("hilal-peek");
            gBrowser.removeTab(tab, { animate: false });
            const again = gHilalPeek.open("about:robots", gBrowser.selectedTab);
            await sleep(600);
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
            await sleep(500);
            out.escaped = !gHilalPeek.state && !again.isConnected && !document.getElementById("hilal-peek-controls");
            return out;
          })().then(resolve, e => resolve({ error: String(e) }));
        """, asynchronous=True) or {}
        report["peek"] = peek
        check("Peek shows a link as a card over the page, opens it as a tab and closes with Escape",
              all(peek.get(k) for k in ("card", "selected", "hidden", "contextItem", "expanded", "escaped"))
              and peek.get("controls") == 3, peek)
        probe_workspace("locales")

        policies = m.script(POLICIES_JS)
        report["policies"] = policies
        check("enterprise policies loaded without errors", policies["status"] == "active", policies)
        check("add-ons must be signed", policies["requireSigning"] is True, policies)
        if args.expect_updates == "hilal":
            check("updates point at the Hilal update server",
                  "hilal-browser.vercel.app/update/" in (policies["updateURL"] or ""), policies)
        elif args.expect_updates == "disabled":
            check("built-in updater is disabled", policies["updatesDisabled"], policies)

        report["safebrowsing_key"] = policies["safebrowsingKey"]
        if args.require_safebrowsing:
            check("Safe Browsing has an API key", policies["safebrowsingKey"], policies)
        if policies["safebrowsingKey"]:
            api = m.script(SAFEBROWSING_API_JS, asynchronous=True)
            report["safebrowsing_api"] = api
            check("Google accepts the Safe Browsing key",
                  api["status"] == 200 and api["lists"] > 0, api)

        rfp = {}
        for level in ("extreme", "standard"):
            m.script(f"Services.prefs.setStringPref('hilal.privacy.level', '{level}')")
            wait_for(m, f"return Services.prefs.getBoolPref('privacy.resistFingerprinting') == {str(level == 'extreme').lower()}", 10)
            rfp[level] = m.script("return Services.prefs.getBoolPref('privacy.resistFingerprinting')")
        report["resist_fingerprinting"] = rfp
        check("Extreme privacy turns fingerprinting resistance on", rfp["extreme"] is True, rfp)
        check("Standard privacy leaves it off", rfp["standard"] is False, rfp)
        balanced = m.script("""
          return ["browser.cache.disk.enable", "dom.event.clipboardevents.enabled",
                  "signon.rememberSignons", "security.OCSP.require"]
            .map(name => Services.prefs.getBoolPref(name));
        """)
        check("Balanced restores clipboard events, password saving, disk cache and soft-fail OCSP",
              balanced == [True, True, True, False], balanced)
        probe_workspace("privacy")

        # Automatic colors, against a local page that declares a theme color.
        import http.server, threading
        page_dir = Path(tempfile.mkdtemp(prefix="hilal-site-"))
        (page_dir / "index.html").write_text(
            "<!doctype html><meta name='theme-color' content='#e8590c'>"
            "<title>Hilal colors</title><body style='background:#fff'><h1>Colors</h1>"
        )
        write_filter_fixture(page_dir)
        (page_dir / "firefox").mkdir()
        (page_dir / "firefox" / "its-an-attack.html").write_text("<title>Benign Safe Browsing fixture</title>")
        (page_dir / "account.html").write_text("""<!doctype html><title>Loading</title><script>
          const account = () => /(?:^|; )hilal_account=(alice|bob)(?:;|$)/.exec(document.cookie)?.[1] || "empty";
          const before = account();
          const user = location.hash.slice(1);
          if (user === "alice" || user === "bob") {
            document.cookie = "hilal_account=" + user + "; Path=/; SameSite=Lax; Max-Age=3600";
          }
          document.title = "account:" + before + ":" + account();
        </script>""")

        class SiteHandler(http.server.SimpleHTTPRequestHandler):
            def __init__(self, *a, **kw):
                super().__init__(*a, directory=str(page_dir), **kw)

            def do_GET(self):
                # /slow keeps loading for a while, to see the loading state.
                if self.path != "/slow":
                    return super().do_GET()
                self.send_response(200)
                self.send_header("Content-Type", "text/html")
                self.end_headers()
                self.wfile.write(b"<!doctype html><title>Hilal slow</title><h1>Loading</h1>")
                self.wfile.flush()
                time.sleep(8)
                try:
                    self.wfile.write(b"<p>done</p>")
                except OSError:
                    pass

        handler = SiteHandler
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        site = f"http://127.0.0.1:{server.server_address[1]}/"
        safe_browsing = check_safebrowsing_warning(m, server.server_port)
        check("HTTPS-Only rejects the fixture's plain HTTP connection",
              safe_browsing.get("https_only"), safe_browsing)
        check("Safe Browsing shows a malware warning and allows the clean page",
              safe_browsing.get("clean") and safe_browsing.get("warning"), safe_browsing)
        m.script("""
          Services.prefs.setStringPref('hilal.boosts.auto.mode', 'all');
          Services.prefs.setBoolPref('hilal.theme.followSite', true);
        """)
        filter_result = check_extension_filter(m, site, install=True)
        check("uBlock Origin filters a local request", filter_result["ok"], filter_result)

        drm = check_drm(m, site)
        report["drm"] = drm
        drm_prefs = drm.get("prefs") or {}
        win_drm_ok = (
            drm_prefs.get("platform") != "win"
            or (drm_prefs.get("playreadyEnabled") is True and drm_prefs.get("mfcdmOriginFilter") == 3)
        )
        check("DRM defaults are enabled and the notification toolbar is mounted",
              all(drm_prefs.get(k) is True for k in (
                  "emeEnabled", "uiEnabled", "widevineVisible", "widevineEnabled", "notificationsMounted"
              )) and win_drm_ok,
              drm_prefs)
        drm_settings = drm.get("settings") or {}
        check("Settings general-drm shows the Play DRM-controlled content toggle",
              drm_settings.get("found") and drm_settings.get("visible") and drm_settings.get("checked"),
              drm_settings)
        drm_infobar = drm.get("infobar") or {}
        check("DRM disabled infobar is visible and re-enables EME",
              drm_infobar.get("shown") and drm_infobar.get("reenabled"),
              drm_infobar)
        drm_install = drm.get("install") or {}
        drm_eme = drm.get("eme") or {}
        check("Widevine CDM installs and generates an EME license request",
              bool(drm_install.get("widevineVersion"))
              and "com.widevine.alpha" in (drm_install.get("keySystems") or [])
              and drm_eme.get("keySystem") == "com.widevine.alpha"
              and (drm_eme.get("message") or {}).get("type") == "license-request"
              and ((drm_eme.get("message") or {}).get("bytes") or 0) > 0,
              {"install": drm_install, "eme": drm_eme})

        # Mini window (Little Arc): a link from another app opens in a small
        # window with only the page and a bar; Open in Hilal moves the tab
        # into this window and the mini window closes.
        mini = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const sleep = ms => new Promise(x => setTimeout(x, ms));
            window.browserDOMWindow.openURI(Services.io.newURI(arguments[0] + "index.html"), null,
              Ci.nsIBrowserDOMWindow.OPEN_DEFAULTWINDOW, Ci.nsIBrowserDOMWindow.OPEN_EXTERNAL,
              Services.scriptSecurityManager.getSystemPrincipal());
            let win;
            for (let i = 0; i < 100 && !win?.document.getElementById("hilal-mini-bar"); i++) {
              await sleep(100);
              win = [...Services.wm.getEnumerator("navigator:browser")].find(w => w != window);
            }
            if (!win) return { opened: false };
            const out = {
              opened: true,
              mini: win.document.documentElement.hasAttribute("hilal-mini"),
              bar: !!win.document.querySelector("#hilal-mini-bar .hilal-mini-open"),
              small: win.outerWidth < win.screen.availWidth * 0.8,
              sidebarHidden: win.getComputedStyle(win.document.getElementById("hilal-sidebar")).display == "none",
            };
            const tabs = gBrowser.tabs.length;
            win.document.querySelector(".hilal-mini-open").click();
            for (let i = 0; i < 40 && !win.closed; i++) await sleep(100);
            out.moved = gBrowser.tabs.length == tabs + 1 && win.closed;
            gBrowser.removeTab(gBrowser.selectedTab, { animate: false });
            return out;
          })().then(resolve, e => resolve({ error: String(e) }));
        """, [site], asynchronous=True) or {}
        report["mini_window"] = mini
        check("a link from another app opens in a mini window that moves into Hilal",
              all(mini.get(k) for k in ("opened", "mini", "bar", "small", "sidebarHidden", "moved")), mini)
        report["extension_before_tab_close"] = extension_snapshot(m)
        print("Hilal smoke starting short-lived tabs", file=log, flush=True)
        # Tabs that close while their automatic boost is still being looked
        # up must not write to their discarded context (#49); a stray error
        # shows in the actor check at the end.
        report["closing_tabs"] = m.script(r"""
          const resolve = arguments[arguments.length - 1];
          let left = 12;
          const closed = [];
          window._hilalNormalExits = [];
          window._hilalExitObserver = (subject, _topic, id) => {
            const bag = subject.QueryInterface(Ci.nsIPropertyBag2);
            if (!bag.hasKey("abnormal")) window._hilalNormalExits.push(Number(id));
          };
          Services.obs.addObserver(window._hilalExitObserver, "ipc:content-shutdown");
          const next = () => {
            if (!left--) { resolve(closed); return; }
            const tab = gBrowser.addTab(arguments[0] + "?race=" + left,
              { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
            setTimeout(() => {
              const global = tab.linkedBrowser?.browsingContext?.currentWindowGlobal;
              if (global) closed.push({inner: global.innerWindowId, pid: global.osPid, childID: global.domProcess?.childID});
              gBrowser.removeTab(tab);
              next();
            }, 15 + (left % 4) * 20);
          };
          next();
        """, [site], asynchronous=True)
        report["extension_after_tab_close"] = extension_snapshot(m)
        print("Hilal smoke finished short-lived tabs", file=log, flush=True)
        filter_result = check_extension_filter(m, site)
        check("uBlock Origin filters after closing tabs", filter_result["ok"], filter_result)
        report["normal_child_exits"] = m.script("""
          Services.obs.removeObserver(window._hilalExitObserver, "ipc:content-shutdown");
          const exited = window._hilalNormalExits;
          delete window._hilalNormalExits;
          delete window._hilalExitObserver;
          return exited;
        """)
        m.script("gBrowser.selectedBrowser.loadURI(Services.io.newURI(arguments[0]), {triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal()})", [site])
        check("local page loads", wait_for(m, "return gBrowser.selectedBrowser.contentTitle == 'Hilal colors'", 30))
        check("automatic boost recolors an unboosted site",
              wait_for(m, "return gBrowser.selectedBrowser.browsingContext.hilalBoostsData != 0", 10))
        check("browser takes the site's theme color",
              wait_for(m, "return MaterialYouTheme._siteColor == '#e8590c'", 10),
              m.script("return MaterialYouTheme._siteColor"))
        time.sleep(1)
        m.screenshot(out / "05-site-colors.png")
        m.script("""
          Services.prefs.setStringPref('hilal.boosts.auto.mode', 'off');
          Services.prefs.setBoolPref('hilal.theme.followSite', false);
        """)
        check("turning automatic boosts off restores the site",
              wait_for(m, "return gBrowser.selectedBrowser.browsingContext.hilalBoostsData == 0", 10))
        probe_workspace("boosts off")

        # The Boost editor is a small palette sized to its content: every
        # tool shows without scrolling when the screen is tall enough, and
        # a color picked on its wheel reaches the page at once.
        editor = m.script(BOOST_EDITOR_JS, asynchronous=True)
        report["boost_editor"] = editor
        size = editor.get("size") or [0, 0]
        inner = editor.get("inner") or [0, 0]
        screen_height = (editor.get("screen") or [0, 0])[1]
        # GTK on Wayland includes client-side shadow margins in outerWidth/outerHeight.
        check("the Boost editor opens as a compact palette on the screen",
              0 < inner[0] <= 300 and inner[1] <= 700 and editor.get("onScreen"), editor)
        check("the Boost editor names its site and shows every tool",
              editor.get("site") == "127.0.0.1" and editor.get("toolsShown")
              and (not editor.get("scrolls") or screen_height < 720), editor)
        check("a color picked in the Boost editor applies to the page",
              not editor.get("before") and editor.get("after") and editor.get("colorOn"), editor)
        check("the Boost editor grows to show its color sliders",
              (editor.get("withSliders") or 0) > size[1] or 0 < screen_height < 800, editor)
        if editor.get("size"):
            save_window_snapshot(m, "_smokeBoostEditor", out / "05-boost-editor.png")
            cleanup = m.script(BOOST_EDITOR_CLEANUP_JS, asynchronous=True)
            check("deleting a Boost from its editor closes it and restores the site",
                  cleanup.get("closed") and not cleanup.get("boosted"), cleanup)

        # A popup a page opens with window features gets Firefox's minimal
        # chrome, not the Hilal shell, and goes away cleanly.
        page_handle = m.script("""
          const { NavigableManager } = ChromeUtils.importESModule(
            "chrome://remote/content/shared/NavigableManager.sys.mjs");
          window._smokeMain = NavigableManager.getIdForBrowsingContext(window.browsingContext);
          return NavigableManager.getIdForBrowser(gBrowser.selectedBrowser);
        """)
        main_chrome = m.script("return window._smokeMain")
        m.context("content")
        m.send("WebDriver:SwitchToWindow", {"handle": page_handle})
        m.script("window.open(arguments[0], '_blank', 'popup,width=500,height=400')", [site])
        m.context("chrome")
        m.send("WebDriver:SwitchToWindow", {"handle": main_chrome})
        opened = wait_for(m, """
          const w = [...Services.wm.getEnumerator("navigator:browser")]
            .find(w => w != window && !w.toolbar.visible);
          if (!w || w.document.readyState != "complete" || !w.gBrowser?.selectedBrowser) return false;
          window._smokePopup = w;
          window._smokePopupRef = Cu.getWeakReference(w);
          return w.gBrowser.selectedBrowser.contentTitle == "Hilal colors";
        """, 20)
        check("page popup opens", opened)
        if opened:
            time.sleep(1)
            popup = m.script("""
              const w = window._smokePopup, d = w.document;
              const box = el => {
                if (!el) return null;
                const r = el.getBoundingClientRect();
                return { w: Math.round(r.width), h: Math.round(r.height) };
              };
              return {
                chromehidden: d.documentElement.getAttribute("chromehidden"),
                shell: !!d.getElementById("hilal-header-shell"),
                sidebar: !!d.getElementById("hilal-sidebar"),
                gHilalShell: typeof w.gHilalShell,
                gHilalWorkspaces: typeof w.gHilalWorkspaces,
                hilalSheets: d.querySelectorAll('link[href^="chrome://browser/content/hilal/"]').length,
                urlbar: box(d.getElementById("urlbar")),
                url: w.gBrowser.currentURI.spec,
                handle: ChromeUtils.importESModule(
                  "chrome://remote/content/shared/NavigableManager.sys.mjs"
                ).NavigableManager.getIdForBrowsingContext(w.browsingContext),
              };
            """)
            report["popup"] = popup
            check("page popup has no Hilal shell",
                  not popup["shell"] and not popup["sidebar"] and popup["gHilalShell"] == "undefined"
                  and popup["gHilalWorkspaces"] == "undefined" and popup["hilalSheets"] == 0, popup)
            check("page popup shows its address",
                  bool(popup["urlbar"] and popup["urlbar"]["w"] > 0 and popup["urlbar"]["h"] > 0), popup)
            save_window_snapshot(m, "_smokePopup", out / "05-popup.png")
            m.script("window._smokePopup.close(); window._smokePopup = null")
            freed = m.script("""
              const resolve = arguments[arguments.length - 1];
              let tries = 0;
              const step = () => {
                Cu.forceGC();
                Cu.forceCC();
                Cu.forceShrinkingGC();
                if (!window._smokePopupRef.get()) {
                  resolve(true);
                } else if (++tries > 20) {
                  resolve(false);
                } else {
                  setTimeout(step, 500);
                }
              };
              setTimeout(step, 500);
            """, asynchronous=True)
            check("page popup is freed after closing", freed)

        # A loading page shows a spinner in its tab and turns Reload into Stop.
        m.script("gBrowser.selectedBrowser.loadURI(Services.io.newURI(arguments[0]), {triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal()})", [site + "slow"])
        loading = wait_for(m, "return gBrowser.selectedTab.hasAttribute('busy') && !!document.querySelector('#hilal-reload-btn[busy]')", 10)
        busy_ui = m.script("""
          const btn = document.getElementById('hilal-reload-btn');
          return {
            icon: btn.querySelector('i').textContent,
            l10n: btn.getAttribute('data-l10n-id'),
            spinner: !!document.querySelector('.hilal-tab-pill.active .hilal-tab-icon[busy]'),
          };
        """)
        check("loading tab shows a spinner and a Stop button",
              loading and busy_ui["icon"] == "close" and busy_ui["l10n"] == "hilal-toolbar-stop" and busy_ui["spinner"], busy_ui)
        stop_title = m.script("""
          const resolve = arguments[arguments.length - 1];
          document.l10n.formatMessages(["hilal-toolbar-stop"]).then(([msg]) => {
            window._smokeStopTitle = msg?.attributes?.find(a => a.name == "title")?.value || null;
            resolve(window._smokeStopTitle);
          });
        """, asynchronous=True)
        titled = bool(stop_title) and wait_for(m, "return document.getElementById('hilal-reload-btn').title == window._smokeStopTitle", 5)
        if args.locale == "tr":
            titled = titled and stop_title != "Stop"
        check("Stop button has a translated tooltip", titled,
              [stop_title, m.script("return document.getElementById('hilal-reload-btn').title")])
        time.sleep(0.5)
        m.screenshot(out / "05-loading.png")
        m.script("document.getElementById('hilal-reload-btn').click()")
        stopped = wait_for(m, "return !gBrowser.selectedTab.hasAttribute('busy') && !document.querySelector('#hilal-reload-btn[busy]')", 4)
        check("Stop ends the load and brings Reload back", stopped and m.script(
              "return document.querySelector('#hilal-reload-btn i').textContent == 'refresh'"),
              m.script("return [gBrowser.selectedTab.hasAttribute('busy'), document.getElementById('hilal-reload-btn').outerHTML]"))

        shared = m.script(SHARED_BOOST_JS)
        report["shared_boost"] = shared
        check("test payload loads resources before sanitizing", shared["rawLoads"], shared)
        check("a shared boost cannot load resources", not shared["loads"], shared)
        check("a shared boost keeps its plain selectors", shared["kept"], shared)
        forged = m.script(FORGED_BOOST_MESSAGES_JS, asynchronous=True)
        report["forged_boost_messages"] = forged
        check("a page cannot read or change another site's boost",
              forged.get("leaked") is False and forged.get("injected") is False, forged)

        # Hilal's own website learns the browser's accent; needs the network.
        m.script("gBrowser.selectedBrowser.loadURI(Services.io.newURI('https://hilal-browser.vercel.app/'), {triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal()})")
        if wait_for(m, "return gBrowser.selectedBrowser.currentURI.host == 'hilal-browser.vercel.app' && !gBrowser.selectedBrowser.webProgress.isLoadingDocument", 30):
            # Marionette's content context stays on the tab the session
            # started with; switch to the tab showing the site.
            chrome_handle = m.send("WebDriver:GetWindowHandle")
            chrome_handle = chrome_handle.get("value", chrome_handle) if isinstance(chrome_handle, dict) else chrome_handle
            # Marionette selects every tab it switches to, which shows the
            # hidden tabs of other workspaces, so go straight to this one.
            site_handle = m.script("""
              const { NavigableManager } = ChromeUtils.importESModule(
                "chrome://remote/content/shared/NavigableManager.sys.mjs");
              return NavigableManager.getIdForBrowser(gBrowser.selectedBrowser);
            """)
            m.context("content")
            m.send("WebDriver:SwitchToWindow", {"handle": site_handle})
            marked = wait_for(m, "return !!document.documentElement.getAttribute('data-hilal-accent')", 15)
            attrs = m.script("return [document.documentElement.getAttribute('data-hilal-browser'), document.documentElement.getAttribute('data-hilal-accent')]")
            m.context("chrome")
            m.send("WebDriver:SwitchToWindow", {"handle": chrome_handle})
            check("Hilal's website gets the browser's accent", marked, attrs)
            time.sleep(2)
            m.screenshot(out / "05-hilal-website.png")
        else:
            print("SKIP Hilal's website did not load (no network?)", flush=True)

        # Material surfaces drawn by Firefox's own components, for review.
        m.script("gHilalShell.openAppMenu(document.getElementById('PanelUI-menu-button'))")
        check("Hilal menu opens", wait_for(m, "return document.querySelectorAll('#hilal-app-menu .ham-row').length > 10", 10))
        time.sleep(1)
        m.screenshot(out / "06-app-menu.png")
        labels = m.script("return [...document.querySelectorAll('#hilal-app-menu .ham-label')].map(e => e.textContent)")
        check("Hilal menu items are labelled", all(labels), labels)
        probe_workspace("menu labels")
        menu_ui = m.script("""
          const menu = document.getElementById('hilal-app-menu');
          const cut = [...menu.querySelectorAll('.ham-label')]
            .filter(l => l.scrollWidth > l.clientWidth + 1).map(l => l.textContent);
          const first = document.activeElement;
          document.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowDown', bubbles: true}));
          const second = document.activeElement;
          return {
            cut,
            rows: menu.querySelectorAll('.ham-row[role=menuitem]').length,
            startsInMenu: menu.contains(first),
            arrowMoves: menu.contains(second) && second != first,
          };
        """)
        check("Hilal menu labels fit without being cut off", not menu_ui["cut"], menu_ui)
        check("Hilal menu works with the keyboard",
              menu_ui["rows"] > 10 and menu_ui["startsInMenu"] and menu_ui["arrowMoves"], menu_ui)
        m.script("document.getElementById('hilal-app-menu')?.remove()")
        probe_workspace("app menu")

        m.script("gHilalWorkspaces._showCreateDialog()")
        check("workspace dialog opens", wait_for(m, "return !!document.getElementById('hilal-ws-dialog')", 10))
        # Fluent fills in the text asynchronously.
        wait_for(m, "return !!document.querySelector('#hilal-ws-dialog h3')?.textContent", 5)
        time.sleep(0.5)
        m.screenshot(out / "07-workspace-dialog.png")
        dialog = m.script("""
          const d = document.getElementById('hilal-ws-dialog');
          return {
            title: d.querySelector('h3').textContent,
            buttons: [...d.querySelectorAll('moz-button')].map(b => b.label),
          };
        """)
        report["workspace_dialog"] = dialog
        translated = all(dialog["buttons"]) and dialog["title"] not in ("", "hilal-ws-dialog-new-title")
        if args.locale == "tr":
            translated = translated and dialog["title"].lower() != "new workspace" and "Create" not in dialog["buttons"]
        check("workspace dialog is translated", translated, dialog)
        # The strip at the top previews the workspace as it is chosen.
        preview = m.script("""
          const d = document.getElementById('hilal-ws-dialog');
          const hue = () => parseFloat(getComputedStyle(d).getPropertyValue('--ws-hue'));
          const before = hue();
          const other = [...d.querySelectorAll('.hilal-ws-color-choice')].find(c => !c.classList.contains('hilal-ws-choice-selected'));
          other.click();
          const emoji = d.querySelectorAll('.hilal-ws-emoji-choice')[5];
          emoji.click();
          const input = document.getElementById('hilal-ws-name-input');
          input.value = 'Preview check';
          input.dispatchEvent(new Event('input'));
          return {
            hueChanged: Math.abs(d.style.getPropertyValue('--ws-hue') - before) > 1,
            chip: document.getElementById('hilal-ws-preview-chip').textContent == emoji.dataset.emoji,
            name: document.getElementById('hilal-ws-preview-name').textContent,
          };
        """)
        report["workspace_dialog_preview"] = preview
        check("workspace dialog previews the chosen color, emoji and name",
              preview["hueChanged"] and preview["chip"] and preview["name"] == "Preview check", preview)
        m.script("gHilalWorkspaces._closeOpenSurfaces()")
        parts = m.script(WS_DIALOG_PARTS_JS, asynchronous=True) or {}
        report["workspace_dialog_parts"] = parts
        check("workspace dialog is a 28px dialog with a name field, emoji, colors, shapes and pill buttons",
              parts.get("radius") == "28px" and parts.get("nameFocused") and parts.get("emoji", 0) >= 150
              and parts.get("colors") == 16 and parts.get("shapes") == 32 and parts.get("labelled")
              and parts.get("buttons") == ["ghost", "primary"], parts)
        check("workspace dialog keeps its scrollbar inside the round corners", parts.get("scrollbarClipped"), parts)
        check("workspace dialog choices work with the keyboard and Escape closes it",
              parts.get("oneTabStop") and parts.get("arrowChooses") and parts.get("escapeCloses"), parts)
        shape = m.script(WS_SHAPE_JS, asynchronous=True) or {}
        report["workspace_shape"] = shape
        check("a workspace's shape is saved, shown in the switcher and kept when editing",
              shape.get("saved") == "clover8" and shape.get("active")
              and "clover8" in (shape.get("chipShape") or "") and "clover8" in (shape.get("chipMask") or "")
              and shape.get("editShows") == "clover8" and shape.get("afterEdit") == "clover8"
              and shape.get("oldDataDefault") and shape.get("cleanedUp"), shape)
        m.screenshot(out / "07-workspace-shapes.png")

        custom = pad = m.script(WS_CUSTOM_JS, ["open"], asynchronous=True) or {}
        if pad.get("w"):
            corners = [(0.2, 0.2), (0.8, 0.3), (0.7, 0.8), (0.3, 0.7), (0.2, 0.25)]
            points = [{"type": "pointerMove", "x": round(pad["x"] + pad["w"] * x),
                       "y": round(pad["y"] + pad["h"] * y), "duration": 60} for x, y in corners]
            m.send("WebDriver:PerformActions", {"actions": [{
                "type": "pointer", "id": "smoke-mouse", "parameters": {"pointerType": "mouse"},
                "actions": [points[0], {"type": "pointerDown", "button": 0}, *points[1:],
                            {"type": "pointerUp", "button": 0}],
            }]})
            m.send("WebDriver:ReleaseActions", {})
            time.sleep(0.4)
            m.screenshot(out / "07-workspace-drawn.png")
            custom = m.script(WS_CUSTOM_JS, ["create"], asynchronous=True) or {}
        report["workspace_custom"] = custom
        check("a workspace takes any emoji, a mixed color and a drawn shape",
              custom.get("emoji") == "\U0001FAA9" and custom.get("color") == "#123abc" and custom.get("drawn")
              and custom.get("shape") == "path:M" and (custom.get("chipMask") or "").startswith('url("data:image/svg')
              and custom.get("rejects") and custom.get("buttonsInReach"), custom)
        probe_workspace("ws dialog")

        before_handles = m.send("WebDriver:GetWindowHandles")
        before_handles = before_handles.get("value", before_handles) if isinstance(before_handles, dict) else before_handles
        main_handle = m.send("WebDriver:GetWindowHandle")
        main_handle = main_handle.get("value", main_handle) if isinstance(main_handle, dict) else main_handle
        m.script("openAboutDialog()")
        about = None
        deadline = time.time() + 15
        while time.time() < deadline and not about:
            handles = m.send("WebDriver:GetWindowHandles")
            handles = handles.get("value", handles) if isinstance(handles, dict) else handles
            new = [h for h in handles if h not in before_handles]
            about = new[0] if new else None
            time.sleep(0.5)
        check("About dialog opens", bool(about))
        probe_workspace('about dialog')
        if about:
            m.send("WebDriver:SwitchToWindow", {"handle": about})
            time.sleep(2)
            channel = m.script("""
              const v = document.getElementById("version");
              return {
                channel: Services.prefs.getStringPref("hilal.build.channel", ""),
                commit: Services.prefs.getStringPref("hilal.build.commit", ""),
                version: v ? v.textContent : null,
                experimental: !document.getElementById("experimental")?.hidden,
                updateChannelShown: !!document.getElementById("currentChannelText") &&
                  !document.getElementById("currentChannelText").hidden,
              };
            """)
            report["about_channel"] = channel
            check("build has a channel", channel["channel"] in ("nightly", "release"), channel)
            nightly = channel["channel"] == "nightly"
            shown = "Nightly" in (channel["version"] or "")
            check("About dialog names the channel",
                  shown == nightly and channel["experimental"] == nightly and
                  (not nightly or channel["commit"] in channel["version"]), channel)
            # The updater channel is hilal-release on every build; next to
            # "Nightly" it only confuses.
            check("About dialog hides the hilal-release update channel",
                  not channel["updateChannelShown"], channel)
            m.screenshot(out / "08-about.png")
            m.script("window.close()")
            m.send("WebDriver:SwitchToWindow", {"handle": main_handle})

        m.script("gBrowser.getFindBar().then(bar => bar.open())")
        usable_findbar = wait_for(m, """
          const bar = gBrowser.getCachedFindBar();
          if (!bar || bar.hidden) return false;
          const box = bar.getBoundingClientRect(), input = bar._findField.getBoundingClientRect();
          return input.width > 50 && box.left <= input.left && input.right <= box.right;
        """, 10)
        check("Find in Page shows the search field inside the bar", usable_findbar)
        m.screenshot(out / "07-findbar.png")
        m.script("gBrowser.getCachedFindBar()?.close()")

        # The downloads panel anchors to an icon the shell hides; it has to
        # open all the same.
        clicked = click_on(m, "#downloads-button")
        check("a click on the downloads button opens the downloads panel",
              clicked and wait_for(m, "return DownloadsPanel.panel?.state == 'open'", 10),
              [clicked, m.script("return DownloadsPanel.panel?.state")])
        m.screenshot(out / "07a-downloads.png")
        m.script("DownloadsPanel.hidePanel()")

        for event in ("mousedown", "keypress"):
            m.script("""
              const button = document.getElementById("unified-extensions-button");
              const event = arguments[0] == "mousedown"
                ? new MouseEvent("mousedown", { bubbles: true, button: 0 })
                : new KeyboardEvent("keypress", { bubbles: true, key: "Enter", keyCode: 13 });
              button.dispatchEvent(event);
            """, [event])
            check(f"extensions button opens the panel on {event}",
                  wait_for(m, """
                      const panel = gUnifiedExtensions.panel;
                      const ublock = panel.querySelector("#ublock0_raymondhill_net-browser-action");
                      return panel.state == "open" && ublock?.getBoundingClientRect().width > 0;
                  """, 10))
            if event == "mousedown":
                m.screenshot(out / "07-extensions.png")
                os_screenshot(out / "07-extensions-panel.png")
            m.script("gUnifiedExtensions.panel.hidePopup()")
            wait_for(m, "return gUnifiedExtensions.panel.state == 'closed'", 5)

        # Add-ons is restyled by hilal-in-content.css and takes the accent.
        m.script("gBrowser.selectedTab = gBrowser.addTab('about:addons', {triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal()})")
        addons_look = None
        deadline = time.time() + 15
        while time.time() < deadline and not addons_look:
            time.sleep(0.5)
            addons_look = m.script("""
              const doc = gBrowser.selectedBrowser.contentDocument;
              if (!doc?.querySelector("categories-box") || doc.readyState != "complete") return null;
              const css = getComputedStyle(doc.documentElement);
              return {
                card: css.getPropertyValue("--card-border-radius").trim(),
                primary: doc.documentElement.style.getPropertyValue("--primary").trim(),
              };
            """)
        m.screenshot(out / "07b-addons.png")
        check("Add-ons page has the Material look", bool(addons_look and addons_look["card"] == "24px" and addons_look["primary"]), addons_look)
        probe_workspace('addons page')
        m.script("gBrowser.removeTab(gBrowser.selectedTab, {animate: false})")
        probe_workspace("addons closed")

        # Workspaces: tabs of the other workspace leave the shell's tab list
        # and come back when switching back.
        ws = m.script("""
          const mgr = gHilalWorkspaces;
          const first = mgr._activeId;
          const selected = mgr._getTabWorkspace(gBrowser.selectedTab);
          window._smokeTab = gBrowser.visibleTabs.find(t => mgr._getTabWorkspace(t) == first) || null;
          const count = mgr._workspaces.length;
          if (window._smokeTab) {
            mgr.create("Smoke");
          }
          return { first, selected, second: mgr._activeId, count, found: !!window._smokeTab };
        """)
        check("selected tab belongs to the active workspace", ws["selected"] == ws["first"], ws)
        check("active workspace has a visible tab", ws["found"], ws)
        if ws["found"]:
            in_list_js = "[...document.querySelectorAll('#hilal-tab-list > :not(.hilal-tab-leaving)')].some(e => e._tab == window._smokeTab)"
            switched = ws["second"] != ws["first"] and wait_for(m, f"""
              return gHilalWorkspaces._activeId == {json.dumps(ws["second"])} &&
                window._smokeTab.hidden && !{in_list_js};
            """, 10)
            # macOS has refused this capture mid-switch; the picture is only for
            # review, so it must not end the run.
            try:
                m.screenshot(out / "09-workspace-second.png")
            except MarionetteError as e:
                print("SKIP workspace screenshot:", e, flush=True)
            check("switching workspaces hides the other workspace's tabs", switched, ws)
            m.script("gHilalWorkspaces.switchTo(arguments[0])", [ws["first"]])
            back = wait_for(m, f"return !window._smokeTab.hidden && {in_list_js}", 10)
            check("switching back shows its tabs again", back, None if back else m.script("""
              const t = window._smokeTab, mgr = gHilalWorkspaces;
              return {
                label: t.label, connected: t.isConnected, closing: t.closing, hidden: t.hidden,
                workspace: mgr._getTabWorkspace(t), active: mgr._activeId,
                container: t.userContextId, activeContainer: mgr.activeContainerId,
                list: [...document.querySelectorAll('#hilal-tab-list > *')].map(e => [e.title, e.className]),
              };
            """))
            m.script("window._smokeTab = null")
            m.script("return gHilalWorkspaces.remove(arguments[0])", [ws["second"]])
            check("workspace is removed", wait_for(m, f"return gHilalWorkspaces._workspaces.length == {ws['count']}", 10))

        # Every accent notification makes each boosted page reload its boost,
        # so redrawing the workspaces with an unchanged accent must not send one.
        accent_events = m.script("""
          let count = 0;
          const observer = () => count++;
          Services.obs.addObserver(observer, "hilal-accent-changed");
          try {
            for (let i = 0; i < 3; i++) {
              gHilalShell.renderWorkspaces();
            }
          } finally {
            Services.obs.removeObserver(observer, "hilal-accent-changed");
          }
          return count;
        """)
        check("unchanged accent is not broadcast again", accent_events == 0, accent_events)

        # A boost's own CSS lives in a file next to the store: saved when it
        # changes, left alone when it does not, removed with the boost.
        boost_css = m.script("""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const { gHilalBoostsManager: mgr } = ChromeUtils.importESModule(
              "resource:///modules/hilal/boosts/HilalBoostsManager.sys.mjs");
            await mgr.ready;
            const sleep = ms => new Promise(r => setTimeout(r, ms));
            const until = async (test, ms = 5000) => {
              for (const end = Date.now() + ms; Date.now() < end; await sleep(100)) {
                if (await test()) return true;
              }
              return false;
            };
            const boost = mgr.createNewBoost("smoke.example");
            const path = PathUtils.join(PathUtils.profileDir, "hilal-boosts", boost.id + ".css");
            boost.boostEntry.boostData.customCSS = "body { color: red; }";
            boost.boostEntry.boostData.changeWasMade = true;
            mgr.saveBoostToStore(boost);
            const written = await until(() => IOUtils.exists(path));
            const before = written ? (await IOUtils.stat(path)).lastModified : null;
            await sleep(1100);
            mgr.saveBoostToStore(boost);
            await sleep(1000);
            const after = written ? (await IOUtils.stat(path)).lastModified : null;
            mgr.deleteBoost(boost);
            const removed = await until(async () => !(await IOUtils.exists(path)));
            return { written, unchanged: written && before == after, removed };
          })().then(resolve, e => resolve({ error: String(e) }));
        """, asynchronous=True)
        check("boost CSS is saved, kept and removed with its boost",
              boost_css.get("written") and boost_css.get("unchanged") and boost_css.get("removed"), boost_css)

        # A workspace whose container was deleted gets a new one, and its id
        # is saved so the next start does not make yet another.
        container = m.script("""
          const resolve = arguments[arguments.length - 1];
          (async () => {
            const mgr = gHilalWorkspaces;
            const first = mgr._activeId;
            mgr.create("Orphan");
            const ws = mgr._workspaces.find(w => w.id == mgr._activeId);
            const old = ws.containerId;
            mgr.switchTo(first);
            ContextualIdentityService.remove(old);
            mgr._apply();
            const saved = JSON.parse(Services.prefs.getStringPref("hilal.workspaces.data"))
              .find(w => w.id == ws.id)?.containerId;
            const result = {
              old, now: ws.containerId, saved,
              exists: !!ContextualIdentityService.getPublicIdentityFromId(ws.containerId),
            };
            await mgr.remove(ws.id);
            return result;
          })().then(resolve, e => resolve({ error: String(e) }));
        """, asynchronous=True)
        check("recreated workspace container is saved",
              container.get("exists") and container.get("now") != container.get("old")
              and container.get("saved") == container.get("now"), container)

        isolated = m.script("""
          const manager = gHilalWorkspaces;
          const ensure = manager._ensureWorkspaceContainers;
          const active = manager._activeId, before = gBrowser.tabs.length;
          const workspace = {id: "smoke-unavailable", containerId: 0};
          manager._workspaces.push(workspace);
          try {
            manager._ensureWorkspaceContainers = () => false;
            let refused = 0;
            for (const action of [() => manager.switchTo(workspace.id),
                                  () => manager._createWorkspaceTab(workspace.id)]) {
              try { action(); } catch (e) { if (e.message.includes("container unavailable")) refused++; }
            }
            return refused == 2 && manager._activeId == active && gBrowser.tabs.length == before;
          } finally {
            manager._ensureWorkspaceContainers = ensure;
            manager._workspaces.splice(manager._workspaces.indexOf(workspace), 1);
          }
        """)
        check("an unavailable container preserves the current workspace and opens no tab", isolated)

        # Extra windows: the shell has to start in a second and in a private
        # window, their tabs must settle (no endless container reopening),
        # and closing them must not keep them alive.
        for kind in ("normal", "private"):
            m.script("""
              const win = OpenBrowserWindow({ private: arguments[0] == "private" });
              window._smokeWin = win;
              window._smokeWinRef = Cu.getWeakReference(win);
            """, [kind])
            started = wait_for(m, """
              const w = window._smokeWin;
              return !!(w.gHilalShell && w.gBrowser?.selectedBrowser &&
                w.document.getElementById('hilal-header-shell'));
            """, 30)
            check(f"{kind} window: Hilal shell started", started)
            if not started:
                m.script("window._smokeWin?.close(); window._smokeWin = null")
                continue
            time.sleep(2)
            first = m.script("""
              const w = window._smokeWin;
              window._smokeWinTab = w.gBrowser.selectedTab;
              return {
                tabs: w.gBrowser.tabs.length,
                url: w.gBrowser.currentURI.spec,
                errors: w.gHilalShell.startupErrors || [],
                private: PrivateBrowsingUtils.isWindowPrivate(w),
                theme: w.document.documentElement.getAttribute("data-theme-mode"),
                hue: w.getComputedStyle(w.document.documentElement).getPropertyValue("--hilal-hue").trim(),
              };
            """)
            time.sleep(2)
            later = m.script("""
              const w = window._smokeWin;
              const same = w.gBrowser.selectedTab == window._smokeWinTab;
              window._smokeWinTab = null;
              return { tabs: w.gBrowser.tabs.length, sameTab: same };
            """)
            report[f"window_{kind}"] = dict(first, later=later)
            check(f"{kind} window: is {'private' if kind == 'private' else 'not private'}", first["private"] == (kind == "private"), first)
            check(f"{kind} window: tabs settle", first["tabs"] == later["tabs"] == 1 and later["sameTab"], report[f"window_{kind}"])
            check(f"{kind} window: shell started without errors", not first["errors"], first["errors"])
            # The frame is themed in every window; private ones are always dark.
            check(f"{kind} window: frame is themed" + (", dark" if kind == "private" else ""),
                  first["theme"] in ("light", "dark") and first["hue"] and (kind != "private" or first["theme"] == "dark"), first)
            privacy = m.script(r"""
              const resolve = arguments[arguments.length - 1];
              (async () => {
                const w = window._smokeWin;
                const shell = w.gHilalShell;
                const { SearchSuggestionController } = ChromeUtils.importESModule(
                  "moz-src:///toolkit/components/search/SearchSuggestionController.sys.mjs");
                const { UrlbarSearchUtils } = ChromeUtils.importESModule(
                  "moz-src:///browser/components/urlbar/UrlbarSearchUtils.sys.mjs");
                const prefs = Services.prefs;
                const keys = ["browser.search.suggest.enabled", "browser.urlbar.suggest.searches",
                  "browser.search.suggest.enabled.private", "browser.urlbar.suggest.history",
                  "browser.urlbar.suggest.openpage"];
                const old = keys.map(k => prefs.prefHasUserValue(k) ? prefs.getBoolPref(k) : null);
                const fetch = SearchSuggestionController.prototype.fetch;
                const calls = [];
                const signal = new w.AbortController().signal;
                try {
                  for (const [i,k] of keys.entries()) prefs.setBoolPref(k, i < 3);
                  SearchSuggestionController.prototype.fetch = async options => {
                    const expected = UrlbarSearchUtils.getDefaultEngine(PrivateBrowsingUtils.isWindowPrivate(w));
                    calls.push(options.engine === expected &&
                      options.inPrivateBrowsing === PrivateBrowsingUtils.isWindowPrivate(w) &&
                      options.userContextId === w.gBrowser.selectedTab.userContextId);
                    return {remote: [{value: "sample suggestion"}]};
                  };
                  const selected = await shell.fetchLiveSearchSuggestions("sample search", signal);
                  await shell.fetchLiveSearchSuggestions("https://example.org/account", signal);
                  prefs.setBoolPref(keys[0], false);
                  await shell.fetchLiveSearchSuggestions("another search", signal);
                  const history = await shell.queryPlacesHistory("sample");
                  return selected[0]?.query == "sample suggestion" &&
                    calls.length == 1 && calls[0] && !history.length && !shell.getMatchingOpenTabs("").length;
                } finally {
                  SearchSuggestionController.prototype.fetch = fetch;
                  keys.forEach((k,i) => old[i] === null ? prefs.clearUserPref(k) : prefs.setBoolPref(k, old[i]));
                }
              })().then(resolve, e => resolve(String(e)));
            """, asynchronous=True)
            check(f"{kind} search honors provider, privacy, and address suppression", privacy is True, privacy)
            if kind == "normal":
                moved = m.script(r"""
                  const resolve = arguments[arguments.length - 1];
                  (async () => {
                    const main = gHilalWorkspaces;
                    const w = window._smokeWin;
                    const other = w.gHilalWorkspaces;
                    const previous = main._activeId;
                    main.create("Smoke multiwindow deletion", "x", "blue");
                    const id = main._activeId;
                    const cid = main.activeContainerId;
                    const tab = other._createWorkspaceTab(id);
                    const url = "https://example.invalid/workspace-history";
                    SessionStore.setTabState(tab, { entries: [{url}, {url: "about:blank"}],
                      index: 2, userContextId: cid, extData: {hilalWorkspace: id} });
                    await main.remove(id);
                    const restored = [...w.gBrowser.tabs].some(t => {
                      const state = JSON.parse(SessionStore.getTabState(t));
                      return t.userContextId !== cid && state.entries.some(e => e.url === url);
                    });
                    main.switchTo(previous);
                    return restored && !main._getWorkspaceById(id) && !other._getWorkspaceById(id);
                  })().then(resolve, e => resolve(String(e)));
                """, asynchronous=True)
                check("deleting a workspace preserves the second window's tab history", moved is True, moved)
            if kind == "private":
                before = m.script("""
                  Services.prefs.setBoolPref("hilal.workspaces.remember_host_mapping", true);
                  return [Services.prefs.getStringPref("hilal.workspaces.host_mapping", ""),
                          Services.prefs.getStringPref("hilal.workspaces.active")];
                """)
                try:
                    m.script("""
                      window._smokeWin.gBrowser.selectedBrowser.loadURI(Services.io.newURI(arguments[0]), {
                        triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal(),
                      });
                    """, [site])
                    loaded = wait_for(m, """
                      return window._smokeWin.gBrowser.selectedBrowser.contentTitle == "Hilal colors";
                    """, 20)
                    after = m.script("""
                      return [Services.prefs.getStringPref("hilal.workspaces.host_mapping", ""),
                              Services.prefs.getStringPref("hilal.workspaces.active")];
                    """)
                    check("private navigation leaves profile workspace preferences untouched",
                          loaded and after == before, {"loaded": loaded, "preferencesUnchanged": after == before})
                finally:
                    m.script('Services.prefs.clearUserPref("hilal.workspaces.remember_host_mapping")')
                check("private window screenshot captured",
                      save_window_snapshot(m, "_smokeWin", out / "09-private-workspaces.png"))
                isolated = m.script("""
                  const w = window._smokeWin;
                  const tab = w.gBrowser.addTrustedTab("about:blank");
                  const state = {
                    manager: !!w.gHilalWorkspaces,
                    workspaceControls: w.document.getElementById("hilal-workspaces-bar").childElementCount,
                    container: tab.userContextId,
                  };
                  w.gBrowser.removeTab(tab);
                  return state;
                """)
                check("private tabs stay outside profile workspaces",
                      isolated == {"manager": False, "workspaceControls": 0, "container": 0}, isolated)
            m.script("window._smokeWin.close(); window._smokeWin = null")
            freed = m.script("""
              const resolve = arguments[arguments.length - 1];
              let tries = 0;
              const step = () => {
                Cu.forceGC();
                Cu.forceCC();
                Cu.forceShrinkingGC();
                if (!window._smokeWinRef.get()) {
                  resolve(true);
                } else if (++tries > 20) {
                  resolve(false);
                } else {
                  setTimeout(step, 500);
                }
              };
              setTimeout(step, 500);
            """, asynchronous=True)
            check(f"{kind} window: freed after closing", freed,
                  "closed window is still alive")


        # Hilal's Control Center Settings: opens on the Overview Hub with no
        # internal left sidebar, no false enterprise banner, four interactive
        # posture tiles, an 8-category directory, sticky breadcrumb + top pill
        # switcher on every drill-down category, search, and themed subdialogs.
        m.script("openPreferences()")
        settings = wait_for(m, """
          const doc = gBrowser.selectedBrowser.contentDocument;
          const hub = doc?.getElementById('hilalHubPane');
          const swatches = doc?.querySelectorAll('#hubAccentSwatches button');
          const statuses = [...(doc?.querySelectorAll('#hilalHubDirectory .hilal-hub-cat-status') ?? [])];
          return doc?.readyState == 'complete' && hub && !hub.hidden &&
            hub.getBoundingClientRect().height > 0 &&
            (swatches?.length ?? 0) >= 8 &&
            statuses.length == 8 && statuses.every(s => s.textContent.trim().length > 0);
        """, 20)
        check("Hilal settings Control Center Overview Hub opens", settings)
        if settings:
            time.sleep(0.8)
            m.screenshot(out / "10-settings-hub.png")
            hub_state = m.script("""
              const win = gBrowser.selectedBrowser.contentWindow;
              const doc = win.document;
              const shown = el => !!el && !el.hidden && el.getBoundingClientRect().height > 0;
              const tiles = ['hubTileLayout', 'hubTileTheme', 'hubTilePrivacy', 'hubTileQuickActions'];
              const rows = [...doc.querySelectorAll('#hilalHubDirectory .hilal-hub-cat-row')];
              return {
                nav: doc.querySelector('moz-page-nav')?.currentView,
                categoriesDisplay: getComputedStyle(doc.getElementById('categories')).display,
                policiesShown: shown(doc.getElementById('policies-container-content')),
                hubHeaderShown: shown(doc.getElementById('hilalHubHeaderBar')),
                breadcrumbShown: shown(doc.getElementById('hilalBreadcrumbBar')),
                switcherShown: shown(doc.getElementById('hilalCategorySwitcher')),
                tilesShown: tiles.filter(id => shown(doc.getElementById(id))),
                swatchCount: doc.querySelectorAll('#hubAccentSwatches button').length,
                directoryTargets: rows.filter(shown).map(r => r.dataset.goto),
                statusesFilled: rows.every(r =>
                  r.querySelector('.hilal-hub-cat-name')?.textContent.trim() &&
                  r.querySelector('.hilal-hub-cat-desc')?.textContent.trim() &&
                  r.querySelector('.hilal-hub-cat-status')?.textContent.trim()
                ),
              };
            """)
            report["settings_hub"] = hub_state
            expected_panes = [
                "paneHilal",
                "paneHilalTabs",
                "paneHilalWorkspaces",
                "paneHilalShortcuts",
                "paneSearch",
                "panePrivacy",
                "paneDownloads",
                "paneSync",
            ]
            check(
                "Control Center Hub hides the left sidebar and renders 4 posture tiles and 8 live category rows",
                hub_state.get("nav") == "paneHilalHub"
                and hub_state.get("categoriesDisplay") == "none"
                and hub_state.get("hubHeaderShown")
                and not hub_state.get("breadcrumbShown")
                and not hub_state.get("switcherShown")
                and len(hub_state.get("tilesShown") or []) == 4
                and hub_state.get("swatchCount", 0) >= 8
                and hub_state.get("directoryTargets") == expected_panes
                and hub_state.get("statusesFilled"),
                hub_state,
            )
            if args.expect_updates != "any":
                check("Control Center shows the policy notice for package-managed updates",
                      hub_state["policiesShown"] == (args.expect_updates == "disabled"), hub_state)

            # Capture dark-mode Control Center Hub & Look drill-down screenshots via the Hub pill, then restore theme override.
            prev_override = m.script("""
              const pref = 'layout.css.prefers-color-scheme.content-override';
              const has = Services.prefs.prefHasUserValue(pref);
              const val = has ? Services.prefs.getIntPref(pref) : null;
              const doc = gBrowser.selectedBrowser.contentDocument;
              doc.querySelector('#hubThemePills .hilal-mini-pill[data-theme-override="0"]')?.click();
              return val;
            """)
            wait_for(m, """
              const doc = gBrowser.selectedBrowser.contentDocument;
              return doc?.documentElement?.getAttribute('data-theme') == 'dark';
            """, 8)
            time.sleep(0.5)
            m.screenshot(out / "10-settings-hub-dark.png")
            m.script("""
              const doc = gBrowser.selectedBrowser.contentDocument;
              doc.querySelector('.hilal-hub-cat-row[data-goto="paneHilal"]').click();
            """)
            wait_for(m, """
              const doc = gBrowser.selectedBrowser.contentDocument;
              return doc.getElementById('hilalThemeColorsGroup')?.getBoundingClientRect().height > 0;
            """, 10)
            time.sleep(0.5)
            m.screenshot(out / "10-settings-look-dark.png")
            m.script("""
              const pref = 'layout.css.prefers-color-scheme.content-override';
              if (arguments[0] === null) {
                Services.prefs.clearUserPref(pref);
              } else {
                Services.prefs.setIntPref(pref, arguments[0]);
              }
            """, [prev_override])
            time.sleep(0.5)

            # Verify every unified drill-down category shows sticky breadcrumb, 8-pill
            # top switcher, its own moz-page-header, hosted Hilal cards, and merged groups.
            unified_pages = {
                "paneHilal": (["hilalThemeColorsGroup", "hilalAutoColorsGroup", "hilalAppIconGroup"], ["fonts", "zoom"]),
                "paneHilalTabs": (["hilalSidebarGroup", "hilalCompactGroup"], ["tabs", "pageNavigation"]),
                "paneHilalWorkspaces": (["hilalWorkspacesGroup"], ["containers"]),
                "paneSearch": (["hilalBangsGroup"], ["homepage", "home", "defaultEngine"]),
                "panePrivacy": (["hilalPrivacyGroup"], ["passwords", "permissions"]),
                "paneDownloads": ([], ["downloads", "applications"]),
                "paneHilalShortcuts": (["hilalShortcutsGroup"], []),
                "paneSync": (["hilalSystemAboutGroup"], ["importBrowserData", "browserLanguage"]),
            }
            seen = {}
            for i, (pane, (hosted_ids, group_ids)) in enumerate(unified_pages.items()):
                m.script("gBrowser.selectedBrowser.contentWindow.gotoPref(arguments[0])", [pane])
                wait_for(m, """
                  const doc = gBrowser.selectedBrowser.contentDocument;
                  const paneEl = doc.querySelector(`setting-pane[data-category="${arguments[0]}"]`);
                  const header = paneEl?.querySelector('moz-page-header');
                  return !!paneEl && !paneEl.hidden && !!header && header.getBoundingClientRect().height > 0;
                """.replace("arguments[0]", repr(pane)), 12)
                time.sleep(0.5)
                seen[pane] = m.script("""
                  const paneName = arguments[0];
                  const expectedHosted = arguments[1];
                  const expectedGroups = arguments[2];
                  const doc = gBrowser.selectedBrowser.contentDocument;
                  const shown = el => !!el && !el.hidden && el.getBoundingClientRect().height > 0;
                  const paneEl = doc.querySelector(`setting-pane[data-category="${paneName}"]`);
                  const visiblePanes = [...doc.querySelectorAll('#mainPrefPane > setting-pane, #hilalHubPane')]
                    .filter(shown).map(e => e.getAttribute('data-category'));
                  const selectedPills = [...doc.querySelectorAll('#hilalCategorySwitcher .hilal-top-cat-pill[data-selected]')]
                    .map(b => b.dataset.goto);
                  return {
                    nav: doc.querySelector('moz-page-nav')?.currentView,
                    visiblePanes,
                    header: shown(paneEl?.querySelector('moz-page-header')),
                    breadcrumbShown: shown(doc.getElementById('hilalBreadcrumbBar')),
                    breadcrumbText: doc.getElementById('hilalBreadcrumbCurrent')?.textContent.trim(),
                    pillCount: doc.querySelectorAll('#hilalCategorySwitcher .hilal-top-cat-pill').length,
                    selectedPills,
                    promoShown: shown(paneEl?.querySelector('.settings-redesign-promo')),
                    hostedOk: expectedHosted.every(id => {
                      const el = doc.getElementById(id);
                      return shown(el) && paneEl.contains(el);
                    }),
                    groupsOk: expectedGroups.every(gid =>
                      shown(paneEl?.querySelector(`setting-group[groupid="${gid}"]`))
                    ),
                  };
                """, [pane, hosted_ids, group_ids])
                m.screenshot(out / f"10-settings-{i}-{pane}.png")
            report["settings_pages"] = seen
            check(
                "all 8 unified settings categories show sticky breadcrumb, top pill switcher, header, hosted cards, and merged groups",
                all(
                    seen[p]["nav"] == p
                    and seen[p]["visiblePanes"] == [p]
                    and seen[p]["header"]
                    and seen[p]["breadcrumbShown"]
                    and bool(seen[p]["breadcrumbText"])
                    and seen[p]["pillCount"] == 8
                    and seen[p]["selectedPills"] == [p]
                    and not seen[p]["promoShown"]
                    and seen[p]["hostedOk"]
                    and seen[p]["groupsOk"]
                    for p in unified_pages
                ),
                seen,
            )

            # Verify System & Sync replaces Mozilla's fox icon with Hilal's crescent mark
            # and clicking Back to All settings returns cleanly to the Control Center Hub.
            system_logo_and_back = m.script("""
              const resolve = arguments[arguments.length - 1];
              (async () => {
                const sleep = ms => new Promise(r => setTimeout(r, ms));
                const doc = gBrowser.selectedBrowser.contentDocument;
                const aboutLogo = doc.querySelector('#hilalSystemAboutGroup img')?.getAttribute('src') || '';
                doc.getElementById('hilalBackToHub').click();
                await sleep(500);
                const hub = doc.getElementById('hilalHubPane');
                return {
                  aboutLogo,
                  nav: doc.querySelector('moz-page-nav')?.currentView,
                  hubShown: !!hub && !hub.hidden && hub.getBoundingClientRect().height > 0,
                  switcherHidden: doc.getElementById('hilalCategorySwitcher').hidden,
                };
              })().then(resolve, e => resolve({ error: String(e) }));
            """, asynchronous=True) or {}
            check(
                "System & Sync shows Hilal's crescent mark and breadcrumb Back returns to the Overview Hub",
                "about-logo.svg" in system_logo_and_back.get("aboutLogo", "")
                and system_logo_and_back.get("nav") == "paneHilalHub"
                and system_logo_and_back.get("hubShown")
                and system_logo_and_back.get("switcherHidden"),
                system_logo_and_back,
            )

            m.script("gBrowser.selectedBrowser.contentWindow.gotoPref('paneHilal')")
            icon_previews = wait_for(m, """
              const doc = gBrowser.selectedBrowser.contentDocument;
              const grid = doc.getElementById("hilalIconColorGrid");
              const previews = [...(grid?.querySelectorAll("img") ?? [])];
              return grid?.getBoundingClientRect().height > 0 && previews.length === 9 &&
                previews.every(img => img.complete && img.naturalWidth > 0);
            """, 10)
            check("Settings loads all nine application icon previews", icon_previews)
            if state["platform"] in ("linux", "win"):
                native_icons = m.script("""
                  const { ICON_VARIANTS } = ChromeUtils.importESModule(
                    "resource:///modules/HilalIconManager.sys.mjs"
                  );
                  const dir = Services.dirsvc.get("AChrom", Ci.nsIFile);
                  dir.append("icons");
                  dir.append("default");
                  const windows = arguments[0] === "win";
                  return ICON_VARIANTS.every(({ id }) => {
                    const base = id === "default" ? id : `hilal-${id}`;
                    const file = dir.clone();
                    file.append(base + (windows ? ".ico" : "128.png"));
                    return file.exists() && file.isReadable();
                  });
                """, [state["platform"]])
                check("all native application icons are in the installed package", native_icons)
            if icon_previews:
                manual_icon = m.script("""
                  const doc = gBrowser.selectedBrowser.contentDocument;
                  const purple = doc.querySelector('#hilalIconColorGrid img[src$="logo-purple.png"]');
                  purple.closest("button").click();
                  const selected = doc.querySelector("#hilalIconColorGrid button[selected] img");
                  return Services.prefs.getStringPref("hilal.icon.color") === "purple" &&
                    selected?.src.endsWith("logo-purple.png");
                """)
                check("selecting a manual application icon saves and selects it", manual_icon)
                m.script("""
                  gBrowser.selectedBrowser.contentDocument.getElementById("hilalAppIconGroup")
                    .scrollIntoView({ block: "center", behavior: "instant" });
                """)
                m.screenshot(out / "10-settings-app-icon.png")
                os_screenshot(out / "10-settings-app-icon-window.png")
                try:
                    automatic_icon = m.script("""
                      const doc = gBrowser.selectedBrowser.contentDocument;
                      doc.getElementById("hilalIconModeAuto").click();
                      const buttons = [...doc.querySelectorAll("#hilalIconColorGrid button")];
                      return Services.prefs.getStringPref("hilal.icon.mode") === "auto" &&
                        buttons.length === 9 && buttons.every(button => button.disabled);
                    """)
                    check("follow browser color disables manual application icon choices", automatic_icon)
                finally:
                    m.script("""
                      Services.prefs.clearUserPref("hilal.icon.mode");
                      Services.prefs.clearUserPref("hilal.icon.color");
                    """)
            # The protection level sits right under Privacy's header; bangs sit at the end of Search.
            m.script("gBrowser.selectedBrowser.contentWindow.gotoPref('panePrivacy')")
            privacy_placed = wait_for(m, """
              const doc = gBrowser.selectedBrowser.contentDocument;
              const group = doc.getElementById('hilalPrivacyGroup');
              const header = doc.querySelector('setting-pane[data-category="panePrivacy"] > section > moz-page-header');
              return !!group && !!header && group.previousElementSibling == header && group.getBoundingClientRect().height > 0;
            """, 10)
            m.screenshot(out / "10-settings-privacy.png")
            check("the protection level shows under the Privacy page's header", privacy_placed)

            m.script("gBrowser.selectedBrowser.contentWindow.gotoPref('paneSearch')")
            bangs_placed = wait_for(m, """
              const doc = gBrowser.selectedBrowser.contentDocument;
              const group = doc.getElementById('hilalBangsGroup');
              const section = doc.querySelector('setting-pane[data-category="paneSearch"] > section');
              return !!group && !!section && section.lastElementChild == group && group.getBoundingClientRect().height > 0;
            """, 10)
            check("bangs show at the end of the Search & New Tab page", bangs_placed)

            # A custom bang without {query} is refused with a message under
            # the form, not a modal alert.
            m.script("""
              const doc = gBrowser.selectedBrowser.contentDocument;
              doc.getElementById('hilalBangsAdd').click();
              doc.getElementById('hilalBangsTrigger').value = 'smk';
              doc.getElementById('hilalBangsSearchUrl').value = 'https://example.com/search';
              doc.getElementById('hilalBangsSave').click();
              doc.getElementById('hilalBangsForm').scrollIntoView({block: 'center'});
            """)
            wait_for(m, "return !!gBrowser.selectedBrowser.contentDocument.getElementById('hilalBangsError')?.textContent", 5)
            time.sleep(0.5)
            m.screenshot(out / "10-settings-bang-error.png")
            bang_form = m.script("""
              const doc = gBrowser.selectedBrowser.contentDocument;
              const error = doc.getElementById('hilalBangsError');
              const types = [...doc.querySelectorAll('#hilalBangsList richlistitem label:nth-of-type(2)')].map(l => l.textContent);
              return {
                error: error.hidden ? null : error.textContent,
                saved: Services.prefs.getStringPref('hilal.bangs.custom', '').includes('smk'),
                types: [...new Set(types)],
              };
            """)
            bang_ok = bool(bang_form["error"]) and "{query}" in bang_form["error"] and not bang_form["saved"] \
                and bang_form["types"] and all(bang_form["types"])
            if args.locale == "tr":
                bang_ok = bang_ok and "(default)" not in bang_form["types"]
            check("bang form explains a missing {query} in place and lists translated bang types", bang_ok, bang_form)
            m.script("gBrowser.selectedBrowser.contentDocument.getElementById('hilalBangsCancel').click()")

            # The shortcuts list is laid out, translated, and filterable inline.
            m.script("gBrowser.selectedBrowser.contentWindow.gotoPref('paneHilalShortcuts')")
            wait_for(m, "return gBrowser.selectedBrowser.contentDocument.querySelectorAll('.shortcut-keycap').length > 0", 10)
            time.sleep(0.5)
            shortcuts = m.script("""
              const win = gBrowser.selectedBrowser.contentWindow;
              const doc = win.document;
              const rows = [...doc.querySelectorAll('.shortcut-row')];
              const filter = doc.getElementById('hilalShortcutsFilter');
              filter.value = 'zzznomatch999';
              filter.dispatchEvent(new win.Event('input', { bubbles: true }));
              const visibleAfterNoMatch = rows.filter(r => !r.closest('[hidden]')).length;
              const emptyShown = !doc.getElementById('hilalShortcutsEmpty').hidden;
              filter.value = '';
              filter.dispatchEvent(new win.Event('input', { bubbles: true }));
              return {
                rows: rows.length,
                named: rows.filter(r => r.querySelector('.shortcut-label')?.textContent.trim() && r.querySelector('.shortcut-desc')?.textContent.trim()).length,
                flex: rows[0] && getComputedStyle(rows[0]).display,
                visibleAfterNoMatch,
                emptyShown,
                restoredCount: rows.filter(r => !r.closest('[hidden]')).length,
              };
            """)
            check(
                "the keyboard shortcuts list is laid out, every shortcut is named, and inline filtering works",
                shortcuts.get("rows", 0) >= 15
                and shortcuts.get("named") == shortcuts.get("rows")
                and shortcuts.get("flex") == "flex"
                and shortcuts.get("visibleAfterNoMatch") == 0
                and shortcuts.get("emptyShown")
                and shortcuts.get("restoredCount") == shortcuts.get("rows"),
                shortcuts,
            )

            # Settings search from the Overview Hub covers every unified page,
            # and clearing search returns cleanly to the Overview Hub.
            found = m.script(r"""
              const resolve = arguments[arguments.length - 1];
              (async () => {
                const sleep = ms => new Promise(r => setTimeout(r, ms));
                const win = gBrowser.selectedBrowser.contentWindow, doc = win.document;
                win.gotoPref('paneHilalHub');
                await sleep(500);
                const shown = el => !!el && el.getBoundingClientRect().height > 0 && !el.closest('.visually-hidden, [hidden]');
                const input = doc.getElementById('searchInput');
                const search = async q => {
                  input.value = q;
                  input.dispatchEvent(new win.Event('input', { bubbles: true }));
                  await sleep(2500);
                  return [...doc.querySelectorAll('#mainPrefPane setting-group, #mainPrefPane groupbox')]
                    .filter(shown).map(g => g.id || g.getAttribute('groupid'));
                };
                const [label] = await doc.l10n.formatMessages([{ id: 'preferences-data-migration-group' }]);
                const importLabel = label?.attributes?.find(a => a.name == 'label')?.value;
                const result = {
                  importLabel,
                  importData: await search(importLabel),
                  bangs: await search('bang'),
                  homePage: await search(arguments[0]),
                };
                input.value = '';
                input.dispatchEvent(new win.Event('input', { bubbles: true }));
                await sleep(1200);
                result.afterClear = doc.querySelector('moz-page-nav')?.currentView;
                result.hubRestored = shown(doc.getElementById('hilalHubPane'));
                win.gotoPref('paneSearch');
                await sleep(1500);
                result.bangsOnSearchPage = shown(doc.getElementById('hilalBangsGroup'));
                return result;
              })().then(resolve, e => resolve({ error: String(e) }));
            """, ["ana sayfa" if args.locale == "tr" else "home page"], asynchronous=True) or {}
            report["settings_search"] = found
            check(
                "Settings search finds Import browser data, Hilal's bangs and the home page, and clearing it returns to the Overview Hub",
                "importBrowserData" in (found.get("importData") or [])
                and "hilalBangsGroup" in (found.get("bangs") or [])
                and "homepage" in (found.get("homePage") or [])
                and found.get("afterClear") == "paneHilalHub"
                and found.get("hubRestored")
                and found.get("bangsOnSearchPage"),
                found,
            )

            # Legacy paneHome route redirects into unified Search & New Tab (paneSearch)
            # where Hilal's new tab groups render with zero missing-group console errors.
            home = m.script(r"""
              const resolve = arguments[arguments.length - 1];
              (async () => {
                const sleep = ms => new Promise(r => setTimeout(r, ms));
                const win = gBrowser.selectedBrowser.contentWindow, doc = win.document;
                win.gotoPref('paneHome');
                await sleep(1500);
                const pane = doc.querySelector('setting-pane[data-category="paneSearch"]');
                const groups = [...pane.querySelectorAll('setting-group')]
                  .filter(g => g.getBoundingClientRect().height > 0).map(g => g.getAttribute('groupid'));
                const select = id => doc.getElementById('setting-control-' + id)?.controlEl;
                doc.querySelector('setting-group[groupid=homepage]')?.scrollIntoView({ block: 'start' });
                return {
                  nav: doc.querySelector('moz-page-nav')?.currentView,
                  groups,
                  newWindows: select('homepageNewWindows')?.value,
                  newTabs: select('homepageNewTabs')?.value,
                  options: [...(select('homepageNewWindows')?.querySelectorAll('moz-option') ?? [])].map(o => o.label),
                  newTabRows: pane.querySelectorAll('setting-group[groupid=home] moz-checkbox').length,
                  missing: Services.console.getMessageArray().map(e => e.message || String(e))
                    .filter(t => /Setting group "[^"]*" not found/.test(t)),
                };
              })().then(resolve, e => resolve({ error: String(e) }));
            """, asynchronous=True) or {}
            report["settings_home"] = home
            time.sleep(0.5)
            m.screenshot(out / "10-settings-home.png")
            check(
                "legacy paneHome redirects to Search & New Tab and renders homepage and new tab groups cleanly",
                home.get("nav") == "paneSearch"
                and all(g in (home.get("groups") or []) for g in ("homepage", "home"))
                and home.get("newWindows") == "home"
                and home.get("newTabs") == "home"
                and len(home.get("options") or []) == 3
                and all(home.get("options"))
                and home.get("newTabRows", 0) >= 5
                and not home.get("missing"),
                home,
            )

            # Subdialogs inherit Hilal's M3 Expressive stylesheet, accent tokens, and 28px dialog chrome.
            m.script("""
              const win = gBrowser.selectedBrowser.contentWindow;
              win.gotoPref('paneHilal');
              win.gSubDialog.open('chrome://browser/content/preferences/dialogs/fonts.xhtml');
            """)
            subdialog_ready = wait_for(m, """
              const win = gBrowser.selectedBrowser.contentWindow;
              const dlg = win.gSubDialog?._topDialog;
              const fdoc = dlg?._frame?.contentDocument;
              return !!fdoc && fdoc.readyState == 'complete' && !!fdoc.querySelector('dialog');
            """, 12)
            time.sleep(0.6)
            m.screenshot(out / "10-settings-subdialog.png")
            subdialog_info = m.script("""
              const win = gBrowser.selectedBrowser.contentWindow;
              const dlg = win.gSubDialog?._topDialog;
              const box = dlg?._box;
              const fdoc = dlg?._frame?.contentDocument;
              const sheets = [...(fdoc?.styleSheets ?? [])].map(s => s.href || '');
              const info = {
                ready: !!fdoc,
                hasHilalSettingsSheet: sheets.some(h => h.includes('hilal-settings.css')),
                hasHilalTokensSheet: sheets.some(h => h.includes('hilal-m3-tokens.css')),
                syncedPrimary: fdoc?.documentElement?.style?.getPropertyValue('--primary')?.trim() ||
                  (fdoc ? win.getComputedStyle(fdoc.documentElement).getPropertyValue('--primary').trim() : ''),
                boxRadius: box ? parseFloat(win.getComputedStyle(box).borderTopLeftRadius) : 0,
              };
              win.gSubDialog?.close();
              return info;
            """)
            report["settings_subdialog"] = subdialog_info
            check(
                "Settings subdialogs load Hilal M3 stylesheets, sync workspace accent tokens, and render rounded dialog chrome",
                subdialog_ready
                and subdialog_info.get("hasHilalSettingsSheet")
                and subdialog_info.get("hasHilalTokensSheet")
                and bool(subdialog_info.get("syncedPrimary"))
                and subdialog_info.get("boxRadius", 0) >= 24,
                subdialog_info,
            )
        m.script("gBrowser.removeTab(gBrowser.selectedTab, {animate: false})")

        # Errors from the first run; the restarted process has its own console.
        errors = m.script(ERRORS_JS)

        # Users start the browser again with the same profile; the shell has to
        # come back then too.
        if not args.no_restart:
            # A tab outside the active workspace whose container does not tell
            # its workspace (here an about: page in no container) has to come
            # back in its own workspace when the session is restored.
            keep = m.script("""
              const mgr = gHilalWorkspaces;
              const first = mgr._activeId;
              mgr.create("Keep");
              const keep = mgr._activeId;
              const tab = gBrowser.addTrustedTab("about:robots", { userContextId: 0 });
              window._keepTab = tab;
              window._keepFirst = first;
              const stored = SessionStore.getCustomTabValue(tab, "hilalWorkspace");
              return { first, keep, stored };
            """)
            # The session only keeps the page once it has loaded.
            wait_for(m, "return window._keepTab.linkedBrowser.currentURI.spec == 'about:robots'", 15)
            m.script("""
              gHilalWorkspaces.switchTo(window._keepFirst);
              window._keepTab = null;
              Services.prefs.setIntPref("browser.startup.page", 3);
            """)
            check("tab is stored with its workspace", keep["stored"] == keep["keep"], keep)
            first_account = workspace_account(m, keep["first"], site, "alice")
            second_account = workspace_account(m, keep["keep"], site, "bob")
            check("two workspace tabs keep distinct accounts for the same site",
                  first_account.get("account") == "account:empty:alice" and first_account.get("workspace") == keep["first"]
                  and second_account.get("account") == "account:empty:bob" and second_account.get("workspace") == keep["keep"]
                  and first_account.get("container", 0) > 0 and second_account.get("container", 0) > 0
                  and first_account["container"] != second_account["container"], [first_account, second_account])
            # Quit and launch again, as a user does. Firefox's in-place restart
            # is covered by the update test and was flaky inside the Flatpak.
            try:
                m.send("Marionette:Quit", {"flags": ["eAttemptQuit"]})
            except MarionetteError:
                pass
            try:
                proc.wait(timeout=60)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
            # On Windows the launcher process can exit before the browser has;
            # wait until Marionette is gone so the profile is unlocked.
            deadline = time.time() + 60
            while time.time() < deadline:
                try:
                    socket.create_connection(("127.0.0.1", port), timeout=2).close()
                    time.sleep(0.5)
                except OSError:
                    break
            time.sleep(2)
            proc = subprocess.Popen(cmd, stdout=log, stderr=subprocess.STDOUT, env=env)
            m = Marionette(port, timeout=args.timeout)
            m.send("WebDriver:NewSession", {"capabilities": {"alwaysMatch": {"acceptInsecureCerts": True}}})
            m.send("WebDriver:SetTimeouts", {"script": 60000})
            m.context("chrome")
            check("browser restarts", wait_for(m, "return typeof gBrowser != 'undefined' && !!gBrowser.selectedBrowser", 60))
            wait_for(m, "return !!document.getElementById('hilal-header-shell')", 30)
            time.sleep(3)
            state = m.script(STATE_JS)
            report["after_restart"] = state
            m.screenshot(out / "05-after-restart.png")
            check("no welcome screen after restart", not state["welcome"])
            check_shell("after restart", state)
            filter_result = check_extension_filter(m, site)
            check("uBlock Origin still filters after restart", filter_result["ok"], filter_result)
            restored = m.script("""
              const tab = gBrowser.tabs.find(t => {
                try {
                  const state = JSON.parse(SessionStore.getTabState(t));
                  return state.userTypedValue == "about:robots" ||
                    (state.entries || []).some(e => e.url == "about:robots");
                } catch (e) {
                  return false;
                }
              });
              if (!tab) {
                return { tabs: gBrowser.tabs.map(t => SessionStore.getTabState(t).slice(0, 300)) };
              }
              gHilalWorkspaces._apply();
              return {
                workspace: gHilalWorkspaces._getTabWorkspace(tab),
                stored: SessionStore.getCustomTabValue(tab, "hilalWorkspace"),
                hidden: tab.hidden,
              };
            """)
            report["restored_workspace_tab"] = restored
            check("restored tab stays in its workspace",
                  bool(restored) and restored.get("workspace") == restored.get("stored") == keep["keep"] and restored.get("hidden") is True,
                  restored)
            restored_first = workspace_account(m, keep["first"], site)
            restored_second = workspace_account(m, keep["keep"], site)
            check("same-site workspace accounts remain separate after restart",
                  restored_first.get("account") == "account:alice:alice"
                  and restored_first.get("container") == first_account.get("container")
                  and restored_second.get("account") == "account:bob:bob"
                  and restored_second.get("container") == second_account.get("container"), [restored_first, restored_second])
            errors += m.script(ERRORS_JS)
            if args.crash_recovery:
                fixture = prepare_crash_recovery(m, [keep["first"], keep["keep"]], site)
                if "error" in fixture:
                    raise MarionetteError(f"Failed to prepare crash recovery: {fixture}")
                # Restart with the shipping crash and startup defaults.
                overrides = {k: v for k, v in prefs.items()
                             if k not in ("browser.sessionstore.resume_from_crash", "browser.startup.page",
                                          "toolkit.startup.max_resumed_crashes")}
                # Marionette normally disables crash recovery on startup.
                overrides["remote.prefs.recommended"] = False
                (profile / "user.js").write_text(
                    "".join(f"user_pref({json.dumps(k)}, {json.dumps(v)});\n" for k, v in overrides.items()))
                m.sock.close()
                if os.name == "nt":
                    subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"], check=True)
                elif fixture["pid"] == proc.pid:
                    proc.kill()
                else:
                    raise MarionetteError("Browser parent PID does not match the native test process")
                proc.wait(timeout=30)
                time.sleep(2)
                proc = subprocess.Popen(cmd, stdout=log, stderr=subprocess.STDOUT, env=env)
                m = Marionette(port, timeout=args.timeout)
                m.send("WebDriver:NewSession", {"capabilities": {}})
                m.send("WebDriver:SetTimeouts", {"script": 60000})
                m.context("chrome")
                recovery_start = m.script("""
                  const done = arguments[0];
                  const { SessionStartup } = ChromeUtils.importESModule(
                    "resource:///modules/sessionstore/SessionStartup.sys.mjs");
                  SessionStore.promiseAllWindowsRestored.then(() => done({
                    type: SessionStartup.sessionType,
                    previousSessionCrashed: SessionStartup.previousSessionCrashed,
                    resume: Services.prefs.getBoolPref("browser.sessionstore.resume_from_crash"),
                    page: gBrowser.currentURI.spec,
                    tabs: gBrowser.tabs.map(tab => tab.linkedBrowser.currentURI.spec),
                  }), error => done({error: String(error)}));
                """, asynchronous=True)
                if recovery_start.get("page") == "about:sessionrestore":
                    m.context("content")
                    if wait_for(m, 'return !!document.getElementById("errorTryAgain")', 15):
                        m.script('document.getElementById("errorTryAgain").click()')
                    m.context("chrome")
                    wait_for(m, 'return gBrowser.currentURI.spec != "about:sessionrestore"', 30)
                recovered = m.script("""
                  const values = {};
                  for (const win of Services.wm.getEnumerator("navigator:browser")) {
                    for (const tab of win.gBrowser.tabs) {
                      const state = JSON.parse(SessionStore.getTabState(tab));
                      for (const entry of state.entries ?? []) {
                        const result = entry.url.match(/[?]recovery=(0|1|2|private)$/);
                        if (result) {
                          values[result[1]] = {workspace: win.gHilalWorkspaces?._getTabWorkspace(tab),
                            container: tab.userContextId, group: tab.group?.id ?? null};
                        }
                      }
                    }
                  }
                  return values;
                """)
                expected = {
                    str(i): {"workspace": fixture["ids"][i // 2], "container": fixture["containers"][i],
                             "group": fixture["group"] if i < 2 else None}
                    for i in range(3)
                }
                check("crash recovery restores the group and workspace containers without private tabs",
                      recovered == expected and recovery_start.get("previousSessionCrashed")
                      and recovery_start.get("resume"),
                      {"startup": recovery_start, "recovered": recovered, "expected": expected})

        report["chrome_errors"] = errors
        hilal_errors = [e for e in errors if "hilal" in e["source"].lower()]
        check("no errors from Hilal chrome code", not hilal_errors, hilal_errors[:10])

        try:
            m.send("Marionette:Quit", {"flags": ["eForceQuit"]})
        except MarionetteError:
            pass
    except Exception as e:
        check("smoke run finished", False, f"{type(e).__name__}: {e}")
    finally:
        try:
            proc.wait(timeout=30)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait()
        if "server" in locals():
            server.shutdown()
            server.server_close()
        log.close()
        shutil.rmtree(profile, ignore_errors=True)

    # Uncaught errors from content processes, such as a query of one of
    # Hilal's actors left unanswered when its page went away, only show up
    # in the log.
    lines = (out / "browser.log").read_text(errors="replace").splitlines()
    extension_errors, cancellations = classify_extension_errors(lines, report)
    report["extension_shutdown_interruptions"] = cancellations
    check("no unexplained extension content out-of-memory errors", not extension_errors, extension_errors)
    actor_errors = [line.strip() for line in lines if "Actor 'Hilal" in line
                    or ("actors/Hilal" in line and "Error" in line)]
    check("no uncaught errors from Hilal's actors", not actor_errors, actor_errors[:10])

    (out / "report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    failed = [c for c in checks if c["status"] == "FAIL"]
    lines = [f"## Hilal UI smoke ({report['host']})", ""]
    lines += [f"- {c['status']} {c['name']}" + (f" ({c['known_issue']})" if c['status'] == 'WARN' else "") for c in checks]
    if failed:
        lines += ["", "### Failures", ""]
        lines += [f"- {c['name']}: `{json.dumps(c['detail'])}`" for c in failed]
    (out / "summary.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"{len(checks) - len(failed)}/{len(checks)} checks passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
