import { useEffect, useState } from "react";

const REPO = "VastSea0/hilal-browser";

interface Status {
  hilal: string;
  mozilla: string;
  tag: string;
}

// Compares the Firefox ESR in the latest desktop release with Mozilla's
// latest ESR, so visitors can see for themselves how current Hilal is.
async function loadStatus(): Promise<Status | null> {
  const [releasesRes, mozillaRes] = await Promise.all([
    fetch("/releases.json"),
    fetch("https://product-details.mozilla.org/1.0/firefox_versions.json"),
  ]);
  if (!releasesRes.ok || !mozillaRes.ok) return null;
  const { releases = [] } = await releasesRes.json();
  const mozilla: string = (await mozillaRes.json()).FIREFOX_ESR || "";
  const release = releases.find(
    (r: { tag_name: string; prerelease?: boolean; draft?: boolean }) =>
      /^v\d/.test(r.tag_name) && !r.prerelease && !r.draft
  );
  if (!release || !mozilla) return null;
  const lockRes = await fetch(
    `https://raw.githubusercontent.com/${REPO}/${encodeURIComponent(release.tag_name)}/upstream.lock`
  );
  if (!lockRes.ok) return null;
  const hilal = /firefox_version\s*=\s*"([^"]+)"/.exec(await lockRes.text())?.[1];
  return hilal ? { hilal, mozilla, tag: release.tag_name } : null;
}

const strip = (v: string) => v.replace(/esr$/, "");

export default function EsrStatus({ lang }: { lang: string }) {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    loadStatus().then(setStatus, () => setStatus(null));
  }, []);

  if (!status) return null;
  const current = status.hilal === status.mozilla;
  const tr = lang === "tr";
  const text = current
    ? tr
      ? `Hilal ${status.tag}, Mozilla'nın en yeni güvenlik sürümünde: Firefox ESR ${strip(status.mozilla)}`
      : `Hilal ${status.tag} is on Mozilla's latest security release: Firefox ESR ${strip(status.mozilla)}`
    : tr
      ? `Hilal ${status.tag}: Firefox ESR ${strip(status.hilal)}. Mozilla ${strip(status.mozilla)} sürümünü yayımladı; Hilal güncellemesi hazırlanıyor.`
      : `Hilal ${status.tag}: Firefox ESR ${strip(status.hilal)}. Mozilla has released ${strip(status.mozilla)}; a Hilal update is on its way.`;

  return (
    <a
      href={`https://github.com/${REPO}/blob/main/upstream.lock`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-m3-container-lowest border border-[var(--outline-variant)]/30 text-xs font-semibold text-[var(--on-surface)] no-underline hover:bg-m3-container-high transition-colors"
    >
      <i className={`text-base ${current ? "text-emerald-500" : "text-amber-500"}`} aria-hidden="true">
        {current ? "verified_user" : "update"}
      </i>
      <span>{text}</span>
    </a>
  );
}
