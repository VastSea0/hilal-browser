import { useI18n } from "../i18n";
import { ISSUES_URL, platformOf, useReleases, versionOf } from "../lib/releases";
import { Link } from "../lib/router";
import { Command } from "../ui/Copy";
import { Icon } from "../ui/Icon";
import { Shape } from "../ui/Shape";
import { formatBytes, getRecommendedAsset, type DownloadPlatform } from "../utils/github";
import { DownloadCta, fileKind, PLATFORM_ICONS } from "./DownloadCta";

const PLATFORMS: { id: DownloadPlatform; name: string }[] = [
  { id: "windows", name: "Windows" },
  { id: "macos", name: "macOS" },
  { id: "linux", name: "Linux" },
  { id: "android", name: "Android" },
];

export function GetHilal() {
  const { t, formatNumber } = useI18n();
  const { os, status, forPlatform, totalDownloads } = useReleases();
  const mine = platformOf(os);

  return (
    <section id="download" className="py-12 sm:py-16" aria-labelledby="get-title">
      <div className="page">
        <div className="relative overflow-hidden rounded-[32px] bg-primary-container px-5 py-12 text-on-primary-container transition-colors duration-500 sm:rounded-[48px] sm:px-12 sm:py-16">
          <Shape name="cookie12" spin="forward" className="pointer-events-none absolute -bottom-44 -end-36 h-[30rem] w-[30rem] text-primary opacity-[0.08]" />
          <div className="relative grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
            <div className="flex flex-col gap-8">
              <div className="space-y-4">
                <h2 id="get-title" className="text-display-lg font-[640]">
                  {t.get.title}
                </h2>
                <p className="text-lead opacity-85">{t.get.lead}</p>
              </div>
              <DownloadCta size="m" />
              <div className="space-y-1 rounded-[24px] bg-surface/60 p-5 text-on-surface">
                <p className="text-title-md font-semibold">{t.get.alphaTitle}</p>
                <p className="text-body-md text-on-surface-variant">
                  {t.get.alphaBody}{" "}
                  <a href={`${ISSUES_URL}/new/choose`} target="_blank" rel="noreferrer" className="link">
                    {t.get.reportBug}
                  </a>
                </p>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <h3 className="mb-3 text-label-lg font-semibold opacity-85">{t.get.otherSystems}</h3>
                <ul className="seglist">
                  {PLATFORMS.map(platform => {
                    const release = forPlatform(platform.id);
                    const asset = release ? getRecommendedAsset(release.assets, platform.id) : null;
                    return (
                      <li key={platform.id} className="!bg-surface">
                        <Link to={`/download?platform=${platform.id}`} className="state flex items-center gap-4 rounded-[inherit] px-4 py-3.5 text-on-surface">
                          <Icon name={PLATFORM_ICONS[platform.id]} size={24} className="shrink-0 text-primary" />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2 text-title-md font-medium">
                              {platform.name}
                              {platform.id === mine && (
                                <span className="rounded-full bg-secondary-container px-2 py-0.5 text-label-sm font-medium text-on-secondary-container">
                                  {t.get.yourSystem}
                                </span>
                              )}
                            </span>
                            <span className="block truncate font-mono text-[12px] text-on-surface-variant">
                              {asset && release
                                ? `${versionOf(release.tag_name)} · ${fileKind(asset.name)} · ${formatBytes(asset.size)}`
                                : status === "loading"
                                  ? t.get.loading
                                  : "GitHub Releases"}
                            </span>
                          </span>
                          <Icon name="chevron_right" size={24} className="shrink-0 text-on-surface-variant rtl:-scale-x-100" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div>
                <h3 className="mb-3 text-label-lg font-semibold opacity-85">{t.get.packageManagers}</h3>
                <div className="space-y-2">
                  <Command text="scoop bucket add hilal https://github.com/VastSea0/hilal-browser && scoop install hilal/hilal-browser" />
                  <Command text="brew tap vastsea0/hilal https://github.com/VastSea0/hilal-browser && brew install --cask vastsea0/hilal/hilal-browser" />
                </div>
                <p className="mt-3 text-body-md opacity-85">{t.get.packageNote}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-body-md">
                <Link to="/download" className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4">
                  {t.get.allFiles}
                  <Icon name="arrow_forward" size={18} className="rtl:-scale-x-100" />
                </Link>
                {totalDownloads > 0 && <span className="font-mono text-[12.5px] opacity-80">{t.get.downloads(formatNumber(totalDownloads))}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
