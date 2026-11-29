import { useState, useEffect, useMemo } from "react";
import { GithubRelease, GithubAsset } from "../types";
import {
  DetectionOS,
  DownloadPlatform,
  formatBytes,
  getAssetPlatform,
  isBrowserDownload,
  sortAssetsForPlatform,
} from "../utils/github";

// Removes the quarantine flag macOS puts on downloads; Hilal is ad-hoc signed
// because the project has no Apple Developer account.
const MAC_FIX_COMMAND = 'xattr -dr com.apple.quarantine "/Applications/Hilal Browser.app"';

interface LabeledAsset {
  asset: GithubAsset;
  versionTag: string;
}

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  release: GithubRelease | null;
  androidRelease?: GithubRelease | null;
  nightlyRelease?: GithubRelease | null;
  preferredPlatform?: DetectionOS | DownloadPlatform | null;
  initialChannel?: "stable" | "nightly";
  lang: "tr" | "en";
  onDownloadStart?: (asset: GithubAsset) => void;
}

export default function DownloadModal({
  isOpen,
  onClose,
  release,
  androidRelease = null,
  nightlyRelease = null,
  preferredPlatform = null,
  initialChannel = "stable",
  lang,
  onDownloadStart,
}: DownloadModalProps) {
  const [downloadedAsset, setDownloadedAsset] = useState<GithubAsset | null>(null);
  const [channel, setChannel] = useState<"stable" | "nightly">(initialChannel);
  const [copied, setCopied] = useState(false);

  const t = {
    tr: {
      headline: "Hilal Browser Kurulum Paketleri",
      nightlyHeadline: "Hilal Nightly Test Derlemeleri",
      supportingText: "Günlük kullanım için önerilen en son kararlı sürüm paketleri.",
      nightlySupportingText: "Yalnızca test ve hata bildirimi içindir; her değişiklikte yeniden üretilir.",
      stableBadge: "Kararlı",
      recommendedBadge: "Önerilen",
      downloadBtn: "İndir",
      nightlyDownloadBtn: "Nightly İndir",
      downloadStarted: "İndirme Başlatıldı",
      downloadDesc: "Dosya doğrudan GitHub Releases sunucularından aktarılıyor.",
      directLinkHint: "İndirme otomatik başlamadıysa doğrudan indirme bağlantısına tıklayın:",
      directDownload: "Doğrudan İndir",
      closeBtn: "Kapat",
      redownloadBtn: "Tekrar İndir",
      viewAllOnGh: "GitHub Releases'de Tümünü Gör",
      wantNightly: "Test için Nightly derlemelerini mi arıyorsunuz?",
      nightlyCta: "Nightly paketlerini göster",
      nightlyWarningTitle: "Günlük kullanım için kararlı sürümü tercih edin",
      nightlyWarningBody:
        "Nightly derlemeleri doğrudan main dalından otomatik üretilir; tamamlanmamış değişiklikler veya beklenmedik hatalar içerebilir.",
      backToStable: "Kararlı sürüme dön",
      macTitle: "macOS'ta ilk açılış",
      macHint:
        "Hilal Apple tarafından imzalanmadığı için macOS uygulamayı \"hasarlı\" diye açmayabilir. Uygulamayı Uygulamalar klasörüne taşıdıktan sonra Terminal'de şunu bir kez çalıştırın:",
      winTitle: "Windows'ta ilk açılış",
      winHint:
        "Hilal'in Windows imza sertifikası henüz yok, bu yüzden SmartScreen \"Windows bilgisayarınızı korudu\" diyebilir. \"Ek bilgi\" ve ardından \"Yine de çalıştır\"a tıklayın. Dosyanın değişmediğini sürümdeki SHA256SUMS ile doğrulayabilirsiniz.",
      copy: "Kopyala",
      copied: "Kopyalandı",
      platforms: {
        macos: "macOS Apple Silicon (.dmg)",
        windowsExe: "Windows Kurulum Paketi (.exe)",
        windowsZip: "Windows Taşınabilir (.zip)",
        linuxDeb: "Linux Debian / Ubuntu (.deb)",
        linuxAppImage: "Linux Evrensel (.AppImage)",
        linuxTar: "Linux Tarball (.tar.xz)",
        androidApk: "Android Paketi (.apk)",
        androidAab: "Android App Bundle (.aab)",
      },
    },
    en: {
      headline: "Download Hilal Browser",
      nightlyHeadline: "Hilal Nightly Test Builds",
      supportingText: "Latest stable release recommended for everyday browsing.",
      nightlySupportingText: "For testing and bug reporting only; rebuilt automatically from main.",
      stableBadge: "Stable",
      recommendedBadge: "Recommended",
      downloadBtn: "Download",
      nightlyDownloadBtn: "Get Nightly",
      downloadStarted: "Download Initiated",
      downloadDesc: "Transferring directly from GitHub Releases.",
      directLinkHint: "If the download didn't start automatically, click the direct download link:",
      directDownload: "Direct Download",
      closeBtn: "Close",
      redownloadBtn: "Download Again",
      viewAllOnGh: "View All on GitHub Releases",
      wantNightly: "Looking for bleeding-edge Nightly test builds?",
      nightlyCta: "Show Nightly builds",
      nightlyWarningTitle: "Use the stable release for everyday browsing",
      nightlyWarningBody:
        "Nightly packages are built automatically from main on every push and may contain unfinished work or unexpected bugs.",
      backToStable: "Back to stable release",
      macTitle: "First launch on macOS",
      macHint:
        "Hilal is not signed by Apple, so macOS may refuse to open it or call it \"damaged\". After moving it to the Applications folder, run this once in Terminal:",
      winTitle: "First launch on Windows",
      winHint:
        "Hilal has no Windows signing certificate yet, so SmartScreen may say \"Windows protected your PC\". Click \"More info\", then \"Run anyway\". You can check the file is unchanged against SHA256SUMS in the release.",
      copy: "Copy",
      copied: "Copied",
      platforms: {
        macos: "macOS Apple Silicon (.dmg)",
        windowsExe: "Windows Installer (.exe)",
        windowsZip: "Windows Portable (.zip)",
        linuxDeb: "Linux Debian / Ubuntu (.deb)",
        linuxAppImage: "Linux Universal (.AppImage)",
        linuxTar: "Linux Tarball (.tar.xz)",
        androidApk: "Android Package (.apk)",
        androidAab: "Android App Bundle (.aab)",
      },
    },
  };

  const activeT = t[lang] || t.tr;
  const isNightlyView = channel === "nightly" && Boolean(nightlyRelease);
  const currentRelease = isNightlyView ? nightlyRelease : release;

  // Combine desktop stable + Android stable in the default modal so every visitor
  // sees their OS first while still being able to grab Android or another OS.
  const labeledAssets = useMemo<LabeledAsset[]>(() => {
    if (isNightlyView && nightlyRelease) {
      const sorted = sortAssetsForPlatform(
        (nightlyRelease.assets || []).filter(isBrowserDownload),
        preferredPlatform
      );
      return sorted.map((asset) => ({ asset, versionTag: nightlyRelease.tag_name }));
    }

    const byName = new Map<string, LabeledAsset>();
    for (const src of [release, androidRelease]) {
      if (!src) continue;
      for (const asset of (src.assets || []).filter(isBrowserDownload)) {
        if (!byName.has(asset.name)) {
          byName.set(asset.name, { asset, versionTag: src.tag_name });
        }
      }
    }

    const sortedAssets = sortAssetsForPlatform(
      Array.from(byName.values()).map((entry) => entry.asset),
      preferredPlatform
    );
    const tagById = new Map<number, string>();
    for (const entry of byName.values()) {
      tagById.set(entry.asset.id, entry.versionTag);
    }
    return sortedAssets.map((asset) => ({
      asset,
      versionTag: tagById.get(asset.id) || release?.tag_name || "",
    }));
  }, [isNightlyView, nightlyRelease, release, androidRelease, preferredPlatform]);

  const primaryPlatform: DownloadPlatform | null =
    preferredPlatform === "macos" ||
    preferredPlatform === "windows" ||
    preferredPlatform === "linux" ||
    preferredPlatform === "android"
      ? preferredPlatform
      : null;

  const firstRecommendedId = useMemo<number | null>(() => {
    if (isNightlyView || !primaryPlatform) return null;
    const match = labeledAssets.find(
      ({ asset }) => getAssetPlatform(asset.name) === primaryPlatform
    );
    return match ? match.asset.id : null;
  }, [isNightlyView, labeledAssets, primaryPlatform]);

  useEffect(() => {
    if (isOpen) {
      setDownloadedAsset(null);
      setChannel(initialChannel === "nightly" && nightlyRelease ? "nightly" : "stable");
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, initialChannel, nightlyRelease]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleDownload = (asset: GithubAsset) => {
    setDownloadedAsset(asset);
    setCopied(false);
    onDownloadStart?.(asset);
    try {
      const link = document.createElement("a");
      link.href = asset.browser_download_url;
      link.download = asset.name;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      window.open(asset.browser_download_url, "_blank");
    }
  };

  function getPlatformInfo(name: string) {
    const n = name.toLowerCase();
    if (n.endsWith(".apk")) return { label: activeT.platforms.androidApk, iconName: "smartphone" };
    if (n.endsWith(".aab")) return { label: activeT.platforms.androidAab, iconName: "smartphone" };
    if (n.endsWith(".dmg")) return { label: activeT.platforms.macos, iconName: "desktop_mac" };
    if (n.endsWith(".installer.exe") || (n.endsWith(".exe") && !n.includes("zip")))
      return { label: activeT.platforms.windowsExe, iconName: "desktop_windows" };
    if (n.endsWith(".zip")) return { label: activeT.platforms.windowsZip, iconName: "desktop_windows" };
    if (n.endsWith(".deb")) return { label: activeT.platforms.linuxDeb, iconName: "terminal" };
    if (n.endsWith(".appimage")) return { label: activeT.platforms.linuxAppImage, iconName: "terminal" };
    return { label: activeT.platforms.linuxTar, iconName: "terminal" };
  }

  if (!isOpen) return null;

  const headerTag =
    !isNightlyView && primaryPlatform === "android" && androidRelease?.tag_name
      ? androidRelease.tag_name
      : currentRelease?.tag_name || "";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[101] transition-opacity cursor-pointer"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div
        className="relative z-[102] w-full max-w-2xl lg:max-w-3xl rounded-[32px] bg-m3-container text-[var(--on-surface)] border border-[var(--outline-variant)]/30 p-6 sm:p-8 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hilal-download-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-5 border-b border-[var(--outline-variant)]/20 shrink-0">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
                isNightlyView
                  ? "bg-[var(--tertiary-container)] text-[var(--on-tertiary-container)]"
                  : "bg-[var(--primary-container)] text-[var(--primary)]"
              }`}
            >
              <i className="text-2xl">{isNightlyView ? "science" : "cloud_download"}</i>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3
                  id="hilal-download-modal-title"
                  className="text-lg sm:text-xl font-bold tracking-tight text-[var(--on-surface)] m-0 leading-tight"
                >
                  {downloadedAsset
                    ? activeT.downloadStarted
                    : isNightlyView
                      ? activeT.nightlyHeadline
                      : activeT.headline}
                </h3>
                {!downloadedAsset && !isNightlyView && headerTag && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] text-xs font-semibold">
                    <span>{activeT.stableBadge}</span>
                    <span className="opacity-50">•</span>
                    <span className="font-mono">{headerTag}</span>
                  </span>
                )}
                {!downloadedAsset && isNightlyView && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[var(--tertiary-container)] text-[var(--on-tertiary-container)] text-xs font-mono font-semibold">
                    nightly
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[var(--on-surface-variant)] m-0 mt-1">
                {downloadedAsset
                  ? activeT.downloadDesc
                  : isNightlyView
                    ? activeT.nightlySupportingText
                    : activeT.supportingText}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] hover:bg-[var(--on-surface)]/10 transition-colors cursor-pointer border-0 bg-transparent shrink-0 ml-2"
            onClick={onClose}
            aria-label={activeT.closeBtn}
          >
            <i className="text-2xl">close</i>
          </button>
        </div>

        {/* Modal Body */}
        <div className="pt-5 overflow-y-auto pr-1">
          {downloadedAsset ? (
            <div className="text-center py-8 px-4 space-y-5">
              <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                <i className="text-4xl text-emerald-500">check_circle</i>
              </div>
              <div>
                <h4 className="text-xl font-bold text-[var(--on-surface)] m-0">
                  {activeT.downloadStarted}
                </h4>
                <p className="text-sm text-[var(--on-surface-variant)] mt-1.5 max-w-md mx-auto">
                  {activeT.downloadDesc}
                </p>
              </div>
              <div className="flex justify-center">
                <div className="px-4 py-2 rounded-full bg-m3-container-high border border-[var(--outline-variant)]/30 text-xs sm:text-sm font-mono text-[var(--on-surface)] flex items-center gap-2 shadow-xs">
                  <i className="text-base text-[var(--primary)]">inventory_2</i>
                  <span className="font-semibold">{downloadedAsset.name}</span>
                  <span className="text-[var(--on-surface-variant)]">•</span>
                  <span>{formatBytes(downloadedAsset.size)}</span>
                </div>
              </div>
              {downloadedAsset.name.toLowerCase().endsWith(".dmg") && (
                <div className="mx-auto max-w-lg text-left rounded-2xl bg-m3-container-high border border-[var(--outline-variant)]/30 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--on-surface)]">
                    <i className="text-lg text-[var(--primary)]">info</i>
                    <span>{activeT.macTitle}</span>
                  </div>
                  <p className="text-xs text-[var(--on-surface-variant)] m-0">{activeT.macHint}</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 min-w-0 overflow-x-auto whitespace-nowrap rounded-xl bg-m3-container-lowest px-3 py-2 text-xs font-mono text-[var(--on-surface)]">
                      {MAC_FIX_COMMAND}
                    </code>
                    <button
                      type="button"
                      className="shrink-0 h-9 px-4 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-semibold border-0 cursor-pointer"
                      onClick={() => {
                        navigator.clipboard?.writeText(MAC_FIX_COMMAND).then(
                          () => setCopied(true),
                          () => {}
                        );
                      }}
                    >
                      {copied ? activeT.copied : activeT.copy}
                    </button>
                  </div>
                </div>
              )}
              {downloadedAsset.name.toLowerCase().endsWith(".exe") && (
                <div className="mx-auto max-w-lg text-left rounded-2xl bg-m3-container-high border border-[var(--outline-variant)]/30 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--on-surface)]">
                    <i className="text-lg text-[var(--primary)]">info</i>
                    <span>{activeT.winTitle}</span>
                  </div>
                  <p className="text-xs text-[var(--on-surface-variant)] m-0">{activeT.winHint}</p>
                </div>
              )}
              <div className="pt-2 text-xs text-[var(--on-surface-variant)]">
                <span>{activeT.directLinkHint} </span>
                <a
                  href={downloadedAsset.browser_download_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={downloadedAsset.name}
                  className="text-[var(--primary)] font-semibold underline underline-offset-2 hover:opacity-80"
                >
                  {activeT.directDownload}
                </a>
              </div>
              <div className="pt-4 flex justify-center gap-3">
                <button
                  type="button"
                  className="h-11 px-6 rounded-full bg-[var(--primary)] text-[var(--on-primary)] gap-2 cursor-pointer font-semibold text-xs flex items-center border-0 shadow-sm hover:shadow transition-all"
                  onClick={() => handleDownload(downloadedAsset)}
                >
                  <i className="text-base">download</i>
                  <span>{activeT.redownloadBtn}</span>
                </button>
                <button
                  type="button"
                  className="h-11 px-6 rounded-full text-[var(--on-surface)] hover:bg-[var(--on-surface)]/8 cursor-pointer font-semibold text-xs border-0 bg-transparent transition-colors"
                  onClick={onClose}
                >
                  <span>{activeT.closeBtn}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {isNightlyView && (
                <div className="rounded-2xl bg-[var(--tertiary-container)]/45 border border-[var(--outline-variant)]/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  <div className="flex items-start gap-3 text-left">
                    <i className="text-xl text-[var(--on-tertiary-container)] mt-0.5 shrink-0">
                      warning
                    </i>
                    <div className="space-y-0.5">
                      <div className="text-xs sm:text-sm font-bold text-[var(--on-surface)]">
                        {activeT.nightlyWarningTitle}
                      </div>
                      <p className="text-xs text-[var(--on-surface-variant)] m-0 leading-relaxed">
                        {activeT.nightlyWarningBody}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setChannel("stable")}
                    className="shrink-0 h-9 px-4 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer border-0 shadow-xs hover:opacity-95 transition-opacity"
                  >
                    <i className="text-base">verified</i>
                    <span>
                      {activeT.backToStable}
                      {release?.tag_name ? ` (${release.tag_name})` : ""}
                    </span>
                  </button>
                </div>
              )}

              {/* Package list */}
              <div className="space-y-3 max-h-[52vh] overflow-y-auto pr-1 py-1">
                {labeledAssets.map(({ asset, versionTag }) => {
                  const info = getPlatformInfo(asset.name);
                  const isRecommended = asset.id === firstRecommendedId;
                  const showAssetTag =
                    !isNightlyView && versionTag && versionTag !== release?.tag_name;

                  return (
                    <div
                      key={asset.id}
                      onClick={() => handleDownload(asset)}
                      className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition-all shadow-xs group ${
                        isRecommended
                          ? "bg-m3-container-low border-[var(--primary)]/55 hover:border-[var(--primary)]"
                          : "bg-m3-container-lowest border-[var(--outline-variant)]/30 hover:border-[var(--primary)] hover:bg-[var(--primary-container)]/8"
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs ${
                            isNightlyView
                              ? "bg-[var(--secondary-container)] text-[var(--on-secondary-container)]"
                              : "bg-[var(--primary-container)] text-[var(--primary)]"
                          }`}
                        >
                          <i className="text-2xl">{info.iconName}</i>
                        </div>
                        <div className="min-w-0 flex-1 text-left">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm sm:text-base font-bold text-[var(--on-surface)]">
                              {info.label}
                            </span>
                            {isRecommended && (
                              <span className="px-2.5 py-0.5 rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] text-[11px] font-semibold">
                                {activeT.recommendedBadge}
                              </span>
                            )}
                            {showAssetTag && (
                              <span className="px-2 py-0.5 rounded-full bg-m3-container-high text-[11px] font-mono text-[var(--on-surface-variant)] font-medium">
                                {versionTag}
                              </span>
                            )}
                            <span className="px-2.5 py-0.5 rounded-full bg-m3-container-high text-[11px] font-mono tabular-nums text-[var(--on-surface-variant)] font-medium">
                              {formatBytes(asset.size)}
                              {typeof asset.download_count === "number" && asset.download_count > 0
                                ? ` • ${new Intl.NumberFormat(lang === "tr" ? "tr-TR" : "en-US").format(asset.download_count)}`
                                : ""}
                            </span>
                          </div>
                          <div className="text-xs font-mono text-[var(--on-surface-variant)] truncate mt-1">
                            {asset.name}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-end shrink-0 sm:pl-2">
                        <button
                          type="button"
                          className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-semibold text-xs transition-all cursor-pointer border-0 ${
                            isNightlyView
                              ? "bg-m3-container-high text-[var(--on-surface)] hover:bg-[var(--secondary-container)] hover:text-[var(--on-secondary-container)]"
                              : "bg-[var(--primary)] text-[var(--on-primary)] shadow-sm group-hover:shadow group-hover:scale-[1.02] active:scale-95"
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownload(asset);
                          }}
                        >
                          <i className="text-lg">download</i>
                          <span>
                            {isNightlyView ? activeT.nightlyDownloadBtn : activeT.downloadBtn}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer: quiet Nightly opt-in + GitHub Releases link */}
              <div className="pt-3 border-t border-[var(--outline-variant)]/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                {!isNightlyView && nightlyRelease ? (
                  <div className="flex items-center gap-2 text-[var(--on-surface-variant)]">
                    <span>{activeT.wantNightly}</span>
                    <button
                      type="button"
                      onClick={() => setChannel("nightly")}
                      className="h-8 px-3 rounded-full text-xs font-semibold text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] hover:bg-m3-container-high transition-colors cursor-pointer border-0 bg-transparent inline-flex items-center gap-1"
                    >
                      <i className="text-sm">science</i>
                      <span>{activeT.nightlyCta}</span>
                    </button>
                  </div>
                ) : (
                  <div />
                )}

                <a
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-full text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-container)]/25 transition-colors cursor-pointer no-underline border-0 bg-transparent"
                  href={
                    currentRelease?.html_url || "https://github.com/VastSea0/hilal-browser/releases"
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{activeT.viewAllOnGh}</span>
                  <i className="text-base">open_in_new</i>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
