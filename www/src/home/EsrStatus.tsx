import { useEffect, useState } from "react";
import { useI18n } from "../i18n";
import { isDesktopRelease } from "../lib/downloads";
import { REPO_URL } from "../lib/links";
import { useReleases } from "../lib/releases";
import { Icon } from "../ui/Icon";
import { Shape } from "../ui/Shape";

async function mozillaEsr(): Promise<string> {
  const response = await fetch("https://product-details.mozilla.org/1.0/firefox_versions.json");
  const versions = await response.json();
  return versions.FIREFOX_ESR.replace("esr", "");
}

async function esrOf(tag: string): Promise<string> {
  const response = await fetch(`https://raw.githubusercontent.com/VastSea0/hilal-browser/${tag}/upstream.lock`);
  return /^firefox_version = "([\d.]+)/m.exec(await response.text())![1];
}

/** Says whether the newest Hilal is on Mozilla's newest Firefox ESR; shows nothing when it cannot tell. */
export function EsrStatus({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const tag = useReleases()?.find(isDesktopRelease)?.tag_name;
  const [versions, setVersions] = useState<{ mozilla: string; hilal: string } | null>(null);

  useEffect(() => {
    if (!tag) return;
    Promise.all([mozillaEsr(), esrOf(tag)]).then(
      ([mozilla, hilal]) => setVersions({ mozilla, hilal }),
      () => {}
    );
  }, [tag]);

  if (!tag || !versions) return null;
  const { mozilla, hilal } = versions;
  return (
    <a
      href={`${REPO_URL}/blob/main/upstream.lock`}
      target="_blank"
      rel="noreferrer"
      className={`group inline-flex max-w-full items-start gap-2.5 text-body-md text-on-surface-variant ${className}`}
    >
      <span className="relative mt-0.5 grid h-5 w-5 shrink-0 place-items-center text-primary">
        <Shape name="cookie9" className="absolute inset-0 h-full w-full opacity-25" />
        <Icon name={mozilla === hilal ? "verified_user" : "update"} size={14} className="relative" />
      </span>
      <span className="group-hover:underline group-hover:underline-offset-4">
        {mozilla === hilal ? t.esr.current(tag, mozilla) : t.esr.behind(tag, hilal, mozilla)}
      </span>
    </a>
  );
}
