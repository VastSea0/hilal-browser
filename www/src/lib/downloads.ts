import type { IconName } from "../ui/icons";

/** A GitHub release, with the names that GitHub's REST API uses. */
export interface Release {
  tag_name: string;
  published_at: string;
  html_url: string;
  prerelease: boolean;
  assets: Asset[];
}

export interface Asset {
  name: string;
  size: number;
  /** "sha256:" and the checksum. */
  digest: string;
  browser_download_url: string;
  download_count: number;
}

export type Platform = "windows" | "macos" | "linux" | "android";

/** `files`: how the names of a system's files end, the one to recommend first. */
export const PLATFORMS: Record<Platform, { name: string; icon: IconName; files: string[] }> = {
  windows: { name: "Windows", icon: "desktop_windows", files: [".exe", "win64.zip"] },
  macos: { name: "macOS", icon: "laptop_mac", files: [".dmg"] },
  linux: { name: "Linux", icon: "terminal", files: [".appimage", ".tar.xz", ".tar.gz"] },
  android: { name: "Android", icon: "android", files: [".apk"] },
};

export const PLATFORM_IDS = Object.keys(PLATFORMS) as Platform[];

/** The visitor's system, or null when there is no Hilal for it. */
export function detectPlatform(): Platform | null {
  const { userAgent, maxTouchPoints } = navigator;
  if (/android/i.test(userAgent)) return "android";
  if (/windows/i.test(userAgent)) return "windows";
  // iPads ask for desktop sites as a Mac, but have a touch screen.
  if (/macintosh/i.test(userAgent) && maxTouchPoints <= 1) return "macos";
  if (/linux/i.test(userAgent)) return "linux";
  return null;
}

/** Desktop and Android releases are in one list. Their tags tell them apart. */
export function isDesktopRelease({ tag_name, prerelease }: Release): boolean {
  return /^v\d/.test(tag_name) && !prerelease;
}

export function isAndroidRelease({ tag_name, prerelease }: Release): boolean {
  return /^(android|mobile)-v\d/.test(tag_name) && !prerelease;
}

/** The newest release with a file for the system; not all old ones cover every system. */
export function releaseFor(releases: Release[], platform: Platform): Release | undefined {
  const matches = platform === "android" ? isAndroidRelease : isDesktopRelease;
  return releases.find(release => matches(release) && filesFor(release, platform).length > 0);
}

/** The file to recommend for a system, and the version of Hilal in it. */
export function downloadFor(releases: Release[], platform: Platform) {
  const release = releaseFor(releases, platform);
  return release && { asset: filesFor(release, platform)[0], version: versionOf(release.tag_name) };
}

/** The pre-release that CI replaces after every change to main. */
export function nightlyOf(releases: Release[]): Release | undefined {
  return releases.find(({ tag_name }) => tag_name === "nightly");
}

export function filesFor(release: Release, platform: Platform): Asset[] {
  return PLATFORMS[platform].files.flatMap(ending =>
    release.assets.filter(({ name }) => /^hilal/i.test(name) && name.toLowerCase().endsWith(ending))
  );
}

export function countDownloads(releases: Release[]): number {
  return releases
    .filter(release => isDesktopRelease(release) || isAndroidRelease(release))
    .flatMap(release => PLATFORM_IDS.flatMap(platform => filesFor(release, platform)))
    .reduce((sum, file) => sum + file.download_count, 0);
}

/** "v0.5.0" and "android-v2.3.1" to "0.5.0" and "2.3.1". */
export function versionOf(tag: string): string {
  return tag.replace(/^((android|mobile)-)?v/, "");
}
