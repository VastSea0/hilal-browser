import { useEffect, useState } from "react";
import { useI18n } from "../i18n";
import { fetchSharedBoost, type SharedBoost } from "../lib/boosts";
import { Link } from "../lib/router";
import { Icon } from "../ui/Icon";
import { LoadingIndicator, Shape } from "../ui/Shape";

// Shown when a shared Boost link is opened outside Hilal. Inside Hilal the
// browser catches the link and offers the Boost itself.
export default function BoostSharePage({ id }: { id: string }) {
  const { t } = useI18n();
  const b = t.boostShare;
  const [boost, setBoost] = useState<SharedBoost | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setBoost(null);
    setFailed(false);
    fetchSharedBoost(id, controller.signal)
      .then(setBoost)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [id]);

  return (
    <div className="page-narrow py-12 sm:py-20">
      {failed ? (
        <div className="space-y-4 rounded-[32px] bg-surface-container p-8 sm:p-12">
          <h1 className="text-headline-lg font-semibold">{b.notFoundTitle}</h1>
          <p className="text-body-lg text-on-surface-variant">{b.notFoundBody}</p>
          <Link to="/" className="btn btn-tonal state">
            {t.notFound.home}
          </Link>
        </div>
      ) : !boost ? (
        <div className="grid h-72 place-items-center rounded-[32px] bg-surface-container">
          <LoadingIndicator label={t.common.loading} />
        </div>
      ) : (
        <article className="overflow-hidden rounded-[32px] bg-surface-container sm:rounded-[44px]">
          <div className="space-y-6 p-6 sm:p-10">
            <div className="flex items-center gap-4">
              <span className="relative grid h-16 w-16 shrink-0 place-items-center">
                <Shape name="cookie9" className="absolute inset-0 h-full w-full text-primary" />
                <Icon name="bolt" size={30} className="relative text-on-primary" />
              </span>
              <div className="min-w-0">
                <p className="text-label-lg font-medium text-primary">{b.eyebrow}</p>
                <h1 dir="auto" className="truncate text-headline-lg font-semibold">
                  {boost.name}
                </h1>
                <p className="text-body-lg text-on-surface-variant">
                  {b.forSite(boost.domain)}
                  {boost.author ? ` · ${b.by(boost.author)}` : ""}
                </p>
              </div>
            </div>
            {boost.preview && <img src={boost.preview} alt={b.previewAlt} className="w-full rounded-[20px] ring-1 ring-outline-variant" />}
            <p className="text-body-lg text-on-surface-variant">{b.body}</p>
            <div className="flex flex-wrap items-center gap-2">
              <Link to="/download" className="btn btn-filled btn-m state">
                <Icon name="download" />
                {b.getHilal}
              </Link>
              <Link to="/boosts" className="btn btn-text btn-m state">
                {b.gallery}
              </Link>
            </div>
          </div>
        </article>
      )}
    </div>
  );
}
