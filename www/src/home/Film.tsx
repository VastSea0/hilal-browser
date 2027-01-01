import { useRef, useState } from "react";
import { useI18n } from "../i18n";
import { Icon } from "../ui/Icon";
import { Shape } from "../ui/Shape";

// The launch film, "Meet Hilal" (public/media). Nothing is downloaded until the
// visitor presses play.
export function Film() {
  const { t } = useI18n();
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const play = () => {
    setPlaying(true);
    video.current?.play().catch(() => {});
  };

  return (
    <section id="film" className="pt-20 sm:pt-28" aria-labelledby="film-title">
      <div className="page">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="film-title" className="text-display-md font-[620]">
            {t.film.title}
          </h2>
          <p className="max-w-md text-body-lg text-on-surface-variant">{t.film.body}</p>
        </div>
        <div className="relative overflow-hidden rounded-[32px] bg-black sm:rounded-[44px]">
          <video
            ref={video}
            className="block aspect-video w-full"
            src="/media/hilal-browser-promo.mp4"
            poster="/media/hilal-browser-promo.jpg"
            controls={playing}
            playsInline
            preload="none"
            aria-label={t.film.title}
          />
          {!playing && (
            <button type="button" onClick={play} className="group absolute inset-0 grid place-items-center" aria-label={t.film.play}>
              <span className="relative grid h-24 w-24 place-items-center transition-transform duration-300 group-hover:scale-110 group-active:scale-95 sm:h-32 sm:w-32">
                <Shape name="soft-burst" spin="forward" className="absolute inset-0 h-full w-full text-primary drop-shadow-[0_12px_24px_rgb(0_0_0/0.35)]" />
                <Icon name="play_arrow-fill" size={48} className="relative ms-1 text-on-primary" />
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
