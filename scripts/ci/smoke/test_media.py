"""The controls for media in another tab."""

from .case import BrowserTest

CARD = "document.getElementById('hilal-media-card')"


class MediaCardTest(BrowserTest):
    def setUp(self):
        super().setUp()
        if not self.browser.js("return (await windowUtils.audioDevices(Ci.nsIDOMWindowUtils.AUDIO_OUTPUT)).length"):
            self.skipTest("Sound does not play without a sound device")

    def play_in_another_tab(self):
        self.open_tab("/")
        self.open_tab("/music")
        with self.browser.in_page():
            self.browser.click("button")
        self.browser.wait("return gBrowser.selectedTab.soundPlaying")
        self.browser.click("return gBrowser.tabs.find(tab => tab.label == 'Home')")
        self.browser.wait(f"return {CARD}.checkVisibility()")

    def is_playing(self):
        return self.browser.js("return lastTab.linkedBrowser.browsingContext.mediaController.isPlaying")

    def test_the_card_controls_the_other_tab(self):
        self.play_in_another_tab()
        self.browser.screenshot("media-card")
        self.assertEqual(self.browser.js("return document.getElementById('hilal-media-tab').label"), "A tone - Hilal")
        self.assertFalse(self.browser.js("return document.getElementById('hilal-media-previous').checkVisibility()"))

        self.browser.click("#hilal-media-play")
        self.browser.wait("return !lastTab.linkedBrowser.browsingContext.mediaController.isPlaying")
        self.browser.click("#hilal-media-play")
        self.browser.wait("return lastTab.linkedBrowser.browsingContext.mediaController.isPlaying")
        self.browser.click("#hilal-media-next")
        self.browser.wait("return lastTab.label == 'Next'")
        self.browser.click("#hilal-media-mute")
        self.browser.wait("return lastTab.muted")

        self.browser.click("#hilal-media-tab")
        self.browser.wait(f"return lastTab.selected && {CARD}.hidden")

    def test_the_card_goes_away_with_its_tab_or_when_asked(self):
        self.play_in_another_tab()
        self.browser.click("#hilal-media-dismiss")
        self.browser.wait(f"return {CARD}.hidden")
        self.assertTrue(self.is_playing())
        self.browser.js("gBrowser.removeTab(lastTab)")
        self.play_in_another_tab()
        self.browser.js("gBrowser.removeTab(lastTab)")
        self.browser.wait(f"return {CARD}.hidden")
