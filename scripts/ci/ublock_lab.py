"""Temporary: updates uBlock Origin as the Android app does, on the desktop."""

import json
import os
import sys
import tempfile
import time

from smoke.browser import Browser
from smoke.site import Site

OLD, NEW, binary, stay = *sys.argv[1:4], int(sys.argv[4])
ID = "uBlock0@raymondhill.net"
b = Browser(binary, tempfile.mkdtemp(), {})
b.start()
site = Site()


def install(path):
    return b.js(
        """const { AddonManager } = ChromeUtils.importESModule("resource://gre/modules/AddonManager.sys.mjs");
        const f = Cc["@mozilla.org/file/local;1"].createInstance(Ci.nsIFile); f.initWithPath(args[0]);
        const i = await AddonManager.getInstallForFile(f, "application/x-xpinstall", { source: "internal" });
        await Promise.race([i.install(), new Promise(r => i.addListener({ onInstallPostponed: r }))]);
        const a = await AddonManager.getAddonByID(args[1]); return a.version + " " + a.isActive + " " + i.state""",
        os.path.abspath(path), ID)


def ads(label, limit=30):
    start = time.time()
    b.js("gBrowser.selectedTab = gBrowser.addTrustedTab(args[0])", site.url("/ads"))
    try:
        b.wait("return gBrowser.contentTitle == 'No ads'", timeout=limit)
        print("RESULT", label, "blocks after", round(time.time() - start, 1), flush=True)
    except Exception:
        print("RESULT", label, "BLOCKS NOTHING", flush=True)


def support(label):
    b.js("gBrowser.selectedTab = gBrowser.addTrustedTab(`moz-extension://${WebExtensionPolicy.getByID(args[0]).mozExtensionHostname}/support.html`)", ID)
    time.sleep(6)
    text = b.js("""return await new Promise(async done => {
          const id = "x" + Date.now();
          gBrowser.selectedBrowser.messageManager.addMessageListener(id, m => done(m.data));
          gBrowser.selectedBrowser.messageManager.loadFrameScript(`data:,sendAsyncMessage("${id}", content.document.body.textContent)`, false);
          setTimeout(() => done("no answer"), 8000);
        })""")
    print("RESULT", label, json.dumps(text[text.find("uBlock Origin:") :][:2500]), flush=True)


print("RESULT", b.js("return AppConstants.MOZ_APP_VERSION"), install(OLD))
ads("old, first start")
time.sleep(stay)
support("old")
b.restart()
ads("old, second start")
print("RESULT", install(NEW))
time.sleep(3)
b.restart()
ads("new, first start", 90)
support("new")
b.restart()
ads("new, second start", 60)
b.quit()
