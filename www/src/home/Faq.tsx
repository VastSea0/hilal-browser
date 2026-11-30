import { useI18n } from "../i18n";
import { Icon } from "../ui/Icon";

export function Faq() {
  const { t } = useI18n();
  return (
    <section className="py-16 sm:py-24" aria-labelledby="faq-title">
      <div className="page grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <h2 id="faq-title" className="self-start text-display-md font-[620] lg:sticky lg:top-24">
          {t.faq.title}
        </h2>
        <div className="seglist">
          {t.faq.items.map(item => (
            <details key={item.q} className="group !bg-surface-container open:!bg-surface-high">
              <summary className="state flex min-h-16 list-none items-center gap-4 rounded-[inherit] px-5 py-4 text-title-md font-medium text-on-surface [&::-webkit-details-marker]:hidden">
                <span className="flex-1">{item.q}</span>
                <Icon
                  name="keyboard_arrow_down"
                  size={24}
                  className="shrink-0 text-on-surface-variant transition-transform duration-300 group-open:rotate-180"
                />
              </summary>
              <p className="max-w-[65ch] px-5 pb-5 text-body-lg text-on-surface-variant">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
