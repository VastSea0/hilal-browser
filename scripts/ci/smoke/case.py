"""What the tests of the browser window have in common."""

import unittest

RESET = """
for (const win of Services.wm.getEnumerator(null)) {
  if (win != window) {
    win.close();
  }
}
document.querySelectorAll("dialog[open]").forEach(dialog => dialog.close());
for (const popup of document.querySelectorAll("menupopup, panel")) {
  if (popup.state != "closed") {
    popup.hidePopup();
  }
}
const { ContextualIdentityService } = ChromeUtils.importESModule(
  "resource://gre/modules/ContextualIdentityService.sys.mjs"
);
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

# The errors of Hilal's code and of the window's scripts since the last call
ERRORS = """
const errors = Services.console.getMessageArray().filter(
  message =>
    message instanceof Ci.nsIScriptError &&
    !(message.flags & (Ci.nsIScriptError.warningFlag | Ci.nsIScriptError.infoFlag)) &&
    /hilal|chrome:\\/\\/browser\\/content/i.test(`${message.sourceName} ${message.stack}`)
);
Services.console.reset();
return errors.map(({ errorMessage, sourceName, lineNumber }) => `${errorMessage} (${sourceName}:${lineNumber})`);
"""


class BrowserTest(unittest.TestCase):
    """The tests share one browser. Each starts with one window with an empty tab."""

    browser = None
    site = None

    def setUp(self):
        self.addCleanup(self.check_console)
        self.addCleanup(self.browser.js, RESET)
        self.site.requests.clear()

    def check_console(self):
        errors = self.browser.js(ERRORS)
        self.assertFalse(errors, "Errors in the console")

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
