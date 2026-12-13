import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from "react";

export type Route =
  | { name: "home" }
  | { name: "download"; channel: "stable" | "nightly" }
  | { name: "switch" }
  | { name: "changelog" }
  | { name: "docs"; section: string | null; sub: string | null }
  | { name: "privacy" }
  | { name: "report" }
  | { name: "boost"; id: string }
  | { name: "boosts" }
  | { name: "notfound" };

const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

function snapshot() {
  return window.location.pathname + window.location.search;
}

export function parseRoute(pathname: string, search: string): Route {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return { name: "home" };
  if (path === "/download") {
    return {
      name: "download",
      channel: new URLSearchParams(search).get("channel") === "nightly" ? "nightly" : "stable",
    };
  }
  if (path === "/changelog" || path === "/releases") return { name: "changelog" };
  if (path === "/switch") return { name: "switch" };
  if (path === "/privacy") return { name: "privacy" };
  if (path === "/report" || path === "/bug") return { name: "report" };
  if (path === "/boosts") return { name: "boosts" };
  if (path === "/mobile") return { name: "docs", section: "mobile", sub: null };
  const docs = /^\/docs(?:\/([\w-]+))?(?:\/([\w-]+))?$/.exec(path);
  if (docs) return { name: "docs", section: docs[1] ?? null, sub: docs[2] ?? null };
  const boost = /^\/boost\/([0-9A-Za-z-]{19})$/.exec(path);
  if (boost) return { name: "boost", id: boost[1] };
  return { name: "notfound" };
}

// The old site kept its pages in the hash (#docs/..., #changelog, #privacy).
// Links to them still work: they are moved to the matching path.
export function upgradeLegacyHash() {
  const { pathname, hash } = window.location;
  if (pathname !== "/" || !hash) return;
  let target: string | null = null;
  if (hash === "#docs") target = "/docs";
  else if (hash.startsWith("#docs/")) target = `/docs/${hash.slice(6)}`;
  else if (hash === "#mobile") target = "/docs/mobile";
  else if (hash === "#changelog") target = "/changelog";
  else if (/^#v\d/.test(hash)) target = `/changelog${hash}`;
  else if (hash === "#privacy") target = "/privacy";
  else if (hash === "#architecture") target = "/#source";
  if (target) window.history.replaceState(null, "", target);
}

export function useRoute(): Route {
  const location = useSyncExternalStore(subscribe, snapshot, snapshot);
  const queryAt = location.indexOf("?");
  return queryAt === -1
    ? parseRoute(location, "")
    : parseRoute(location.slice(0, queryAt), location.slice(queryAt));
}

export function navigate(to: string, { replace = false } = {}) {
  const url = new URL(to, window.location.href);
  if (url.origin !== window.location.origin) {
    window.location.href = to;
    return;
  }
  const samePage = url.pathname === window.location.pathname && url.search === window.location.search;
  if (replace) window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
  if (samePage && url.hash) {
    scrollToHash(url.hash);
    return;
  }
  notify();
}

export function scrollToHash(hash: string, behavior: ScrollBehavior = "smooth") {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  if (!id) return false;
  const element = document.getElementById(id);
  if (!element) return false;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ behavior: reduce ? "auto" : behavior, block: "start" });
  return true;
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

// An <a> that moves between the site's pages without reloading.
export function Link({ to, onClick, target, ...rest }: LinkProps) {
  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      (target && target !== "_self")
    ) {
      return;
    }
    event.preventDefault();
    navigate(to);
  };
  return <a href={to} target={target} onClick={handle} {...rest} />;
}
