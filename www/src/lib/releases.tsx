import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { GithubRelease } from "../types";
import {
  computeDownloadStats,
  detectOS,
  fetchGithubReleases,
  pickNightlyRelease,
  pickReleaseFor,
  type DetectionOS,
  type DownloadPlatform,
} from "../utils/github";

export const REPO_URL = "https://github.com/VastSea0/hilal-browser";
export const RELEASES_URL = `${REPO_URL}/releases`;
export const ISSUES_URL = `${REPO_URL}/issues`;
export const DISCORD_URL = "https://discord.gg/JZJ4tmPHFw";
export const REDDIT_URL = "https://www.reddit.com/r/HilalBrowser/";

interface ReleaseData {
  status: "loading" | "ready" | "error";
  releases: GithubRelease[];
  os: DetectionOS;
  forPlatform: (platform: DownloadPlatform) => GithubRelease | null;
  latestDesktop: GithubRelease | null;
  android: GithubRelease | null;
  nightly: GithubRelease | null;
  totalDownloads: number;
}

const ReleasesContext = createContext<ReleaseData | null>(null);

const REFRESH_AFTER = 10 * 60 * 1000;

export function ReleasesProvider({ children }: { children: ReactNode }) {
  const [releases, setReleases] = useState<GithubRelease[]>([]);
  const [status, setStatus] = useState<ReleaseData["status"]>("loading");
  const [os] = useState<DetectionOS>(detectOS);

  useEffect(() => {
    let active = true;
    let loadedAt = 0;
    const load = () => {
      fetchGithubReleases().then(
        data => {
          if (!active) return;
          loadedAt = Date.now();
          setReleases(data);
          setStatus("ready");
        },
        () => {
          if (active) setStatus(current => (current === "ready" ? current : "error"));
        }
      );
    };
    const onVisible = () => {
      if (!document.hidden && Date.now() - loadedAt > REFRESH_AFTER) load();
    };
    load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const value = useMemo<ReleaseData>(() => {
    const cache = new Map<DownloadPlatform, GithubRelease | null>();
    const forPlatform = (platform: DownloadPlatform) => {
      if (!cache.has(platform)) cache.set(platform, pickReleaseFor(releases, platform));
      return cache.get(platform) ?? null;
    };
    return {
      status,
      releases,
      os,
      forPlatform,
      latestDesktop: pickReleaseFor(releases, "other"),
      android: forPlatform("android"),
      nightly: pickNightlyRelease(releases),
      totalDownloads: computeDownloadStats(releases).total,
    };
  }, [releases, status, os]);

  return <ReleasesContext.Provider value={value}>{children}</ReleasesContext.Provider>;
}

export function useReleases(): ReleaseData {
  const value = useContext(ReleasesContext);
  if (!value) throw new Error("useReleases outside ReleasesProvider");
  return value;
}

export function platformOf(os: DetectionOS): DownloadPlatform | null {
  return os === "macos" || os === "windows" || os === "linux" || os === "android" ? os : null;
}

// "v0.4.0-alpha.4" -> "0.4.0-alpha.4", "android-v2.2.0" -> "2.2.0".
export function versionOf(tag: string): string {
  return tag.replace(/^(android|mobile)-/, "").replace(/^v/, "");
}
