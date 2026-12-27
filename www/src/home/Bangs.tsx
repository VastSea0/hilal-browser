import { useState } from "react";
import { useI18n } from "../i18n";
import { Icon } from "../ui/Icon";
import { Shape } from "../ui/Shape";
import { resolve } from "./bangList";

const EXAMPLES = ["!w crescent", "!yt lofi", "!gh firefox", "!maps Kahramanmaraş", "!tr ay ışığı"];

export function Bangs() {
  const { t } = useI18n();
  const [value, setValue] = useState("!w crescent");
  const result = resolve(value);

  const open = () => {
    if (result.kind === "bang") window.open(result.url, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="overflow-x-clip py-16 sm:py-24" aria-labelledby="bangs-title">
      <div className="page grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div className="max-w-xl space-y-5">
          <h2 id="bangs-title" className="text-display-md font-[620]">
            {t.bangs.title}
          </h2>
          <p className="text-lead text-on-surface-variant">{t.bangs.lead}</p>
        </div>

        <div className="relative">
          <Shape name="clover8" spin="forward" className="pointer-events-none absolute -end-10 -top-14 hidden h-52 w-52 text-secondary-container opacity-70 sm:block" />
          <div className="relative rounded-[32px] bg-surface-container p-4 sm:p-6">
            <form
              onSubmit={event => {
                event.preventDefault();
                open();
              }}
              className="flex h-14 items-center gap-3 rounded-full bg-surface-high ps-5 pe-2 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-primary"
            >
              <Icon name="search" className="shrink-0 text-on-surface-variant" width={22} height={22} />
              <input
                value={value}
                onChange={event => setValue(event.target.value)}
                placeholder={t.bangs.placeholder}
                aria-label={t.bangs.placeholder}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent font-mono text-[15px] text-on-surface outline-none placeholder:text-on-surface-variant"
              />
              <button type="submit" className="icon-btn icon-btn-filled state" aria-label={t.bangs.enter} disabled={result.kind !== "bang"}>
                <Icon name="arrow_forward" className="rtl:-scale-x-100" />
              </button>
            </form>

            <div className="mt-2 min-h-[4.5rem] rounded-[20px] bg-surface-high p-2" aria-live="polite">
              {result.kind === "bang" && (
                <button type="button" onClick={open} className="state flex w-full items-center gap-3 rounded-[14px] p-2 text-start">
                  <span className="relative grid h-10 w-10 shrink-0 place-items-center">
                    <Shape name="cookie9" className="absolute inset-0 h-full w-full text-primary-container" />
                    <span className="relative text-title-md font-semibold text-on-primary-container">{result.site[0]}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-lg text-on-surface">
                      {result.query ? t.bangs.searchOn(result.site, result.query) : t.bangs.openSite(result.site)}
                    </span>
                    <span className="block truncate font-mono text-body-sm text-on-surface-variant">{result.url}</span>
                  </span>
                  <Icon name="arrow_outward" size={20} className="shrink-0 text-on-surface-variant rtl:-scale-x-100" />
                </button>
              )}
              {result.kind === "unknown" && <p className="p-3 text-body-md text-on-surface-variant">{t.bangs.unknown(result.bang)}</p>}
              {result.kind === "plain" && <p className="p-3 text-body-md text-on-surface-variant">{t.bangs.plain}</p>}
            </div>
            <p className="mt-3 px-2 text-body-sm text-on-surface-variant">{t.bangs.enter}</p>

            <div className="mt-5 flex flex-wrap gap-2" aria-label={t.bangs.examples} role="group">
              {EXAMPLES.map(example => (
                <button key={example} type="button" className="chip state font-mono !text-[13px]" aria-pressed={value === example} onClick={() => setValue(example)}>
                  {example}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
