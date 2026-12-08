import { useState } from "react";
import { useI18n } from "../i18n";
import { useAppearance } from "../lib/appearance";
import { useReleases, versionOf } from "../lib/releases";
import { Link } from "../lib/router";
import { Icon } from "../ui/Icon";
import type { IconName } from "../ui/icons";
import { Shape } from "../ui/Shape";
import { formatBytes, getRecommendedAsset } from "../utils/github";
import { AssetLink } from "./DownloadCta";

function Phone({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative rounded-[46px] bg-[#111216] p-[10px] shadow-[0_40px_70px_-30px_rgb(0_0_0/0.6)] ring-1 ring-black/30">
      <img src={src} alt={alt} width={540} height={1200} loading="lazy" decoding="async" className="block h-auto w-full rounded-[36px]" />
      <span aria-hidden="true" className="absolute start-1/2 top-[22px] h-[11px] w-[11px] -translate-x-1/2 rounded-full bg-black ring-1 ring-white/10 rtl:translate-x-1/2" />
    </div>
  );
}

export function Android() {
  const { t } = useI18n();
  const { theme } = useAppearance();
  const { android } = useReleases();
  const [index, setIndex] = useState(0);
  const items = t.android.items;
  const asset = android ? getRecommendedAsset(android.assets, "android") : null;
  const current = items[index];

  return (
    <section id="android" className="py-16 sm:py-24" aria-labelledby="android-title">
      <div className="page">
        <div className="relative overflow-hidden rounded-[32px] bg-surface-container-low px-5 py-12 sm:rounded-[48px] sm:px-12 sm:py-16">
          <Shape name="sunny" spin="reverse" className="pointer-events-none absolute -bottom-24 -end-24 h-96 w-96 text-primary-container opacity-60" />
          <div className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
            <div>
              <div className="max-w-xl space-y-5">
                <h2 id="android-title" className="text-display-md font-[620]">
                  {t.android.title}
                </h2>
                <p className="text-lead text-on-surface-variant">{t.android.lead}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                  {asset && android ? (
                    <AssetLink asset={asset} className="btn btn-filled btn-m state">
                      <Icon name="android" />
                      {t.android.download}
                    </AssetLink>
                  ) : (
                    <Link to="/download" className="btn btn-filled btn-m state">
                      <Icon name="android" />
                      {t.android.download}
                    </Link>
                  )}
                  {asset && android && (
                    <span className="font-mono text-[12.5px] text-on-surface-variant">
                      {t.android.version(versionOf(android.tag_name))} · {formatBytes(asset.size)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {t.android.highlights.map((badge) => (
                    <span
                      key={badge}
                      className="rounded-full bg-surface-container-high px-3.5 py-1.5 text-label-md font-medium text-on-surface"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-2 sm:grid-cols-2" role="tablist" aria-label={t.android.title}>
                {items.map((item, i) => {
                  const selected = i === index;
                  return (
                    <button
                      key={item.shot}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls="android-shot"
                      onClick={() => setIndex(i)}
                      className={`state flex items-start gap-3 rounded-[20px] p-4 text-start transition-[background-color,border-radius] duration-300 active:rounded-[12px] ${
                        selected ? "bg-secondary-container text-on-secondary-container" : "text-on-surface"
                      }`}
                    >
                      <Icon name={item.icon as IconName} size={24} className={`mt-0.5 shrink-0 ${selected ? "" : "text-primary"}`} />
                      <span className="space-y-1">
                        <span className="block text-title-md font-semibold">{item.title}</span>
                        <span className={`block text-body-md ${selected ? "" : "text-on-surface-variant"}`}>{item.body}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div id="android-shot" role="tabpanel" className="mx-auto w-[min(17rem,72vw)] lg:w-full">
              <div key={`${current.shot}-${theme}`} className="animate-[hilal-rise_var(--m3-spring-default-spatial-duration)_var(--m3-spring-default-spatial)]">
                <Phone src={`/screens/android-${theme}-${current.shot}.webp`} alt={t.android.shotAlt(current.title)} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
