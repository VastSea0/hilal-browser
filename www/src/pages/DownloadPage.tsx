import { useState, type ReactNode } from "react";
import { AssetLink } from "../home/DownloadCta";
import { HOMEBREW, SCOOP } from "../home/GetHilal";
import { useI18n } from "../i18n";
import {
  detectPlatform,
  filesFor,
  nightlyOf,
  PLATFORM_IDS,
  PLATFORMS,
  releaseFor,
  versionOf,
  type Asset,
  type Platform,
} from "../lib/downloads";
import { ISSUES_URL, RELEASES_URL } from "../lib/links";
import { useReleases } from "../lib/releases";
import { Link, navigate } from "../lib/router";
import { Command, CopyButton } from "../ui/Copy";
import { Icon } from "../ui/Icon";
import { LoadingIndicator, Shape, type ShapeName } from "../ui/Shape";

const UNQUARANTINE = 'xattr -dr com.apple.quarantine "/Applications/Hilal Browser.app"';
const PACKAGES: Partial<Record<Platform, string>> = { windows: SCOOP, macos: HOMEBREW };
const STEP_SHAPES: ShapeName[] = ["circle", "cookie4", "cookie9"];

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-3 rounded-[28px] bg-surface-low p-6 ring-1 ring-outline-variant/70">
      <h2 className="text-title-md font-semibold">{title}</h2>
      {children}
    </div>
  );
}

function Steps({ platform }: { platform: Platform }) {
  const { t } = useI18n();
  return (
    <ol className="space-y-4 pt-2">
      {t.download.steps[platform].map((step, i) => (
        <li key={step} className="flex gap-4">
          <span className="relative grid h-9 w-9 shrink-0 place-items-center">
            <Shape name={STEP_SHAPES[i]} className="absolute inset-0 h-full w-full text-primary" />
            <span className="relative text-label-lg font-semibold text-on-primary">{i + 1}</span>
          </span>
          <div className="min-w-0 flex-1 space-y-3 pt-1.5">
            <p className="text-body-lg text-on-surface">{step}</p>
            {platform === "macos" && i === 1 && <Command text={UNQUARANTINE} />}
            {platform === "linux" && i === 0 && <Command text="chmod +x Hilal-*.AppImage" />}
          </div>
        </li>
      ))}
    </ol>
  );
}

function Started({ name, asset, platform }: { name: string; asset: Asset | undefined; platform: Platform }) {
  const { t } = useI18n();
  const d = t.download;
  return (
    <div className="relative overflow-hidden rounded-[32px] bg-primary-container p-6 text-on-primary-container sm:rounded-[44px] sm:p-10">
      <Shape name="sunny" spin="forward" className="pointer-events-none absolute -end-16 -top-20 h-64 w-64 text-primary opacity-15" />
      <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="space-y-3">
          <span className="relative grid h-14 w-14 place-items-center">
            <Shape name="cookie9" className="absolute inset-0 h-full w-full text-primary" />
            <Icon name="download" size={28} className="relative text-on-primary" />
          </span>
          <h1 className="text-headline-lg font-semibold">{d.startedTitle}</h1>
          <p className="text-body-lg opacity-85">{d.startedBody(name)}</p>
          {asset && (
            <a href={asset.browser_download_url} className="link !text-on-primary-container">
              {d.directLink}
            </a>
          )}
        </div>
        <Card title={d.nextSteps}>
          <Steps platform={platform} />
        </Card>
      </div>
    </div>
  );
}

function FileRow({ asset, platform, recommended }: { asset: Asset; platform: Platform; recommended: boolean }) {
  const { t, formatSize } = useI18n();
  const d = t.download;
  const kind = PLATFORMS[platform].files.find(ending => asset.name.toLowerCase().endsWith(ending))!;
  const digest = asset.digest.replace("sha256:", "");
  return (
    <li className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-title-md font-semibold text-on-surface">{d.formats[kind]}</span>
          {recommended && (
            <span className="rounded-full bg-primary-container px-2.5 py-0.5 text-label-md font-medium text-on-primary-container">{d.recommended}</span>
          )}
        </div>
        <p className="truncate font-mono text-[12.5px] text-on-surface-variant">
          {asset.name} · {formatSize(asset.size)}
        </p>
        <div className="flex min-w-0 items-center gap-1 font-mono text-[11.5px] text-on-surface-variant">
          <span className="shrink-0">SHA-256</span>
          <span className="min-w-0 truncate" title={digest}>
            {digest}
          </span>
          <CopyButton text={digest} label={d.copyChecksum} />
        </div>
      </div>
      <AssetLink
        asset={asset}
        platform={platform}
        className={`btn state shrink-0 ${recommended ? "btn-filled" : "btn-tonal"}`}
        label={`${d.downloadFile} ${asset.name}`}
      >
        <Icon name="download" />
        {d.downloadFile}
      </AssetLink>
    </li>
  );
}

export default function DownloadPage({ channel }: { channel: "stable" | "nightly" }) {
  const { t, formatDate } = useI18n();
  const d = t.download;
  const releases = useReleases();
  const params = new URLSearchParams(window.location.search);
  const started = params.get("started");
  const asked = PLATFORM_IDS.find(id => id === params.get("platform"));
  const [platform, setPlatform] = useState<Platform>(() => asked ?? detectPlatform() ?? "windows");

  const nightly = channel === "nightly";
  const release = releases ? (nightly ? nightlyOf(releases) : releaseFor(releases, platform)) : undefined;
  const files = release ? filesFor(release, platform) : [];
  const packageCommand = nightly ? undefined : PACKAGES[platform];

  return (
    <div className="page pt-10 pb-8 sm:pt-16">
      {started ? (
        <Started name={started} asset={files.find(({ name }) => name === started)} platform={platform} />
      ) : (
        <div className="max-w-3xl space-y-5">
          <h1 className="text-display-lg font-[640]">{d.title}</h1>
          <p className="text-lead text-on-surface-variant">{d.lead}</p>
        </div>
      )}

      <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="cgroup cgroup-m max-w-full overflow-x-auto" role="tablist" aria-label={d.title}>
          {PLATFORM_IDS.map(id => (
            <button key={id} type="button" role="tab" aria-selected={platform === id} className="state" onClick={() => setPlatform(id)}>
              <Icon name={PLATFORMS[id].icon} />
              <span className="hidden min-[440px]:inline">{PLATFORMS[id].name}</span>
            </button>
          ))}
        </div>
        <div className="cgroup cgroup-s self-start sm:self-auto" role="radiogroup" aria-label={`${d.stable} / ${d.nightly}`}>
          <button type="button" role="radio" aria-checked={!nightly} className="state" onClick={() => navigate("/download", { replace: true })}>
            {d.stable}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={nightly}
            className="state"
            onClick={() => navigate("/download?channel=nightly", { replace: true })}
          >
            <Icon name="science" />
            {d.nightly}
          </button>
        </div>
      </div>

      {nightly && (
        <div className="mt-4 flex gap-3 rounded-[24px] bg-tertiary-container p-5 text-on-tertiary-container">
          <Icon name="warning" size={22} className="shrink-0" />
          <p className="text-body-lg">{d.nightlyWarning}</p>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="rounded-[32px] bg-surface-container p-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 pt-4 pb-3">
            <h2 className="text-title-lg font-semibold">
              {PLATFORMS[platform].name}
              {release && !nightly && (
                <span className="ms-2 font-mono text-[14px] font-normal text-on-surface-variant">{versionOf(release.tag_name)}</span>
              )}
            </h2>
            {release && !nightly && (
              <span className="text-body-md text-on-surface-variant">
                {d.released(formatDate(release.published_at))} ·{" "}
                <Link to={`/changelog#${release.tag_name}`} className="link">
                  {d.whatsNew}
                </Link>
              </span>
            )}
          </div>
          {!releases ? (
            <div className="grid h-40 place-items-center">
              <LoadingIndicator label={t.common.loading} />
            </div>
          ) : files.length > 0 ? (
            <ul className="seglist">
              {files.map((asset, i) => (
                <FileRow key={asset.name} asset={asset} platform={platform} recommended={i === 0} />
              ))}
            </ul>
          ) : (
            <div className="space-y-3 rounded-[24px] bg-surface-high p-5">
              <p className="text-body-lg text-on-surface-variant">{releases.length > 0 ? d.noFile : d.unavailable}</p>
              <a href={RELEASES_URL} target="_blank" rel="noreferrer" className="btn btn-tonal state">
                {d.allReleases}
                <Icon name="open_in_new" />
              </a>
            </div>
          )}
        </div>

        <aside className="space-y-3">
          <Card title={d.requirements}>
            <p className="text-body-lg text-on-surface-variant">{d.req[platform]}</p>
          </Card>

          {!started && (
            <Card title={d.nextSteps}>
              <Steps platform={platform} />
            </Card>
          )}

          {packageCommand && (
            <Card title={platform === "windows" ? "Scoop" : "Homebrew"}>
              <Command text={packageCommand} />
              <p className="text-body-md text-on-surface-variant">{platform === "windows" ? d.scoop : d.homebrew}</p>
            </Card>
          )}

          {platform !== "android" && (
            <Card title={d.verifyTitle}>
              <p className="text-body-md text-on-surface-variant">{d.verifyBody}</p>
              <Command text={checksumCommand(platform, files[0]?.name ?? "Hilal-*")} />
            </Card>
          )}

          <div className="flex flex-wrap gap-x-5 gap-y-2 px-2 pt-2 text-body-md">
            {platform !== "android" && (
              <Link to="/switch" className="link">
                {t.migration.link}
              </Link>
            )}
            <a href={RELEASES_URL} target="_blank" rel="noreferrer" className="link">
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

function checksumCommand(platform: Platform, file: string): string {
  if (platform === "windows") return `Get-FileHash ${file}`;
  return platform === "macos" ? `shasum -a 256 ${file}` : `sha256sum ${file}`;
}
