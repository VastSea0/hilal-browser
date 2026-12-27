import type { ReactNode } from "react";
import { useI18n } from "../i18n";
import { detectPlatform, downloadFor, PLATFORMS, type Asset, type Platform } from "../lib/downloads";
import { useReleases } from "../lib/releases";
import { Link, navigate } from "../lib/router";
import { Icon } from "../ui/Icon";

/**
 * Starts a download and opens the download page, which says what to do next.
 * GitHub sends its files as attachments, so following the link does not leave the site.
 */
export function AssetLink({
  asset,
  platform,
  className,
  label,
  children,
}: {
  asset: Asset;
  platform: Platform;
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={asset.browser_download_url}
      className={className}
      aria-label={label}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        navigate(`/download?platform=${platform}&started=${encodeURIComponent(asset.name)}`);
      }}
    >
      {children}
    </a>
  );
}

export function DownloadCta({ size = "l" }: { size?: "m" | "l" }) {
  const { t, formatSize } = useI18n();
  const releases = useReleases();
  const platform = detectPlatform();
  const download = platform && releases && downloadFor(releases, platform);
  const className = `btn btn-filled state ${size === "l" ? "btn-m sm:btn-l" : "btn-m"}`;
  const content = (
    <>
      <Icon name={platform ? PLATFORMS[platform].icon : "download"} />
      {t.hero.downloadFor[platform ?? "other"]}
    </>
  );

  return (
    <div className="flex flex-col items-start gap-3">
      {platform && download ? (
        <AssetLink asset={download.asset} platform={platform} className={className}>
          {content}
        </AssetLink>
      ) : (
        <Link to="/download" className={className}>
          {content}
        </Link>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 ps-1 text-body-md text-on-surface-variant">
        {platform && download && (
          <span className="font-mono text-[12.5px] tabular-nums">
            {download.version} · {formatSize(download.asset.size)} · {t.hero.requirement[platform]}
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
