/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// uBO 1.77.4 ships a large URLhaus URL list. Use the upstream hostname
// variant for the initial catalog. uBO manages subsequent updates.
export async function initialSettings(extension) {
  const assets = await extension.readJSON("assets/assets.json");
  const list = assets["urlhaus-1"];
  const path = "urlhaus-filter/urlhaus-filter-agh-online.txt";
  const origin = "https://malware-filter.gitlab.io/" + path;
  const response = await fetch("chrome://branding/content/urlhaus-hosts.txt");
  const hosts = await response.text();
  if (!hosts.startsWith("! Title: Online Malicious URL Blocklist")) {
    throw new Error("Missing URLhaus host list");
  }

  // The extension cannot read chrome URLs. uBO recognizes external URLs
  // by :// and appends a cache-buster, which belongs in the fragment.
  const inline = text => "data://text/plain," + encodeURIComponent(text) + "#";
  list.contentURL = [inline(hosts), origin];
  list.cdnURLs = ["https://curbengh.github.io/malware-filter/" + path, origin];
  return {
    adminSettings: { assetsBootstrapLocation: inline(JSON.stringify(assets)) },
  };
}
