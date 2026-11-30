import { useEffect, useState, type ReactNode } from "react";
import { GALLERY_BOOSTS } from "../data/boostGallery";
import { useI18n } from "../i18n";
import type { Messages } from "../i18n/en";
import { useAppearance } from "../lib/appearance";
import { fetchSharedBoost, type BoostChanges, type SharedBoost } from "../lib/boosts";
import { REPO_URL } from "../lib/releases";
import { Link } from "../lib/router";
import { GithubMark, Icon } from "../ui/Icon";
import { Shape } from "../ui/Shape";

const SUBMIT_URL = `${REPO_URL}/issues/new?template=boost-gallery.yml`;

function describe(changes: BoostChanges, s: Messages["boostGallery"]["changes"]) {
  const parts: string[] = [];
  if (changes.colors) parts.push(s.colors);
  if (changes.invert) parts.push(s.invert);
  if (changes.font) parts.push(changes.font);
  if (changes.size) parts.push(s.size(changes.size));
  if (changes.textCase) parts.push(s[changes.textCase]);
  if (changes.zapped) parts.push(s.zapped(changes.zapped));
  if (changes.focus) parts.push(s.focus);
  if (changes.css) parts.push(s.css);
  if (changes.nightOnly) parts.push(s.nightOnly);
  return parts;
}

function CardLink({ id, inHilal, children }: { id: string; inHilal: boolean; children: ReactNode }) {
  const className = "state flex h-full flex-col rounded-[28px] bg-surface-container p-2 text-on-surface";
  // Hilal offers the Boost when a share link opens and closes the tab that
  // opened it, so in Hilal the link gets its own tab and this page stays.
  return inHilal ? (
    <a href={`/boost/${id}`} target="_blank" className={className}>
      {children}
    </a>
  ) : (
    <Link to={`/boost/${id}`} className={className}>
      {children}
    </Link>
  );
}

function BoostCard({ boost, inHilal }: { boost: SharedBoost; inHilal: boolean }) {
  const { t } = useI18n();
  const changes = describe(boost.changes, t.boostGallery.changes);
  return (
    <CardLink id={boost.id} inHilal={inHilal}>
      <div className="aspect-[16/10] overflow-hidden rounded-[20px] bg-surface-high">
        {boost.preview ? (
          <img src={boost.preview} alt="" decoding="async" className="h-full w-full object-cover object-top" />
        ) : (
          <div className="grid h-full place-items-center">
            <span className="relative grid h-20 w-20 place-items-center">
              <Shape name="cookie9" className="absolute inset-0 h-full w-full text-primary-container" />
              <Icon name="bolt" size={32} className="relative text-on-primary-container" />
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 px-3 pt-4 pb-3">
        <p className="flex min-w-0 items-center gap-2 text-label-lg text-on-surface-variant">
          {boost.icon ? (
            <img src={boost.icon} alt="" width={16} height={16} className="h-4 w-4 shrink-0 rounded-[4px] object-contain" />
          ) : (
            <Icon name="language" size={16} className="shrink-0" />
          )}
          <span className="truncate">{boost.domain}</span>
        </p>
        <h2 dir="auto" className="line-clamp-2 text-title-lg font-semibold break-words">
          {boost.name}
        </h2>
        {boost.author && <p className="truncate text-body-md text-on-surface-variant">{t.boostShare.by(boost.author)}</p>}
        {changes.length > 0 && <p className="mt-auto pt-3 text-body-md text-on-surface-variant">{changes.join(" · ")}</p>}
      </div>
    </CardLink>
  );
}

function CardPlaceholder() {
  return (
    <div className="h-full rounded-[28px] bg-surface-container p-2">
      <div className="aspect-[16/10] rounded-[20px] bg-surface-high" />
      <div className="space-y-3 px-3 pt-5 pb-4">
        <div className="h-3.5 w-1/3 rounded-full bg-surface-high" />
        <div className="h-5 w-2/3 rounded-full bg-surface-high" />
      </div>
    </div>
  );
}

export default function BoostGalleryPage() {
  const { t } = useI18n();
  const { hilal } = useAppearance();
  const g = t.boostGallery;
  // A missing key is still loading; null means the Boost could not be read.
  const [boosts, setBoosts] = useState<Record<string, SharedBoost | null>>({});

  useEffect(() => {
    const controller = new AbortController();
    for (const id of GALLERY_BOOSTS) {
      fetchSharedBoost(id, controller.signal)
        .then(boost => setBoosts(current => ({ ...current, [id]: boost })))
        .catch(() => {
          if (!controller.signal.aborted) setBoosts(current => ({ ...current, [id]: null }));
        });
    }
    return () => controller.abort();
  }, []);

  const listed = GALLERY_BOOSTS.filter(id => boosts[id] !== null);
  const loading = listed.some(id => boosts[id] === undefined);

  return (
    <div className="page pt-10 pb-8 sm:pt-16">
      <div className="max-w-3xl space-y-5">
        <h1 className="text-display-lg font-[640]">{g.title}</h1>
        <p className="text-lead text-on-surface-variant">{g.lead}</p>
      </div>

      {listed.length > 0 ? (
        <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy={loading}>
          {listed.map(id => {
            const boost = boosts[id];
            return <li key={id}>{boost ? <BoostCard boost={boost} inHilal={Boolean(hilal)} /> : <CardPlaceholder />}</li>;
          })}
        </ul>
      ) : (
        <p className="mt-12 text-body-lg text-on-surface-variant">{g.empty}</p>
      )}

      <section
        aria-labelledby="add-boost"
        className="mt-16 grid grid-cols-1 gap-6 rounded-[32px] bg-surface-container p-6 sm:rounded-[44px] sm:p-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-end"
      >
        <div className="max-w-2xl space-y-3">
          <h2 id="add-boost" className="text-headline-md font-semibold">
            {g.addTitle}
          </h2>
          <p className="text-body-lg text-on-surface-variant">{g.addBody}</p>
        </div>
        <a
          href={SUBMIT_URL}
          target="_blank"
          rel="noreferrer"
          className="btn btn-filled btn-m state justify-self-start"
          aria-label={`${g.send} (${t.common.newTab})`}
        >
          <GithubMark />
          {g.send}
        </a>
      </section>
    </div>
  );
}
