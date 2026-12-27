import type { IncomingMessage, ServerResponse } from "node:http";
import { fetchReleases } from "../server/github.js";
import { isDesktopRelease } from "../src/lib/downloads.js";

// Answers the update checks of Firefox's updater:
//   /update/6/<product>/<version>/<build id>/<build target>/<locale>/<channel>/...
// <version> is the version of Firefox that Hilal is built on, not Hilal's own.

/** The hilal-update-manifest.json that scripts/release.py adds to each release. */
export interface UpdateManifest {
  displayVersion: string;
  appVersion: string;
  buildID: string;
  channel: string;
  detailsURL: string;
  updates: {
    platform: string;
    url: string;
    hashFunction: string;
    hashValue: string;
    size: number;
  }[];
}

const MANIFEST = "hilal-update-manifest.json";
const NO_UPDATE = '<?xml version="1.0"?>\n<updates></updates>\n';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader("Content-Type", "text/xml; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  const url = new URL(req.url ?? "", "https://hilal-browser.vercel.app");
  try {
    const manifest = await fetchManifest();
    res.end(manifest ? answerUpdateCheck(url.searchParams.get("path") ?? "", manifest) : NO_UPDATE);
  } catch (error) {
    console.error("Update check failed", error);
    res.end(NO_UPDATE);
  }
}

async function fetchManifest(): Promise<UpdateManifest | null> {
  const release = (await fetchReleases()).find(isDesktopRelease);
  const asset = release?.assets.find(({ name }) => name === MANIFEST);
  if (!asset) {
    return null;
  }
  const response = await fetch(asset.browser_download_url);
  if (!response.ok) {
    throw new Error(`${asset.browser_download_url}: ${response.status}`);
  }
  return response.json();
}

export function answerUpdateCheck(path: string, manifest: UpdateManifest): string {
  const [, , version, buildID, buildTarget, , channel] = path.split("/").filter(Boolean);
  if (channel !== manifest.channel) {
    return NO_UPDATE;
  }
  const update = manifest.updates.find(({ platform }) => platform === platformOf(buildTarget));
  if (!update || !isNewer(manifest, version, buildID)) {
    return NO_UPDATE;
  }
  return `<?xml version="1.0"?>
<updates>
  <update type="minor" displayVersion="${manifest.displayVersion}" appVersion="${manifest.appVersion}" platformVersion="${manifest.appVersion}" buildID="${manifest.buildID}" detailsURL="${manifest.detailsURL}" actions="showURL">
    <patch type="complete" URL="${update.url}" hashFunction="${update.hashFunction}" hashValue="${update.hashValue}" size="${update.size}"/>
  </update>
</updates>
`;
}

/** Turns a build target such as "Darwin_aarch64-gcc3" into "macos-arm64". */
function platformOf(buildTarget: string): string {
  const systems: Record<string, string> = { Linux: "linux", Darwin: "macos", WINNT: "windows" };
  const [, system, arch] = buildTarget.match(/^(\w+?)_(\w+)/) ?? [];
  return `${systems[system]}-${arch === "aarch64" ? "arm64" : arch}`;
}

/** Two Hilal releases can hold the same Firefox version; then the build ID decides. */
function isNewer(manifest: UpdateManifest, version: string, buildID: string): boolean {
  const order = manifest.appVersion.localeCompare(version, "en", { numeric: true });
  return order > 0 || (order === 0 && manifest.buildID > buildID);
}
