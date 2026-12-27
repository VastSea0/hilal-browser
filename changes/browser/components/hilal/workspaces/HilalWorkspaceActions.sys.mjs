/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import {
  ActionsProvider,
  ActionsResult,
} from "moz-src:///browser/components/urlbar/ActionsProvider.sys.mjs";
import { HilalWorkspaces } from "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs";

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserWindowTracker: "resource:///modules/BrowserWindowTracker.sys.mjs",
});

/**
 * Offers a workspace in the address bar when its name is typed there.
 */
class WorkspaceActionsProvider extends ActionsProvider {
  get name() {
    return "HilalWorkspaceActions";
  }

  isActive({ isPrivate, sapName, searchMode, trimmedSearchString }) {
    return (
      HilalWorkspaces.enabled &&
      sapName == "urlbar" &&
      !isPrivate &&
      !searchMode &&
      trimmedSearchString.length > 1
    );
  }

  async queryActions({ tokens }) {
    const { gHilalWorkspaces } = lazy.BrowserWindowTracker.getTopWindow({
      private: false,
    });
    return HilalWorkspaces.list
      .filter(
        ({ id, name }) =>
          id != gHilalWorkspaces.active.id &&
          tokens.every(({ lowerCaseValue }) =>
            name.toLowerCase().includes(lowerCaseValue)
          )
      )
      .map(
        ({ id, name }) =>
          new ActionsResult({
            key: `hilal-workspace-${id}`,
            l10nId: "hilal-switch-to-workspace",
            l10nArgs: { workspace: name },
            icon: "chrome://browser/content/hilal/icons/workspaces.svg",
            dataset: { workspaceId: id },
          })
      );
  }

  onPick(_queryContext, { browserWindow }, { dataset }) {
    browserWindow.gHilalWorkspaces.switchTo(dataset.workspaceId);
    browserWindow.gBrowser.selectedBrowser.focus();
  }
}

export const HilalWorkspaceActions = new WorkspaceActionsProvider();
