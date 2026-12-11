/**
 * The frames of a format on the Strategy page: 4 or 5 small 9:16 frames, the slides
 * in order or the video's keyframes at their times, each with its short label.
 *
 * A frame with a sample (the format's **Samples:** line) shows the real picture from a
 * proof post on disk: the slide, or the video's frame at its second (a contact sheet's
 * cell, else the video itself paused there), and opens the post. A frame without one
 * is drawn from the format's fields (Picture, Text, Camera, Text on screen, Length) and
 * its label, as the mock does (docs/mocks/strategy.html).
 */

import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";

import type { FrameMedia, Format } from "@/lib/strategy";

type Look = "drawn" | "list" | "photo";

const field = (f: Format, ...keys: string[]) => f.fields.find((x) => keys.includes(x.key.toLowerCase()))?.value ?? "";

/** The picture's look, from the Picture field's words. */
export function lookOf(picture: string): Look {
  const p = picture.toLowerCase();
  if (/draw|illustrat|vector|cartoon|stick|clip ?art|flat .*page|doodle|comic/.test(p)) return "drawn";
  if (/\bmade\b|haul|flat-lay|\bobjects?\b|\bproducts?\b|\bdiy\b|recipe|\bdish|step by step|craft/.test(p)) return "list";
  return "photo";
}

/** "3–8 one behavior a slide" → ["3–8", "one behavior a slide"]; "0 s the hook" → ["0 s", "the hook"]. */
export function labelOf(label: string, i: number, video: boolean): [string, string] {
  const m = label.match(/^(\d+(?:\s*[–-]\s*\d+)?(?:\s*s\b)?)\s+(.+)$/);
  if (m) return [m[1].replace(/\s*-\s*/, "–"), m[2]];
  return [video ? "" : String(i + 1), label];
}

const secondsOf = (s: string) => Number(s.match(/^(\d+)/)?.[1] ?? NaN);

const bar = (cls: string, style: CSSProperties, key?: string | number) => <span key={key} className={`b ${cls}`} style={style} />;

const CAT = (
  <svg className="cat" viewBox="0 0 30 30" aria-hidden="true">
    <path d="M7 28c0-7 3-12 8-12s8 5 8 12z M9 17l-1-7 5 4z M21 17l1-7-5 4z M10 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0z" fill="#1b1712" />
    <circle cx="13" cy="12" r="1" fill="#3f8f5a" />
    <circle cx="17" cy="12" r="1" fill="#3f8f5a" />
  </svg>
);

const PERSON = (
  <svg className="person" viewBox="0 0 60 60" aria-hidden="true">
    <path d="M6 60c0-14 10-22 24-22s24 8 24 22z" fill="#3b4a5a" />
    <circle cx="30" cy="24" r="11" fill="#d9a882" />
    <path d="M18 24c0-10 6-15 12-15s13 5 12 16c-2-6-6-9-12-9s-10 3-12 8z" fill="#3a2618" />
    <path d="M24 40c2 3 10 3 12 0" stroke="#c48d6a" strokeWidth="2" fill="none" />
  </svg>
);

const APPCARD = (
  <span className="appcard">
    {bar("b--green", { left: "12%", right: "40%", top: "14%", height: "5%" })}
    {bar("b--soft", { left: "12%", right: "14%", top: "30%", height: "4%" })}
    {bar("b--soft", { left: "12%", right: "30%", top: "42%", height: "4%" })}
  </span>
);

/* Small differences between frames, so a row of them reads as a sequence, not one picture five times. */
const W = ["10%", "26%", "18%", "32%", "14%", "22%"];

function Slide({ i, n, label, look, text }: { i: number; n: number; label: string; look: Look; text: string }) {
  const app = /\bapp\b|app's/i.test(label);
  const end = i === n - 1 && /teaser|next part|follow|end card|outro/i.test(label) && !/\bno end\b/i.test(label);
  const t = text.toLowerCase();
  const bottom = /bottom/.test(t);
  const top = !bottom || /top/.test(t);
  const ink = look === "drawn" ? ["b--ink", "b--soft", "b--green"] : look === "list" ? ["b--cream", "b--cream", "b--cream"] : ["b--white", "b--white", "b--white"];
  const bg = look === "drawn" ? "fr--drawn" : look === "list" ? "fr--list" : `fr--p${(i % 3) + 1}`;
  const parts: ReactNode[] = [];
  if (end) {
    parts.push(bar(ink[0], { left: "14%", right: "14%", top: "36%", height: "4%" }, "e1"), bar(ink[1], { left: "20%", right: "20%", top: "44%", height: "2.5%" }, "e2"), bar("b--pill", { left: "26%", right: "26%", top: "54%", height: "4%" }, "e3"));
  } else if (i === 0) {
    if (look === "drawn") parts.push(bar("b--pill", { left: "10%", width: "40%", top: "8%", height: "3%" }, "p"));
    parts.push(bar(ink[0], { left: "8%", right: "8%", top: look === "drawn" ? "15%" : "10%", height: "4%" }, "h1"), bar(look === "drawn" ? "b--green" : ink[0], { left: "8%", right: "24%", top: look === "drawn" ? "22%" : "17%", height: look === "drawn" ? "7%" : "4%" }, "h2"));
  } else {
    if (top) parts.push(bar(ink[0], { left: "10%", right: W[i % W.length], top: "11%", height: "3.5%" }, "t"));
    if (look !== "photo") parts.push(bar(ink[1], { left: "10%", right: W[(i + 2) % W.length], top: "20%", height: "2%" }, "l1"), bar(look === "drawn" ? "b--green" : ink[1], { left: "10%", right: W[(i + 4) % W.length], top: "25%", height: "2%" }, "l2"));
    if (bottom) parts.push(bar(ink[0], { left: "8%", right: W[(i + 1) % W.length], top: "74%", height: "3%" }, "bt"));
  }
  if (app && !end) parts.push(<span key="app">{APPCARD}</span>);
  else if (!end && look === "drawn") parts.push(<span key="cat">{CAT}</span>);
  else if (!end && look === "list") parts.push(<span key="made" className="made" />);
  return <div className={`fr ${bg}`}>{parts}</div>;
}

function Keyframe({ i, label, at, length, titleCard, captions, person }: { i: number; label: string; at: number; length: number; titleCard: boolean; captions: boolean; person: boolean }) {
  const app = /\bapp\b|app's/i.test(label);
  const progress = Number.isFinite(at) && length ? Math.min(96, Math.max(3, (100 * at) / length)) : (i + 1) * 18;
  return (
    <div className="fr fr--vid">
      {titleCard || i === 0 ? <span className="title"><span className="b b--ink" style={{ width: "90%" }} /><span className="b b--ink" style={{ width: "60%" }} /></span> : null}
      {person ? PERSON : <span className="photo" />}
      {app ? <span className="photo" /> : null}
      {captions && i > 0 ? bar("b--cap", { left: W[i % W.length], right: W[(i + 3) % W.length], top: "84%", height: "3%" }) : null}
      <span className="ts"><i style={{ width: `${progress}%` }} /></span>
    </div>
  );
}

/** The real picture: a slide or a cover, one cell of a 4×4 contact sheet, or the video paused at its second. */
function Real({ m, label }: { m: FrameMedia; label: string }) {
  if (m.cell) {
    /* A sheet is 4 cells of 270×480 a row, 4 px apart: the cell fills the frame, the rest is cut off. */
    const style: CSSProperties = { width: `${(1092 / 270) * 100}%`, left: `${-(m.cell.col * 274 / 270) * 100}%`, top: `${-(m.cell.row * 484 / 480) * 100}%` };
    return <div className="fr fr--real"><img className="fr__sheet" src={m.src} alt={label} loading="lazy" style={style} /></div>;
  }
  if (m.video) return <div className="fr fr--real"><video src={`${m.src}#t=${m.at ?? 0}`} preload="metadata" muted playsInline aria-label={label} /></div>;
  return <div className="fr fr--real"><img src={m.src} alt={label} loading="lazy" /></div>;
}

export function StrategyFrames({ format, media = [], hrefs = [] }: { format: Format; media?: (FrameMedia | null)[]; hrefs?: (string | null)[] }) {
  const frames = format.frames.slice(0, 5);
  if (!frames.length) return null;
  const video = format.kind === "video";
  const look = lookOf(field(format, "picture"));
  const text = field(format, "text");
  const onScreen = field(format, "text on screen").toLowerCase();
  const camera = field(format, "camera").toLowerCase();
  const lengths = (field(format, "length").match(/\d+/g) ?? []).map(Number);
  const times = frames.map((f) => secondsOf(labelOf(f, 0, true)[0]));
  const length = Math.max(...lengths, ...times.filter(Number.isFinite).map((t) => t * 1.08), 0);
  return (
    <ol className="sg-frames" aria-label="The frames">
      {frames.map((f, i) => {
        const [k, rest] = labelOf(f, i, video);
        const m = media[i];
        const href = hrefs[i];
        const real = m ? <Real m={m} label={`${k ? `${k} ` : ""}${rest}`} /> : null;
        return (
          <li key={i} className={m ? "is-real" : undefined}>
            <figure>
              {real && href
                ? <Link className="fr__link" href={href} aria-label={`${k ? `${k} ` : ""}${rest}: open the post`}>{real}</Link>
                : real ?? (video
                ? <Keyframe i={i} label={rest} at={times[i]} length={length} titleCard={/title card|whole video|throughout/.test(onScreen)} captions={/caption|word-by-word|subtitle/.test(onScreen)} person={!/no person|no face|hands only|screen record|only the cat|cat only/.test(camera)} />
                : <Slide i={i} n={frames.length} label={rest} look={look} text={text} />)}
              <figcaption>{k ? <b>{k}</b> : null}{k ? " " : ""}{rest}</figcaption>
            </figure>
          </li>
        );
      })}
    </ol>
  );
}
