import { useState } from "react";
import { useI18n } from "../i18n";
import { Link } from "../lib/router";
import { Icon } from "../ui/Icon";
import { Shape, type ShapeName } from "../ui/Shape";

type Level = "balanced" | "strict" | "maximum";

const LEVELS: { id: Level; shape: ShapeName }[] = [
  { id: "balanced", shape: "circle" },
  { id: "strict", shape: "cookie9" },
  { id: "maximum", shape: "soft-burst" },
];

// The three privacy levels as docs/PRIVACY_LEVELS.md describes them.
export function Privacy() {
  const { t } = useI18n();
  const p = t.privacy;
  const [level, setLevel] = useState<Level>("balanced");
  const current = p.levels[level];
  const shape = LEVELS.find(l => l.id === level)!.shape;

  return (
    <section id="privacy" className="py-16 sm:py-24" aria-labelledby="privacy-title">
      <div className="page">
        <div className="max-w-3xl space-y-5">
          <h2 id="privacy-title" className="text-display-md font-[620]">
            {p.title}
          </h2>
          <p className="text-lead text-on-surface-variant">{p.lead}</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="rounded-[32px] bg-surface-container p-4 sm:p-6">
            <div className="cgroup cgroup-m w-full" role="tablist" aria-label={p.title}>
              {LEVELS.map(l => (
                <button
                  key={l.id}
                  type="button"
                  role="tab"
                  id={`privacy-tab-${l.id}`}
                  aria-selected={level === l.id}
                  aria-controls="privacy-panel"
                  className="state"
                  onClick={() => setLevel(l.id)}
                >
                  {level === l.id && <Icon name="check" />}
                  {p.levels[l.id].name}
                </button>
              ))}
            </div>

            <div id="privacy-panel" role="tabpanel" aria-labelledby={`privacy-tab-${level}`} className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-[auto_minmax(0,1fr)]">
              <span className="relative hidden h-24 w-24 place-items-center sm:grid">
                <Shape name={shape} className="absolute inset-0 h-full w-full text-primary-container" />
                <Icon name="shield" size={40} className="relative text-on-primary-container" />
              </span>
              <div className="space-y-4">
                <p className="text-title-md font-medium text-on-surface">{current.note}</p>
                <ul className="seglist">
                  {current.items.map(item => (
                    <li key={item} className="flex items-center gap-3 px-4 py-3 text-body-lg text-on-surface">
                      <Icon name="check" size={20} className="shrink-0 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
                {current.breaks && (
                  <div className="flex gap-3 rounded-[20px] bg-tertiary-container p-4 text-on-tertiary-container">
                    <Icon name="warning" size={20} className="mt-0.5 shrink-0" />
                    <p className="text-body-md">
                      <strong className="font-semibold">{p.mayBreak}: </strong>
                      {current.breaks}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex-1 rounded-[32px] bg-surface-container-low p-6 ring-1 ring-outline-variant/70 sm:p-8">
              <h3 className="text-title-lg font-semibold">{p.notClaimsTitle}</h3>
              <ul className="mt-5 space-y-4">
                {p.notClaims.map(claim => (
                  <li key={claim} className="flex gap-3 text-body-lg text-on-surface-variant">
                    <Icon name="block" size={20} className="mt-0.5 shrink-0 text-on-surface-variant" />
                    {claim}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[32px] bg-secondary-container p-6 text-on-secondary-container sm:p-8">
              <p className="text-body-lg">{p.androidNote}</p>
              <Link to="/privacy" className="mt-4 inline-flex items-center gap-1.5 font-semibold underline underline-offset-4">
                {p.policyLink}
                <Icon name="arrow_forward" size={18} className="rtl:-scale-x-100" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
