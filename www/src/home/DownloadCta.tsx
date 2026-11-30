import type { ReactNode } from "react";
import { useI18n } from "../i18n";
import { platformOf, useReleases, versionOf } from "../lib/releases";
import { Link, navigate } from "../lib/router";
import type { GithubAsset } from "../types";
import { Icon } from "../ui/Icon";
import type { IconName } from "../ui/icons";
import { formatBytes, getRecommendedAsset, type DownloadPlatform } from "../utils/github";

export const PLATFORM_ICONS: Record<DownloadPlatform | "other", IconName> = {
  macos: "laptop_mac",
  windows: "desktop_windows",
  linux: "terminal",
  android: "android",
  other: "download",
};

// ".dmg", ".tar.xz", "AppImage": how a file is packaged, from its name.
export function fileKind(name: string): string {
  const lower = name.toLowerCase();
  if (lower.endsWith(".appimage")) return "AppImage";
  if (lower.endsWith(".tar.xz")) return ".tar.xz";
  if (lower.endsWith(".tar.gz")) return ".tar.gz";
  const dot = name.lastIndexOf(".");
  return dot === -1 ? name : name.slice(dot);
}

// The file this visitor should get, and the release it belongs to.
export function useRecommended(platform: DownloadPlatform | null) {
  const { forPlatform } = useReleases();
  const release = platform ? forPlatform(platform) : null;
  const asset = release && platform ? getRecommendedAsset(release.assets, platform) : null;
  return { release, asset };
}

// Starts the download in place and moves to the download page, which shows
// what to do next. The file comes from GitHub with an attachment header, so
// following the link does not leave the site.
export function AssetLink({
  asset,
  className,
  children,
  ariaLabel,
}: {
  asset: GithubAsset;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <a
      href={asset.browser_download_url}
      className={className}
      aria-label={ariaLabel}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        navigate(`/download?started=${encodeURIComponent(asset.name)}`);
      }}
    >
      {children}
    </a>
  );
}

export function DownloadCta({ size = "l" }: { size?: "m" | "l" }) {
  const { t } = useI18n();
  const { os } = useReleases();
  const platform = platformOf(os);
  const { release, asset } = useRecommended(platform);
  const label = t.hero.downloadFor[platform ?? "other"];
  const icon = PLATFORM_ICONS[platform ?? "other"];
  const className = `btn btn-filled state ${size === "l" ? "btn-m sm:btn-l" : "btn-m"}`;

  return (
    <div className="flex flex-col items-start gap-3">
      {asset ? (
        <AssetLink asset={asset} className={className}>
          <Icon name={icon} />
          {label}
        </AssetLink>
      ) : (
        <Link to="/download" className={className}>
          <Icon name={icon} />
          {label}
        </Link>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 ps-1 text-body-md text-on-surface-variant">
        {asset && release && (
          <span className="font-mono text-[12.5px] tabular-nums">
            {[versionOf(release.tag_name), formatBytes(asset.size), platform ? t.hero.requirement[platform] : ""]
              .filter(Boolean)
              .join(" · ")}
          </span>
        )}
        <Link to="/download" className="link inline-flex items-center gap-1">
          {t.hero.otherPlatforms}
          <Icon name="arrow_forward" size={16} />
        </Link>
      </div>
    </div>
  );
}
