import type { ReactNode } from "react";
import { useI18n } from "../i18n";
import { useAppearance } from "../lib/appearance";
import { DISCORD_URL, REDDIT_URL, REPO_URL } from "../lib/releases";
import { Link } from "../lib/router";
import { ACCENTS, type AccentName } from "../lib/theme";
import { Icon } from "../ui/Icon";
import { Shape } from "../ui/Shape";
import { Logo } from "./TopBar";

const BLOB = `${REPO_URL}/blob/main`;

export function AccentPicker({ size = 36 }: { size?: number }) {
  const { accent, setAccent, hilal, followHilal } = useAppearance();
  const { t } = useI18n();
  const inHilal = Boolean(hilal?.accent && followHilal);
  return (
    <div role="radiogroup" aria-label={t.footer.color} className="flex flex-wrap gap-1.5">
      {(Object.keys(ACCENTS) as AccentName[]).map(name => {
        const selected = !inHilal && name === accent;
        return (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={name}
            title={name}
            onClick={() => setAccent(name)}
            className="relative grid place-items-center rounded-full"
            style={{ width: size, height: size }}
          >
            <Shape
              name={selected ? "cookie9" : "circle"}
              className="absolute inset-0 h-full w-full transition-transform duration-300"
              style={{ color: ACCENTS[name] }}
              stiffness={800}
              dampingRatio={0.6}
            />
            {selected && <Icon name="check" size={size * 0.5} className="relative text-black/80" />}
          </button>
        );
      })}
    </div>
  );
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 text-label-lg font-semibold text-on-surface" style={{ fontVariationSettings: "normal" }}>
        {title}
      </h2>
      <ul className="space-y-1">{children}</ul>
    </div>
  );
}

function FooterLink({ to, children, external }: { to: string; children: ReactNode; external?: boolean }) {
  const className = "inline-flex min-h-9 items-center text-body-md text-on-surface-variant hover:text-on-surface hover:underline underline-offset-4";
  return (
    <li>
      {external ? (
        <a href={to} target="_blank" rel="noreferrer" className={className}>
          {children}
        </a>
      ) : (
        <Link to={to} className={className}>
          {children}
        </Link>
      )}
    </li>
  );
}

export function Footer() {
  const { t } = useI18n();
  const { hilal, followHilal, setFollowHilal } = useAppearance();
  const f = t.footer;

  return (
    <footer className="mt-16 bg-surface-container">
      <div className="page grid grid-cols-1 gap-12 py-16 lg:grid-cols-[1.2fr_2fr]">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Logo size={48} />
            <span className="expressive text-headline-sm font-semibold">Hilal Browser</span>
          </div>
          <p className="max-w-xs text-body-lg text-on-surface-variant">{f.tagline}</p>
          <div className="space-y-3">
            <p className="text-label-lg font-medium text-on-surface">{f.color}</p>
            {hilal?.accent && (
              <button
                type="button"
                className="chip state"
                aria-pressed={followHilal}
                onClick={() => setFollowHilal(!followHilal)}
              >
                <span className="h-4 w-4 rounded-full" style={{ background: hilal.accent }} />
                {followHilal ? f.colorFromHilal : f.useHilalColor}
              </button>
            )}
            <AccentPicker />
          </div>
          <nav aria-label={f.social}>
            <FooterColumn title={f.social}>
              <FooterLink to="https://x.com/hilalbrowser" external>X</FooterLink>
              <FooterLink to="https://bsky.app/profile/hilalbrowser.bsky.social" external>Bluesky</FooterLink>
              <FooterLink to="https://mastodon.social/@marsstakiuzayliyimm" external>{f.maintainerMastodon}</FooterLink>
              <FooterLink to={REDDIT_URL} external>{f.reddit}</FooterLink>
              <FooterLink to="https://lemmy.world/c/hilalbrowser" external>Lemmy</FooterLink>
              <FooterLink to="https://www.producthunt.com/products/hilal-browser" external>Product Hunt</FooterLink>
            </FooterColumn>
          </nav>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <FooterColumn title={f.product}>
            <FooterLink to="/download">{f.download}</FooterLink>
            <FooterLink to="/switch">{t.migration.link}</FooterLink>
            <FooterLink to="/#android">{f.android}</FooterLink>
            <FooterLink to="/changelog">{f.changelog}</FooterLink>
            <FooterLink to="/download?channel=nightly">{f.nightly}</FooterLink>
          </FooterColumn>
          <FooterColumn title={f.project}>
            <FooterLink to={REPO_URL} external>
              {f.source}
            </FooterLink>
            <FooterLink to="/docs">{f.docs}</FooterLink>
            <FooterLink to={`${BLOB}/docs/ROADMAP.md`} external>
              {f.roadmap}
            </FooterLink>
            <FooterLink to={`${BLOB}/HUMAN.md`} external>
              {f.about}
            </FooterLink>
          </FooterColumn>
          <FooterColumn title={f.community}>
            <FooterLink to={DISCORD_URL} external>
              {f.discord}
            </FooterLink>
            <FooterLink to="/boosts">{f.boosts}</FooterLink>
            <FooterLink to="/report">{f.issues}</FooterLink>
            <FooterLink to={`${BLOB}/CONTRIBUTING.md`} external>
              {f.contribute}
            </FooterLink>
            <FooterLink to={`${BLOB}/docs/TRANSLATING.md`} external>
              {f.translate}
            </FooterLink>
          </FooterColumn>
          <FooterColumn title={f.legal}>
            <FooterLink to="/privacy">{f.privacy}</FooterLink>
            <FooterLink to={`${BLOB}/LICENSE`} external>
              {f.license}
            </FooterLink>
            <FooterLink to={`${BLOB}/THIRD_PARTY_NOTICES.md`} external>
              {f.notices}
            </FooterLink>
          </FooterColumn>
        </div>
      </div>
      <div className="page flex flex-col gap-2 border-t border-outline-variant/60 py-6 text-body-sm text-on-surface-variant sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} Hilal Browser. {f.madeBy}
        </p>
        <p>{f.notAffiliated}</p>
      </div>
    </footer>
  );
}
