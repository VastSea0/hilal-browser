import { useI18n } from "../i18n";
import { ISSUES_URL } from "../lib/releases";
import { Link } from "../lib/router";
import { Icon } from "../ui/Icon";

const BROWSERS = [
  { id: "arc", name: "Arc" },
  { id: "zen", name: "Zen" },
  { id: "helium", name: "Helium" },
] as const;
const ARC_EXPORT = "https://resources.arc.net/hc/en-us/articles/25583851606039-How-Do-I-Export-My-Data-from-Arc";

export default function SwitchPage() {
  const { t } = useI18n();
  const guide = t.migration;

  return (
    <div className="page space-y-10 py-10 sm:space-y-14 sm:py-16">
      <header className="max-w-3xl space-y-5">
        <h1 className="text-display-lg font-[640]">{guide.title}</h1>
        <p className="text-lead text-on-surface-variant">{guide.lead}</p>
        <Link to="/download" className="btn btn-filled btn-m state">
          <Icon name="download" />
          {guide.download}
        </Link>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[12rem_minmax(0,1fr)]">
        <nav aria-label={guide.jump} className="flex flex-wrap gap-2 lg:sticky lg:top-24 lg:flex-col lg:items-start">
          {BROWSERS.map(({ id, name }) => (
            <a key={id} href={`#${id}`} className="btn btn-tonal state">{name}</a>
          ))}
        </nav>

        <div className="space-y-4">
          {BROWSERS.map(({ id, name }) => {
            const browser = guide[id];
            const steps = id === "arc" ? browser.steps : [...browser.steps, guide.htmlStep];
            return (
              <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 space-y-4 rounded-[28px] bg-surface-container-low p-5 sm:p-8">
                <h2 id={`${id}-title`} className="text-headline-md font-semibold">{name}</h2>
                <p className="text-body-lg text-on-surface-variant">{browser.intro}</p>
                <ol className="list-decimal space-y-2 ps-6 text-body-lg marker:font-semibold marker:text-primary">
                  {steps.map(step => <li key={step} className="ps-1">{step}</li>)}
                </ol>
                {id === "arc" ? (
                  <div className="space-y-2 rounded-[20px] bg-tertiary-container p-4 text-body-md text-on-tertiary-container">
                    <p>{guide.arc.backup}</p>
                    <a className="font-semibold underline underline-offset-4" href={ARC_EXPORT}>{guide.arc.source}</a>
                  </div>
                ) : (
                  <p className="text-body-md text-on-surface-variant">{guide.htmlScope}</p>
                )}
              </section>
            );
          })}

          <section className="space-y-3 rounded-[28px] bg-primary-container p-5 text-on-primary-container sm:p-8">
            <h2 className="text-title-lg font-semibold">{guide.feedbackTitle}</h2>
            <p className="text-body-lg">{guide.feedbackBody}</p>
            <a href={`${ISSUES_URL}/new/choose`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">
              {guide.feedback}
              <Icon name="open_in_new" size={18} />
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
