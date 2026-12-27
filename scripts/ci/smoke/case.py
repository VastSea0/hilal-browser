"""What the tests of the browser window have in common."""

import unittest

from .browser import Browser

RESET = """
for (const win of Services.wm.getEnumerator(null)) {
  if (win != window) {
    win.close();
  }
}
window.fullScreen = false;
document.querySelectorAll("dialog[open]").forEach(dialog => dialog.close());
for (const popup of document.querySelectorAll("menupopup, panel")) {
  if (popup.state != "closed") {
    popup.hidePopup();
  }
}
const { ContextualIdentityService } = ChromeUtils.importESModule(
  "resource://gre/modules/ContextualIdentityService.sys.mjs"
);
const { PlacesUtils } = ChromeUtils.importESModule("resource://gre/modules/PlacesUtils.sys.mjs");
// The address bar completes addresses from the history.
await PlacesUtils.history.clear();
Services.prefs.clearUserPref("hilal.workspaces.data");
gBrowser.addTrustedTab("about:blank", { inBackground: false, skipAnimation: true, userContextId: 0 });
for (const tab of [...gBrowser.tabs].filter(tab => !tab.selected)) {
  gBrowser.removeTab(tab, { animate: false, skipPermitUnload: true });
}
for (const { userContextId, name } of ContextualIdentityService.getPublicIdentities()) {
  if (name) {
    ContextualIdentityService.remove(userContextId);
  }
}
"""

# The errors of Hilal's code and of the window's scripts since the last call. Two
# of Firefox do no harm: on macOS, its History menu throws one whenever a page
# changes its title while the menu is closed. And when a window closes while its
# page still loads, extensions cannot number the tab of the last requests.
ERRORS = """
const errors = Services.console.getMessageArray().filter(
  message =>
    message instanceof Ci.nsIScriptError &&
    !(message.flags & (Ci.nsIScriptError.warningFlag | Ci.nsIScriptError.infoFlag)) &&
    /hilal|chrome:\\/\\/browser\\/content/i.test(`${message.sourceName} ${message.stack}`) &&
    !/No DOM node set for aPlacesNode|Cannot attach ID to a tab in a closed window/.test(message.errorMessage)
);
Services.console.reset();
return errors.map(({ errorMessage, sourceName, lineNumber }) => `${errorMessage} (${sourceName}:${lineNumber})`);
"""


class SmokeTest(unittest.TestCase):
    """A test with a browser and a web site. It fails when there are errors in the console."""

    browser = None
    site = None

    def setUp(self):
        self.site.requests.clear()
        self.addCleanup(self.check_console)

    def check_console(self):
        if self.browser.is_running():
            self.assertFalse(self.browser.js(ERRORS), "Errors in the console")

    def need_mouse(self):
        if not self.browser.mouse:
            self.skipTest("Needs the mouse of the system")

    def set_prefs(self, prefs):
        set_pref = """
          const [name, value] = args;
          const kind = { boolean: "Bool", number: "Int", string: "String" }[typeof value];
          Services.prefs[`set${kind}Pref`](name, value);
        """
        for name, value in prefs.items():
            self.browser.js(set_pref, name, value)
            self.addCleanup(self.browser.js, "Services.prefs.clearUserPref(args[0])", name)

    def open_tab(self, path="/", **options):
        """Opens a page of the test site in a new tab and waits until it is there."""
        self.browser.js(
            "window.lastTab = gBrowser.addTrustedTab(args[0], { inBackground: false, ...args[1] })",
            self.site.url(path),
            options,
        )
        self.browser.wait(
            "return !lastTab.hasAttribute('busy') && lastTab.linkedBrowser.currentURI.spec == args[0]",
            self.site.url(path),
        )

    def open_other_window(self):
        """Opens a second window. Scripts find it as `otherWindow`."""
        self.browser.js("window.otherWindow = OpenBrowserWindow()")
        self.browser.wait("return otherWindow.gBrowserInit?.delayedStartupFinished")


class BrowserTest(SmokeTest):
    """The tests share one browser. Each starts with one window with an empty tab."""

    def setUp(self):
        try:
            self.browser.js("")
        except OSError:
            # It crashed in the test before.
            self.browser.kill()
            self.browser.start()
        super().setUp()
        self.addCleanup(self.reset)
        self.addCleanup(self.browser.release)

    def reset(self):
        self.browser.js(RESET)
        # The page gets all keys first, and loses them while its process starts.
        with self.browser.in_page():
            self.browser.js("")


class NewProfileTest(SmokeTest):
    """The tests start browsers with new profiles, and without the settings that Marionette recommends for tests."""

    def setUp(self):
        shared = SmokeTest.browser
        prefs = {
            "remote.prefs.recommended": False,
            # Windows can open a window behind another one, where its page would stand still.
            "widget.windows.window_occlusion_tracking.enabled": False,
        }
        self.browser = Browser(shared.binary, shared.out, {**shared.options, **prefs})
        self.addCleanup(self.browser.kill)
        super().setUp()
