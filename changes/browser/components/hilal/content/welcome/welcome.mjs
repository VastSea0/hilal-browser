/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * about:welcome, which Firefox opens in the first window of a new profile. A
 * look shows in the window as soon as it is picked. The other choices take
 * effect when the user goes on to the next step.
 */

/* eslint-disable import/no-unassigned-import */

import "chrome://browser/content/migration/migration-wizard.mjs";
import "chrome://global/content/elements/moz-toggle.mjs";

const { HilalTheme } = ChromeUtils.importESModule(
  "moz-src:///browser/components/hilal/HilalTheme.sys.mjs"
);
const { HilalWorkspaces } = ChromeUtils.importESModule(
  "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs"
);
const { MigrationUtils } = ChromeUtils.importESModule(
  "resource:///modules/MigrationUtils.sys.mjs"
);
const { SearchService } = ChromeUtils.importESModule(
  "moz-src:///toolkit/components/search/SearchService.sys.mjs"
);
const { ShellService } = ChromeUtils.importESModule(
  "moz-src:///browser/components/shell/ShellService.sys.mjs"
);

const { prefs } = Services;
const $ = id => document.getElementById(id);
const [form] = document.forms;
const fields = form.elements;

const VERTICAL_TABS_PREF = "sidebar.verticalTabs";
const TOOLBAR_IN_SIDEBAR_PREF = "hilal.toolbar.inSidebar";
const LEVEL_PREF = "hilal.privacy.level";

const layout = {
  get value() {
    if (!prefs.getBoolPref(VERTICAL_TABS_PREF)) {
      return "horizontal";
    }
    return prefs.getBoolPref(TOOLBAR_IN_SIDEBAR_PREF) ? "sidebar" : "vertical";
  },

  set value(value) {
    prefs.setBoolPref(VERTICAL_TABS_PREF, value != "horizontal");
    prefs.setBoolPref(TOOLBAR_IN_SIDEBAR_PREF, value == "sidebar");
    prefs.setStringPref(
      "hilal.newtab.mode",
      value == "sidebar" ? "commandbar" : "page"
    );
  },

  get isUsersChoice() {
    return (
      prefs.prefHasUserValue(VERTICAL_TABS_PREF) ||
      prefs.prefHasUserValue(TOOLBAR_IN_SIDEBAR_PREF)
    );
  },
};

async function addEngines() {
  const engines = await SearchService.getVisibleEngines();
  for (const engine of engines.filter(
    ({ isGeneralPurposeEngine }) => isGeneralPurposeEngine
  )) {
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "engine";
    input.value = engine.id;
    const icon = document.createElement("img");
    icon.alt = "";
    icon.src = await engine.getIconURL(20);
    const title = document.createElement("strong");
    title.textContent = engine.name;
    const label = document.createElement("label");
    label.append(input, icon, title);
    $("engines").append(label);
  }
  const current = await SearchService.getDefault();
  fields.engine.value = current.id;
  if (current == SearchService.appDefaultEngine) {
    // Nothing changes if there is no DuckDuckGo here.
    fields.engine.value = "ddg";
  }
}

async function addStarterWorkspaces() {
  const [personal, work, social] = await document.l10n.formatValues([
    "hilal-welcome-workspace-label-personal",
    "hilal-welcome-workspace-label-work",
    "hilal-welcome-workspace-label-social",
  ]);
  const [{ id }] = HilalWorkspaces.list;
  HilalWorkspaces.change(id, {
    name: personal,
    emoji: "\u{1F3E0}",
    color: "blue",
  });
  for (const look of [
    { name: work, emoji: "\u{1F4BC}", color: "orange" },
    { name: social, emoji: "\u{1F3A8}", color: "pink" },
  ]) {
    HilalWorkspaces.add({ ...HilalWorkspaces.nextLook, ...look });
  }
}

// Spaces from Arc are workspaces too.
function offerStarterWorkspaces() {
  $("workspaces").hidden = HilalWorkspaces.list.length > 1;
}

const STEPS = {
  look: {
    show() {
      if (!layout.isUsersChoice) {
        layout.value = "sidebar";
      }
      fields.theme.value = HilalTheme.mode;
      fields.layout.value = layout.value;
    },
  },

  privacy: {
    show() {
      fields.level.value = prefs.getStringPref(LEVEL_PREF);
    },

    async leave() {
      prefs.setStringPref(LEVEL_PREF, fields.level.value);
      const engine = SearchService.getEngineById(fields.engine.value);
      await SearchService.setDefault(engine, SearchService.CHANGE_REASON.USER);
    },
  },

  ready: {
    show: offerStarterWorkspaces,

    async leave() {
      if (
        !$("workspaces").hidden &&
        $("workspaces").querySelector("moz-toggle").pressed
      ) {
        await addStarterWorkspaces();
      }
      if ($("default-browser").pressed) {
        ShellService.setDefaultBrowser(false);
      }
    },
  },
};

const sections = [$("start"), $("look"), $("privacy"), $("ready")];
let current = sections[0];

function go(direction) {
  const next = sections[sections.indexOf(current) + direction];
  if (!next) {
    window.location.replace("about:home");
    return;
  }
  STEPS[next.id]?.show();
  document.startViewTransition(() => {
    current.hidden = true;
    next.hidden = false;
    current = next;
    const index = sections.indexOf(next);
    const last = sections.length - 1;
    form.querySelector("footer").hidden = !index;
    document.l10n.setAttributes($("count"), "hilal-welcome-step", {
      current: index,
      total: last,
    });
    $("next").dataset.l10nId =
      index == last ? "hilal-welcome-finish" : "hilal-welcome-next";
    next.querySelector("h1").focus();
  });
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  await STEPS[current.id]?.leave?.();
  go(1);
});
$("back").addEventListener("click", () => go(-1));
$("skip").addEventListener("click", () =>
  window.location.replace("about:home")
);
form.addEventListener("change", ({ target }) => {
  if (target.name == "theme") {
    HilalTheme.setMode(target.value);
  } else if (target.name == "layout") {
    layout.value = target.value;
  }
});

$("import").addEventListener("command", ({ target }) => {
  target.querySelector("migration-wizard").requestState();
});
$("import").addEventListener("MigrationWizard:Close", ({ currentTarget }) =>
  currentTarget.close()
);
$("import").addEventListener("close", offerStarterWorkspaces);

addEngines();
if (
  MigrationUtils.migratorExists("arc") &&
  (await MigrationUtils.getMigrator("arc"))
) {
  sections.splice(1, 0, $("arc"));
}
