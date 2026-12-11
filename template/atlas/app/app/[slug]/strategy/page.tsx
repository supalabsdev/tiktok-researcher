/**
 * /app/<slug>/strategy — the Strategy page, the research's end: apps/<slug>/STRATEGY.md
 * (the `strategy` skill writes it after the niche read), one section after another in
 * the file's order: What works, In three lines, Formats (each with its frames, the
 * real slides or video frames of its proof posts, its design fields and its proof posts), Topics, Angles, Hooks (the chosen ones by shape,
 * then the whole bank from HOOKS.tsv in one fold), Rules, The app's place, and Later
 * folded. Every proof is a chip that opens its post; its numbers are read from the
 * post's own row (lib/strategy-file.ts), not from the strategy's text.
 *
 * No side column, no filters, no edit mode: the only controls are links and folds.
 * Before the file exists the page shows the same headings as quiet empty rooms, with
 * the phase tracker on top. The design: docs/strategy-design.md, docs/mocks/strategy.html.
 */

import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getApp } from "@/lib/apps";
import { chipsFor, readHookBank, readStrategy, samplesFor, type Chip } from "@/lib/strategy-file";
import { hookCount, jobLabel, writtenWords, type Bullet, type Proof } from "@/lib/strategy";
import { n, Room, short, word } from "@/components/factory/Bits";
import { PhaseTracker } from "@/components/factory/PhaseTracker";
import { StrategyFrames } from "@/components/factory/StrategyFrames";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Strategy · ${getApp(slug)?.name ?? "Your app"} — TikTok Researcher` };
}

/** The inline markdown the file uses: **bold** and *italic*. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).filter(Boolean).map((part, i) =>
    part.startsWith("**") ? <b key={i}>{part.slice(2, -2)}</b> : part.startsWith("*") && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em> : part,
  );
}

function ChipLink({ chip, show }: { chip: Chip; show: "saves" | "shares" | null }) {
  if (chip.missing) return <span className="chip-post is-missing" title="This post is not in the research files">{chip.label}</span>;
  const sv = parseFloat(chip.saves) || 0;
  const sh = parseFloat(chip.shares) || 0;
  const which = show ?? (chip.shares && (!chip.saves || sh > sv) ? "shares" : chip.saves ? "saves" : null);
  const rate = which === "shares" ? chip.shares : which === "saves" ? chip.saves : "";
  const body = (
    <>
      {chip.label}
      {chip.views ? <> <b>{short(chip.views)}</b></> : chip.href?.startsWith("/brand/") ? <> <i>teardown</i></> : null}
      {rate ? <> <i>{rate} {which}</i></> : null}
    </>
  );
  const label = chip.href?.startsWith("/brand/") ? `${chip.label}: open the app on the Competitors tab` : `${chip.label}${chip.views ? `, ${n(chip.views)} views` : ""}. Open the post`;
  return chip.href ? <Link className="chip-post" href={chip.href} aria-label={label}>{body}</Link> : <span className="chip-post">{body}</span>;
}

function Proofs({ proofs, chip }: { proofs: Proof[]; chip: (p: Proof) => Chip }) {
  return <>{proofs.map((p, i) => <ChipLink key={i} chip={chip(p)} show={p.kind === "tiktok" ? p.show : null} />)}</>;
}

function Rows({ items, chip, lines = true }: { items: Bullet[]; chip: (p: Proof) => Chip; lines?: boolean }) {
  return (
    <ul className="sg-rows">
      {items.map((t, i) => (
        <li key={i}>
          <span className="sg-rows__name">{inline(t.name || t.text)}{t.job ? <span className="sg-job">{jobLabel(t.job)}</span> : null}</span>
          {lines && t.name && t.text ? <span className="sg-rows__line">{inline(t.text)}</span> : null}
          {t.proofs.length ? <span className="sg-rows__proof"><Proofs proofs={t.proofs} chip={chip} /></span> : null}
        </li>
      ))}
    </ul>
  );
}

function Sec({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="sg-sec" aria-labelledby={`h-${id}`}>
      <div className="section__head"><h2 id={`h-${id}`}>{title}</h2></div>
      {intro ? <p className="sg-intro">{intro}</p> : null}
      {children}
    </section>
  );
}

function Empty({ slug, niche }: { slug: string; niche: string }) {
  return (
    <div className="page stack column">
      <PhaseTracker slug={slug} />
      <header className="prod__head"><div><h1 className="prod__title">Strategy <em>· {niche}</em></h1><p className="prod__counts">Not written yet</p></div></header>
      <p className="lede lede--full">The agent writes the strategy right after the niche read, from the research on disk. It costs nothing.</p>
      <section><div className="section__head"><h2>What works</h2></div><Room text="A short summary of what works, from both sides." small="fills at the strategy" n={1} /></section>
      <section><div className="section__head"><h2>In three lines</h2></div><Room text="Three lines: the decisions." small="fills at the strategy" n={1} /></section>
      <section><div className="section__head"><h2>Formats</h2></div><Room text="Two to four formats, slideshows and videos, each with its frames, its design and the posts that prove it." small="fills at the strategy" n={3} /></section>
      <section><div className="section__head"><h2>Hooks</h2></div><Room text="The best hooks by shape, word for word, and the whole hook bank." small="fills at the strategy" n={2} /></section>
    </div>
  );
}

export default async function StrategyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) notFound();
  const niche = app.niche ?? "the niche";
  const file = readStrategy(slug);
  if (!file) return <Empty slug={slug} niche={niche} />;
  const sg = file.strategy;
  const chip = chipsFor(slug);
  const bank = readHookBank(slug);
  const s = encodeURIComponent(slug);
  const hooks = hookCount(sg);
  const counts = [[sg.formats.length, "format"], [sg.topics.length, "topic"], [sg.angles.length, "angle"], [hooks, "hook"]] as const;
  const appName = app.name;
  const sample = samplesFor(slug);
  const frames = sg.formats.map((f) => {
    const media = f.frames.map((_, i) => (f.samples[i] ? sample(f.samples[i]!) : null));
    const hrefs = f.frames.map((_, i) => { const x = f.samples[i]; return x ? chip({ kind: "tiktok", id: x.id, show: null }).href : null; });
    return { media, hrefs };
  });
  const real = frames.reduce((t, f) => t + f.media.filter(Boolean).length, 0);
  const all = sg.formats.reduce((t, f) => t + Math.min(5, f.frames.length), 0);
  const framesIntro = !real
    ? "What to make, and how each post must look. The frames are drawn from the design, not from the posts."
    : real === all
      ? "What to make, and how each post must look. Each frame is a real slide or video frame from a proof post: it opens the post."
      : "What to make, and how each post must look. Each frame is a real slide or video frame from a proof post and opens it; a frame with no picture on disk is drawn from the design.";

  return (
    <div className="page stack column">
      <PhaseTracker slug={slug} />
      <header className="prod__head"><div>
        <h1 className="prod__title">Strategy <em>· {niche}</em></h1>
        <p className="prod__counts">{counts.map(([v, w], i) => <span key={w}>{i ? " · " : ""}<b>{n(v)}</b> {v === 1 ? w : `${w}s`}</span>)}</p>
        <p className="sg-when">{sg.written ? writtenWords(sg.written) : "Written by the agent"} · <Link href={`/app/${s}/setup`}>Setup</Link></p>
      </div></header>

      {sg.changed.length ? (
        <Sec id="changed" title="Changed">
          <ul className="sg-changed">{sg.changed.map((c, i) => <li key={i}>{inline(c)}</li>)}</ul>
        </Sec>
      ) : null}

      {sg.works.length || sg.meet ? (
        <Sec id="works" title="What works" intro="What works in this niche, in short: from the niche read and the findings on the competitor apps.">
          <ul className="sg-works">
            {sg.works.map((w, i) => (
              <li key={i} className={w.not ? "is-not" : undefined}>
                {w.name ? <b>{w.not ? "Not: " : ""}{inline(w.name)}</b> : null}{w.name && w.text ? " " : ""}{inline(w.text)}
                {w.proofs.length ? <> <Proofs proofs={w.proofs.slice(0, 1)} chip={chip} /></> : null}
              </li>
            ))}
          </ul>
          {sg.meet ? <p className="sg-meet"><b>Agree and differ:</b> {inline(sg.meet)}</p> : null}
        </Sec>
      ) : null}

      {sg.short.length ? (
        <Sec id="short" title="In three lines">
          <ol className="sg-short">{sg.short.map((l, i) => <li key={i}><span>{inline(l)}</span></li>)}</ol>
        </Sec>
      ) : null}

      {sg.formats.length ? (
        <Sec id="formats" title="Formats" intro={framesIntro}>
          {sg.formats.map((f, i) => (
            <article key={i} className="sg-card">
              <h3 className="sg-card__h">{f.name} <span className="sg-kind">{f.kind}</span>{f.job ? <span className="sg-job">{jobLabel(f.job)}</span> : null}</h3>
              <StrategyFrames format={f} media={frames[i].media} hrefs={frames[i].hrefs} />
              {f.fields.length ? (
                <dl>
                  {f.fields.map((x, j) => <div key={j} className={`packaging__row${/^cta$/i.test(x.key) ? " is-cta" : ""}`}><dt>{x.key}</dt><dd>{inline(x.value)}</dd></div>)}
                </dl>
              ) : null}
              {f.proofs.length ? <div className="sg-proof"><Proofs proofs={f.proofs} chip={chip} /></div> : null}
              {f.forApp ? <p className="sg-for"><b>{f.forApp.key}:</b> {inline(f.forApp.value)}</p> : null}
            </article>
          ))}
        </Sec>
      ) : null}

      {sg.topics.length ? (
        <Sec id="topics" title="Topics">
          <Rows items={sg.topics} chip={chip} lines={false} />
          {sg.avoid ? <p className="sg-avoid"><b>Avoid:</b> {inline(sg.avoid)}</p> : null}
        </Sec>
      ) : null}

      {sg.angles.length ? (
        <Sec id="angles" title="Angles" intro="The frame a post takes, whatever its topic.">
          <Rows items={sg.angles} chip={chip} />
        </Sec>
      ) : null}

      {hooks || bank.length ? (
        <Sec id="hooks" title="Hooks" intro="Word for word, as the post wrote it. Each one opens the post that proves it.">
          {sg.hooks.map((h, i) => (
            <div key={i}>
              <p className="eyebrow sg-shape">{h.shape}</p>
              <ul className="sg-hooks">
                {h.hooks.map((x, j) => <li key={j}><span className="sg-hook">{x.hook}</span><span><Proofs proofs={x.proofs.slice(0, 1)} chip={chip} /></span></li>)}
              </ul>
            </div>
          ))}
          {bank.length ? (
            <details className="anatomy sg-bank">
              <summary>The whole bank: {word(bank.length, "hook")}, most views first</summary>
              <ol>
                {bank.map((r) => {
                  const c = chip({ kind: "tiktok", id: r.id, show: null });
                  return (
                    <li key={r.key}>
                      <span className="v">{r.views ? n(r.views) : "–"}</span>
                      <span className="h">{r.hook}{r.shape ? <span className="s"> · {r.shape}</span> : null}{r.source !== "niche" ? <span className="s"> · {r.source}</span> : null}</span>
                      {c.href ? <Link href={c.href}>{r.handle}</Link> : <span className="s">{r.handle}</span>}
                    </li>
                  );
                })}
              </ol>
            </details>
          ) : null}
        </Sec>
      ) : null}

      {sg.rules.length ? (
        <Sec id="rules" title="Rules">
          <Rows items={sg.rules} chip={chip} />
        </Sec>
      ) : null}

      {sg.place ? (
        <Sec id="place" title="The app's place">
          <p className="sg-place">{inline(sg.place)}{sg.placeProofs.length ? <> <Proofs proofs={sg.placeProofs.slice(0, 1)} chip={chip} /></> : null}</p>
        </Sec>
      ) : null}

      {sg.later.picks.length || sg.later.reactions.length || sg.later.note ? (
        <details className="anatomy sg-later">
          <summary>Later, for the content factory: post picks and reaction candidates</summary>
          <h3>Post picks</h3>
          {sg.later.picks.length
            ? <ul className="sg-hooks">{sg.later.picks.map((p, i) => <li key={i}><span className="sg-hook">{inline(p.text)}</span><span><Proofs proofs={p.proofs.slice(0, 1)} chip={chip} /></span></li>)}</ul>
            : <p>None picked.</p>}
          <h3>Reaction candidates</h3>
          {sg.later.reactions.length
            ? <ul className="sg-hooks">{sg.later.reactions.map((p, i) => <li key={i}><span>{inline(p.text)}</span><span><Proofs proofs={p.proofs.slice(0, 1)} chip={chip} /></span></li>)}</ul>
            : <p>{sg.later.note || "None in the batches read."}</p>}
        </details>
      ) : null}

      <p className="sg-end">From <code>apps/{slug}/STRATEGY.md</code>{appName ? ` for ${appName}` : ""}. Every number is read from the proof post&apos;s row in the research files.</p>
    </div>
  );
}
