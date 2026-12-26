"""What is in the package: versions, updates, translations, and the protection that works without a setup."""

import socket
import sys
import unittest
from pathlib import Path

from .browser import Browser, wait_for
from .case import BrowserTest, NewProfileTest, SmokeTest


def is_online(host):
    try:
        socket.create_connection((host, 443), timeout=5).close()
        return True
    except OSError:
        return False


class PackageTest(BrowserTest):
    def test_about_dialog_names_both_versions(self):
        self.browser.js("openAboutDialog()")
        self.browser.wait(
            """
              const about = Services.wm.getMostRecentWindow("Browser:About")?.document;
              return about?.getElementById("version")?.textContent;
            """
        )
        shown, hilal, commit, firefox, channel_is_hidden = self.browser.js(
            """
              const { AppConstants } = ChromeUtils.importESModule("resource://gre/modules/AppConstants.sys.mjs");
              const about = Services.wm.getMostRecentWindow("Browser:About").document;
              return [
                about.getElementById("version").textContent,
                AppConstants.MOZ_APP_VERSION_DISPLAY,
                Services.prefs.getStringPref("hilal.build.commit", ""),
                Services.appinfo.version,
                about.getElementById("currentChannelText").hidden,
              ];
            """
        )
        self.assertIn(f"{hilal}{f' Nightly {commit}' if commit else ''} (Firefox {firefox})", shown)
        self.assertTrue(channel_is_hidden, "The updater's channel says nothing to users")

    def test_updates_come_from_hilal_or_the_package_manager(self):
        address, allowed, managed = self.browser.js(
            """
              const { INACTIVE } = Ci.nsIEnterprisePolicies;
              const { policies, appinfo } = Services;
              return [appinfo.updateURL, policies.isAllowed("appUpdate"), policies.status != INACTIVE];
            """
        )
        if self.package_manager:
            self.assertFalse(allowed)
        else:
            self.assertRegex(address, "^https://hilal-browser.vercel.app/update/")
            self.assertTrue(allowed)
            self.assertFalse(managed, "An organization seems to manage this browser")

    def test_add_ons_need_a_signature(self):
        self.assertTrue(
            self.browser.js(
                """
                  const { AddonSettings } = ChromeUtils.importESModule(
                    "resource://gre/modules/addons/AddonSettings.sys.mjs"
                  );
                  return AddonSettings.REQUIRE_SIGNING;
                """
            )
        )

    def test_no_fox_in_pictures(self):
        # The list in jar.mn does nothing for a picture that Firefox has moved.
        for address, picture in {
            "chrome://browser/skin/preferences/fox-ai.svg": "illustration",
            "chrome://browser/skin/firefox-view.svg": "icons/crescent",
            "chrome://global/skin/illustrations/no-connection.svg": "illustration",
        }.items():
            with self.subTest(address):
                self.assertTrue(
                    self.browser.js(
                        """
                          const [shown, hilal] = await Promise.all(args.map(async url => (await fetch(url)).text()));
                          return shown == hilal;
                        """,
                        address,
                        f"chrome://browser/content/hilal/{picture}.svg",
                    )
                )

    def test_firefox_has_no_messages(self):
        # One of them offers Mozilla's other products in every private window.
        messages = self.browser.js(
            """
              const { ASRouter } = ChromeUtils.importESModule("resource:///modules/asrouter/ASRouter.sys.mjs");
              await ASRouter.waitForInitialized;
              return ASRouter.state.messages.map(({ id }) => id);
            """
        )
        self.assertEqual(messages, [])

    def test_mozilla_does_not_change_features_from_afar(self):
        self.assertEqual(
            self.browser.js(
                """
                  const { ExperimentAPI } = ChromeUtils.importESModule("resource://nimbus/ExperimentAPI.sys.mjs");
                  await ExperimentAPI.ready();
                  return [ExperimentAPI.studiesEnabled, ExperimentAPI.rolloutsEnabled];
                """
            ),
            [False, False],
        )

    def test_ads_are_blocked(self):
        self.browser.js("gBrowser.selectedTab = gBrowser.addTrustedTab(args[0])", self.site.url("/ads"))
        self.browser.wait("return gBrowser.selectedTab.label == 'No ads'", timeout=60)
        wait_for(lambda: "/picture.svg" in self.site.requests, lambda _: "Another picture is blocked, too")

    @unittest.skipUnless(sys.platform == "win32", "Only Windows has shortcuts to the old name")
    def test_old_shortcuts_start_hilal(self):
        shortcut = Browser(Path(self.browser.binary).with_name("firefox.exe"), self.browser.out, self.browser.options)
        shortcut.start()
        self.addCleanup(shortcut.quit)
        self.assertEqual(
            shortcut.js("return Services.dirsvc.get('XREExeF', Ci.nsIFile).leafName"), Path(self.browser.binary).name
        )


class ProtectionTest(NewProfileTest):
    def test_dangerous_pages_show_a_warning(self):
        # A page for tests like this one. The browser knows it without asking Google.
        self.browser.prefs |= {"network.dns.localDomains": "itisatrap.org", "dom.security.https_only_mode": False}
        self.browser.start()
        address = self.site.url("/firefox/its-an-attack.html", host="itisatrap.org")
        self.browser.js("gBrowser.selectedTab = gBrowser.addTrustedTab(args[0])", address)
        self.browser.wait("return gBrowser.selectedBrowser.documentURI?.spec.startsWith('about:blocked?e=malware')")
        self.assertEqual(self.site.requests, [])

    def test_key_for_google_safe_browsing(self):
        if not SmokeTest.needs_safe_browsing_key:
            self.skipTest("Not every build has the key")
        self.browser.start()
        key = self.browser.js("return Services.urlFormatter.formatURL('%GOOGLE_SAFEBROWSING_API_KEY%')")
        self.assertGreater(len(key), 30, "The build has no key")
        self.assertNotIn("no-google", key)

    def test_protected_video(self):
        if not is_online("aus5.mozilla.org"):
            self.skipTest("Mozilla's server for the video component cannot be reached")
        self.browser.start()
        self.browser.js(
            """
              const { GMPInstallManager } = ChromeUtils.importESModule(
                "resource://gre/modules/GMPInstallManager.sys.mjs"
              );
              await new GMPInstallManager().simpleCheckAndInstall();
            """
        )
        self.open_tab("/video")
        self.browser.wait("return gBrowser.selectedTab.label != 'Video'", timeout=60)
        self.assertEqual(self.browser.js("return gBrowser.selectedTab.label"), "Ready")


class TurkishTest(NewProfileTest):
    def test_window_and_pages(self):
        self.browser.prefs["intl.locale.requested"] = "tr"
        self.browser.start()
        self.browser.js("gBrowser.selectedTab = gBrowser.addTrustedTab('about:newtab')")
        self.browser.wait("return gBrowser.contentDocument?.querySelector('#search input')?.placeholder")
        self.browser.screenshot("turkish")
        texts = self.browser.js(
            """
              return [
                document.getElementById("file-menu").label,
                document.getElementById("hilal-new-tab-button").tooltipText,
                gBrowser.contentDocument.querySelector("#search input").placeholder,
              ];
            """
        )
        self.assertEqual(texts, ["Dosya", "Yeni sekme", "Web’de arayın veya adres yazın"])
