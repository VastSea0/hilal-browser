/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Hilal Browser branding-specific prefs.

pref("startup.homepage_override_url", "");
pref("startup.homepage_welcome_url", "");
pref("startup.homepage_welcome_url.additional", "");
pref("browser.uitour.enabled", false);
pref("browser.shell.checkDefaultBrowser", false);

// The time interval between checks for a new version (in seconds).
pref("app.update.interval", 86400); // 24 hours
// Give the user x seconds to react before showing the big UI. default=24 hours
pref("app.update.promptWaitTime", 86400);
// URL user can browse to manually if all update installation attempts fail.
pref("app.update.url.manual", "https://hilal-browser.vercel.app/download");
// "More information about this update" link in the update wizard.
pref("app.update.url.details", "https://hilal-browser.vercel.app/releases");

// The number of days a binary is permitted to be old without checking for
// an update. This assumes that app.update.checkInstallTime is true.
pref("app.update.checkInstallTime.days", 7);

// Give the user x seconds to reboot before showing a badge on the hamburger
// button. default=4 hours
pref("app.update.badgeWaitTime", 14400);

// Number of usages of the web console.
// If this is less than 5, then pasting code into the web console is disabled.
pref("devtools.selfxss.count", 5);

// Material 3 Expressive Shell defaults
pref("hilal.material3.enabled", true);
pref("sidebar.revamp", false);
pref("sidebar.verticalTabs", false);
pref("sidebar.visibility", "hide-sidebar");

// Lepton icon rules in hilal-icons.css; upstream's recommended set.
pref("userChrome.icon.library", true);
pref("userChrome.icon.panel", true);
pref("userChrome.icon.panel_full", true);
pref("userChrome.icon.menu", true);
pref("userChrome.icon.context_menu", true);
pref("userChrome.icon.global_menu", true);
pref("userChrome.icon.global_menubar", true);
pref("userChrome.icon.1-25px_stroke", true);

// Follow the OS language when a matching locale is installed; otherwise use en-US.
pref("intl.locale.requested", "");

// Privacy-first Hilal defaults, informed by Betterfox and arkenfox.
// These are default prefs rather than locked prefs, so users can still opt in.
pref("hilal.privacy.level", "standard");

// Telemetry, health reports, coverage, and usage reporting.
pref("datareporting.policy.dataSubmissionEnabled", false);
pref("datareporting.healthreport.uploadEnabled", false);
pref("datareporting.usage.uploadEnabled", false);
pref("toolkit.telemetry.unified", false);
pref("toolkit.telemetry.enabled", false);
pref("toolkit.telemetry.server", "data:,");
pref("toolkit.telemetry.archive.enabled", false);
pref("toolkit.telemetry.newProfilePing.enabled", false);
pref("toolkit.telemetry.shutdownPingSender.enabled", false);
pref("toolkit.telemetry.updatePing.enabled", false);
pref("toolkit.telemetry.bhrPing.enabled", false);
pref("toolkit.telemetry.firstShutdownPing.enabled", false);
pref("toolkit.telemetry.coverage.opt-out", true);
pref("toolkit.coverage.opt-out", true);
pref("toolkit.coverage.endpoint.base", "");
pref("toolkit.telemetry.user_characteristics_ping.opt-out", true);
pref("toolkit.telemetry.user_characteristics_ping.send-once", false);

// Tracking protection and privacy signals.
pref("browser.contentblocking.category", "strict");
pref("privacy.globalprivacycontrol.enabled", true);
pref("privacy.globalprivacycontrol.functionality.enabled", true);
pref("privacy.donottrackheader.enabled", true);
pref("privacy.donottrackheader.value", 1);
pref("privacy.antitracking.isolateContentScriptResources", true);

// Experiments, studies, rollouts, recommendations, and Mozilla promo surfaces.
pref("app.shield.optoutstudies.enabled", false);
pref("app.normandy.enabled", false);
pref("app.normandy.api_url", "");
pref("browser.discovery.enabled", false);
pref("browser.discovery.containers.enabled", false);
pref("extensions.getAddons.cache.enabled", false);
pref("extensions.getAddons.showPane", false);
pref("extensions.htmlaboutaddons.recommendations.enabled", false);
pref("permissions.manager.defaultsUrl", "");
pref("browser.preferences.moreFromMozilla", false);
pref("browser.newtabpage.activity-stream.asrouter.userprefs.cfr.addons", false);
pref("browser.newtabpage.activity-stream.asrouter.userprefs.cfr.features", false);
pref("browser.aboutwelcome.enabled", true);
pref("browser.startup.homepage_override.mstone", "ignore");
// Continue where you left off, as Arc and Zen do: windows, tabs and their
// workspaces come back on the next start.
pref("browser.startup.page", 3);

// Crash report submission.
pref("breakpad.reportURL", "");
pref("browser.tabs.crashReporting.sendReport", false);
pref("browser.crashReports.unsubmittedCheck.autoSubmit2", false);

// New tab telemetry, sponsored content, recommendations, and Pocket.
pref("browser.newtabpage.activity-stream.feeds.telemetry", false);
pref("browser.newtabpage.activity-stream.telemetry", false);
pref("browser.newtabpage.activity-stream.telemetry.privatePing.enabled", false);
pref("browser.newtabpage.activity-stream.showSponsored", false);
pref("browser.newtabpage.activity-stream.showSponsoredTopSites", false);
pref("browser.newtabpage.activity-stream.showSponsoredCheckboxes", false);
pref("browser.newtabpage.activity-stream.feeds.section.topstories", false);
pref("browser.newtabpage.activity-stream.feeds.system.topstories", false);
pref("browser.newtabpage.activity-stream.default.sites", "");
pref("browser.newtabpage.activity-stream.section.highlights.includePocket", false);
pref("extensions.pocket.enabled", false);

// Search and address-bar suggestions that can make unsolicited network calls.
pref("browser.search.suggest.enabled", false);
pref("browser.urlbar.suggest.searches", false);
pref("browser.urlbar.quicksuggest.enabled", false);
pref("browser.urlbar.suggest.quicksuggest.sponsored", false);
pref("browser.urlbar.suggest.quicksuggest.nonsponsored", false);
pref("browser.urlbar.trending.featureGate", false);
pref("browser.urlbar.addons.featureGate", false);
pref("browser.urlbar.amp.featureGate", false);
pref("browser.urlbar.importantDates.featureGate", false);
pref("browser.urlbar.market.featureGate", false);
pref("browser.urlbar.mdn.featureGate", false);
pref("browser.urlbar.weather.featureGate", false);
pref("browser.urlbar.wikipedia.featureGate", false);
pref("browser.urlbar.yelp.featureGate", false);
pref("browser.urlbar.yelpRealtime.featureGate", false);
pref("browser.urlbar.groupLabels.enabled", false);
pref("browser.formfill.enable", false);
pref("browser.download.manager.addToRecentDocs", false);
pref("browser.search.update", false);

// Firefox only reuses the preloaded page for tabs outside containers.
// Hilal opens new tabs in the active workspace's container.
pref("browser.newtab.preload", false);

// Speculative loading and prefetching.
pref("network.http.speculative-parallel-limit", 0);
pref("network.dns.disablePrefetch", true);
pref("network.dns.disablePrefetchFromHTTPS", true);
pref("network.prefetch-next", false);
pref("browser.urlbar.speculativeConnect.enabled", false);
pref("browser.places.speculativeConnect.enabled", false);

// Keep Safe Browsing's local protections, but disable remote download lookups.
pref("browser.safebrowsing.downloads.remote.enabled", false);

// Security hardening with low compatibility impact.
pref("dom.security.https_only_mode", true);
pref("dom.security.https_only_mode_error_page_user_suggestions", true);
pref("security.ssl.treat_unsafe_negotiation_as_broken", true);
pref("security.tls.enable_0rtt_data", false);
pref("security.csp.reporting.enabled", false);
pref("pdfjs.enableScripting", false);

// DRM / Encrypted Media Extensions.
// Upstream defaults EME off on Linux; enable it across desktop platforms while
// keeping it user-controllable under Settings > Tabs and browsing > Media.
pref("media.eme.enabled", true);
// On Windows, allow built-in Media Foundation PlayReady CDM across sites by
// default while keeping Mozilla Remote Settings' blocklist (matches Nightly).
pref("media.eme.mfcdm.origin-filter.enabled", 3);

// Captive portal and connectivity checks are background Mozilla network calls.
pref("captivedetect.canonicalURL", "");
pref("network.captive-portal-service.enabled", false);
pref("network.connectivity-service.enabled", false);

// AI/ML integration defaults.
pref("browser.ai.control.default", "blocked");
pref("browser.ml.enable", false);
pref("browser.ml.chat.enabled", false);
pref("browser.ml.chat.menu", false);
pref("browser.tabs.groups.smart.enabled", false);
pref("browser.ml.linkPreview.enabled", false);

// Hilal Workspaces defaults.
pref("hilal.workspaces.enabled", true);
pref("hilal.workspaces.data", "[]");
pref("hilal.workspaces.active", "default");
pref("hilal.workspaces.pinned.public", true);
pref("hilal.workspaces.groups.public", false);
pref("hilal.urlbar.showWorkspaceName", false);

// Permission defaults.
pref("permissions.default.desktop-notification", 2);
pref("permissions.default.geo", 2);
pref("geo.provider.network.url", "https://beacondb.net/v1/geolocate");
pref("geo.provider.ms-windows-location", false);
pref("geo.provider.use_corelocation", false);
pref("geo.provider.use_geoclue", false);

// First-run onboarding screen state
pref("hilal.welcome-screen.seen", false);

// About dialog release notes link
pref("app.releaseNotesURL.aboutDialog", "https://github.com/vastsea0/hilal-browser/releases");

// Help and feedback custom URLs
pref("app.support.baseURL", "https://github.com/vastsea0/hilal-browser/issues");
pref("app.feedback.baseURL", "https://github.com/vastsea0/hilal-browser/issues");

// Privacy-first opt-in overrides
pref("hilal.bangs.fallback_to_ddg", false);
pref("hilal.workspaces.remember_host_mapping", false);

// First-run toolbar initialization
pref("hilal.toolbar.initialized", false);

// Automatic boosts for sites without a boost of their own:
// "off", "all", or "compatible" (skips pages that style themselves dark).
pref("hilal.boosts.auto.mode", "off");
// Comma separated domains automatic boosts leave alone.
pref("hilal.boosts.auto.excluded", "");
// Automatic boosts turn light pages dark while the browser is dark.
pref("hilal.boosts.auto.darken", true);
// Take the selected page's accent color as the browser's accent.
pref("hilal.theme.followSite", false);

// Theme and accent color preferences ("workspace" | "global" | "boosts")
pref("hilal.theme.accentMode", "workspace");
pref("hilal.theme.globalAccentColor", "#af51f5");

// Application icon mode and manual color choice.
pref("hilal.icon.mode", "manual");
pref("hilal.icon.color", "default");

// Mozilla's "Same settings, new look!" banner describes Firefox's settings
// redesign, not Hilal's.
pref("browser.settings-redesign.promo.dismissed", true);

// Boosts: per-site colors, fonts, zaps and CSS.
pref("hilal.boosts.enabled", true);
pref("hilal.boosts.dissolve-on-zap", true);
pref("hilal.boosts.custom-fonts", false);

// Peek (HilalPeek.js): Option/Alt-click on a link shows it in a card over
// the page.
pref("hilal.peek.enabled", true);
// Window material: "off" (solid), "glass" or "clear". macOS 26+ draws real
// Liquid Glass behind the window (widget/cocoa/liquid-glass.patch), older
// macOS its vibrant material, Windows 11 Mica; elsewhere the shell paints a
// light glass finish in CSS.
pref("hilal.glass.mode", "off");
// Share of the tint over the glass, 0 to 100, and the gradient it runs
// through: "none", "workspace", "aurora", "sunset" or "ocean".
pref("hilal.glass.opacity", 36);
pref("hilal.glass.gradient", "none");
// Links from other apps (HilalMini.js): "mini" opens them in a mini window,
// as Little Arc does, "tab" in a tab. Firefox opens a new window for them
// with the override set to 2; HilalMini.js keeps it in step with the choice.
pref("hilal.links.external", "mini");
pref("browser.link.open_newwindow.override.external", 2);
// Auto-archive (HilalTabArchive in HilalShell.js): "off", "12h", "24h" or
// "7d". Archived tabs land in the session's closed tabs, which keep more
// than Firefox's 25 so an archive does not push out tabs closed by hand.
pref("hilal.tabs.archiveAfter", "off");
pref("browser.sessionstore.max_tabs_undo", 50);

// Buttons at the bottom of the sidebar.
pref("hilal.sidebar.density", "comfortable");
pref("hilal.sidebar.footer.bookmarks", true);
pref("hilal.sidebar.footer.history", true);
pref("hilal.sidebar.footer.downloads", true);
pref("hilal.sidebar.footer.passwords", false);
pref("hilal.sidebar.footer.privacy", false);
pref("hilal.sidebar.footer.settings", true);

// The new tab page's Customize sheet, also under Settings > Home and startup.
// background: "none" (the workspace's colors), "tint", "color" or "image".
pref("hilal.newtab.background", "none");
// One of sage, sky, lavender, rose, sand, slate.
pref("hilal.newtab.background.color", "sage");
// The picked image's file name in the profile's hilal-newtab folder.
pref("hilal.newtab.background.image", "");
// Colors taken from that image, offered as the workspace's color.
pref("hilal.newtab.background.seeds", "");
pref("hilal.newtab.clock.shapes", true);
// "auto" follows the language, or "12" / "24".
pref("hilal.newtab.clock.format", "auto");
pref("hilal.newtab.date", true);
pref("hilal.newtab.shortcuts", true);
pref("hilal.newtab.shortcuts.rows", 2);
pref("hilal.newtab.chips", true);
