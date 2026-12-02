import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AssetLink, PLATFORM_ICONS } from "../home/DownloadCta";
import { useI18n } from "../i18n";
import { ISSUES_URL, platformOf, RELEASES_URL, useReleases, versionOf } from "../lib/releases";
import { Link, navigate } from "../lib/router";
import type { GithubAsset, GithubRelease } from "../types";
import { Command, CopyButton } from "../ui/Copy";
import { Icon } from "../ui/Icon";
import { renderInline } from "../ui/inline";
import { LoadingIndicator, Shape, type ShapeName } from "../ui/Shape";
import { parseReleaseMarkdown } from "../utils/changelog";
import {
  formatBytes,
  getAssetPlatform,
  getRecommendedAsset,
  isBrowserDownload,
  sortAssetsForPlatform,
  type DownloadPlatform,
} from "../utils/github";

const MAC_FIX = 'xattr -dr com.apple.quarantine "/Applications/Hilal Browser.app"';

const PLATFORMS: { id: DownloadPlatform; name: string }[] = [
  { id: "windows", name: "Windows" },
  { id: "macos", name: "macOS" },
  { id: "linux", name: "Linux" },
  { id: "android", name: "Android" },
];

const STEP_SHAPES: ShapeName[] = ["circle", "cookie4", "cookie9", "sunny"];

function isPlatform(value: string | null): value is DownloadPlatform {
  return value === "windows" || value === "macos" || value === "linux" || value === "android";
}

function formatKey(name: string): "dmg" | "exe" | "zip" | "appimage" | "tarxz" | "deb" | "apk" | null {
  const n = name.toLowerCase();
  if (n.endsWith(".dmg")) return "dmg";
  if (n.endsWith(".exe")) return "exe";
  if (n.endsWith(".zip")) return "zip";
  if (n.endsWith(".appimage")) return "appimage";
  if (n.endsWith(".tar.xz") || n.endsWith(".tar.gz")) return "tarxz";
  if (n.endsWith(".deb")) return "deb";
  if (n.endsWith(".apk")) return "apk";
  return null;
}

function Steps({ items, extra }: { items: string[]; extra?: Record<number, ReactNode> }) {
  return (
    <ol className="space-y-4">
      {items.map((item, i) => (
        <li key={item} className="flex gap-4">
          <span className="relative grid h-9 w-9 shrink-0 place-items-center">
            <Shape name={STEP_SHAPES[i % STEP_SHAPES.length]} className="absolute inset-0 h-full w-full text-primary" />
            <span className="relative text-label-lg font-semibold text-on-primary">{i + 1}</span>
          </span>
          <div className="min-w-0 flex-1 space-y-3 pt-1.5">
            <p className="text-body-lg text-on-surface">{item}</p>
            {extra?.[i]}
          </div>
        </li>
      ))}
    </ol>
  );
}

function NextSteps({ platform }: { platform: DownloadPlatform }) {
  const { t } = useI18n();
  const d = t.download;
  if (platform === "macos") return <Steps items={d.macSteps} extra={{ 1: <Command text={MAC_FIX} /> }} />;
  if (platform === "windows") return <Steps items={d.winSteps} />;
  if (platform === "android") return <Steps items={d.androidSteps} />;
  return <Steps items={d.linuxSteps} extra={{ 0: <Command text={d.linuxChmod} /> }} />;
}

function Started({ name, asset }: { name: string; asset: GithubAsset | null }) {
  const { t } = useI18n();
  const d = t.download;
  const platform = asset ? getAssetPlatform(asset.name) : null;
  return (
    <div className="relative overflow-hidden rounded-[32px] bg-primary-container p-6 text-on-primary-container sm:rounded-[44px] sm:p-10">
      <Shape name="sunny" spin="forward" className="pointer-events-none absolute -end-16 -top-20 h-64 w-64 text-primary opacity-15" />
      <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="space-y-3">
          <span className="relative grid h-14 w-14 place-items-center">
            <Shape name="cookie9" className="absolute inset-0 h-full w-full text-primary" />
            <Icon name="download" size={28} className="relative text-on-primary" />
          </span>
          <h2 className="text-headline-lg font-semibold">{d.startedTitle}</h2>
          <p className="text-body-lg opacity-85">{d.startedBody(name)}</p>
          {asset && (
            <a href={asset.browser_download_url} className="link !text-on-primary-container">
              {d.directLink}
            </a>
          )}
        </div>
        {platform && (
          <div className="rounded-[28px] bg-surface p-5 text-on-surface sm:p-6">
            <h3 className="mb-5 text-title-lg font-semibold">{d.nextSteps}</h3>
            <NextSteps platform={platform} />
          </div>
        )}
      </div>
    </div>
  );
}

function FileRow({ asset, recommended }: { asset: GithubAsset; recommended: boolean }) {
  const { t } = useI18n();
  const d = t.download;
  const key = formatKey(asset.name);
  const digest = asset.digest?.replace(/^sha256:/, "") ?? "";
  return (
    <li className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-title-md font-semibold text-on-surface">{key ? d.formats[key] : asset.name}</span>
          {recommended && (
            <span className="rounded-full bg-primary-container px-2.5 py-0.5 text-label-md font-medium text-on-primary-container">{d.recommended}</span>
          )}
        </div>
        <p className="truncate font-mono text-[12.5px] text-on-surface-variant">
          {asset.name} · {formatBytes(asset.size)}
        </p>
        {digest && (
          <div className="flex min-w-0 items-center gap-1 font-mono text-[11.5px] text-on-surface-variant">
            <span className="shrink-0">{d.checksum}</span>
            <span className="min-w-0 truncate" title={digest}>
              {digest}
            </span>
            <CopyButton text={digest} label={d.copyChecksum} />
          </div>
        )}
      </div>
      <AssetLink asset={asset} className={`btn state shrink-0 ${recommended ? "btn-filled" : "btn-tonal"}`} ariaLabel={`${d.downloadFile} ${asset.name}`}>
        <Icon name="download" />
        {d.downloadFile}
      </AssetLink>
    </li>
  );
}

function ReleaseNotes({ release }: { release: GithubRelease }) {
  const { t } = useI18n();
  const parsed = useMemo(() => parseReleaseMarkdown(release.body), [release.body]);
  const items = parsed.highlights
    ? [...parsed.highlights.added, ...parsed.highlights.changed, ...parsed.highlights.fixed]
    : parsed.sections.flatMap(s => s.items);
  if (!parsed.summary && items.length === 0) return null;
  return (
    <div className="rounded-[28px] bg-surface-container-low p-6 ring-1 ring-outline-variant/70 sm:p-8">
      <h2 className="text-title-lg font-semibold">{t.download.releaseNotes}</h2>
      {parsed.summary && <p className="mt-3 text-body-lg text-on-surface-variant">{renderInline(parsed.summary)}</p>}
      {items.length > 0 && (
        <ul className="mt-4 space-y-2.5">
          {items.slice(0, 8).map(item => (
            <li key={item} className="flex gap-3 text-body-lg text-on-surface-variant">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      )}
      <Link to={`/changelog#${release.tag_name}`} className="mt-5 inline-flex items-center gap-1.5 font-semibold text-primary underline underline-offset-4">
        {t.download.fullChangelog}
        <Icon name="arrow_forward" size={18} className="rtl:-scale-x-100" />
      </Link>
    </div>
  );
}

export default function DownloadPage({ channel }: { channel: "stable" | "nightly" }) {
  const { t, formatDate } = useI18n();
  const d = t.download;
  const { os, status, releases, forPlatform, nightly } = useReleases();
  const params = new URLSearchParams(window.location.search);
  const started = params.get("started");
  const requested = params.get("platform");
  const [platform, setPlatform] = useState<DownloadPlatform>(() => {
    if (isPlatform(requested)) return requested;
    return platformOf(os) ?? "windows";
  });

  const release = channel === "nightly" ? nightly : forPlatform(platform);
  const assets = useMemo(() => {
    if (!release) return [];
    const mine = release.assets.filter(a => isBrowserDownload(a) && getAssetPlatform(a.name) === platform);
    return sortAssetsForPlatform(mine, platform);
  }, [release, platform]);
  const recommended = release ? getRecommendedAsset(assets, platform) : null;

  const startedAsset = useMemo(() => {
    if (!started) return null;
    for (const r of releases) {
      const found = r.assets.find(a => a.name === started);
      if (found) return found;
    }
    return null;
  }, [started, releases]);

  // Show the files of the system the started download is for.
  useEffect(() => {
    const startedPlatform = startedAsset ? getAssetPlatform(startedAsset.name) : null;
    if (startedPlatform) setPlatform(startedPlatform);
  }, [startedAsset]);

  const setChannel = (next: "stable" | "nightly") => {
    navigate(next === "nightly" ? "/download?channel=nightly" : "/download", { replace: true });
  };

  return (
    <div className="page pt-10 pb-8 sm:pt-16">
      {started ? (
        <Started name={started} asset={startedAsset} />
      ) : (
        <div className="max-w-3xl space-y-5">
          <h1 className="text-display-lg font-[640]">{d.title}</h1>
          <p className="text-lead text-on-surface-variant">{d.lead}</p>
        </div>
      )}

      <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="cgroup cgroup-m max-w-full overflow-x-auto" role="tablist" aria-label={d.title}>
          {PLATFORMS.map(p => (
            <button key={p.id} type="button" role="tab" aria-selected={platform === p.id} className="state" onClick={() => setPlatform(p.id)}>
              <Icon name={PLATFORM_ICONS[p.id]} />
              <span className="hidden min-[440px]:inline">{p.name}</span>
            </button>
          ))}
        </div>
        <div className="cgroup cgroup-s self-start sm:self-auto" role="radiogroup" aria-label={`${d.stable} / ${d.nightly}`}>
          <button type="button" role="radio" aria-checked={channel === "stable"} className="state" onClick={() => setChannel("stable")}>
            {d.stable}
          </button>
          <button type="button" role="radio" aria-checked={channel === "nightly"} className="state" onClick={() => setChannel("nightly")}>
            <Icon name="science" />
            {d.nightly}
          </button>
        </div>
      </div>

      {channel === "nightly" && (
        <div className="mt-4 flex gap-3 rounded-[24px] bg-tertiary-container p-5 text-on-tertiary-container">
          <Icon name="warning" size={22} className="shrink-0" />
          <p className="text-body-lg">{nightly ? d.nightlyWarning : d.noNightly}</p>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className="rounded-[32px] bg-surface-container p-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 pt-4 pb-3">
              <h2 className="text-title-lg font-semibold">
                {PLATFORMS.find(p => p.id === platform)?.name}
                {release && <span className="ms-2 font-mono text-[14px] font-normal text-on-surface-variant">{versionOf(release.tag_name)}</span>}
              </h2>
              {release?.published_at && <span className="text-body-md text-on-surface-variant">{d.released(formatDate(release.published_at))}</span>}
            </div>
            {status === "loading" ? (
              <div className="grid h-40 place-items-center">
                <LoadingIndicator label={t.common.loading} />
              </div>
            ) : assets.length > 0 ? (
              <ul className="seglist">
                {assets.map(asset => (
                  <FileRow key={asset.id} asset={asset} recommended={asset.id === recommended?.id} />
                ))}
              </ul>
            ) : (
              <div className="space-y-3 rounded-[24px] bg-surface-high p-5">
                <p className="text-body-lg text-on-surface-variant">{t.get.unavailable}</p>
                <a href={release?.html_url || RELEASES_URL} target="_blank" rel="noreferrer" className="btn btn-tonal state">
                  {t.get.openReleases}
                  <Icon name="open_in_new" />
                </a>
              </div>
            )}
          </div>
          {release && channel === "stable" && <ReleaseNotes release={release} />}
        </div>

        <aside className="space-y-3">
          <div className="rounded-[28px] bg-surface-container-low p-6 ring-1 ring-outline-variant/70">
            <h2 className="text-title-md font-semibold">{d.requirements}</h2>
            <p className="mt-2 text-body-lg text-on-surface-variant">{d.req[platform]}</p>
            {platform === "macos" && <p className="mt-1 text-body-md text-on-surface-variant">{d.olderMac}</p>}
          </div>

          {!started && (
            <div className="rounded-[28px] bg-surface-container-low p-6 ring-1 ring-outline-variant/70">
              <h2 className="mb-5 text-title-md font-semibold">{d.nextSteps}</h2>
              <NextSteps platform={platform} />
            </div>
          )}

          {(platform === "windows" || platform === "macos") && channel === "stable" && (
            <div className="space-y-3 rounded-[28px] bg-surface-container-low p-6 ring-1 ring-outline-variant/70">
              <h2 className="text-title-md font-semibold">{d.packageTitle}</h2>
              <p className="text-body-md text-on-surface-variant">{platform === "windows" ? d.scoop : d.homebrew}</p>
              <Command
                text={
                  platform === "windows"
                    ? "scoop bucket add hilal https://github.com/VastSea0/hilal-browser && scoop install hilal/hilal-browser"
                    : "brew tap vastsea0/hilal https://github.com/VastSea0/hilal-browser && brew install --cask vastsea0/hilal/hilal-browser"
                }
              />
              <p className="text-body-sm text-on-surface-variant">{d.packageNote}</p>
            </div>
          )}

          {platform !== "android" && (
            <div className="space-y-3 rounded-[28px] bg-surface-container-low p-6 ring-1 ring-outline-variant/70">
              <h2 className="text-title-md font-semibold">{d.verifyTitle}</h2>
              <p className="text-body-md text-on-surface-variant">{d.verifyBody}</p>
              <Command
                text={
                  platform === "windows"
                    ? `Get-FileHash ${recommended?.name ?? "Hilal-*-win64-setup.exe"} -Algorithm SHA256`
                    : `shasum -a 256 ${recommended?.name ?? "Hilal-*"}`
                }
              />
            </div>
          )}

          <div className="flex flex-wrap gap-x-5 gap-y-2 px-2 pt-2 text-body-md">
            {platform !== "android" && (
              <Link to="/switch" className="link">{t.migration.link}</Link>
            )}
            <a href={release?.html_url || RELEASES_URL} target="_blank" rel="noreferrer" className="link">
              {d.allReleases}
            </a>
            <a href={`${ISSUES_URL}/new/choose`} target="_blank" rel="noreferrer" className="link">
              {t.get.reportBug}
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
