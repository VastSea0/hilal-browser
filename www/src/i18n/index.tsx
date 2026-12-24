import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { en, type Messages } from "./en";
import { tr } from "./tr";

// To add a language: copy en.ts, translate it, and list it here. Pages with
// their own texts (docs, bug reports, changelog, privacy policy) need them, too.
export const LANGUAGES = {
  en: { messages: en, locale: "en-US" },
  tr: { messages: tr, locale: "tr-TR" },
} as const;

export type Lang = keyof typeof LANGUAGES;

const STORAGE_LANG = "hilal-lang";

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && value in LANGUAGES;
}

// ?lang= in the address wins, then the visitor's earlier choice, then the
// browser's languages in order of preference.
export function detectLang(): Lang {
  if (typeof window === "undefined") return "en";
  const fromQuery = new URLSearchParams(window.location.search).get("lang");
  if (isLang(fromQuery)) return fromQuery;
  try {
    const saved = localStorage.getItem(STORAGE_LANG);
    if (isLang(saved)) return saved;
  } catch {}
  for (const tag of navigator.languages || [navigator.language]) {
    const base = tag?.toLowerCase().split("-")[0];
    if (isLang(base)) return base;
  }
  return "en";
}

interface I18n {
  lang: Lang;
  locale: string;
  t: Messages;
  setLang: (lang: Lang) => void;
  formatNumber: (n: number) => string;
  formatDate: (iso: string) => string;
  formatSize: (bytes: number) => string;
}

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<I18n>(() => {
    const { messages, locale } = LANGUAGES[lang];
    const numberFormat = new Intl.NumberFormat(locale);
    const dateFormat = new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric" });
    const sizeFormat = new Intl.NumberFormat(locale, { style: "unit", unit: "megabyte", maximumFractionDigits: 0 });
    return {
      lang,
      locale,
      t: messages,
      setLang: next => {
        try {
          localStorage.setItem(STORAGE_LANG, next);
        } catch {}
        const url = new URL(window.location.href);
        if (url.searchParams.has("lang")) {
          url.searchParams.delete("lang");
          window.history.replaceState(window.history.state, "", url);
        }
        setLangState(next);
      },
      formatNumber: n => numberFormat.format(n),
      formatDate: iso => dateFormat.format(new Date(iso)),
      formatSize: bytes => sizeFormat.format(bytes / 1024 ** 2),
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n outside I18nProvider");
  return value;
}
