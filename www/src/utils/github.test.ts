import assert from "node:assert/strict";
import { test } from "node:test";
import {
  computeDownloadStats,
  getAssetPlatform,
  pickNightlyRelease,
  pickReleaseFor,
  sortAssetsForPlatform,
} from "./github.ts";
import type { GithubRelease } from "../types.ts";

test("getAssetPlatform classifies installer assets accurately", () => {
  assert.equal(getAssetPlatform("Hilal-Browser-v0.4.0-alpha.3-macOS.dmg"), "macos");
  assert.equal(getAssetPlatform("Hilal-0.4.0-alpha.3-win64-setup.exe"), "windows");
  assert.equal(getAssetPlatform("Hilal-0.4.0-alpha.3-win64.zip"), "windows");
  assert.equal(getAssetPlatform("Hilal-0.4.0-alpha.3-linux-x86_64.tar.xz"), "linux");
  assert.equal(getAssetPlatform("Hilal-0.4.0-alpha.3-x86_64.AppImage"), "linux");
  assert.equal(getAssetPlatform("hilal-browser-android-2.1.0.apk"), "android");
  assert.equal(getAssetPlatform("README.txt"), null);
});

test("pickReleaseFor skips nightly and prereleases so normal users get the latest stable build", () => {
  const feed: GithubRelease[] = [
    {
      id: 10,
      tag_name: "android-v2.2.0",
      name: "Hilal Browser for Android 2.2.0",
      published_at: "2026-11-28T18:50:28Z",
      body: "",
      html_url: "https://example.com/android-2.2.0",
      draft: false,
      prerelease: false,
      assets: [
        { id: 101, name: "hilal-browser-android-2.2.0.apk", size: 1, browser_download_url: "" },
      ],
    },
    {
      id: 11,
      tag_name: "nightly",
      name: "Hilal Nightly",
      published_at: "2026-11-28T12:00:00Z",
      body: "",
      html_url: "https://example.com/nightly",
      draft: false,
      prerelease: true,
      assets: [
        { id: 111, name: "Hilal-nightly-linux-x86_64.tar.xz", size: 1, browser_download_url: "" },
        { id: 112, name: "Hilal-nightly-macos-arm64.dmg", size: 1, browser_download_url: "" },
        { id: 113, name: "Hilal-nightly-win64-setup.exe", size: 1, browser_download_url: "" },
      ],
    },
    {
      id: 12,
      tag_name: "android-ota",
      name: "Android live update",
      published_at: "2026-11-28T18:51:00Z",
      body: "",
      html_url: "https://example.com/android-ota",
      draft: false,
      prerelease: true,
      assets: [{ id: 121, name: "ota.json", size: 1, browser_download_url: "" }],
    },
    {
      id: 13,
      tag_name: "v0.4.0-alpha.3",
      name: "Hilal Browser v0.4.0-alpha.3",
      published_at: "2026-11-11T00:12:31Z",
      body: "",
      html_url: "https://example.com/v0.4.0-alpha.3",
      draft: false,
      prerelease: false,
      assets: [
        { id: 131, name: "Hilal-0.4.0-alpha.3-linux-x86_64.tar.xz", size: 1, browser_download_url: "" },
        { id: 132, name: "Hilal-0.4.0-alpha.3-win64-setup.exe", size: 1, browser_download_url: "" },
        { id: 133, name: "Hilal-Browser-v0.4.0-alpha.3-macOS.dmg", size: 1, browser_download_url: "" },
      ],
    },
  ];

  assert.equal(pickReleaseFor(feed, "windows")?.tag_name, "v0.4.0-alpha.3");
  assert.equal(pickReleaseFor(feed, "macos")?.tag_name, "v0.4.0-alpha.3");
  assert.equal(pickReleaseFor(feed, "linux")?.tag_name, "v0.4.0-alpha.3");
  assert.equal(pickReleaseFor(feed, "other")?.tag_name, "v0.4.0-alpha.3");
  assert.equal(pickReleaseFor(feed, "android")?.tag_name, "android-v2.2.0");

  // Even if only nightly exists, pickReleaseFor never silently serves nightly as stable.
  const nightlyOnly = feed.filter(r => r.tag_name === "nightly");
  assert.equal(pickReleaseFor(nightlyOnly, "windows"), null);
  assert.equal(pickNightlyRelease(feed)?.tag_name, "nightly");
});

test("sortAssetsForPlatform prioritizes detected OS and standard installer ahead of portable zip", () => {
  const assets = [
    { id: 1, name: "Hilal-0.4.0-alpha.3-linux-x86_64.tar.xz", size: 1, browser_download_url: "" },
    { id: 2, name: "Hilal-0.4.0-alpha.3-win64.zip", size: 1, browser_download_url: "" },
    { id: 3, name: "Hilal-0.4.0-alpha.3-win64-setup.exe", size: 1, browser_download_url: "" },
    { id: 4, name: "Hilal-Browser-v0.4.0-alpha.3-macOS.dmg", size: 1, browser_download_url: "" },
  ];

  const sortedWin = sortAssetsForPlatform(assets, "windows").map(a => a.name);
  assert.equal(sortedWin[0], "Hilal-0.4.0-alpha.3-win64-setup.exe");
  assert.equal(sortedWin[1], "Hilal-0.4.0-alpha.3-win64.zip");

  const sortedMac = sortAssetsForPlatform(assets, "macos").map(a => a.name);
  assert.equal(sortedMac[0], "Hilal-Browser-v0.4.0-alpha.3-macOS.dmg");
});

test("computeDownloadStats sums browser downloads and ignores non-installer files and drafts", () => {
  const releases: GithubRelease[] = [
    {
      id: 1,
      tag_name: "v0.4.0-alpha.3",
      name: "v0.4.0-alpha.3",
      published_at: "2026-10-01T00:00:00Z",
      body: "",
      html_url: "https://example.com/1",
      draft: false,
      prerelease: false,
      assets: [
        { id: 1, name: "Hilal-Browser-v0.4.0-alpha.3-macOS.dmg", size: 1, browser_download_url: "", download_count: 8 },
        { id: 2, name: "Hilal-0.4.0-alpha.3-win64-setup.exe", size: 1, browser_download_url: "", download_count: 14 },
        { id: 3, name: "Hilal-0.4.0-alpha.3-win64.zip", size: 1, browser_download_url: "", download_count: 9 },
        { id: 4, name: "Hilal-0.4.0-alpha.3-linux-x86_64.tar.xz", size: 1, browser_download_url: "", download_count: 17 },
        { id: 5, name: "hilal-update-manifest.json", size: 1, browser_download_url: "", download_count: 88 },
        { id: 6, name: "hilal-v0.4.0-alpha.3-linux-x86_64.complete.mar", size: 1, browser_download_url: "", download_count: 5 },
        { id: 7, name: "SHA256SUMS", size: 1, browser_download_url: "", download_count: 2 },
        { id: 8, name: "hil", size: 1, browser_download_url: "", download_count: 4 },
      ],
    },
    {
      id: 2,
      tag_name: "android-v2.1.0",
      name: "android-v2.1.0",
      published_at: "2026-10-02T00:00:00Z",
      body: "",
      html_url: "https://example.com/2",
      draft: false,
      prerelease: false,
      assets: [
        { id: 9, name: "hilal-browser-android-2.1.0.apk", size: 1, browser_download_url: "", download_count: 11 },
        { id: 10, name: "hilal-browser-android-2.1.0.apk.sha256", size: 1, browser_download_url: "", download_count: 3 },
      ],
    },
    {
      id: 3,
      tag_name: "draft-release",
      name: "draft",
      published_at: "",
      body: "",
      html_url: "https://example.com/3",
      draft: true,
      prerelease: false,
      assets: [
        { id: 11, name: "Hilal-draft.dmg", size: 1, browser_download_url: "", download_count: 99 },
      ],
    },
  ];

  const stats = computeDownloadStats(releases);
  assert.deepEqual(stats, {
    total: 59,
    platforms: {
      macos: 8,
      windows: 23,
      linux: 17,
      android: 11,
    },
  });
});
