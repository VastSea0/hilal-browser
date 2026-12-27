import { useEffect, useState } from "react";
import { useI18n } from "../i18n";
import { REPO_URL } from "../lib/links";
import { Command } from "../ui/Copy";
import { GithubMark } from "../ui/Icon";
import { Shape, type ShapeName } from "../ui/Shape";
import { EsrStatus } from "./EsrStatus";

const STEP_SHAPES: ShapeName[] = ["circle", "cookie4", "cookie9", "sunny"];
const AVATAR_SHAPES: ShapeName[] = ["cookie9", "clover4", "sunny", "puffy", "flower", "gem", "pentagon", "soft-burst"];

interface Contributor {
  login: string;
  type: string;
  contributions?: number;
}

// GitHub's list has only account names.
const NAMES: Record<string, string> = {
  VastSea0: "Egehan KAHRAMAN",
  GreenKod: "GreenKod",
  AtaberkCelil: "Ataberk Celil",
  mmapro12: "Muhammed Beshir",
};

function useContributors(): Contributor[] {
  const [contributors, setContributors] = useState<Contributor[]>(() => Object.keys(NAMES).map(login => ({ login, type: "User" })));
  useEffect(() => {
    fetch("https://api.github.com/repos/VastSea0/hilal-browser/contributors")
      .then(response => (response.ok ? response.json() : Promise.reject()))
      .then(setContributors)
      .catch(() => {});
  }, []);
  return contributors.filter(({ type }) => type === "User");
}

export function Updates() {
  const { t } = useI18n();
  const u = t.updates;
  const contributors = useContributors();

  return (
    <section id="source" className="py-16 sm:py-24" aria-labelledby="updates-title">
      <div className="page">
        <div className="max-w-3xl space-y-5">
          <h2 id="updates-title" className="text-display-md font-[620]">
            {u.title}
          </h2>
          <p className="text-lead text-on-surface-variant">{u.lead}</p>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {u.steps.map((step, i) => (
            <li key={step.title} className="flex flex-col gap-4 rounded-[28px] bg-surface-container p-6">
              <span className="relative grid h-12 w-12 place-items-center">
                <Shape name={STEP_SHAPES[i]} className="absolute inset-0 h-full w-full text-primary" />
                <span className="relative text-title-lg font-semibold text-on-primary">{i + 1}</span>
              </span>
              <h3 className="text-title-lg font-semibold">{step.title}</h3>
              <p className="text-body-lg text-on-surface-variant">{step.body}</p>
            </li>
          ))}
        </ol>
        <EsrStatus className="mt-6 ps-2" />

        <div className="mt-16 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-6 rounded-[32px] bg-inverse-surface p-6 text-inverse-on-surface sm:p-10">
            <div className="space-y-3">
              <h3 className="text-headline-lg font-semibold">{u.sourceTitle}</h3>
              <p className="text-body-lg opacity-80">{u.sourceBody}</p>
            </div>
            <div className="space-y-2">
              <p className="text-label-lg font-medium opacity-80">{u.clone}</p>
              <Command text="git clone https://github.com/VastSea0/hilal-browser.git && cd hilal-browser && ./bin/hil setup" className="!bg-surface !text-on-surface" />
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-3">
              <a href={REPO_URL} target="_blank" rel="noreferrer" className="btn btn-m state bg-primary-container text-on-primary-container">
                <GithubMark size={22} />
                {u.viewSource}
              </a>
              <span className="text-body-md opacity-80">{u.license}</span>
            </div>
          </div>

          <div className="rounded-[32px] bg-surface-low p-6 ring-1 ring-outline-variant/70 sm:p-10">
            <h3 className="text-title-lg font-semibold">{u.contributors}</h3>
            <ul className="mt-6 grid gap-2">
              {contributors.slice(0, 8).map(({ login, contributions }, i) => (
                <li key={login}>
                  <a href={`https://github.com/${login}`} target="_blank" rel="noreferrer" className="state flex items-center gap-4 rounded-[18px] p-2 pe-4">
                    <img
                      src={`https://github.com/${login}.png?size=96`}
                      alt=""
                      width={48}
                      height={48}
                      loading="lazy"
                      className="h-12 w-12 shrink-0 bg-surface-high object-cover"
                      style={{ clipPath: `url(#shape-${AVATAR_SHAPES[i]})` }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-title-md font-medium text-on-surface">{NAMES[login] ?? login}</span>
                      <span className="block truncate text-body-md text-on-surface-variant">@{login}</span>
                    </span>
                    {contributions && (
                      <span className="shrink-0 font-mono text-[12.5px] tabular-nums text-on-surface-variant">{u.commits(contributions)}</span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-body-md text-on-surface-variant">
              {u.builtBy}{" "}
              <a href={`${REPO_URL}/blob/main/HUMAN.md`} target="_blank" rel="noreferrer" className="link">
                {u.about}
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
