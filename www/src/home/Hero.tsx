import { useI18n } from "../i18n";
import { useEsrStatus } from "../lib/live";
import { REPO_URL } from "../lib/releases";
import { Link } from "../lib/router";
import { Icon } from "../ui/Icon";
import { Shape } from "../ui/Shape";
import { BrowserReplica, useActiveWorkspace } from "./BrowserReplica";
import { DownloadCta } from "./DownloadCta";
import { WORKSPACES } from "./workspaces";

export function EsrStatusLine({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const status = useEsrStatus();
  return (
    <a
      href={`${REPO_URL}/blob/main/upstream.lock`}
      target="_blank"
      rel="noreferrer"
      aria-live="polite"
      className={`group inline-flex max-w-full items-start gap-2.5 text-body-md text-on-surface-variant ${className}`}
    >
      <span
        className={`relative mt-0.5 grid h-5 w-5 shrink-0 place-items-center ${status && !status.current ? "text-tertiary" : "text-primary"}`}
      >
        <Shape name={status ? "cookie9" : "circle"} className="absolute inset-0 h-full w-full opacity-25" />
        <Icon name={status && !status.current ? "update" : "verified_user"} size={14} className="relative" />
      </span>
      <span className="group-hover:underline group-hover:underline-offset-4">
        {!status
          ? t.esr.checking
          : status.current
            ? t.esr.current(status.tag, status.mozilla)
            : t.esr.behind(status.tag, status.hilal, status.mozilla)}
      </span>
    </a>
  );
}

function WorkspaceToolbar() {
  const { t } = useI18n();
  const [active, select] = useActiveWorkspace();
  return (
    <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-surface-container p-2 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.35)]">
      <span className="hidden ps-3 pe-1 text-label-lg font-medium text-on-surface-variant sm:inline">{t.hero.workspaceLabel}</span>
      <div className="cgroup cgroup-m" role="group" aria-label={t.hero.workspaceLabel}>
        {WORKSPACES.map(ws => (
          <button
            key={ws.id}
            type="button"
            className="state"
            aria-pressed={ws.id === active}
            onClick={() => select(ws.id)}
          >
            <Icon name={ws.id === active ? ws.activeIcon : ws.icon} />
            <span className="hidden min-[420px]:inline">{t.workspaces[ws.id]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Hero() {
  const { t } = useI18n();
  const [active, select] = useActiveWorkspace();

  return (
    <section className="pt-10 sm:pt-16" aria-labelledby="hero-title">
      <div className="page">
        <h1 id="hero-title" className="max-w-[13ch] text-hero font-[640] text-on-surface">
          {t.hero.title}
        </h1>
        <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-10 lg:grid-cols-[minmax(0,34rem)_auto] lg:items-end lg:justify-between">
          <div className="space-y-6">
            <p className="text-lead text-on-surface-variant">{t.hero.lead}</p>
            <EsrStatusLine />
            <div>
              <Link to="/switch" className="link inline-flex min-h-11 items-center gap-1.5 font-semibold">
                {t.migration.link}
                <Icon name="arrow_forward" size={18} className="rtl:-scale-x-100" />
              </Link>
            </div>
          </div>
          <DownloadCta />
        </div>
      </div>

      <div className="page relative mt-14 sm:mt-20">
        <div className="relative overflow-hidden rounded-[32px] bg-primary-container p-3 transition-colors duration-500 sm:rounded-[48px] sm:p-8 lg:p-12">
          <Shape
            name="cookie12"
            spin="forward"
            className="pointer-events-none absolute -end-24 -top-28 h-80 w-80 text-primary opacity-[0.14] sm:h-[28rem] sm:w-[28rem]"
          />
          <Shape
            name="puffy"
            spin="reverse"
            className="pointer-events-none absolute -bottom-32 -start-24 h-80 w-80 text-primary opacity-[0.1] sm:h-[26rem] sm:w-[26rem]"
          />
          <div className="relative">
            <BrowserReplica active={active} onSelect={select} />
          </div>
        </div>
        <div className="relative z-10 -mt-8 flex flex-col items-center gap-3 px-2">
          <WorkspaceToolbar />
          <p className="max-w-md text-center text-body-md text-on-surface-variant">{t.hero.tryIt}</p>
        </div>
      </div>
    </section>
  );
}
