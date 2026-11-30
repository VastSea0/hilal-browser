import { useEffect, useRef, useState } from "react";
import { LANGUAGES, useI18n, type Lang } from "../i18n";
import { useAppearance } from "../lib/appearance";
import { REPO_URL } from "../lib/releases";
import { Link, useRoute } from "../lib/router";
import { CrescentMark, GithubMark, Icon } from "../ui/Icon";
import { Shape } from "../ui/Shape";

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <Shape name="cookie9" className="absolute inset-0 h-full w-full text-primary-container" />
      <CrescentMark size={size * 0.5} className="relative text-on-primary-container" />
    </span>
  );
}

function LanguageMenu() {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        className="state inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-label-lg font-medium text-on-surface-variant transition-[border-radius] active:rounded-lg"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t.nav.language}
        onClick={() => setOpen(o => !o)}
      >
        <Icon name="translate" size={20} />
        <span className="uppercase">{lang}</span>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute end-0 top-12 z-50 min-w-44 rounded-lg bg-surface-container py-2 shadow-[0_8px_24px_-6px_rgb(0_0_0/0.35)]"
        >
          {(Object.keys(LANGUAGES) as Lang[]).map(code => (
            <button
              key={code}
              type="button"
              role="menuitemradio"
              aria-checked={code === lang}
              lang={code}
              className="state flex h-12 w-full items-center gap-3 px-4 text-start text-body-lg text-on-surface"
              onClick={() => {
                setLang(code);
                setOpen(false);
              }}
            >
              <span className="w-5 text-primary">{code === lang && <Icon name="check" size={20} />}</span>
              {LANGUAGES[code].messages.langName}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ThemeButton() {
  const { theme, toggleTheme } = useAppearance();
  const { t } = useI18n();
  const label = theme === "dark" ? t.nav.lightTheme : t.nav.darkTheme;
  return (
    <button type="button" className="icon-btn state" onClick={toggleTheme} aria-label={label} title={label}>
      <Icon name={theme === "dark" ? "light_mode" : "dark_mode"} />
    </button>
  );
}

export function TopBar() {
  const { t } = useI18n();
  const route = useRoute();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [route]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const links: { to: string; label: string; active: boolean }[] = [
    { to: "/#features", label: t.nav.features, active: false },
    { to: "/#android", label: t.nav.android, active: false },
    { to: "/docs", label: t.nav.docs, active: route.name === "docs" },
    { to: "/changelog", label: t.nav.changelog, active: route.name === "changelog" },
  ];

  return (
    <>
      <a
        href="#main"
        className="fixed start-4 top-3 z-[60] -translate-y-20 rounded-full bg-primary px-4 py-2 text-label-lg text-on-primary focus:translate-y-0"
      >
        {t.nav.skip}
      </a>
      <header
        className={`sticky top-0 z-40 transition-colors duration-300 ${scrolled || menuOpen ? "bg-surface-container" : "bg-surface"}`}
      >
        <div className="page flex h-16 items-center gap-2">
          <Link to="/" className="me-2 flex items-center gap-2.5 rounded-full pe-2" aria-label={t.nav.home}>
            <Logo size={40} />
            <span className="expressive text-title-lg font-semibold tracking-tight text-on-surface">Hilal</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label={t.nav.menu}>
            {links.map(link => (
              <Link
                key={link.to}
                to={link.to}
                aria-current={link.active ? "page" : undefined}
                className={`state inline-flex h-10 items-center rounded-full px-4 text-label-lg font-medium transition-colors ${
                  link.active ? "bg-secondary-container text-on-secondary-container" : "text-on-surface-variant"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ms-auto flex items-center gap-1">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="icon-btn state hidden sm:inline-grid"
              aria-label={`${t.nav.github} (${t.common.newTab})`}
              title={t.nav.github}
            >
              <GithubMark size={20} />
            </a>
            <div className="hidden sm:block">
              <LanguageMenu />
            </div>
            <ThemeButton />
            <Link to="/download" className="btn btn-filled state ms-1 hidden sm:inline-flex">
              <Icon name="download" />
              {t.nav.download}
            </Link>
            <button
              type="button"
              className="icon-btn state md:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t.nav.closeMenu : t.nav.menu}
              onClick={() => setMenuOpen(o => !o)}
            >
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-surface-container md:hidden">
          <nav className="page flex flex-col gap-1 py-6" aria-label={t.nav.menu}>
            {[...links, { to: "/download", label: t.nav.download, active: route.name === "download" }].map(link => (
              <Link
                key={link.to}
                to={link.to}
                className="state expressive flex h-16 items-center rounded-xl px-5 text-headline-sm font-medium text-on-surface"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="state expressive flex h-16 items-center gap-3 rounded-xl px-5 text-headline-sm font-medium text-on-surface"
            >
              {t.nav.github}
              <Icon name="arrow_outward" size={24} className="text-on-surface-variant" />
            </a>
            <div className="mt-6 flex items-center gap-2 px-2">
              <LanguageMenu />
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
