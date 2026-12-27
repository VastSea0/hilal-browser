import assert from "node:assert/strict";
import { test } from "node:test";
import { countDownloads, filesFor, nightlyOf, releaseFor, versionOf, type Platform, type Release } from "./downloads.ts";

function release(tag_name: string, files: Record<string, number>, prerelease = false): Release {
  return {
    tag_name,
    prerelease,
    published_at: "2026-12-15T11:33:36Z",
    html_url: `https://github.com/VastSea0/hilal-browser/releases/tag/${tag_name}`,
    assets: Object.entries(files).map(([name, download_count]) => ({
      name,
      download_count,
      size: 1,
      digest: "sha256:ab12",
      browser_download_url: `https://example.com/${name}`,
    })),
  };
}

const releases = [
  release("nightly", { "Hilal-nightly-macos-arm64.dmg": 1, "Hilal-nightly-win64-setup.exe": 1 }, true),
  release("bug-reporter", { "Hilal-Bug-Reporter-windows-x86_64.exe": 2 }, true),
  release("android-ota", { "ota.json": 21 }, true),
  release("v0.5.0", {
    "BUILD_INFO": 3,
    "Hilal-0.5.0-linux-x86_64.tar.xz": 23,
    "Hilal-0.5.0-win64.zip": 25,
    "Hilal-0.5.0-win64-setup.exe": 33,
    "Hilal-0.5.0-x86_64.AppImage": 15,
    "hilal-update-manifest.json": 285,
    "hilal-v0.5.0-linux-x86_64.complete.mar": 7,
    "SHA256SUMS": 4,
  }),
  release("android-v2.3.1", { "hilal-browser-android-2.3.1.apk": 100, "hilal-browser-android-2.3.1.apk.sha256": 2 }),
  release("v0.4.0-alpha.5", { "Hilal-Browser-v0.4.0-alpha.5-macOS.dmg": 52, "hil.exe": 3 }),
  release("mobile-v1.0.0", { "hilal-browser-android-v1.0.0.apk": 29 }),
];

test("every system gets its newest release that has a file for it", () => {
  const tags: Record<Platform, string> = {
    windows: "v0.5.0",
    macos: "v0.4.0-alpha.5",
    linux: "v0.5.0",
    android: "android-v2.3.1",
  };
  for (const [platform, tag] of Object.entries(tags)) {
    assert.equal(releaseFor(releases, platform as Platform)?.tag_name, tag);
  }
});

test("the nightly is only offered as the nightly", () => {
  assert.equal(nightlyOf(releases)?.tag_name, "nightly");
  assert.equal(releaseFor(releases.slice(0, 3), "windows"), undefined);
});

test("installers come before archives, and other files are left out", () => {
  const names = (platform: Platform) => filesFor(releases[3], platform).map(({ name }) => name);
  assert.deepEqual(names("windows"), ["Hilal-0.5.0-win64-setup.exe", "Hilal-0.5.0-win64.zip"]);
  assert.deepEqual(names("linux"), ["Hilal-0.5.0-x86_64.AppImage", "Hilal-0.5.0-linux-x86_64.tar.xz"]);
  assert.deepEqual(names("macos"), []);
});

test("downloads are counted for the browser only", () => {
  assert.equal(countDownloads(releases), 23 + 25 + 33 + 15 + 100 + 52 + 29);
});

test("a tag is shown as a version", () => {
  assert.deepEqual(["v0.4.0-alpha.5", "android-v2.3.1", "mobile-v1.0.0"].map(versionOf), ["0.4.0-alpha.5", "2.3.1", "1.0.0"]);
});
