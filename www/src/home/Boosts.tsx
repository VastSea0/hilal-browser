import { useI18n } from "../i18n";
import { Link } from "../lib/router";
import { Icon } from "../ui/Icon";
import { BoostsDemo } from "./BoostsDemo";

export function Boosts() {
  const { t } = useI18n();
  return (
    <section id="features" className="pt-24 pb-16 sm:pt-32 sm:pb-24" aria-labelledby="boosts-title">
      <div className="page">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
          <h2 id="boosts-title" className="max-w-[16ch] text-display-lg font-[640]">
            {t.boosts.title}
          </h2>
          <div className="space-y-5">
            <p className="text-lead text-on-surface-variant">{t.boosts.lead}</p>
            <Link to="/boosts" className="btn btn-tonal state">
              {t.boosts.gallery}
              <Icon name="arrow_forward" className="rtl:-scale-x-100" />
            </Link>
          </div>
        </div>
        <div className="mt-12 rounded-[32px] bg-surface-container-low p-2 ring-1 ring-outline-variant/60 sm:rounded-[44px] sm:p-3">
          <BoostsDemo />
        </div>
        <div className="mt-5 flex flex-col gap-2 px-2 text-body-md text-on-surface-variant sm:flex-row sm:items-start sm:justify-between">
          <p className="flex items-start gap-2">
            <Icon name="info" size={18} className="mt-px shrink-0" />
            {t.boosts.demoNote}
          </p>
          <p className="sm:max-w-md sm:text-end">{t.boosts.credit}</p>
        </div>
      </div>
    </section>
  );
}
