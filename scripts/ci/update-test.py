#!/usr/bin/env python3
"""Updates an old release to a new build with the browser's own updater.

    python3 scripts/ci/update-test.py old/firefox new/firefox new.complete.mar

Both apps are folders, or .app bundles on macOS. The old one is changed.
"""

import argparse
import configparser
import hashlib
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from smoke.browser import Browser
from smoke.site import Site

PREFS = {
    "remote.prefs.recommended": False,
    "app.update.disabledForTesting": False,
    "app.update.log": True,
}

# An error code of the updater, see toolkit/mozapps/update/common/updatererrors.h
CERT_VERIFY_ERROR = 19


def resources(app):
    return app / "Contents/Resources" if (app / "Contents").is_dir() else app


def binary(app):
    if (app / "Contents").is_dir():
        return app / "Contents/MacOS/firefox"
    return app / ("hilal.exe" if sys.platform == "win32" else "firefox")


def ask_test_server(app, site):
    """Changes the address for updates in the app."""
    policies = resources(app) / "distribution/policies.json"
    policies.parent.mkdir(exist_ok=True)
    policies.write_text(json.dumps({"policies": {"AppUpdateURL": site.url("/update.xml")}}))
    if sys.platform == "darwin":
        entitlements = Path(__file__).parent.parent / "macos-entitlements.plist"
        sign = ["codesign", "--sign", "-", "--force", "--deep", "--entitlements", str(entitlements)]
        subprocess.run([*sign, str(app)], check=True)


def offer(site, app, mar):
    site.pages["/update.mar"] = ("application/octet-stream", mar)
    site.pages["/update.xml"] = (
        "text/xml",
        f"""<?xml version="1.0"?>
          <updates>
            <update type="minor" displayVersion="New" appVersion="{app["Version"]}" buildID="{app["BuildID"]}">
              <patch type="complete" URL="{site.url("/update.mar")}" size="{len(mar)}"
                     hashFunction="sha512" hashValue="{hashlib.sha512(mar).hexdigest()}"/>
            </update>
          </updates>""".encode(),
    )


def update(browser):
    """Looks for an update like the About dialog, and returns how that ends."""
    browser.js(
        """
          const { AppUpdater } = ChromeUtils.importESModule("resource://gre/modules/AppUpdater.sys.mjs");
          const { STATUS } = AppUpdater;
          const updater = new AppUpdater();
          window.updateResult = null;
          updater.addListener(status => {
            if (status == STATUS.DOWNLOAD_AND_INSTALL) {
              updater.allowUpdateDownload();
            } else if (STATUS.isTerminalStatus(status)) {
              window.updateResult = Object.keys(STATUS).find(name => STATUS[name] === status);
            }
          });
          updater.check();
        """
    )
    return browser.wait("return window.updateResult", timeout=600)


def check(value, expected):
    print(f"Got {value}", flush=True)
    if value != expected:
        raise AssertionError(f"Expected {expected}")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("old", type=Path)
    parser.add_argument("new", type=Path)
    parser.add_argument("mar", type=Path)
    args = parser.parse_args()

    old = args.old.resolve()
    ini = configparser.ConfigParser()
    ini.read(resources(args.new) / "application.ini")
    app = ini["App"]
    mar = args.mar.read_bytes()
    site = Site()
    ask_test_server(old, site)

    out = Path(tempfile.mkdtemp())
    browser = Browser(binary(old), out, PREFS)
    updater_log = None
    try:
        browser.start()
        updater_log = Path(browser.js("return Services.dirsvc.get('UpdRootD', Ci.nsIFile).path"), "updates/last-update.log")
        build = browser.js("return Services.appinfo.appBuildID")
        print(f"Updating {build} to {app['BuildID']}", flush=True)
        if build >= app["BuildID"]:
            raise AssertionError("The new build is not newer")

        print("An update with a wrong signature is refused", flush=True)
        # The first signature starts after the header, two numbers and its length.
        offer(site, app, mar[:28] + bytes([mar[28] ^ 1]) + mar[29:])
        check(update(browser), "DOWNLOAD_FAILED")
        updates = "Cc['@mozilla.org/updates/update-manager;1'].getService(Ci.nsIUpdateManager)"
        check(browser.js(f"return (await {updates}.getHistory())[0].errorCode"), CERT_VERIFY_ERROR)

        print("The signed update is installed", flush=True)
        offer(site, app, mar)
        check(update(browser), "READY_FOR_RESTART")
        browser.restart()
        check(browser.js("return Services.appinfo.appBuildID"), app["BuildID"])

        print("The next update comes from Hilal's server", flush=True)
        checker = "Cc['@mozilla.org/updates/update-checker;1'].getService(Ci.nsIUpdateChecker)"
        address = browser.js(f"return {checker}.getUpdateURL({checker}.FOREGROUND_CHECK)")
        check(address.split("/update/")[0], "https://hilal-browser.vercel.app")
        browser.quit()
    except BaseException:
        for log in (out / "browser.log", updater_log):
            if log and log.is_file():
                print(f"--- {log}\n{log.read_text(errors='replace')[-20000:]}")
        raise
    finally:
        browser.kill()


if __name__ == "__main__":
    main()
