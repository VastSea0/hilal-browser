import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ACCENTS,
  applyAccent,
  applyTheme,
  saveAccent,
  saveTheme,
  storedAccent,
  storedTheme,
  syncThemeColor,
  systemTheme,
  type AccentName,
  type ThemeMode,
} from "./theme";

// Hilal Browser marks this site's root element with data-hilal-browser (its
// version) and data-hilal-accent (the browser's accent color). Only this site
// gets them; other sites cannot tell they run in Hilal.
export interface HilalBrowserInfo {
  version: string;
  accent: string | null;
}

function readHilal(): HilalBrowserInfo | null {
  const root = document.documentElement;
  const version = root.getAttribute("data-hilal-browser");
  if (version === null) return null;
  const accent = root.getAttribute("data-hilal-accent");
  return { version, accent: accent && /^#[0-9a-f]{6}$/i.test(accent) ? accent : null };
}

function useHilalBrowser(): HilalBrowserInfo | null {
  const [info, setInfo] = useState<HilalBrowserInfo | null>(readHilal);
  useEffect(() => {
    const observer = new MutationObserver(() => setInfo(readHilal()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-hilal-browser", "data-hilal-accent"],
    });
    return () => observer.disconnect();
  }, []);
  return info;
}

const STORAGE_COLOR_SOURCE = "hilal-color-source";

interface Appearance {
  theme: ThemeMode;
  toggleTheme: () => void;
  accent: AccentName;
  setAccent: (name: AccentName) => void;
  // Set when the page is open in Hilal Browser.
  hilal: HilalBrowserInfo | null;
  followHilal: boolean;
  setFollowHilal: (follow: boolean) => void;
}

const AppearanceContext = createContext<Appearance | null>(null);

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => storedTheme() ?? systemTheme());
  const [accent, setAccentState] = useState<AccentName>(storedAccent);
  const hilal = useHilalBrowser();
  const [followHilal, setFollowHilalState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_COLOR_SOURCE) !== "site";
    } catch {
      return true;
    }
  });

  // Follow the system theme until the visitor picks one.
  useEffect(() => {
    if (storedTheme()) return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (!storedTheme()) setThemeState(query.matches ? "dark" : "light");
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const hex = hilal?.accent && followHilal ? hilal.accent : ACCENTS[accent];

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    applyAccent(hex);
  }, [hex]);

  useEffect(() => {
    syncThemeColor(theme, hex);
  }, [theme, hex]);

  const toggleTheme = useCallback(() => {
    setThemeState(current => {
      const next = current === "dark" ? "light" : "dark";
      saveTheme(next);
      return next;
    });
  }, []);

  const setAccent = useCallback((name: AccentName) => {
    saveAccent(name);
    setAccentState(name);
    // Picking a color on the page is a choice of the site's own colors.
    setFollowHilalState(false);
    try {
      localStorage.setItem(STORAGE_COLOR_SOURCE, "site");
    } catch {}
  }, []);

  const setFollowHilal = useCallback((follow: boolean) => {
    setFollowHilalState(follow);
    try {
      localStorage.setItem(STORAGE_COLOR_SOURCE, follow ? "hilal" : "site");
    } catch {}
  }, []);

  const value = useMemo<Appearance>(
    () => ({ theme, toggleTheme, accent, setAccent, hilal, followHilal, setFollowHilal }),
    [theme, toggleTheme, accent, setAccent, hilal, followHilal, setFollowHilal]
  );

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance(): Appearance {
  const value = useContext(AppearanceContext);
  if (!value) throw new Error("useAppearance outside AppearanceProvider");
  return value;
}
