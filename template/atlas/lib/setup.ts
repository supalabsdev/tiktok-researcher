/**
 * The Setup page: the phases the workspace moves through, and the state of
 * each, derived from the files on disk and nothing else. The Atlas never
 * records "done" in the log, so the Setup page cannot lie: a phase is done when
 * its files exist and parse, in progress when some do, not started otherwise.
 *
 * The phases are 04-SYSTEM-DESIGN's, down to the strategy: setup · the app ·
 * competitor apps · the niche · the strategy (apps/<slug>/STRATEGY.md, the
 * research's end). The phases after it (account architecture, handle
 * identities, app fit and plan, production) are ugckit's. The order is a
 * guide, not a gate.
 */

import { join } from "node:path";

import { getApp, type App } from "./apps";
import { ledgerApps, readLedger } from "./ledger";
import { readStrategy } from "./strategy-file";
import { hookCount } from "./strategy";
import { appDir, ENV_FILE, exists, listDirs, listFiles, monidKeyIn, mtimeOf, newestIn, readJson, readText, RESEARCH_DIR, STATE_FILE } from "./root";

export type PhaseKey = "setup" | "app" | "apps" | "niche" | "strategy";
export type PhaseState = "done" | "now" | "todo";

export type Phase = {
  key: PhaseKey;
  n: number;
  title: string;
  /** What the phase is, in one line. */
  line: string;
  state: PhaseState;
  /** The state sentence for this app, from the facts. */
  sentence: string;
  /** Short facts: "5 apps", "2 of 5 teardowns". Plain text; a leading number reads bold on the page. */
  facts: string[];
  /** What the agent asked of you in the conversation, when the files say something waits. */
  ask: string | null;
  /** A phase before this one changed after this one was filled. */
  changedUpstream: string | null;
  /** The section of the app the phase fills, and its address. */
  page: { label: string; href: string } | null;
  what: { you: string; agent: string; shows: string };
  /** The newest file of the phase (0 when none). */
  at: number;
};

export type Setup = { slug: string; app: App | null; phases: Phase[]; done: number; now: Phase | null; ask: string | null; nowSentence: string };

export const PHASES: { key: PhaseKey; title: string; line: string }[] = [
  { key: "setup", title: "Setup", line: "The first question is your app. The kit checks the machine, and opens this page as soon as it knows your app’s name. No key is asked here." },
  { key: "app", title: "The app", line: "The store listing, the website or the repository read: the niche phrase, the hero features, the store facts." },
  { key: "apps", title: "Competitor apps", line: "Your Monid key, asked for just before the first search. Then apps in the niche found, their networks harvested, each app's top posts read and torn down, and one read across all of them." },
  { key: "niche", title: "The niche", line: "The TikTok searches, then the posts you bring from your own scroll, read slide by slide. The findings written." },
  { key: "strategy", title: "The strategy", line: "What works, what to make, how each post must look and where the app sits, chosen from the research and written in one short file. No cost." },
];

const what = (slug: string): Record<PhaseKey, Phase["what"]> => ({
  setup: { you: "nothing: the kit runs its own check, then asks about your app", agent: "pipeline.json, the folders, this page", shows: "this tracker" },
  app: { you: "the website, the repository path or the App Store link", agent: `apps/${slug}/APP.md, product.json, icon.jpg`, shows: "" },
  apps: { you: "your Monid key, once, before the first search (./researcher key); a yes on the cost; your yes on the list of apps found; then your look at the few promoters in doubt", agent: `the ledger, research/${slug}/…, one TEARDOWN.md per app, the cross-app findings`, shows: "the Competitors tab’s flat view while their promoters are found; All posts from the harvest on" },
  niche: { you: "up to ten post links, handles or screenshots from your own scroll", agent: "niche/searches/, niche/batches/<date>/, the findings learnings.md · anatomy.md · architecture.md", shows: "the niche page" },
  strategy: { you: "nothing: the agent writes it right after the niche read", agent: `apps/${slug}/STRATEGY.md, HOOKS.tsv`, shows: "the Strategy page" },
});

const n = (v: number) => v.toLocaleString("en-US");

const plural = (v: number, one: string, many = `${one}s`) => `${n(v)} ${v === 1 ? one : many}`;

type NicheJson = { totals?: { posts?: number; slideshows?: number; videos?: number; handles?: number }; keywords?: string[] };

/** The findings files' newest dated section, "2026-09-12". */
function findingsDate(dir: string): string | null {
  const t = readText(join(dir, "learnings.md")) ?? "";
  const dates = [...t.matchAll(/^##\s+(\d{4}-\d{2}-\d{2})/gm)].map((m) => m[1]).sort();
  return dates.length ? dates[dates.length - 1] : null;
}

export function setupOf(slug: string): Setup {
  const app = getApp(slug);
  const dir = appDir(slug);
  const s = encodeURIComponent(slug);
  const W = what(slug);
  const ledger = readLedger();
  const project = ledger?.projects?.[slug] ?? null;

  /* ---- setup */
  /* Setup is done when the ledger says so; a ledger from before the setup record counts by its presence. */
  const setupDone = ledger?.setup?.status ? ledger.setup.status === "done" : exists(STATE_FILE);
  const setup: Omit<Phase, "state" | "changedUpstream"> = {
    key: "setup", n: 1, title: PHASES[0].title, line: PHASES[0].line,
    sentence: setupDone ? `The kit is installed, checked, and this page is open.${project?.entry ? ` The way in: ${project.entry === "research" ? "the app" : project.entry}.` : ""}` : "The kit is checking the machine: the tools, the brain, Node. Then it asks about your app.",
    facts: setupDone ? [`state file present`, ...(project?.entry ? [`way in: ${project.entry === "research" ? "the app" : project.entry}`] : [])] : [],
    ask: setupDone ? null : "which app we grow: the repository path, the App Store link or the website",
    page: null, what: W.setup, at: mtimeOf(STATE_FILE),
  };

  /* ---- the app */
  const appDone = !!app?.hasAppMd && !!app.product?.source;
  const appStarted = !!app?.hasAppMd || !!project;
  const appPhase: Omit<Phase, "state" | "changedUpstream"> = {
    key: "app", n: 2, title: PHASES[1].title, line: PHASES[1].line,
    sentence: appDone
      ? `${app!.name}${app!.niche ? `, ${app!.niche}` : ""}${app!.platform ? `, ${app!.platform}` : ""}. Store facts from ${app!.product!.source === "itunes" ? "the iTunes lookup" : app!.product!.source === "repo" ? "the repository" : app!.product!.source === "website" ? "the website" : "what you typed"}.`
      : app?.hasAppMd
        ? "APP.md is written. The callout facts (product.json) are not filled yet; stage 1 is filled when they name their source."
        : project?.research?.niche
          ? `The niche phrase is recorded: “${project.research.niche}”. The app itself is read once you give the listing, the website or the repository.`
          : "The listing and the website are read for the niche phrase, the hero features and the store facts.",
    facts: app?.hasAppMd ? [[app.name, app.niche, app.platform].filter(Boolean).join(" · "), ...(app.featureCount ? [`${app.featureCount} hero features`] : []), ...(app.product?.source ? [`store facts: ${app.product.source}`] : [])] : project?.research?.niche ? [`niche: ${project.research.niche}`] : [],
    ask: !app?.hasAppMd && !project ? "the website, the repository path or the App Store link" : app?.hasAppMd && !app.product?.source ? "the App Store link, so the callout facts can be fetched" : null,
    page: null, what: W.app, at: Math.max(mtimeOf(join(dir, "APP.md")), mtimeOf(join(dir, "product.json"))),
  };

  /* ---- competitor apps */
  const apps = ledgerApps(slug);
  const teardowns = apps.filter((a) => exists(join(RESEARCH_DIR, slug, a.name, "TEARDOWN.md"))).length;
  const handlesInLedger = apps.reduce((t, a) => t + a.handles.length, 0);
  const searches = listFiles(join(RESEARCH_DIR, slug, "searches")).length;
  const appsDone = apps.length > 0 && teardowns === apps.length;
  const appsStarted = apps.length > 0 || searches > 0;
  /* The Monid key is asked for just in time, before the first search: until it is set, phase 3 waits on it. */
  const monidKey = monidKeyIn(readText(ENV_FILE));
  const waitsOnKey = !monidKey && !appsStarted;
  const appsPhase: Omit<Phase, "state" | "changedUpstream"> = {
    key: "apps", n: 3, title: PHASES[2].title, line: PHASES[2].line,
    sentence: appsDone
      ? `${plural(apps.length, "app")} in the ledger, ${plural(teardowns, "teardown")}, ${plural(handlesInLedger, "handle")} found.`
      : apps.length
        ? `${plural(apps.length, "app")} in the ledger, ${teardowns} of ${apps.length} teardowns written.`
        : searches
          ? `${plural(searches, "keyword search", "keyword searches")} run; no app confirmed yet.`
          : waitsOnKey
            ? "Waits on your Monid key. The searches spend a few cents a round through it; the agent asks for it just before the first one, with the figure."
            : "Apps in the niche are found from the niche phrase, their networks harvested, each app's top posts read and torn down.",
    facts: apps.length ? [`${n(apps.length)} apps`, `${n(handlesInLedger)} handles`, `${n(teardowns)} of ${n(apps.length)} teardowns`] : searches ? [`${n(searches)} searches`] : [waitsOnKey ? "Monid key: not set yet" : "Monid key: set"],
    ask: waitsOnKey
      ? "your Monid key, once: run ./researcher key when the agent asks (it hides what you type)"
      : apps.length && !apps.every((a) => a.row.confirmed === "yes")
        ? "your yes on the list of competitor apps, in the conversation: the promoter search starts after it"
        : appsStarted && !appsDone ? "a yes on each step’s cost" : null,
    page: { label: "Competitors", href: `/app/${s}/competitors` }, what: W.apps, at: newestIn(join(RESEARCH_DIR, slug)),
  };

  /* ---- the niche */
  const ndir = join(dir, "niche");
  const nicheJson = readJson<NicheJson>(join(process.cwd(), "data", `niche-${slug}.json`));
  const nSearchFiles = listFiles(join(ndir, "searches")).filter((f) => f.endsWith(".json")).length;
  const batches = listDirs(join(ndir, "batches"));
  const batchesRead = batches.filter((b) => exists(join(ndir, "batches", b, "BATCH.md")));
  const linksBrought = batches.reduce((t, b) => t + ((readText(join(ndir, "batches", b, "LINKS.md")) ?? "").split("\n").filter((l) => /tiktok\.com|^@|^https?:/.test(l.trim())).length), 0);
  const trio = ["learnings.md", "anatomy.md", "architecture.md"].filter((f) => exists(join(ndir, f)));
  const fDate = findingsDate(ndir);
  const nicheDone = batchesRead.length > 0 && trio.length === 3;
  const nicheStarted = exists(ndir) && (nSearchFiles > 0 || batches.length > 0 || exists(join(ndir, "NICHE.md")) || trio.length > 0);
  const nicheAt = Math.max(newestIn(ndir), newestIn(join(ndir, "batches")));
  const searchedFacts = nicheJson?.totals ? [`${n(nicheJson.totals.slideshows ?? 0)} slideshows`, `${n(nicheJson.totals.videos ?? 0)} videos`] : nSearchFiles ? [`${plural(nSearchFiles, "search page")}`] : [];
  const nichePhase: Omit<Phase, "state" | "changedUpstream"> = {
    key: "niche", n: 4, title: PHASES[3].title, line: PHASES[3].line,
    sentence: nicheDone
      ? `${nicheJson?.totals?.posts ? `${n(nicheJson.totals.posts)} posts searched; ` : ""}${plural(batchesRead.length, "batch", "batches")} from your scroll read slide by slide; the findings written${fDate ? ` on ${fDate}` : ""}.`
      : batches.length
        ? `The searches ran. ${plural(linksBrought, "link")} brought in ${plural(batches.length, "batch", "batches")}; ${batchesRead.length ? `${batchesRead.length} read` : "the read is next"}${trio.length ? `; ${trio.length} of 3 findings files written` : ""}.`
        : nSearchFiles
          ? "The searches ran. The read waits for links from your scroll."
          : "Two searches, then the posts you bring from your scroll, read slide by slide.",
    facts: [...searchedFacts, ...(batches.length ? [`${n(linksBrought)} links brought`, `${n(batchesRead.length)} of ${n(batches.length)} batches read`] : nSearchFiles ? ["scroll: waiting"] : []), ...(fDate ? [`findings of ${fDate}`] : [])],
    ask: nicheStarted && !nicheDone && !batches.length ? "up to ten links from your own scroll, pasted in the conversation; the recipe is printed there" : null,
    page: { label: "Niche", href: `/app/${s}/niche` }, what: W.niche, at: nicheAt,
  };

  /* ---- the strategy */
  const st = readStrategy(slug);
  const sg = st?.strategy ?? null;
  const strategyDone = !!sg && (sg.works.length > 0 || sg.formats.length > 0);
  const hooksAt = mtimeOf(join(dir, "HOOKS.tsv"));
  const strategyStarted = !!st || hooksAt > 0;
  const sgFacts = sg ? [plural(sg.formats.length, "format"), plural(sg.topics.length, "topic"), plural(sg.angles.length, "angle"), plural(hookCount(sg), "hook")] : [];
  const strategyPhase: Omit<Phase, "state" | "changedUpstream"> = {
    key: "strategy", n: 5, title: PHASES[4].title, line: PHASES[4].line,
    sentence: strategyDone
      ? `What to make, how it must look, and where the app sits, chosen from the research${sg!.date ? `; written on ${sg!.date}` : ""}.`
      : strategyStarted
        ? "The hook bank is gathered. The strategy is being written from the research on disk."
        : "The agent writes the strategy right after the niche read, from the research on disk. It costs nothing.",
    facts: sgFacts,
    ask: null,
    page: { label: "Strategy", href: `/app/${s}/strategy` }, what: W.strategy, at: Math.max(st?.at ?? 0, hooksAt),
  };

  const raw: { p: Omit<Phase, "state" | "changedUpstream">; done: boolean; started: boolean }[] = [
    { p: setup, done: setupDone, started: true },
    { p: appPhase, done: appDone, started: appStarted },
    { p: appsPhase, done: appsDone, started: appsStarted },
    { p: nichePhase, done: nicheDone, started: nicheStarted },
    { p: strategyPhase, done: strategyDone, started: strategyStarted },
  ];
  /* Done from the files; in progress where some files exist; else the first phase not done is the one in progress. */
  let phases: Phase[] = raw.map(({ p, done, started }) => ({ ...p, state: done ? "done" : started ? "now" : "todo", changedUpstream: null }));
  if (!phases.some((p) => p.state === "now")) {
    const first = phases.find((p) => p.state === "todo");
    if (first) first.state = "now";
  }
  /* Changed upstream: a done phase whose newest file is older than a done phase before it. */
  phases = phases.map((p, i) => {
    if (p.state !== "done" || !p.at) return p;
    const newer = phases.slice(1, i).find((q) => q.state === "done" && q.at > p.at + 60_000 && q.key !== "setup");
    return newer ? { ...p, changedUpstream: newer.title } : p;
  });
  const nows = phases.filter((p) => p.state === "now");
  const now = nows.length ? nows[nows.length - 1] : null;
  const ask = nows.map((p) => p.ask).filter(Boolean).join("; ") || null;
  const nowSentence = nows.length ? nows.map((p) => p.sentence).join(" ") : "Every phase is done.";
  return { slug, app, phases, done: phases.filter((p) => p.state === "done").length, now, ask, nowSentence };
}
