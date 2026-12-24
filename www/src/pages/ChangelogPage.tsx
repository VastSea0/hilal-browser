import { useState } from "react";
import androidChangelog from "../../../android/changelog.md?raw";
import desktopChangelog from "../../../changelog.md?raw";
import { useI18n } from "../i18n";
import { parseChangelog, type Version } from "../lib/changelog";
import { isAndroidRelease, isDesktopRelease, versionOf } from "../lib/downloads";
import { REPO_URL } from "../lib/links";
import { useReleases } from "../lib/releases";
import { Icon } from "../ui/Icon";
import type { IconName } from "../ui/icons";
import { renderInline } from "../ui/inline";
import { Shape } from "../ui/Shape";

type Product = "desktop" | "android";

const VERSIONS: Record<Product, Version[]> = {
  desktop: parseChangelog(desktopChangelog),
  android: parseChangelog(androidChangelog),
};

const ICONS: Record<string, IconName> = {
  Security: "verified_user",
  Added: "add_circle",
  Changed: "sync",
  Fixed: "check_circle",
  Removed: "close",
};

const TEXT = {
  en: {
    title: "Changelog",
    lead: "What changed in every version of Hilal.",
    desktop: "Desktop",
    android: "Android",
    next: "Next version",
    notReleased: "Not released yet",
    kinds: {} as Record<string, string>,
    onGithub: "On GitHub",
  },
  tr: {
    title: "Sürüm notları",
    lead: "Hilal'in her sürümünde neler değişti. Notlar İngilizcedir.",
    desktop: "Masaüstü",
    android: "Android",
    next: "Sıradaki sürüm",
    notReleased: "Henüz yayımlanmadı",
    kinds: {
      Security: "Güvenlik",
      Added: "Eklenenler",
      Changed: "Değişenler",
      Fixed: "Düzeltilenler",
      Removed: "Kaldırılanlar",
    } as Record<string, string>,
    onGithub: "GitHub'da",
  },
};

function VersionCard({ product, version }: { product: Product; version: Version }) {
  const { lang, formatDate } = useI18n();
  const s = TEXT[lang];
  const released = version.date !== undefined;
  const isRelease = product === "android" ? isAndroidRelease : isDesktopRelease;
  const release = useReleases()?.find(item => isRelease(item) && versionOf(item.tag_name) === version.version);
  const link = released ? release?.html_url : `${REPO_URL}/commits/main`;

  return (
    <section id={idOf(product, version)} className="relative scroll-mt-24 ps-12 sm:ps-16">
      <span className="absolute start-0 top-6 grid h-9 w-9 place-items-center sm:h-11 sm:w-11">
        <Shape
          name={released ? "cookie9" : "soft-burst"}
          className={`absolute inset-0 h-full w-full ${released ? "text-primary" : "text-tertiary-container"}`}
        />
        <Icon
          name={product === "android" ? "android" : "computer"}
          size={18}
          className={`relative ${released ? "text-on-primary" : "text-on-tertiary-container"}`}
        />
      </span>
      <article className="space-y-6 rounded-[28px] bg-surface-container p-6 sm:p-8">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-headline-md font-semibold">{released ? version.version : s.next}</h2>
            <p className="text-body-md text-on-surface-variant">
              {version.date ? <time dateTime={version.date}>{formatDate(version.date)}</time> : s.notReleased}
            </p>
          </div>
          {link && (
            <a href={link} target="_blank" rel="noreferrer" className="btn btn-outlined btn-xs state">
              {s.onGithub}
              <Icon name="open_in_new" />
            </a>
          )}
        </header>
        {version.changes.map(({ kind, items }) => (
          <div key={kind} className="space-y-3">
            <h3 className="flex items-center gap-2 text-title-md font-semibold">
              <Icon name={ICONS[kind]} size={20} className="text-primary" />
              {s.kinds[kind] ?? kind}
            </h3>
            <ul className="space-y-2.5">
              {items.map(item => (
                <li key={item} className="flex gap-3 text-body-lg text-on-surface-variant">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span className="min-w-0">{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </article>
    </section>
  );
}

/** The version's tag, so that /changelog#v0.5.0 leads to it. */
function idOf(product: Product, { version, date }: Version): string {
  return date ? `${product === "android" ? "android-" : ""}v${version}` : "next";
}

export default function ChangelogPage() {
  const { lang } = useI18n();
  const s = TEXT[lang];
  const [product, setProduct] = useState<Product>(() => (window.location.hash.startsWith("#android") ? "android" : "desktop"));

  return (
    <div className="page pt-10 pb-8 sm:pt-16">
      <div className="max-w-3xl space-y-5">
        <h1 className="text-display-lg font-[640]">{s.title}</h1>
        <p className="text-lead text-on-surface-variant">{s.lead}</p>
      </div>
      <div className="cgroup mt-10" role="radiogroup" aria-label={s.title}>
        {(["desktop", "android"] as const).map(id => (
          <button key={id} type="button" role="radio" aria-checked={product === id} className="state" onClick={() => setProduct(id)}>
            {s[id]}
          </button>
        ))}
      </div>
      <div className="relative mt-10 space-y-6 before:absolute before:start-[17px] before:top-8 before:bottom-8 before:w-0.5 before:rounded-full before:bg-outline-variant sm:before:start-[21px]">
        {VERSIONS[product].map(version => (
          <VersionCard key={version.version} product={product} version={version} />
        ))}
      </div>
    </div>
  );
}
