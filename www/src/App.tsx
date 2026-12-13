import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { I18nProvider, useI18n } from "./i18n";
import { AppearanceProvider } from "./lib/appearance";
import { ReleasesProvider } from "./lib/releases";
import { scrollToHash, upgradeLegacyHash, useRoute, type Route } from "./lib/router";
import HomePage from "./pages/HomePage";
import { Footer } from "./shell/Footer";
import { TopBar } from "./shell/TopBar";
import { LoadingIndicator, ShapeClipDefs } from "./ui/Shape";

// Pages other than home load on demand, so the commit history and the docs
// are not part of the first download.
const DownloadPage = lazy(() => import("./pages/DownloadPage"));
const SwitchPage = lazy(() => import("./pages/SwitchPage"));
const ChangelogPage = lazy(() => import("./pages/ChangelogPage"));
const DocsPage = lazy(() => import("./pages/DocsPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const ReportPage = lazy(() => import("./pages/ReportPage"));
const BoostSharePage = lazy(() => import("./pages/BoostSharePage"));
const BoostGalleryPage = lazy(() => import("./pages/BoostGalleryPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

upgradeLegacyHash();

function PageFallback() {
  const { t } = useI18n();
  return (
    <div className="grid min-h-[70dvh] place-items-center">
      <LoadingIndicator label={t.common.loading} contained />
    </div>
  );
}

function titleFor(route: Route, t: ReturnType<typeof useI18n>["t"]) {
  switch (route.name) {
    case "download":
      return t.meta.downloadTitle;
    case "switch":
      return t.meta.switchTitle;
    case "changelog":
      return t.meta.changelogTitle;
    case "docs":
      return t.meta.docsTitle;
    case "privacy":
      return t.meta.privacyTitle;
    case "report":
      return t.meta.reportTitle;
    case "boost":
      return t.meta.boostTitle;
    case "boosts":
      return t.meta.boostGalleryTitle;
    case "notfound":
      return t.meta.notFoundTitle;
    default:
      return t.meta.homeTitle;
  }
}

function Page({ route }: { route: Route }) {
  switch (route.name) {
    case "home":
      return <HomePage />;
    case "download":
      return <DownloadPage channel={route.channel} />;
    case "switch":
      return <SwitchPage />;
    case "changelog":
      return <ChangelogPage />;
    case "docs":
      return <DocsPage section={route.section} sub={route.sub} />;
    case "privacy":
      return <PrivacyPage />;
    case "report":
      return <ReportPage />;
    case "boost":
      return <BoostSharePage id={route.id} />;
    case "boosts":
      return <BoostGalleryPage />;
    default:
      return <NotFoundPage />;
  }
}

function Shell() {
  const route = useRoute();
  const { t } = useI18n();
  // Docs keep one key across their sections, so moving between them does
  // not count as a new page.
  const key = route.name === "boost" ? `boost/${route.id}` : route.name;
  const lastKey = useRef(key);

  useEffect(() => {
    document.title = titleFor(route, t);
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute("content", route.name === "switch" ? t.meta.switchDescription : t.meta.homeDescription);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = new URL(route.name === "switch" ? "/switch" : "/", canonical.href).href;
  }, [route, t]);

  // A new page starts at the top, or at the section its link points to.
  useLayoutEffect(() => {
    const changed = lastKey.current !== key;
    lastKey.current = key;
    const hash = window.location.hash;
    if (hash) {
      let tries = 0;
      const attempt = () => {
        if (scrollToHash(hash, changed ? "auto" : "smooth") || tries++ > 20) return;
        window.setTimeout(attempt, 60);
      };
      attempt();
    } else if (changed) {
      window.scrollTo({ top: 0 });
    }
  }, [key]);

  return (
    <>
      <ShapeClipDefs names={["cookie9", "cookie12", "clover4", "clover8", "sunny", "puffy", "flower", "soft-burst", "gem", "pentagon"]} />
      <TopBar />
      <main id="main" tabIndex={-1} className="outline-none">
        <Suspense fallback={<PageFallback />}>
          <Page route={route} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppearanceProvider>
        <ReleasesProvider>
          <Shell />
        </ReleasesProvider>
      </AppearanceProvider>
    </I18nProvider>
  );
}
