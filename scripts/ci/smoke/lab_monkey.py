"""Temporary: random use of the browser."""

import json
import random
import sys
import time

from .case import ERRORS

IS_MAC = sys.platform == "darwin"
STEP = r"""
  const [seed, count, base] = args;
  const S = window.monkey ??= (() => {
    let x = seed * 2654435761 >>> 0 || 1;
    const random = () => ((x ^= x << 13, x ^= x >>> 17, x ^= x << 5), (x >>> 0) / 2 ** 32);
    const int = n => Math.floor(random() * n);
    return { random, int, pick: list => list[int(list.length)], log: [], errors: [], user: [] };
  })();
  const { HilalWorkspaces } = ChromeUtils.importESModule("moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs");
  const { HilalWorkspaceTabs } = ChromeUtils.importESModule("moz-src:///browser/components/hilal/workspaces/HilalWorkspaceTabs.sys.mjs");
  const { SessionStore } = ChromeUtils.importESModule("resource:///modules/sessionstore/SessionStore.sys.mjs");
  const { ContextualIdentityService } = ChromeUtils.importESModule("resource://gre/modules/ContextualIdentityService.sys.mjs");
  const { CustomizableUI } = ChromeUtils.importESModule("moz-src:///browser/components/customizableui/CustomizableUI.sys.mjs");
  if (!S.user.length) S.user = [0, ContextualIdentityService.create("Own", "fruit", "red").userContextId];
  const { pick, int, random } = S;
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const wins = () => [...Services.wm.getEnumerator("navigator:browser")].filter(w => w.gHilalWorkspaces && !w.closed && w.gBrowserInit?.delayedStartupFinished);
  const page = () => base + pick(["/", "/two", "/long", "/script", "/account", "/questions"]);
  const setBool = (name, value) => Services.prefs.setBoolPref(name, value);
  const actions = {
    newTab: 9, newTabUrl: 8, background: 6, ownContainer: 4, close: 8, closeSelected: 4, undo: 5, select: 9, switchTo: 10, step: 4,
    addWorkspace: 2, removeWorkspace: 1, moveTab: 5, copyTab: 1, moveGroup: 3, group: 5, ungroup: 2, collapse: 3, saveGroup: 1, openSaved: 1,
    pin: 3, unpin: 3, split: 3, unsplit: 2, moveTo: 4, duplicate: 3, load: 4, back: 2, layout: 2, share: 1, enabled: 1, newWindow: +(ADOPT ? 3 : 1),
    closeWindow: 1, toWindow: 1, adopt: +(ADOPT ? 12 : 1), adoptGroup: +(ADOPT ? 6 : 1), adoptSplit: +(ADOPT ? 4 : 1), adoptMany: +(ADOPT ? 4 : 1), peek: 2, order: 1, multi: 2, closeOthers: 1, mute: 1, unload: 2, view: 1,
  };
  const names = Object.entries(actions).flatMap(([name, weight]) => Array(weight).fill(name));
  const problems = win => {
    const found = [];
    const { gBrowser, gHilalWorkspaces: spaces } = win;
    const { active } = spaces;
    const sel = gBrowser.selectedTab;
    if (sel.closing || !sel.isConnected) found.push("selected tab is closing");
    if (sel.hidden && sel.isOpen) found.push("selected tab is hidden");
    if (!HilalWorkspaces.list.includes(active)) found.push("active workspace does not exist");
    const belongs = tab => !HilalWorkspaces.enabled || (tab.splitview?.tabs ?? [tab]).some(part => spaces.of(part).id == active.id) || (HilalWorkspaces.sharesPinnedTabs && tab.pinned) || (HilalWorkspaces.sharesTabGroups && !!tab.group);
    for (const tab of gBrowser.openTabs) {
      const real = tab.linkedPanel && tab.linkedBrowser.browsingContext?.currentWindowGlobal?.documentURI?.spec;
      if (real && !tab.hasAttribute("busy") && !tab.hasAttribute("pending") && !tab.closing && tab.linkedBrowser.currentURI.spec != real) found.push(`${tab.label}: page lost, ${tab.linkedBrowser.currentURI.spec} is really ${real} ${JSON.stringify({ c: tab.userContextId, oa: tab.linkedBrowser.browsingContext.originAttributes.userContextId, remote: tab.linkedBrowser.remoteType, loading: tab.linkedBrowser.webProgress?.isLoadingDocument, sel: tab.selected, hidden: tab.hidden, attrs: tab.getAttributeNames().join(" ") })}`);
      const text = `${tab.label} [${spaces.of(tab).name}${tab.pinned ? " pinned" : ""}${tab.group ? " group " + tab.group.label : ""}${tab.splitview ? " split" : ""} c${tab.userContextId}]`;
      if (belongs(tab) == tab.hidden) found.push(`${text} is ${tab.hidden ? "hidden" : "shown"} in ${active.name}`);
      if (tab.hidden && SessionStore.getCustomTabValue(tab, "hiddenBy") != "hilal-workspace") found.push(`${text} hidden by ${SessionStore.getCustomTabValue(tab, "hiddenBy")}`);
      if (tab.splitview && tab.splitview.tabs.some(other => other.hidden != tab.hidden)) found.push(`${text}: half of a split view is hidden`);
      if (tab.splitview && tab.splitview.tabs.length < 2) found.push(`${text}: split view with one tab`);
    }
    const shown = win.document.querySelector("#hilal-workspaces [aria-checked=true], #hilal-workspaces [aria-current=true], #hilal-workspaces [aria-selected=true], #hilal-workspaces [checked]");
    return found;
  };
  for (let i = 0; i < count; i++) {
    const win = pick(wins());
    if (!win) return { stop: "no window", log: S.log.slice(-20) };
    const { gBrowser, gHilalWorkspaces: spaces } = win;
    const visible = () => gBrowser.openTabs.filter(tab => !tab.hidden && !tab.closing);
    const free = () => visible().filter(tab => !tab.pinned);
    const name = pick(names);
    const other = () => pick(HilalWorkspaces.list.filter(({ id }) => id != spaces.active.id));
    const n = `${wins().indexOf(win)}:${name}`;
    S.log.push(n);
    dump(`MONKEY ${S.log.length} ${n} windows ${wins().length} tabs ${gBrowser.openTabs.map(t => t.label + (t.selected ? "*" : "") + (t.hidden ? "-" : "") + (t.pinned ? "!" : "") + (t.splitview ? "|" : "") + (t.group ? "#" : "") + (t.closing ? "x" : "")).join(", ")}\n`);
    const began = Date.now();
    const countTabs = () => wins().flatMap(w => w.gBrowser.openTabs).filter(t => !t.closing).length;
    const hiddenBefore = wins().map(w => [w, w.gBrowser.openTabs.filter(t => t.hidden && !t.closing).length]);
    const before = countTabs();
    const listBefore = wins().flatMap(w => w.gBrowser.openTabs.filter(t => !t.closing).map(t => [w, t]));
    try {
      switch (name) {
        case "newTab": win.BrowserCommands.openTab(); break;
        case "newTabUrl": gBrowser.selectedTab = gBrowser.addTrustedTab(page()); break;
        case "background": gBrowser.addTrustedTab(page(), { relatedToCurrent: random() < .5 }); break;
        case "ownContainer": gBrowser.addTrustedTab(page(), { userContextId: pick(S.user), inBackground: random() < .5 }); break;
        case "close": if (visible().length && (win != window || gBrowser.openTabs.length > 1)) gBrowser.removeTab(pick(visible()), { animate: random() < .7 }); break;
        case "closeSelected": if (win != window || gBrowser.openTabs.length > gBrowser.selectedTabs.length) win.BrowserCommands.closeTabOrWindow(); break;
        case "undo": if (SessionStore.getClosedTabCountForWindow(win)) win.undoCloseTab?.() ?? SessionStore.undoCloseTab(win, 0); break;
        case "select": gBrowser.selectedTab = pick(visible()) ?? gBrowser.selectedTab; break;
        case "switchTo": spaces.switchTo(pick(HilalWorkspaces.list).id); break;
        case "step": spaces.step(pick([1, -1])); break;
        case "addWorkspace": if (HilalWorkspaces.list.length < 5) { const id = HilalWorkspaces.add({ ...HilalWorkspaces.nextLook, name: "W" + int(100) }); spaces.switchTo(id); } break;
        case "removeWorkspace": if (HilalWorkspaces.list.length > 2) { const { id } = pick(HilalWorkspaces.list.filter(w => w.id != "default")); S.log.push(HilalWorkspaces.get(id).name); await HilalWorkspaceTabs.removeWorkspace(id); } break;
        case "moveTab": if (visible().length && other()) { const p = spaces.moveTab(pick(visible()), other().id); if (random() < .6) await p; } break;
        case "copyTab": if (visible().length && other()) await spaces.moveTab(pick(visible()), other().id, { copy: true }); break;
        case "moveGroup": { const g = pick(gBrowser.tabGroups.filter(g => g.tabs.length && !g.tabs[0].hidden)); if (g && other()) { const p = spaces.moveGroup(g, other().id); if (random() < .6) await p; } break; }
        case "group": { const tabs = free().filter(() => random() < .4).slice(0, 3); if (tabs.length) gBrowser.addTabGroup(tabs, { label: "G" + int(100), insertBefore: tabs[0].splitview ?? tabs[0] }); break; }
        case "ungroup": pick(gBrowser.tabGroups.filter(g => g.tabs.length && !g.tabs[0].hidden))?.ungroupTabs(); break;
        case "collapse": { const g = pick(gBrowser.tabGroups.filter(g => g.tabs.length && !g.tabs[0].hidden)); if (g) g.collapsed = !g.collapsed; break; }
        case "saveGroup": { const g = pick(gBrowser.tabGroups.filter(g => g.tabs.length && !g.tabs[0].hidden && g.tabs.some(t => t.linkedBrowser.currentURI.spec.startsWith("http")))); if (g && gBrowser.openTabs.length > g.tabs.length) await g.saveAndClose({ isUserTriggered: true }); break; }
        case "openSaved": { const g = pick(SessionStore.savedGroups); if (g) SessionStore.openSavedTabGroup(g.id, win, { source: "tab_overflow_menu" }); break; }
        case "pin": if (free().length) gBrowser.pinTab(pick(free())); break;
        case "unpin": { const t = pick(visible().filter(t => t.pinned)); if (t) gBrowser.unpinTab(t); break; }
        case "split": { const tabs = free().filter(t => !t.splitview); if (tabs.length > 1) { const a = pick(tabs); const b = pick(tabs.filter(t => t != a)); gBrowser.addTabSplitView([a, b], { insertBefore: a }); } break; }
        case "unsplit": { const t = pick(visible().filter(t => t.splitview)); if (t) t.splitview.unsplitTabs(); break; }
        case "moveTo": { const t = pick(visible()); if (t) gBrowser.moveTabTo(t, { tabIndex: int(gBrowser.tabs.length) }); break; }
        case "duplicate": if (visible().length) gBrowser.duplicateTab(pick(visible())); break;
        case "load": gBrowser.selectedBrowser.fixupAndLoadURIString(page(), { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() }); break;
        case "back": if (gBrowser.canGoBack) gBrowser.goBack(); break;
        case "layout": { const k = pick(["sidebar.verticalTabs", "hilal.toolbar.inSidebar", "hilal.toolbar.autohide"]); setBool(k, !Services.prefs.getBoolPref(k)); await sleep(100); break; }
        case "share": { const k = pick(["hilal.workspaces.pinned.public", "hilal.workspaces.groups.public"]); setBool(k, !Services.prefs.getBoolPref(k)); break; }
        case "enabled": setBool("hilal.workspaces.enabled", false); await sleep(30); setBool("hilal.workspaces.enabled", true); break;
        case "newWindow": if (wins().length < 3) { const w = OpenBrowserWindow(); while (!w.gBrowserInit?.delayedStartupFinished) await sleep(30); } break;
        case "closeWindow": if (wins().length > 1 && win != window) { win.close(); await sleep(150); } break;
        case "toWindow": if (wins().length < 3 && visible().length > 1) { const o = pick(visible()); S.log.push(`(${o.label} c${o.userContextId} ${o.linkedBrowser.remoteType} busy ${o.hasAttribute("busy")} sel ${o.selected} pend ${o.hasAttribute("pending")} ${o.linkedBrowser.currentURI?.spec} real ${o.linkedBrowser.browsingContext?.currentWindowGlobal?.documentURI?.spec})`); const w = gBrowser.replaceTabWithWindow(o); while (w && !w.gBrowserInit?.delayedStartupFinished) await sleep(30); } break;
        case "adopt": { const to = pick(wins().filter(w => w != win)); const old = pick(visible()); if (to && (win != window || gBrowser.openTabs.length > 1) && old) {
            const url = tab => tab.linkedBrowser?.browsingContext?.currentWindowGlobal?.documentURI?.spec; const before = !old.hasAttribute("busy") && old.linkedPanel && url(old); if (before == 'about:blank') break;
            const moved = to.gBrowser.adoptTab(old, { tabIndex: to.gBrowser.tabs.length, selectTab: random() < .8 }); await sleep(250);
            if (!moved) S.errors.push(`${n}: NOT ADOPTED ${before}`); else if (before && moved.isOpen && url(moved) != before) S.errors.push(`${n}: PAGE LOST ${before} -> ${url(moved)}`); } break; }
        case "adoptGroup": { const to = pick(wins().filter(w => w != win)); const g = pick(gBrowser.tabGroups.filter(g => g.tabs.length && !g.tabs[0].hidden)); if (to && g && (win != window || gBrowser.openTabs.length > g.tabs.length)) {
            const count = g.tabs.length; const there = to.gBrowser.adoptTabGroup(g, { tabIndex: to.gBrowser.tabs.length }); await sleep(200); if (there.isConnected && !there.tabs.some(t => !t.hidden) && to.gHilalWorkspaces.active) S.errors.push(`${n}: GROUP NOT SHOWN`); if (there.tabs.length != count) S.errors.push(`${n}: GROUP ${count} -> ${there.tabs.length}`); } break; }
        case "adoptSplit": { const to = pick(wins().filter(w => w != win)); const t = pick(visible().filter(t => t.splitview)); if (to && t && (win != window || gBrowser.openTabs.length > 2)) { gBrowser.selectedTab = t; to.gBrowser.adoptSplitView(t.splitview, { tabIndex: to.gBrowser.tabs.length, selectTab: true }); } break; }
        case "adoptMany": { const to = pick(wins().filter(w => w != win)); const tabs = visible().filter(t => !t.splitview && random() < .5); if (to && tabs.length && (win != window || gBrowser.openTabs.length > tabs.length)) { const dragged = pick(tabs); for (const t of tabs) to.gBrowser.adoptTab(t, { tabIndex: to.gBrowser.tabs.length, selectTab: t == dragged }); } break; }
        case "peek": if (gBrowser.currentURI.spec.startsWith("http")) { const { HilalPeek } = ChromeUtils.importESModule("moz-src:///browser/components/hilal/HilalPeek.sys.mjs"); HilalPeek.onContentClick(gBrowser.selectedBrowser, { href: page(), button: 0, altKey: true, triggeringPrincipal: Services.scriptSecurityManager.createContentPrincipal(gBrowser.currentURI, { userContextId: gBrowser.selectedTab.userContextId }), referrerInfo: null, policyContainer: null }); await sleep(int(500)); } break;
        case "order": HilalWorkspaces.move(pick(HilalWorkspaces.list).id, int(HilalWorkspaces.list.length)); break;
        case "multi": for (const t of visible().filter(() => random() < .3)) if (t != gBrowser.selectedTab) gBrowser.addToMultiSelectedTabs(t); if (random() < .3 && gBrowser.selectedTabs.length > 1 && gBrowser.selectedTabs.length < gBrowser.openTabs.length) gBrowser.removeMultiSelectedTabs(); break;
        case "closeOthers": if (random() < .3) gBrowser.removeAllTabsBut(gBrowser.selectedTab, { skipWarnAboutClosingTabs: true }); break;
        case "mute": gBrowser.selectedTab.toggleMuteAudio(); break;
        case "unload": { const t = pick(gBrowser.openTabs.filter(t => !t.selected && t.linkedPanel && !t.closing)); if (t) gBrowser.discardBrowser(t); break; }
        case "view": if (win.FirefoxViewHandler.tab) gBrowser.removeTab(win.FirefoxViewHandler.tab); else win.FirefoxViewHandler.openTab(); break;
      }
    } catch (error) {
      S.errors.push(`${n}: ${error} ${error.stack?.split("\n").slice(0, 3).join(" < ")}`);
    }
    if (!["close", "closeSelected", "closeOthers", "closeWindow", "saveGroup", "view", "multi"].includes(name)) {
      let after = countTabs();
      if (after < before) { await sleep(600); after = countTabs(); }
      if (after < before) {
        const names = list => list.map(([w, t]) => `${wins().indexOf(w)}/${t.label}${t.closing || !t.isConnected ? "(gone)" : ""}`);
        const gone = listBefore.filter(([w, t]) => t.closing || !t.isConnected);
        S.errors.push(`${n}: TABS LOST ${before} -> ${after} after ${S.log.slice(-5).join(" ")} GONE ${names(gone).join(", ")} NEW ${names(wins().flatMap(w => w.gBrowser.openTabs.filter(t => !t.closing && !listBefore.some(([, o]) => o == t)).map(t => [w, t]))).join(", ")}`);
      }
    } else if (name != "closeWindow") {
      for (const [w, count] of hiddenBefore) {
        const now = w.closed ? 0 : w.gBrowser.openTabs.filter(t => t.hidden && !t.closing).length;
        // Selecting a tab of another workspace changes which ones are hidden.
        if (now < count && w.closed) S.errors.push(`${n}: WINDOW CLOSED with ${count} hidden tabs`);
      }
    }
    if (Date.now() - began > 1500) S.errors.push(`${n}: SLOW took ${Date.now() - began} ms`);
    await sleep(pick([0, 0, 10, 40, 120]));
    let found = wins().flatMap((w, index) => problems(w).map(text => `window ${index}: ${text}`));
    if (found.length) {
      await sleep(700);
      found = wins().flatMap((w, index) => problems(w).map(text => `window ${index}: ${text}`));
      if (found.length) return { found, log: S.log.slice(-14), errors: S.errors.splice(0) };
    }
  }
  return { ok: S.log.length, windows: wins().length, tabs: wins().map(w => w.gBrowser.openTabs.length), errors: S.errors.splice(0) };
"""
FIND = r"""
 const [popupsFirst, roll, right] = args;
 const bad = /quit|exit|restart|close-?window|titlebar-(close|min|max|restore)|openfile|savepage|saveframe|save(link|image|video|audio)|import|setdefault|troubleshoot|safemode|devtools|console|toolbox|debug|background|email|sendto|helpmenu|migrat|private-?window|new-?window|newprivate|newnavigator|openlinkin(newwindow|private)|openinnewwindow|fullscreen-?exit|inspect|sync|fxa|account|signin|reader-?mode|mute|policies|allthings|workoffline|offline|feedback|about/i;
 const popups = [...document.querySelectorAll("panel, menupopup")].filter(p => p.state == "open" && p.id != "tab-preview-panel");
 const dialogs = [...document.querySelectorAll("dialog[open]")];
 const top = dialogs.length ? dialogs : popups.length && popupsFirst ? popups.slice(-1) : [document.documentElement];
 const kinds = "toolbarbutton, button, menuitem, menu, checkbox, moz-button, moz-toggle, .tabbrowser-tab, .tab-close-button, .tab-group-label, input, select, .urlbar-page-action, .urlbarView-row, radio, richlistitem, .hilal-workspace-emoji, #hilal-tabs-label, #identity-icon-box, #trust-icon-container";
 const all = top.flatMap(root => [...root.querySelectorAll(kinds)]).filter(el => {
   if (el.disabled || el.getAttribute("disabled") == "true") return false;
   const popup = el.closest("panel, menupopup");
   if (popup && popup.state != "open") return false;
   for (let e = el, i = 0; e && i < 3; e = e.parentElement, i++) if (bad.test(`${e.id} ${e.className} ${e.getAttribute?.("command") ?? ""} ${e.getAttribute?.("data-l10n-id") ?? ""}`)) return false;
   const { width, height, x, y } = el.getBoundingClientRect();
   if (width < 4 || height < 4 || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
   return popup || (x + width / 2 > 0 && y + height / 2 > 0 && x + width / 2 < innerWidth && y + height / 2 < innerHeight);
 });
 if (!all.length) return null;
 // Things with the same name count as one, or a panel full of colors gets nearly every click.
 const kindsOf = Map.groupBy(all, el => `${el.localName}#${el.id}.${el.classList[0]} ${el.closest("panel")?.id}`);
 const same = [...kindsOf.values()][Math.floor(roll * kindsOf.size)];
 const el = same[Math.floor((roll * kindsOf.size % 1) * same.length)];
 window.pickedElement = el;
 const name = `${el.localName}#${el.id}.${[...el.classList].slice(0, 2).join(".")} "${(el.label ?? el.textContent ?? "").trim().slice(0, 30)}"`;
 const menu = el.closest("menupopup");
 if (menu && !right) { if (el.localName == "menu") el.openMenu(true); else menu.activateItem(el); return ["menu", name]; }
 return [popups.at(-1)?.id ?? "", name];
"""
KEYS = ["Escape", "Escape", "Tab", "Tab", "Enter", "Down", "Up", "Accel+T", "Accel+W", "Accel+L", "Accel+F", "Accel+B", "Accel+H", "Accel+Shift+B", "Accel+Alt+M", "Accel+Alt+B",
        "Accel+Alt+PageDown", "Accel+Alt+PageUp", "Accel+Shift+T", "F11", "\ue036", "Accel+Tab", "Accel+D", "Accel+J", "Accel+Alt+W", "Accel+1", "Accel+R", "\ue03a", "Alt+Left"]
LAYOUT = [("sidebar.verticalTabs", False), ("sidebar.verticalTabs", True), ("hilal.toolbar.inSidebar", True), ("hilal.toolbar.inSidebar", False), ("hilal.toolbar.autohide", True), ("hilal.toolbar.autohide", False),
          ("hilal.glass.mode", "glass"), ("hilal.glass.mode", "off"), ("hilal.glass.mode", "clear"), ("hilal.newtab.mode", "commandbar"), ("hilal.newtab.mode", "page"), ("hilal.workspaces.enabled", False), ("hilal.workspaces.enabled", True)]

CONSOLE = """const list = Services.console.getMessageArray().filter(m => m instanceof Ci.nsIScriptError && !(m.flags & 1)).map(m => `${m.errorMessage} ${m.sourceName}:${m.lineNumber} ${(m.stack ?? "").toString().split("\\n").slice(0, 4).join(" < ")}`); Services.console.reset(); return list"""


# A page's process that went away without being told to
WATCH = """window.crashes = [];
const watcher = { observe(subject, topic) {
  subject.QueryInterface(Ci.nsIPropertyBag2);
  if (subject.hasKey("abnormal")) { crashes.push(topic); dump(`ABNORMAL ${topic} ${subject.hasKey("childID") ? subject.get("childID") : ""}\\n`); }
}, QueryInterface: ChromeUtils.generateQI(["nsIObserver"]) };
window.crashWatcher = watcher;
for (const topic of ["ipc:content-shutdown", "compositor:process-aborted"]) Services.obs.addObserver(watcher, topic);"""


def say(*parts):
    print("LAB", *parts, flush=True)


def windows(b, base, seed, seconds, adopt, shoot):
    """Random calls of what the menus, buttons and drags do."""
    b.js("Services.prefs.setIntPref('browser.sessionstore.max_tabs_undo', 25); Services.prefs.setBoolPref('browser.tabs.warnOnClose', false); Services.prefs.setBoolPref('browser.tabs.groups.enabled', true)")
    b.js(WATCH)
    end = time.time() + seconds
    seen = set()
    last = None
    while time.time() < end:
        try:
            result = b.js("const ADOPT = " + json.dumps(adopt) + ";" + STEP, seed, 12, base)
        except Exception as error:
            say("DRIVER", seed, repr(error)[:300])
            break
        for line in result.get("errors", []) + ["CONSOLE " + x for x in b.js(CONSOLE)]:
            key = line.split(":", 2)[-1][:140]
            if key not in seen:
                seen.add(key)
                say("ERROR", ascii(line)[:420])
        if "found" in result:
            say("PROBLEM", json.dumps(result["found"][:5]), "after", " ".join(result["log"]))
            shoot(f"windows-{seed}")
            break
        last = result
    say("END", seed, {k: v for k, v in (last or {}).items() if k != "errors"}, "running:", b.is_running())


def clicks(b, base, seed, seconds, shoot):
    """Random clicks and keys."""
    rnd = random.Random(seed)
    end = time.monotonic() + seconds
    b.js("Services.prefs.setBoolPref('browser.tabs.closeWindowWithLastTab', false); Services.prefs.setBoolPref('browser.tabs.warnOnClose', false); Services.prefs.setBoolPref('browser.warnOnQuit', false)")
    b.js("""const { HilalWorkspaces } = ChromeUtils.importESModule("moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs");
      HilalWorkspaces.add({ ...HilalWorkspaces.nextLook, name: "Work" });
      const open = url => gBrowser.addTrustedTab(args[0] + url, { skipAnimation: true });
      gBrowser.pinTab(open("/one")); gBrowser.addTabGroup([open("/two"), open("/three")], { label: "Notes" }); gBrowser.selectedTab = open("/long");""", base)
    b.js("""Services.prefs.setBoolPref("browser.dom.window.dump.enabled", true);
      const log = what => dump(`CLOSING ${what} ${Date.now()} ${new Error().stack}\\n`);
      window.addEventListener("unload", () => log("unload")); window.addEventListener("close", () => log("close event"));
      window.closingLog = { observe(s, topic) { log(topic) }, QueryInterface: ChromeUtils.generateQI(["nsIObserver"]) };
      for (const topic of ["quit-application-requested", "quit-application-granted", "browser-lastwindow-close-requested", "domwindowclosed"]) Services.obs.addObserver(window.closingLog, topic);""")
    b.js(WATCH)
    time.sleep(1)
    b.js(ERRORS)
    steps = 0
    last = []
    seen = set()
    while time.monotonic() < end:
        steps += 1
        roll = rnd.random()
        try:
            if roll < 0.72:
                # The system's own menus on macOS wait for the mouse.
                right = rnd.random() < 0.12 and not IS_MAC
                found = b.js(FIND, rnd.random() < 0.9, rnd.random(), right)
                if not found:
                    b.press("Escape")
                    continue
                what = f"{'right' if right else 'click'} {found}"
                if found[0] != "menu":
                    try:
                        b.click("return window.pickedElement?.isConnected ? window.pickedElement : document.documentElement", button=2 if right else 0)
                    except Exception as error:
                        what += " NOT CLICKED " + str(error)[:80]
            elif roll < 0.93:
                what = "key " + rnd.choice(KEYS)
                b.press(what[4:])
            elif roll < 0.96:
                what = "type"
                b.type(rnd.choice(["wiki", "127.0.0.1", "!w moon", "about:config", "work"]))
            else:
                name, value = rnd.choice(LAYOUT)
                what = f"pref {name}={value}"
                b.js(f"Services.prefs.set{'Bool' if isinstance(value, bool) else 'String'}Pref(args[0], args[1])", name, value)
            last.append(what)
            if rnd.random() < 0.3:
                time.sleep(0.15)
            for error in b.js(ERRORS):
                key = error[:160]
                if "No anchor node for bookmark" not in error and key not in seen:
                    seen.add(key)
                    say("STEP", steps, ascii(error)[:400], "after", ascii(last[-6:]))
        except Exception as error:
            text = repr(error)[:300]
            if "UnexpectedAlertOpen" in text or "modal dialog" in text.lower() or "unexpected alert" in text.lower():
                last.append("dialog")
                continue
            say("STEP", steps, "DRIVER", ascii(text), "after", ascii(last[-8:]))
            if not b.is_running() or "discarded" in text:
                break
    if b.is_running():
        for _ in range(4):
            b.press("Escape")
        b.js("if (window.fullScreen) window.fullScreen = false")
        shoot(f"clicks-{seed}")
        say("END", seed, steps, "steps", ascii(b.js("return [gBrowser.tabs.length, gHilalWorkspaces.active.name]")))
    else:
        say("NOT RUNNING after", ascii(last[-10:]), b.process.poll())
