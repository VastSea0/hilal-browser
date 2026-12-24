"""The AppImage, which runs from another folder each time."""

import re
import shlex
import tempfile
from pathlib import Path

from .browser import Browser
from .case import SmokeTest

# What the browser listens on when no profile says otherwise
PORT = 2828


class AppImageTest(SmokeTest):
    def setUp(self):
        shared = SmokeTest.browser
        if not shared.binary.endswith(".AppImage"):
            self.skipTest("Not an AppImage")
        self.browser = Browser(Path(shared.binary).resolve(), shared.out, {})
        self.browser.prefs["marionette.port"] = PORT
        self.addCleanup(self.browser.kill)
        # Like a new user who starts it with a double click
        self.home = self.browser.profile
        self.browser.command = [self.browser.binary]
        self.browser.environment = {
            name: value for name, value in self.browser.environment.items() if not name.startswith(("XDG_", "MOZ_LEGACY"))
        } | {"HOME": str(self.home)}
        super().setUp()

    def start(self):
        self.browser.environment["TMPDIR"] = tempfile.mkdtemp(dir=self.home)
        self.browser.start()
        return self.browser.js(
            """
              return [
                PathUtils.profileDir,
                Services.dirsvc.get("GreD", Ci.nsIFile).path,
                Services.prefs.getStringPref("hilal.smoke", ""),
              ];
            """
        )

    def command_for_links(self):
        defaults = (self.home / ".config/mimeapps.list").read_text()
        entry = re.search(r"^x-scheme-handler/https=([^;\n]+)", defaults, re.M)[1]
        command = re.search(r"^Exec=(.*)", (self.home / ".local/share/applications" / entry).read_text(), re.M)[1]
        return shlex.split(command)

    def test_a_link_from_another_app_opens_in_the_same_profile(self):
        profile, folder, _ = self.start()
        self.browser.js(
            """
              Services.prefs.setStringPref("hilal.smoke", "kept");
              await getShellService().setDefaultBrowser(false);
            """
        )
        self.browser.quit()

        page = self.site.url("/two")
        self.browser.command = [argument.replace("%u", page) for argument in self.command_for_links()]
        new_profile, new_folder, pref = self.start()
        self.assertNotEqual(new_folder, folder)
        self.assertEqual((new_profile, pref), (profile, "kept"))
        self.browser.wait("return gBrowser.selectedTab.label == 'Two'")
        self.browser.quit()
