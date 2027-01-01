/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Where Hilal's defaults differ from Firefox's. Users can change all of them.

// Startup and first run.
pref("startup.homepage_override_url", "");
pref("startup.homepage_welcome_url", "about:welcome");
pref("startup.homepage_welcome_url.additional", "");
pref("browser.startup.page", 3); // Restore the last session.
pref("browser.shell.checkDefaultBrowser", false);
pref("browser.uitour.enabled", false);
pref("intl.locale.requested", ""); // Follow the language of the system.

// Updates. app.update.interval and the wait times are in seconds.
pref("app.update.interval", 86400);
pref("app.update.promptWaitTime", 86400);
pref("app.update.badgeWaitTime", 14400);
pref("app.update.checkInstallTime.days", 7);
pref("app.update.url.manual", "https://www.hilalbrowser.com/download");
pref("app.update.url.details", "https://www.hilalbrowser.com/releases");
pref("app.releaseNotesURL.aboutDialog", "https://github.com/VastSea0/hilal-browser/releases");
pref("app.feedback.baseURL", "https://www.hilalbrowser.com/report");

// Below five uses of the web console, Firefox warns about pasted code.
pref("devtools.selfxss.count", 0);

// Tools for developing Firefox itself, which it turns on in every build that is
// not Mozilla's: they can debug and change the browser, from outside of it too.
pref("devtools.chrome.enabled", false);
pref("devtools.debugger.remote-enabled", false);
pref("devtools.aboutdebugging.local-tab-debugging", false);
pref("devtools.aboutdebugging.showHiddenAddons", false);
pref("devtools.command-button-experimental-prefs.enabled", false);
pref("devtools.performance.recording.preset", "web-developer");
pref("devtools.performance.recording.preset.remote", "web-developer");
pref("devtools.performance.aboutprofiling.has-developer-options", false);
pref("devtools.console.stdout.chrome", false);
pref("browser.dom.window.dump.enabled", false);

// Telemetry, coverage and crash reports.
pref("datareporting.policy.dataSubmissionEnabled", false);
pref("datareporting.healthreport.uploadEnabled", false);
pref("datareporting.usage.uploadEnabled", false);
pref("toolkit.telemetry.unified", false);
pref("toolkit.telemetry.server", "data:,");
pref("toolkit.telemetry.archive.enabled", false);
pref("toolkit.telemetry.newProfilePing.enabled", false);
pref("toolkit.telemetry.shutdownPingSender.enabled", false);
pref("toolkit.telemetry.updatePing.enabled", false);
pref("toolkit.telemetry.bhrPing.enabled", false);
pref("toolkit.telemetry.firstShutdownPing.enabled", false);
pref("toolkit.telemetry.user_characteristics_ping.opt-out", true);
pref("toolkit.coverage.opt-out", true);
pref("toolkit.coverage.endpoint.base", "");
pref("breakpad.reportURL", "");
pref("browser.tabs.crashReporting.sendReport", false);
// Firefox's form for broken sites is telemetry, too. Without it, the menu opens
// webcompat.com.
pref("ui.new-webcompat-reporter.enabled", false);

// Studies, features that Mozilla turns on or installs from afar,
// recommendations and promotions.
pref("app.shield.optoutstudies.enabled", false);
pref("nimbus.rollouts.enabled", false);
pref("extensions.systemAddon.update.enabled", false);
pref("app.normandy.enabled", false);
pref("app.normandy.api_url", "");
pref("browser.preferences.experimental.hidden", true);
pref("browser.discovery.enabled", false);
pref("browser.discovery.containers.enabled", false);
pref("extensions.getAddons.cache.enabled", false);
pref("extensions.getAddons.showPane", false);
pref("extensions.htmlaboutaddons.recommendations.enabled", false);
pref("browser.preferences.moreFromMozilla", false);
pref("browser.settings-redesign.promo.dismissed", true);
// Otherwise the menu of a tab calls split view "New" until its first use.
pref("browser.tabs.splitview.hasUsed", true);
pref("signon.firefoxRelay.feature", "disabled");
pref("browser.vpn_promo.enabled", false);
pref("browser.contentblocking.report.show_mobile_app", false);
// Firefox's own messages: tips, tours, surveys and offers for Mozilla's products.
pref("browser.newtabpage.activity-stream.asrouter.providers.cfr", '{"id":"cfr","enabled":false}');
pref("browser.newtabpage.activity-stream.asrouter.providers.message-groups", '{"id":"message-groups","enabled":false}');
pref("browser.newtabpage.activity-stream.asrouter.providers.messaging-experiments", '{"id":"messaging-experiments","enabled":false}');
pref("browser.newtabpage.activity-stream.asrouter.providers.onboarding", '{"id":"onboarding","enabled":false}');
pref("browser.newtabpage.activity-stream.asrouter.userprefs.cfr.addons", false);
pref("browser.newtabpage.activity-stream.asrouter.userprefs.cfr.features", false);
pref("browser.newtabpage.activity-stream.showSponsoredTopSites", false);
pref("browser.newtabpage.activity-stream.default.sites", "");
pref("browser.newtabpage.activity-stream.telemetry", false);
// Firefox's new tab page would load weather, stories and ads, but Hilal shows
// its own. Only what the address bar needs is left: the most visited sites.
pref("browser.newtabpage.activity-stream.testing.shouldInitializeFeeds", false);
pref("browser.startup.homepage.abouthome_cache.enabled", false);

// AI features. Translating stays available: it happens on the user's computer.
pref("browser.ai.control.default", "blocked");
pref("browser.ai.control.translations", "available");
pref("browser.ml.enable", false);
pref("browser.ml.chat.enabled", false);
pref("browser.ml.chat.menu", false);
pref("browser.ml.linkPreview.enabled", false);
pref("browser.tabs.groups.smart.enabled", false);

// Tracking and connection security. Strict tracking protection comes from
// HilalPrivacy.sys.mjs. Without the first line, Firefox takes a new profile for
// one from before it had exceptions for sites that break, and turns them off.
pref("privacy.trackingprotection.allow_list.hasMigratedCategoryPrefs", true);
pref("privacy.globalprivacycontrol.enabled", true);
pref("privacy.antitracking.isolateContentScriptResources", true);
pref("network.http.referer.XOriginTrimmingPolicy", 2);
pref("media.peerconnection.ice.default_address_only", true);
pref("media.peerconnection.ice.proxy_only_if_behind_proxy", true);
pref("dom.security.https_only_mode", true);
pref("dom.security.https_only_mode_error_page_user_suggestions", true);
pref("security.ssl.treat_unsafe_negotiation_as_broken", true);
pref("security.tls.enable_0rtt_data", false);
pref("security.csp.reporting.enabled", false);
pref("pdfjs.enableScripting", false);

// What Firefox sends without being asked: suggestions while typing, connections
// to pages nobody opened, the search for the user's country (which Mozilla only
// answers for its own builds), connectivity checks and download lookups.
pref("browser.search.suggest.enabled", false);
pref("browser.search.update", false);
pref("browser.urlbar.suggest.searches", false);
pref("browser.urlbar.trending.featureGate", false);
pref("browser.urlbar.speculativeConnect.enabled", false);
pref("browser.places.speculativeConnect.enabled", false);
pref("network.dns.disablePrefetch", true);
pref("network.dns.disablePrefetchFromHTTPS", true);
pref("network.http.speculative-parallel-limit", 0);
pref("network.prefetch-next", false);
pref("browser.region.network.url", "");
pref("captivedetect.canonicalURL", "");
pref("network.captive-portal-service.enabled", false);
pref("network.connectivity-service.enabled", false);
pref("browser.safebrowsing.downloads.remote.enabled", false);
// Without the country, Settings would have no provider of DNS over HTTPS to
// choose. These are the ones that Firefox offers in most countries.
pref("doh-rollout.provider-list", '[{"UIName":"Cloudflare","uri":"https://mozilla.cloudflare-dns.com/dns-query"},{"UIName":"NextDNS","uri":"https://firefox.dns.nextdns.io/"}]');
// Firefox asks Google, which needs a key. The system's own service comes first.
pref("geo.provider.network.url", "https://beacondb.net/v1/geolocate");

// What stays on the computer.
pref("browser.formfill.enable", false);
pref("browser.download.manager.addToRecentDocs", false);
pref("browser.privatebrowsing.forceMediaMemoryCache", true);

// Protected video. Firefox leaves it off on Linux, and on Windows it offers
// PlayReady to a few sites only.
pref("media.eme.enabled", true);
pref("media.eme.mfcdm.origin-filter.enabled", 3);

// The window: tabs in Firefox's sidebar, which its button hides as a whole.
pref("sidebar.revamp", true);
pref("sidebar.verticalTabs", true);
pref("sidebar.verticalTabs.dragToPinPromo.dismissed", true);
pref("sidebar.visibility", "hide-sidebar");
pref("sidebar.main.tools", "bookmarks,history");
pref("browser.toolbars.bookmarks.visibility", "never");
pref("browser.urlbar.groupLabels.enabled", false);
// The preloaded page is in no container, but new tabs open in the workspace's.
pref("browser.newtab.preload", false);
// Archived tabs join the recently closed ones.
pref("browser.sessionstore.max_tabs_undo", 50);
// Links from other apps open in a new window, a small one: see HilalMiniWindow.sys.mjs.
pref("browser.link.open_newwindow.override.external", 2);

// Hilal's own preferences.
pref("hilal.privacy.level", "standard"); // or "strict", "extreme"

pref("hilal.toolbar.inSidebar", false); // Needs sidebar.verticalTabs.
pref("hilal.toolbar.autohide", false); // For toolbars at the top.
pref("hilal.addressbar.copyLink", true);
pref("hilal.addressbar.boosts", true);

pref("hilal.workspaces.enabled", true);
pref("hilal.workspaces.data", "[]");
pref("hilal.workspaces.active", "default");
pref("hilal.workspaces.pinned.public", true); // Pinned tabs show everywhere.
pref("hilal.workspaces.groups.public", false);

// Pages are dark with a dark theme, and light with a light one.
pref("browser.theme.unified-color-scheme", true);

pref("hilal.theme.accentMode", "workspace"); // or "global"
pref("hilal.theme.globalAccentColor", "#af51f5");
pref("hilal.theme.followSite", false); // Take the accent from the page.
pref("hilal.icon.mode", "manual");
pref("hilal.icon.color", "default");
pref("hilal.glass.mode", "off"); // or "glass", "clear"
pref("hilal.glass.opacity", 36); // The tint over the glass, in percent.
pref("hilal.glass.gradient", "none"); // or "workspace", "aurora", "sunset", "ocean"

pref("hilal.boosts.enabled", true);
// Where links to Boosts lead, and the name that the user shares them with
pref("hilal.share.base-url", "https://www.hilalbrowser.com");
pref("hilal.share.display-name", "");
// Boosts for sites without one: "off", "all" or "compatible", which skips
// pages with a dark style of their own.
pref("hilal.boosts.auto.mode", "off");
pref("hilal.boosts.auto.excluded", ""); // Domains, separated by commas.
pref("hilal.boosts.auto.darken", true);

pref("hilal.peek.enabled", true);
pref("hilal.tabs.archiveAfter", "off"); // or "12h", "24h", "7d"

pref("hilal.newtab.mode", "page"); // or "commandbar"
// "none", "tint", "sage", "sky", "lavender", "rose", "sand", "slate" or "image"
pref("hilal.newtab.background", "none");
pref("hilal.newtab.background.image", ""); // A file in the profile's hilal-newtab folder.
pref("hilal.newtab.background.seeds", ""); // Colors taken from that image.
pref("hilal.newtab.clock.shapes", true);
pref("hilal.newtab.clock.format", "auto"); // or "12", "24"
pref("hilal.newtab.date", true);
pref("hilal.newtab.shortcuts", true);
pref("hilal.newtab.sites", '[{"title":"Wikipedia","url":"https://www.wikipedia.org/"},{"title":"YouTube","url":"https://www.youtube.com/"},{"title":"Reddit","url":"https://www.reddit.com/"},{"title":"GitHub","url":"https://github.com/"},{"title":"Add-ons","url":"https://addons.mozilla.org/"}]');
pref("hilal.newtab.chips", true);

pref("browser.migrate.zen.enabled", true);
