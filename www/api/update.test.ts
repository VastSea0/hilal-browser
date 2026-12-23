import assert from "node:assert/strict";
import { test } from "node:test";
import { answerUpdateCheck, type UpdateManifest } from "./update.ts";

const manifest: UpdateManifest = {
  displayVersion: "0.5.1",
  appVersion: "153.10.0",
  buildID: "20261230120000",
  channel: "hilal-release",
  detailsURL: "https://hilal-browser.vercel.app/#surumler",
  updates: ["linux-x86_64", "macos-arm64", "windows-x86_64"].map(platform => ({
    platform,
    url: `https://example.com/${platform}.mar`,
    hashFunction: "sha512",
    hashValue: "ab12",
    size: 88294856,
  })),
};

function check(version: string, buildID: string, target = "Linux_x86_64-gcc3", channel = "hilal-release") {
  return answerUpdateCheck(`6/Hilal/${version}/${buildID}/${target}/tr/${channel}/x/x/x/x/update.xml`, manifest);
}

test("an older build gets the update for its system", () => {
  const answers = {
    "Linux_x86_64-gcc3": "linux-x86_64",
    "Darwin_aarch64-gcc3": "macos-arm64",
    "WINNT_x86_64-msvc-x64": "windows-x86_64",
  };
  for (const [target, platform] of Object.entries(answers)) {
    assert.match(check("153.9.0", "20261214163607", target), new RegExp(`URL="https://example.com/${platform}.mar"`));
  }
});

test("the answer names both Hilal's version and Firefox's", () => {
  const xml = check("153.9.0", "20261214163607");
  assert.match(xml, /displayVersion="0\.5\.1" appVersion="153\.10\.0" platformVersion="153\.10\.0"/);
  assert.match(xml, /hashFunction="sha512" hashValue="ab12" size="88294856"/);
});

test("a new Hilal release on the same Firefox version is an update", () => {
  assert.match(check("153.10.0", "20261229120000"), /<patch /);
});

test("the same build and newer ones get nothing", () => {
  assert.doesNotMatch(check("153.10.0", "20261230120000"), /<patch /);
  assert.doesNotMatch(check("153.10.0", "20270101000000"), /<patch /);
  assert.doesNotMatch(check("153.11.0", "20261214163607"), /<patch /);
});

test("other channels, systems and broken requests get nothing", () => {
  assert.doesNotMatch(check("153.9.0", "20261214163607", "Linux_x86_64-gcc3", "nightly"), /<patch /);
  assert.doesNotMatch(check("153.9.0", "20261214163607", "Darwin_x86_64-gcc3"), /<patch /);
  assert.doesNotMatch(answerUpdateCheck("6/Hilal", manifest), /<patch /);
});
