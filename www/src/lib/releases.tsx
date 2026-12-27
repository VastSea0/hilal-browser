import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Release } from "./downloads";

const ReleasesContext = createContext<Release[] | null>(null);

export function ReleasesProvider({ children }: { children: ReactNode }) {
  const [releases, setReleases] = useState<Release[] | null>(null);
  useEffect(() => {
    fetch("/api/releases")
      .then(response => response.json())
      .then(data => setReleases(data.releases))
      .catch(() => setReleases([]));
  }, []);
  return <ReleasesContext.Provider value={releases}>{children}</ReleasesContext.Provider>;
}

/** Hilal's releases, newest first: null while they load, empty when that failed. */
export function useReleases(): Release[] | null {
  return useContext(ReleasesContext);
}
