import type { CSSProperties, ReactNode } from "react";
import { useI18n } from "../i18n";
import { Icon } from "../ui/Icon";
import { recolor, type Boost } from "./boost";

const COLORS = {
  page: "#ffffff",
  text: "#26282b",
  faint: "#5f646b",
  link: "#b3261e",
  box: "#f1f2f4",
  line: "#d9dce0",
  button: "#d6453d",
  onButton: "#ffffff",
};

// A page of a made-up news site that wears a Boost. In the browser every
// element can be zapped, here the ones that sites are full of.
export function SamplePage({ boost, picking, onZap }: { boost: Boost; picking: boolean; onZap: (part: string) => void }) {
  const { t } = useI18n();
  const page = t.boosts.page;

  const colors = Object.entries(COLORS).map(([name, color]) => [`--${name}`, recolor(color, boost)]);
  const style = {
    ...Object.fromEntries(colors),
    fontFamily: boost.font || "system-ui, sans-serif",
    fontSize: `${15 * boost.size}px`,
    textTransform: boost.textCase,
  } as CSSProperties;
  const headings = { fontFamily: boost.font || "Georgia, serif" };

  const part = (name: string, className: string, content: ReactNode) => {
    if (boost.zapped.includes(name)) return null;
    if (!picking) return <div className={className}>{content}</div>;
    return (
      <button
        type="button"
        onClick={() => onZap(name)}
        style={{ textTransform: "inherit" }}
        className={`cursor-crosshair rounded-[4px] text-start outline-2 outline-dashed outline-primary hover:bg-primary/15 ${className}`}
      >
        {content}
      </button>
    );
  };

  return (
    <article
      className="relative flex min-w-0 flex-col overflow-hidden rounded-[14px] bg-(--page) leading-relaxed text-(--text) shadow-(--hilal-page-shadow) transition-colors duration-300 lg:h-[44rem] lg:overflow-y-auto lg:[scrollbar-width:thin]"
      style={style}
    >
      {part(
        "nav",
        "flex w-full flex-wrap items-baseline gap-x-5 -outline-offset-2 gap-y-1 border-b border-(--line) px-5 py-3 sm:px-8",
        <>
          <strong className="me-auto text-[1.35em] text-(--link)" style={headings}>
            {page.name}
          </strong>
          {page.sections.map(section => (
            <span key={section}>{section}</span>
          ))}
        </>
      )}

      <div className="grid gap-x-8 px-5 py-6 sm:grid-cols-[minmax(0,1fr)_12.5rem] sm:px-8">
        <div className="space-y-4">
          <h3 className="text-[2em] leading-tight font-bold" style={headings}>
            {page.title}
          </h3>
          <figure className="space-y-2">
            <img src="/media/crescent-horizon.webp" width={480} height={360} alt="" className="block aspect-[2/1] w-full rounded-[6px] object-cover" />
            <figcaption className="text-[0.85em] text-(--faint)">{page.caption}</figcaption>
          </figure>
          {page.paragraphs.map(text => (
            <p key={text}>
              {/* [[Links]] are the odd parts. */}
              {text.split(/\[\[|\]\]/).map((piece, i) =>
                i % 2 ? (
                  <span key={i} className="text-(--link) underline underline-offset-2">
                    {piece}
                  </span>
                ) : (
                  piece
                )
              )}
            </p>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-6 sm:mt-0">
          {part(
            ".newsletter",
            "w-full rounded-[6px] bg-(--box) p-4 text-[0.93em] outline-offset-4",
            <>
              <strong className="block">{page.newsletter.title}</strong>
              <span className="mt-1 block">{page.newsletter.body}</span>
              <span className="mt-3 block rounded-[4px] bg-(--button) px-3 py-1.5 text-center font-semibold text-(--onButton)">
                {page.newsletter.button}
              </span>
            </>
          )}
          {part(
            ".most-read",
            "w-full text-[0.93em] outline-offset-4",
            <>
              <strong className="block border-b-2 border-(--button) pb-1">{page.mostRead.title}</strong>
              {page.mostRead.items.map(item => (
                <span key={item} className="block border-b border-(--line) py-2">
                  {item}
                </span>
              ))}
            </>
          )}
        </div>
      </div>

      {part(
        ".cookie-notice",
        "sticky bottom-0 mt-auto -outline-offset-2 flex w-full flex-wrap items-center gap-3 border-t border-(--line) bg-(--box) px-5 py-3 text-[0.93em] sm:px-8",
        <>
          <Icon name="info" size={20} className="shrink-0 text-(--faint)" />
          <span className="min-w-[12em] flex-1">{page.cookies.text}</span>
          <span className="rounded-[4px] bg-(--button) px-4 py-1.5 font-semibold text-(--onButton)">{page.cookies.button}</span>
        </>
      )}
    </article>
  );
}
