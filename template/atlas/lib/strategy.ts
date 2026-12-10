/**
 * The strategy of an app: apps/<slug>/STRATEGY.md, the research's last step (the
 * `strategy` skill writes it), and apps/<slug>/HOOKS.tsv, the hook bank
 * (scripts/hook-bank.py writes it). Pure: the Strategy page reads the files
 * (lib/strategy-file.ts) and parses them here; lib/strategy.test.ts checks it.
 *
 * The grammar is fixed headings and bold-led lines, no free tables
 * (docs/strategy-design.md § 3):
 *
 *   # Strategy — <App>
 *   Written <YYYY-MM-DD> from <what>.
 *   ## What works          - **Pattern.** text [proof]   ·  - Not: **Pattern.** text  ·  **Agree and differ:** line
 *   ## In three lines      - line ×3
 *   ## Formats             ### <name>, then **Kind:** **Job:** **Frames:** a | b | …, the fields, **Proof:**, **For <App>:**
 *   ## Topics              - **Name** — <job>. [line] proof      ·  **Avoid:** line
 *   ## Angles              - **Name** — <job>. line proof
 *   ## Hooks               ### <shape>, then - "hook verbatim" — proof
 *   ## Rules               - **Rule.** line [proof]
 *   ## The app's place     one paragraph
 *   ## Later               ### Post picks · ### Reaction candidates, then - proof line
 *   ## Changed             - line
 *
 * A proof is a post key, tiktok:<id>, or a competitor app, app:<slug>. A post key
 * may name the rate its chip shows: tiktok:<id>/saves or tiktok:<id>/shares.
 * A section the file lacks is empty; a line the grammar does not know is kept as
 * plain text where it can be, never an error.
 */

export type Proof = { kind: "tiktok"; id: string; show: "saves" | "shares" | null } | { kind: "app"; slug: string };
export type Job = "reach" | "saves" | "both" | null;

export type Bullet = { name: string; text: string; job: Job; proofs: Proof[]; not: boolean };
export type Field = { key: string; value: string };
export type Format = { name: string; kind: "slideshow" | "video"; job: Job; frames: string[]; fields: Field[]; proofs: Proof[]; forApp: Field | null };
export type HookShape = { shape: string; hooks: { hook: string; proofs: Proof[] }[] };
export type Pick = { proofs: Proof[]; text: string };

export type Strategy = {
  app: string;
  written: string;
  /** The ISO date in the "Written" line, when there is one. */
  date: string | null;
  works: Bullet[];
  meet: string | null;
  short: string[];
  formats: Format[];
  topics: Bullet[];
  avoid: string | null;
  angles: Bullet[];
  hooks: HookShape[];
  rules: Bullet[];
  place: string;
  placeProofs: Proof[];
  later: { picks: Pick[]; reactions: Pick[]; note: string };
  changed: string[];
};

export type BankRow = { key: string; id: string; source: string; handle: string; hook: string; views: number; savesView: string; sharesView: string; shape: string };

const PROOF = /\b(tiktok:(\d{6,})(?:\/(saves|shares))?|app:([\w.-]+))/g;

/** The proofs in a text, and the text without them (and without the commas and dashes left around them). */
export function proofsOf(text: string): { proofs: Proof[]; rest: string } {
  const proofs: Proof[] = [];
  for (const m of text.matchAll(PROOF)) {
    if (m[2]) proofs.push({ kind: "tiktok", id: m[2], show: (m[3] as "saves" | "shares" | undefined) ?? null });
    else if (m[4]) proofs.push({ kind: "app", slug: m[4] });
  }
  const rest = text.replace(PROOF, "").replace(/(\s*[,;]\s*)+$/g, "").replace(/\s+[—–-]\s*$/, "").replace(/\s{2,}/g, " ").replace(/\s+([.,;])/g, "$1").trim();
  return { proofs, rest };
}

const JOBS: Record<string, Job> = { reach: "reach", saves: "saves", both: "both", "reach and saves": "both", "saves and reach": "both" };
export const jobOf = (s: string): Job => JOBS[s.trim().toLowerCase().replace(/\.$/, "")] ?? null;
export const jobLabel = (j: Job): string => (j === "both" ? "reach and saves" : j ?? "");

/** One bullet: "- [Not: ]**Name** [— job.] text proofs". */
export function bulletOf(line: string): Bullet {
  let s = line.replace(/^\s*[-*]\s+/, "").trim();
  let not = false;
  const nm = s.match(/^Not:\s*/i);
  if (nm) { not = true; s = s.slice(nm[0].length); }
  let name = "";
  const b = s.match(/^\*\*(.+?)\*\*\s*/);
  if (b) { name = b[1].trim(); s = s.slice(b[0].length); }
  let job: Job = null;
  const j = s.match(/^[—–-]\s*(reach and saves|saves and reach|reach|saves|both)\b\.?\s*/i);
  if (j) { job = jobOf(j[1]); s = s.slice(j[0].length); }
  const { proofs, rest } = proofsOf(s);
  /* A "Not:" inside the bold, "**Not: the app…**", reads the same. */
  if (!not && /^Not:\s*/i.test(name)) { not = true; name = name.replace(/^Not:\s*/i, ""); }
  if (!name) return { name: "", text: rest, job, proofs, not };
  return { name, text: rest.replace(/^[—–:-]\s*/, ""), job, proofs, not };
}

/** The sections of the file by their "## " heading, lower case; the lines before the first are the head. */
function sectionsOf(text: string): { head: string[]; secs: Map<string, string[]> } {
  const head: string[] = [];
  const secs = new Map<string, string[]>();
  let cur: string[] | null = null;
  for (const raw of text.replace(/\r\n/g, "\n").split("\n")) {
    const h = raw.match(/^##\s+(.+?)\s*$/);
    if (h && !raw.startsWith("###")) {
      cur = [];
      secs.set(h[1].toLowerCase().replace(/[’']/g, "'"), cur);
      continue;
    }
    (cur ?? head).push(raw);
  }
  return { head, secs };
}

/** "### " subsections of a section: the lines before the first, then each by its title. */
function subsOf(lines: string[]): { lead: string[]; subs: { title: string; lines: string[] }[] } {
  const lead: string[] = [];
  const subs: { title: string; lines: string[] }[] = [];
  for (const l of lines) {
    const h = l.match(/^###\s+(.+?)\s*$/);
    if (h) { subs.push({ title: h[1], lines: [] }); continue; }
    (subs.length ? subs[subs.length - 1].lines : lead).push(l);
  }
  return { lead, subs };
}

const bullets = (lines: string[]) => lines.filter((l) => /^\s*[-*]\s+\S/.test(l) && !/^\s*[-*]\s+…\s*$/.test(l));
/** A "**Key:** value" line. */
const keyed = (l: string) => l.match(/^\s*\*\*([^*]+?):\*\*\s*(.*)$/);
const prose = (lines: string[]) => lines.map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && !keyed(l) && !/^[-*]\s/.test(l)).join(" ");

function formatOf(title: string, lines: string[]): Format {
  const f: Format = { name: title.trim(), kind: "slideshow", job: null, frames: [], fields: [], proofs: [], forApp: null };
  for (const l of lines) {
    const k = keyed(l);
    if (!k) continue;
    const key = k[1].trim();
    const value = k[2].trim();
    const lk = key.toLowerCase();
    if (lk === "kind") f.kind = /video/i.test(value) ? "video" : "slideshow";
    else if (lk === "job") f.job = jobOf(value);
    else if (lk === "frames") f.frames = value.split("|").map((x) => x.trim()).filter(Boolean).slice(0, 5);
    else if (lk === "proof" || lk === "proofs") f.proofs = proofsOf(value).proofs;
    else if (/^for\s+/i.test(key)) f.forApp = { key, value };
    else f.fields.push({ key, value });
  }
  return f;
}

function picksOf(lines: string[]): Pick[] {
  return bullets(lines).map((l) => {
    const { proofs, rest } = proofsOf(l.replace(/^\s*[-*]\s+/, ""));
    return { proofs, text: rest.replace(/^[—–:-]\s*/, "") };
  });
}

export function parseStrategy(text: string): Strategy {
  const { head, secs } = sectionsOf(text);
  const h1 = head.find((l) => /^#\s+/.test(l)) ?? "";
  const app = h1.replace(/^#\s+/, "").replace(/^Strategy\s*[—–:-]\s*/i, "").trim();
  const written = head.find((l) => /^Written\b/i.test(l.trim()))?.trim() ?? "";
  const sec = (name: string) => secs.get(name) ?? [];

  const worksLines = sec("what works");
  const meetLine = worksLines.map(keyed).find((k) => k && /agree/i.test(k[1]));
  const formats = subsOf(sec("formats")).subs.map((s) => formatOf(s.title, s.lines));
  const topicLines = sec("topics");
  const avoid = topicLines.map(keyed).find((k) => k && /^avoid$/i.test(k[1].trim()));
  const hooks = subsOf(sec("hooks")).subs.map((s) => ({
    shape: s.title,
    hooks: bullets(s.lines).map((l) => {
      const { proofs, rest } = proofsOf(l.replace(/^\s*[-*]\s+/, ""));
      const q = rest.match(/^["“](.+?)["”]\s*(?:[—–-]\s*)?$/) ?? rest.match(/^["“](.+)["”]/);
      return { hook: (q ? q[1] : rest).trim(), proofs };
    }).filter((x) => x.hook),
  })).filter((s) => s.hooks.length);
  const later = subsOf(sec("later"));
  const pickSub = later.subs.find((s) => /pick/i.test(s.title));
  const reactSub = later.subs.find((s) => /reaction/i.test(s.title));
  const place = proofsOf(prose(sec("the app's place")));

  return {
    app,
    written,
    date: written.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? null,
    works: bullets(worksLines).map(bulletOf),
    meet: meetLine ? meetLine[2].trim() : null,
    short: bullets(sec("in three lines")).map((l) => l.replace(/^\s*[-*]\s+/, "").trim()).slice(0, 3),
    formats,
    topics: bullets(topicLines).map(bulletOf),
    avoid: avoid ? avoid[2].trim() : null,
    angles: bullets(sec("angles")).map(bulletOf),
    hooks,
    rules: bullets(sec("rules")).map(bulletOf),
    place: place.rest,
    placeProofs: place.proofs,
    later: { picks: pickSub ? picksOf(pickSub.lines) : [], reactions: reactSub ? picksOf(reactSub.lines) : [], note: [pickSub, reactSub].map((s) => (s && !picksOf(s.lines).length ? prose(s.lines) : "")).filter(Boolean).join(" ") },
    changed: bullets(sec("changed")).map((l) => l.replace(/^\s*[-*]\s+/, "").trim()),
  };
}

/** The hooks counted on the page: the chosen ones, under their shapes. */
export const hookCount = (s: Strategy) => s.hooks.reduce((t, h) => t + h.hooks.length, 0);

/** HOOKS.tsv, most views first. A row without a post key is skipped. */
export function parseHookBank(text: string): BankRow[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n").filter((l) => l.trim());
  if (!lines.length) return [];
  const head = lines[0].split("\t").map((c) => c.trim().toLowerCase());
  const col = (name: string) => head.indexOf(name);
  const at = (cells: string[], name: string) => (col(name) >= 0 ? (cells[col(name)] ?? "").trim() : "");
  return lines.slice(1).map((l) => l.split("\t")).flatMap((c) => {
    const key = at(c, "key");
    const id = key.match(/^tiktok:(\d+)$/)?.[1];
    if (!id) return [];
    return [{ key, id, source: at(c, "source"), handle: at(c, "handle"), hook: at(c, "hook").replace(/\\(.)/g, "$1"), views: Number(at(c, "views").replace(/,/g, "")) || 0, savesView: at(c, "saves_view"), sharesView: at(c, "shares_view"), shape: at(c, "shape") }];
  }).sort((a, b) => b.views - a.views);
}

/** "Written 2026-12-10 from …" with the date as words: "Written 10 December 2026 from …". */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function writtenWords(line: string): string {
  return line.replace(/(\d{4})-(\d{2})-(\d{2})/, (_, y, m, d) => `${Number(d)} ${MONTHS[Number(m) - 1] ?? m} ${y}`).replace(/\.$/, "");
}
