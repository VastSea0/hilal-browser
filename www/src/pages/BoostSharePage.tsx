import { useEffect, useState } from "react";
import { useI18n } from "../i18n";
import { Link } from "../lib/router";
import { Icon } from "../ui/Icon";
import { LoadingIndicator, Shape } from "../ui/Shape";

interface SharedBoost {
  name: string | null;
  data: {
    shared: {
      name: string;
      domain: string;
      author?: string;
      preview?: string;
    };
  };
}

// Shown when a shared Boost link is opened outside Hilal. Inside Hilal the
// browser catches the link and offers the Boost itself.
export default function BoostSharePage({ id }: { id: string }) {
  const { t } = useI18n();
  const b = t.boostShare;
  const [boost, setBoost] = useState<SharedBoost | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/boosts/${encodeURIComponent(id)}`)
      .then(response => (response.ok ? response.json() : Promise.reject()))
      .then(data => {
        if (active) setBoost(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const shared = boost?.data.shared;
  const author = shared?.author || boost?.name;
  // Only images the Boost service stored itself.
  const preview = shared?.preview && /^(https:\/\/|data:image\/(png|jpeg|webp);)/.test(shared.preview) ? shared.preview : null;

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
      ) : !shared ? (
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
                <h1 className="truncate text-headline-lg font-semibold">{shared.name}</h1>
                <p className="text-body-lg text-on-surface-variant">
                  {b.forSite(shared.domain)}
                  {author ? ` · ${b.by(author)}` : ""}
                </p>
              </div>
            </div>
            {preview && <img src={preview} alt={b.previewAlt} className="w-full rounded-[20px] ring-1 ring-outline-variant" />}
            <p className="text-body-lg text-on-surface-variant">{b.body}</p>
            <Link to="/download" className="btn btn-filled btn-m state">
              <Icon name="download" />
              {b.getHilal}
            </Link>
          </div>
        </article>
      )}
    </div>
  );
}
