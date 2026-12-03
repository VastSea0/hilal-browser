import { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n";
import { Icon } from "../ui/Icon";

// Stills recorded from a real build (media/features/window), resized for the
// web into public/screens/real.
const SHOTS = [
  { file: "sidebar-layout", caption: "sidebar" },
  { file: "search-bar", caption: "searchBar" },
  { file: "boosts-menu", caption: "boostsMenu" },
  { file: "settings", caption: "settings" },
  { file: "sidebar-layout-dark", caption: "sidebarDark" },
  { file: "new-tab", caption: "newTab" },
  { file: "color-panel", caption: "colorPanel" },
  { file: "menu", caption: "menu" },
  { file: "horizontal-tabs", caption: "horizontal" },
  { file: "welcome", caption: "welcome" },
] as const;

export function Gallery() {
  const { t } = useI18n();
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) setIndex(items.indexOf(entry.target as HTMLElement));
        }
      },
      { root: el, threshold: 0.6 }
    );
    items.forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const go = (to: number) => {
    const item = track.current?.children[Math.max(0, Math.min(SHOTS.length - 1, to))] as HTMLElement | undefined;
    item?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
  };

  return (
    <section className="py-16 sm:py-24" aria-labelledby="gallery-title">
      <div className="page flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl space-y-4">
          <h2 id="gallery-title" className="text-display-md font-[620]">
            {t.gallery.title}
          </h2>
          <p className="text-lead text-on-surface-variant">{t.gallery.lead}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="icon-btn icon-btn-m icon-btn-tonal state" aria-label={t.gallery.previous} disabled={index === 0} onClick={() => go(index - 1)}>
            <Icon name="arrow_back" className="rtl:-scale-x-100" />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-m icon-btn-tonal state"
            aria-label={t.gallery.next}
            disabled={index === SHOTS.length - 1}
            onClick={() => go(index + 1)}
          >
            <Icon name="arrow_forward" className="rtl:-scale-x-100" />
          </button>
        </div>
      </div>
      <div
        ref={track}
        tabIndex={0}
        aria-label={t.gallery.title}
        className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-[max(1.25rem,calc((100vw_-_76rem)/2))] pb-4 [scrollbar-width:none] sm:px-[max(2rem,calc((100vw_-_76rem)/2))]"
      >
        {SHOTS.map((shot, i) => (
          <figure key={shot.file} className="w-[86%] shrink-0 snap-start scroll-ms-[max(1.25rem,calc((100vw_-_76rem)/2))] sm:w-[min(72%,58rem)] sm:scroll-ms-[max(2rem,calc((100vw_-_76rem)/2))]">
            <div className={`overflow-hidden rounded-[28px] bg-surface-high transition-opacity duration-500 ${i === index ? "" : "opacity-60"}`}>
              <img
                src={`/screens/real/${shot.file}-1600.webp`}
                srcSet={`/screens/real/${shot.file}-800.webp 800w, /screens/real/${shot.file}-1600.webp 1600w`}
                sizes="(min-width: 640px) 58rem, 86vw"
                width={1600}
                height={1000}
                loading="lazy"
                decoding="async"
                alt=""
                className="block h-auto w-full"
              />
            </div>
            <figcaption className="mt-3 max-w-xl px-1 text-body-lg text-on-surface-variant">{t.gallery.items[shot.caption]}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
