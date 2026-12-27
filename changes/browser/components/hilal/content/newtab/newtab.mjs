/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * about:newtab and about:home. Prefs hold everything that can be changed here,
 * so that all open pages show the same. Most of them only matter to newtab.css.
 */

// eslint-disable-next-line import/no-unassigned-import
import "chrome://global/content/elements/moz-toggle.mjs";
import { backgroundImage } from "chrome://browser/content/hilal/newtab/background-image.mjs";

const { HilalPrefFields } = ChromeUtils.importESModule(
  "moz-src:///browser/components/hilal/HilalPrefFields.sys.mjs"
);
const { HilalShapes } = ChromeUtils.importESModule(
  "moz-src:///browser/components/hilal/workspaces/HilalShapes.sys.mjs"
);
const { HilalTheme } = ChromeUtils.importESModule(
  "moz-src:///browser/components/hilal/HilalTheme.sys.mjs"
);
const { TippyTopProvider } = ChromeUtils.importESModule(
  "resource:///modules/topsites/TippyTopProvider.sys.mjs"
);

const { prefs } = Services;
const $ = id => document.getElementById(id);

const PREF_BRANCH = "hilal.newtab.";
const SITES_PREF = "hilal.newtab.sites";
const MAX_SITES = 12;

/** @returns {Window} The browser window, which changes if the tab is dragged out. */
const getWindow = () => window.browsingContext.topChromeWindow;

/* Clock */

let turns = 0;

function showTime() {
  const now = new Date();
  const hourCycle = { 12: "h12", 24: "h23" }[
    prefs.getStringPref("hilal.newtab.clock.format")
  ];
  const format = new Services.intl.DateTimeFormat(
    undefined,
    hourCycle
      ? { hour: "numeric", minute: "2-digit", hourCycle }
      : { timeStyle: "short" }
  );
  const parts = new Map(
    format.formatToParts(now).map(({ type, value }) => [type, value])
  );
  if (parts.get("minute") != $("minute").textContent) {
    $("clock").style.setProperty("--turns", ++turns);
  }
  $("hour").textContent = parts.get("hour");
  $("minute").textContent = parts.get("minute");
  $("period").textContent = parts.get("dayPeriod");
  $("clock").ariaLabel = format.format(now);
  $("date").textContent = now.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function runClock() {
  showTime();
  setTimeout(runClock, 60000 - (Date.now() % 60000));
}

// Timers stand still while the computer sleeps.
document.addEventListener("visibilitychange", showTime);

/* Search */

const [query] = $("search").elements;

$("search").addEventListener("submit", event => {
  event.preventDefault();
  // Like "Paste and Go" in the address bar
  const { gURLBar } = getWindow();
  gURLBar.value = query.value;
  gURLBar.setResultForCurrentValue(null);
  gURLBar.handleCommand();
});
$("search").addEventListener("reset", () => query.focus());

/* Shortcuts */

let sites;
let edited;

const icons = new TippyTopProvider();

function makeShortcut(site, index) {
  const shortcut = $("shortcut").content.cloneNode(true);
  const link = shortcut.querySelector("a");
  link.href = site.url;
  link.title = site.url;
  link.lastElementChild.textContent = site.title;
  const button = shortcut.querySelector("button");
  document.l10n.setArgs(button, { title: site.title });
  button.addEventListener("click", () => edit(index));

  const icon = shortcut.querySelector(".icon");
  const { DEFAULTS } = HilalShapes;
  icon.style.setProperty(
    "--shape",
    HilalShapes.toImage(DEFAULTS[index % DEFAULTS.length])
  );
  icon.dataset.letter = [...site.title][0];
  const image = icon.querySelector("img");
  const { tippyTopIcon } = icons.processSite({ url: site.url });
  image.src = tippyTopIcon ?? `page-icon:${site.url}#size=64`;
  image.addEventListener("load", () => {
    // Pages without an icon get a globe of 16 pixels.
    image.hidden = image.naturalWidth <= 16;
  });
  return shortcut;
}

function showShortcuts() {
  sites = JSON.parse(prefs.getStringPref(SITES_PREF));
  $("shortcuts").replaceChildren(...sites.map(makeShortcut), $("add"));
  $("add").hidden = sites.length >= MAX_SITES;
}

function edit(index) {
  edited = index;
  const site = sites[index];
  document.l10n.setAttributes(
    $("editor-title"),
    site ? "hilal-newtab-dialog-edit-title" : "hilal-newtab-dialog-title"
  );
  $("name").value = site?.title ?? "";
  $("address").value = site?.url ?? "";
  $("remove").hidden = !site;
  $("editor").showModal();
}

function saveSites() {
  prefs.setStringPref(SITES_PREF, JSON.stringify(sites));
}

$("add").addEventListener("click", () => edit(sites.length));
$("remove").addEventListener("click", () => {
  sites.splice(edited, 1);
  saveSites();
  $("editor").close();
});
$("editor").addEventListener("submit", () => {
  const address = $("address").value.trim();
  sites[edited] = {
    title: $("name").value.trim(),
    url: /^[a-z][a-z0-9+.-]*:\D/i.test(address)
      ? address
      : `https://${address}`,
  };
  saveSites();
});

/* Buttons */

$("bookmarks").addEventListener("click", () => {
  getWindow().SidebarController.show("viewBookmarksSidebar");
});
$("history").addEventListener("click", () => {
  getWindow().SidebarController.show("viewHistorySidebar");
});
$("downloads").addEventListener("click", () =>
  getWindow().BrowserCommands.downloadsUI()
);
$("settings").addEventListener("click", () => getWindow().openPreferences());

/* The sheet with the page's settings */

const fileField = $("background").querySelector("[type=file]");

function showImage() {
  const { url } = backgroundImage;
  document.documentElement.style.setProperty("--image", url && `url("${url}")`);
  $("background").querySelector("[value=image]").hidden = !url;

  const [swatches] = $("image-colors").getElementsByClassName("hilal-swatches");
  swatches.replaceChildren(
    ...backgroundImage.colors.map((color, index) => {
      const swatch = document.createElement("input");
      swatch.type = "radio";
      swatch.name = "color";
      swatch.value = color;
      swatch.checked = color == HilalTheme.accentOf(getWindow());
      swatch.style.setProperty("--hilal-swatch", color);
      document.l10n.setAttributes(swatch, "hilal-newtab-seed", {
        number: index + 1,
      });
      return swatch;
    })
  );
  $("image-colors").hidden = !swatches.children.length;
}

$("sheet").addEventListener("beforetoggle", () => update());
$("sheet").addEventListener("input", async ({ target }) => {
  if (target == fileField) {
    await backgroundImage.use(fileField.files[0]);
    prefs.setStringPref("hilal.newtab.background", "image");
    // Else choosing the same file again would not be an input.
    fileField.value = "";
  } else if (target.name == "color") {
    HilalTheme.setAccent(getWindow(), target.value);
  } else {
    HilalPrefFields.save(target);
  }
});
$("sheet").addEventListener("toggle", ({ target }) => {
  if (target != $("sheet")) {
    HilalPrefFields.save(target);
  }
});
$("choose-image").addEventListener("click", () => fileField.click());
$("defaults").addEventListener("click", () => {
  for (const field of $("sheet").querySelectorAll("[name^='hilal.']")) {
    prefs.clearUserPref(field.name);
  }
  backgroundImage.remove();
});

// The link in Settings
if (location.hash == "#customize") {
  history.replaceState(null, "", "about:home");
  $("sheet").showModal();
}

/* Start */

function update(_subject, _topic, pref) {
  if (pref == SITES_PREF) {
    showShortcuts();
  } else {
    showTime();
    showImage();
    HilalPrefFields.show($("sheet"));
  }
}
prefs.addObserver(PREF_BRANCH, update);
window.addEventListener("unload", () =>
  prefs.removeObserver(PREF_BRANCH, update)
);

update();
runClock();
await icons.init();
showShortcuts();
