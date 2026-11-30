import { useI18n } from "../i18n";
import { Link } from "../lib/router";
import { CrescentMark, Icon } from "../ui/Icon";
import { Shape } from "../ui/Shape";

export default function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="page grid grid-cols-1 min-h-[70dvh] items-center gap-12 py-16 md:grid-cols-[minmax(0,1fr)_auto]">
      <div className="max-w-xl space-y-5">
        <p className="font-mono text-label-lg text-primary">404</p>
        <h1 className="text-display-lg font-[640]">{t.notFound.title}</h1>
        <p className="text-lead text-on-surface-variant">{t.notFound.body}</p>
        <Link to="/" className="btn btn-filled btn-m state">
          <Icon name="home" />
          {t.notFound.home}
        </Link>
      </div>
      <div className="relative mx-auto grid h-64 w-64 place-items-center sm:h-80 sm:w-80" aria-hidden="true">
        <Shape name="very-sunny" spin="forward" className="absolute inset-0 h-full w-full text-primary-container" />
        <CrescentMark size={120} className="relative text-on-primary-container" />
      </div>
    </div>
  );
}
