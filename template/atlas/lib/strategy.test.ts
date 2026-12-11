/**
 * The strategy parser (lib/strategy.ts): no file, no network.
 * Run with `npm test` (node --test).
 */

import assert from "node:assert/strict";
import { test } from "node:test";

import { bulletOf, hookCount, jobLabel, parseHookBank, parseStrategy, proofsOf, sampleMediaOf, sampleOf, writtenWords } from "./strategy.ts";

const FIXTURE = `# Strategy — Demo
Written 2026-12-10 from 20 niche posts in 3 batches and 2 competitor apps.

## What works
- **Talk about the owner, not the cat.** The posts that reach furthest read a habit as a verdict on its owner. tiktok:7000000000000000001
- **One shape, again and again.** The accounts that grow repeat one layout.
- …
- Not: **the app in the middle of the advice.** An app slide gets the lowest saves. tiktok:7000000000000000002/saves
- **Not: a brand account that plays a person.** It fails. app:appy

**Agree and differ:** both sides reward one clear shape.

## In three lines
- Lead with what your cat's habits say about *you*.
- Make two formats.
- The app takes the last slide.

## Formats
### Owner confession, real photos
**Kind:** slideshow
**Job:** reach
**Frames:** 1 the hook | 2 a worry | 3–8 one a slide | 9 the app's card | 10 the last
**Samples:** tiktok:7000000000000000001 slide 1 | tiktok:7000000000000000001 slide 2 | — | tiktok:7000000000000000003 slide 6 | tiktok:7000000000000000003 slide 7
**Slides:** 6 to 9; the hook, then one confession a slide
**Picture:** own iPhone photos of one cat at home
**CTA:** none
**Proof:** tiktok:7000000000000000001, tiktok:7000000000000000003
**For Demo:** the last confession is the app.

### The explainer, a talking head
**Kind:** video
**Job:** reach and saves
**Frames:** 0 s the hook | 3 s who I am | 50 s try it
**Samples:** tiktok:7000000000000000004 0 s | tiktok:7000000000000000004 at 3s
**Length:** 55 to 80 s
**CTA:** comment, in the voice
**Proof:** tiktok:7000000000000000004

## Topics
- **Bond and love signs** — reach. tiktok:7000000000000000001
- **Kitten training** — saves. The lessons kept for later. tiktok:7000000000000000003

**Avoid:** breeds, lifespan.

## Angles
- **What you are to your cat** — reach. The habit as a verdict on the owner. tiktok:7000000000000000001

## Hooks
### Decoder with ACTUALLY
- "weird signs your cat is ACTUALLY bonded with you" — tiktok:7000000000000000001
- "what your cat SECRETLY does" — tiktok:7000000000000000003
### A self-test
- "SIGNS THAT YOU'VE DONE A GREAT JOB" — tiktok:7000000000000000004

## Rules
- **One cat through the whole deck.** The decks that reach keep one cat.
- **Check the spelling twice.** The post with typos is the weakest. tiktok:7000000000000000002

## The app's place
No one in the niche promotes an app. The app sits on the last slide. tiktok:7000000000000000001

## Later
### Post picks
- tiktok:7000000000000000004 the bath video, worth a version of our own
### Reaction candidates
None in the batches read.
`;

test("the head: the app and the written line, with its date", () => {
  const s = parseStrategy(FIXTURE);
  assert.equal(s.app, "Demo");
  assert.equal(s.date, "2026-12-10");
  assert.equal(writtenWords(s.written), "Written 10 December 2026 from 20 niche posts in 3 batches and 2 competitor apps");
});

test("what works: the bullets, the Not bullets either way, the proofs, the closing line", () => {
  const s = parseStrategy(FIXTURE);
  assert.equal(s.works.length, 4);
  assert.deepEqual(s.works.map((w) => w.not), [false, false, true, true]);
  assert.equal(s.works[0].name, "Talk about the owner, not the cat.");
  assert.equal(s.works[0].text, "The posts that reach furthest read a habit as a verdict on its owner.");
  assert.deepEqual(s.works[0].proofs, [{ kind: "tiktok", id: "7000000000000000001", show: null }]);
  assert.deepEqual(s.works[1].proofs, []);
  assert.deepEqual(s.works[2].proofs, [{ kind: "tiktok", id: "7000000000000000002", show: "saves" }]);
  assert.equal(s.works[3].name, "a brand account that plays a person.");
  assert.deepEqual(s.works[3].proofs, [{ kind: "app", slug: "appy" }]);
  assert.equal(s.meet, "both sides reward one clear shape.");
});

test("in three lines: three lines, the markdown kept", () => {
  const s = parseStrategy(FIXTURE);
  assert.deepEqual(s.short, ["Lead with what your cat's habits say about *you*.", "Make two formats.", "The app takes the last slide."]);
});

test("formats: kind, job, frames, fields in order, proofs and the app's line", () => {
  const [a, b] = parseStrategy(FIXTURE).formats;
  assert.equal(a.name, "Owner confession, real photos");
  assert.equal(a.kind, "slideshow");
  assert.equal(a.job, "reach");
  assert.deepEqual(a.frames, ["1 the hook", "2 a worry", "3–8 one a slide", "9 the app's card", "10 the last"]);
  assert.deepEqual(a.fields.map((f) => f.key), ["Slides", "Picture", "CTA"]);
  assert.equal(a.proofs.length, 2);
  assert.deepEqual(a.forApp, { key: "For Demo", value: "the last confession is the app." });
  assert.equal(b.kind, "video");
  assert.equal(b.job, "both");
  assert.equal(jobLabel(b.job), "reach and saves");
  assert.deepEqual(b.fields.map((f) => f.key), ["Length", "CTA"]);
  /* The Samples line is no field: one sample a frame, in order; "—" keeps a frame drawn. */
  assert.equal(a.samples.length, 5);
  assert.deepEqual(a.samples[0], { id: "7000000000000000001", slide: 1, at: null });
  assert.equal(a.samples[2], null);
  assert.deepEqual(a.samples[4], { id: "7000000000000000003", slide: 7, at: null });
  assert.deepEqual(b.samples, [{ id: "7000000000000000004", slide: null, at: 0 }, { id: "7000000000000000004", slide: null, at: 3 }]);
});

test("sampleOf: a slide or a second, in the ways an agent writes them; anything else is no sample", () => {
  const id = "7597489027956133151";
  assert.deepEqual(sampleOf(`tiktok:${id} slide 3`), { id, slide: 3, at: null });
  assert.deepEqual(sampleOf(` tiktok:${id} #4 `), { id, slide: 4, at: null });
  assert.deepEqual(sampleOf(`tiktok:${id} 12 s`), { id, slide: null, at: 12 });
  assert.deepEqual(sampleOf(`tiktok:${id} at 2.5s`), { id, slide: null, at: 2.5 });
  assert.deepEqual(sampleOf(`tiktok:${id} 1:05`), { id, slide: null, at: 65 });
  assert.equal(sampleOf("—"), null);
  assert.equal(sampleOf(`tiktok:${id}`), null);
  assert.equal(sampleOf(`tiktok:${id} slide 0`), null);
  assert.equal(sampleOf("app:rhyme slide 1"), null);
});

test("sampleMediaOf: the slide in number order, a contact sheet's cell, the video at its second, the cover, else nothing", () => {
  const B = "/media/x/7";
  const slides = ["slide-10.jpg", "slide-02.jpg", "slide-01.jpg", "post.json"];
  assert.equal(sampleMediaOf(slides, B, { id: "7", slide: 2, at: null })?.src, `${B}/slide-02.jpg`);
  assert.equal(sampleMediaOf(slides, B, { id: "7", slide: 3, at: null })?.src, `${B}/slide-10.jpg`);
  assert.equal(sampleMediaOf(slides, B, { id: "7", slide: 4, at: null }), null);
  /* Slide 1 with no slides on disk: the folder's cover, else the niche cover. */
  assert.equal(sampleMediaOf(["cover.jpg"], B, { id: "7", slide: 1, at: null })?.src, `${B}/cover.jpg`);
  assert.equal(sampleMediaOf([], B, { id: "7", slide: 1, at: null }, "/media/c.jpg")?.src, "/media/c.jpg");
  /* A video: second 23 is sheet 2, cell 7 (row 1, column 3); with no sheet, the video itself. */
  const vid = ["video.mp4", "sheet-1.jpg", "sheet-2.jpg", "cover.jpg"];
  assert.deepEqual(sampleMediaOf(vid, B, { id: "7", slide: null, at: 23 }), { src: `${B}/sheet-2.jpg`, video: false, at: 23, cell: { col: 3, row: 1 } });
  assert.deepEqual(sampleMediaOf(vid, B, { id: "7", slide: null, at: 40 }), { src: `${B}/video.mp4`, video: true, at: 40, cell: null });
  assert.deepEqual(sampleMediaOf(["video.mp4"], B, { id: "7", slide: null, at: 4 }), { src: `${B}/video.mp4`, video: true, at: 4, cell: null });
  /* No video: the cover stands for second 0 only. */
  assert.equal(sampleMediaOf(["cover.jpg"], B, { id: "7", slide: null, at: 0 })?.src, `${B}/cover.jpg`);
  assert.equal(sampleMediaOf(["cover.jpg"], B, { id: "7", slide: null, at: 5 }), null);
});

test("topics, avoid, angles and rules: one row each", () => {
  const s = parseStrategy(FIXTURE);
  assert.deepEqual(s.topics.map((t) => [t.name, t.job, t.text]), [["Bond and love signs", "reach", ""], ["Kitten training", "saves", "The lessons kept for later."]]);
  assert.equal(s.avoid, "breeds, lifespan.");
  assert.equal(s.angles[0].text, "The habit as a verdict on the owner.");
  assert.equal(s.rules.length, 2);
  assert.equal(s.rules[1].proofs.length, 1);
});

test("hooks: verbatim, under their shapes, each with its proof", () => {
  const s = parseStrategy(FIXTURE);
  assert.equal(hookCount(s), 3);
  assert.equal(s.hooks[0].shape, "Decoder with ACTUALLY");
  assert.equal(s.hooks[0].hooks[0].hook, "weird signs your cat is ACTUALLY bonded with you");
  assert.equal(s.hooks[0].hooks[0].proofs[0].kind, "tiktok");
});

test("the app's place and later", () => {
  const s = parseStrategy(FIXTURE);
  assert.equal(s.place, "No one in the niche promotes an app. The app sits on the last slide.");
  assert.equal(s.placeProofs.length, 1);
  assert.equal(s.later.picks.length, 1);
  assert.equal(s.later.picks[0].text, "the bath video, worth a version of our own");
  assert.equal(s.later.reactions.length, 0);
  assert.equal(s.later.note, "None in the batches read.");
  assert.deepEqual(s.changed, []);
});

test("an empty or foreign file parses to empty sections, not an error", () => {
  const s = parseStrategy("just some text\n");
  assert.equal(s.works.length, 0);
  assert.equal(s.formats.length, 0);
  assert.equal(s.date, null);
});

test("a bullet with no bold and a proof list", () => {
  assert.deepEqual(bulletOf("- plain line tiktok:7000000000000000009"), { name: "", text: "plain line", job: null, proofs: [{ kind: "tiktok", id: "7000000000000000009", show: null }], not: false });
  assert.equal(proofsOf("a, tiktok:7000000000000000001, tiktok:7000000000000000002").rest, "a");
});

test("the hook bank: rows by views, keys checked, the agent's shape kept", () => {
  const rows = parseHookBank("key\tsource\thandle\thook\tviews\tsaves_view\tshares_view\tshape\ntiktok:1000001\tniche\t@a\tsmall\t10\t1%\t2%\t\nbad\tniche\t@b\tx\t99\t\t\t\ntiktok:1000002\tappy\t@c\tbig\t200\t\t\tconfession\n");
  assert.deepEqual(rows.map((r) => [r.id, r.views, r.shape]), [["1000002", 200, "confession"], ["1000001", 10, ""]]);
});
