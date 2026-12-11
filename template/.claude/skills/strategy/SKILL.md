---
name: strategy
description: Phase 5, the research's last step — after the niche read, gather the hook bank (scripts/hook-bank.py → HOOKS.tsv) and write apps/<slug>/STRATEGY.md, one short file in fixed sections: what works, the three decisions, 2 to 4 formats with their design, topics, angles, hooks, rules and the app's place, every item with its proof post. The Atlas shows it on the Strategy page. No Monid call, no cost.
---

# Phase 5 — the strategy (strategy)

    scripts/hook-bank.py <slug>        every hook the research read, one row a post, in apps/<slug>/HOOKS.tsv

The findings files hold evidence, not decisions. This step decides: it reads the research
on disk and writes **`apps/<slug>/STRATEGY.md`**, about 10 KB and under 150 lines, that
says what works in this niche, what to make, how each post must look and where the app
sits. The Atlas shows it at `/app/<slug>/strategy`. Run it right after `niche-read`, without
asking; it costs nothing. The research ends here: the account set, the handles, the plan
and the posting are the content factory's (ugckit), which reads this file.

## 1. The hook bank

Run `scripts/hook-bank.py <slug>`. It reads every `BATCH.md` per-post heading and every
competitor app's `TOP-POSTS.md`, and writes `HOOKS.tsv`: key, source, handle, hook
(verbatim), views, saves/view, shares/view, shape. Then fill the last column, **shape**,
for every row, with the hook shapes of `brain/learnings-slideshows.md` (a shape of your
own only when none fits; keep it to a few words). Edit only that column. A second run of
the script keeps the shapes already written.

## 2. Read

In this order, and nothing in `brain/` is changed:

- The niche read, the main source: `apps/<slug>/niche/learnings.md` (every dated section),
  `anatomy.md` (the post table), `architecture.md` (the account table), and the batch files
  `niche/batches/<date>/BATCH.md` (the tables, the per-post notes, the Videos section, the
  "worth recreating" lines and the Reaction candidates).
- The user's marks and rules: `niche/marks.json` (Study and Rule out),
  `niche/CLEANUP.md` when it exists, and what the user decided in the conversation.
- The competitor apps: the `competitor apps` section of `learnings.md`, then each
  `research/<slug>/<app>/TEARDOWN.md` § formats and its single pick, only to add to the
  niche read. The teardowns are not the main source.
- The app: `apps/<slug>/APP.md`, its hero features.

## 3. Write `apps/<slug>/STRATEGY.md`

Fixed sections, in this order, with hard limits. The limits keep the page calm and make
you choose.

| # | Section | Limit | Each item holds |
|---|---|---|---|
| 1 | What works | 4 to 6 bullets, 1 or 2 `Not:` bullets, 1 closing line | a pattern in bold (at most 8 words), then one or two sentences in your own words (at most 35 words); at most one proof, optional. Then **Agree and differ**, one line |
| 2 | In three lines | exactly 3 lines, at most 30 words each | the three decisions, in plain words |
| 3 | Formats | 2 to 4, slideshows and videos | a name; Kind; Job; Frames; Samples (one real picture a frame); the design fields; 2 or 3 proof posts; one line for the app |
| 4 | Topics | 4 to 6, plus one **Avoid** line (at most 5 topics) | a name; its job; 1 proof post |
| 5 | Angles | 3 or 4 | a name; its job; one line; 1 or 2 proof posts |
| 6 | Hooks | 8 to 12, under at most 5 hook shapes | the hook **verbatim**, as in `HOOKS.tsv`; its proof post |
| 7 | Rules | 3 to 5 | one do or don't line in bold; one line on its source (a post, a user decision, the brain) |
| 8 | The app's place | one paragraph, at most 60 words | where the app sits in a post, and the proof |
| 9 | Later | at most 3 post picks, at most 5 reaction candidates | the post key and one line, as the batch files wrote them |
| 10 | Changed | at most 3 lines, only on a rewrite | what changed since the last strategy, and why |

**What works** is a summary in your own words, drawn from the niche and the competitor
apps together. Each bullet states a pattern seen on more than one post or account: not a
quote, and not one post's numbers. One or two bullets say what does **not** work.
**Agree and differ** says in one line where the niche and the competitor apps agree and
where they differ; leave it out when it adds nothing.

**A format** is a slideshow or a video, and each kind has fixed design fields, one line
each, in this order. A slideshow: **Slides** (how many, and the shape), **Picture**
(origin, subject and style), **Text** (how much, where, what size), **Last slide**,
**Sound**, **CTA**. A video: **Length**, **Beats** (the order, with times), **Camera**
(who or what is on screen, the framing, the set), **Text on screen**, **Ending**,
**Sound**, **CTA**. The CTA is the one thing the viewer is asked to do, and where the ask
sits (a slide, the caption, the voice), or "none" when the winners end without an ask.
**Frames** names 4 or 5 frames, separated by `|`: the slides in order with their numbers
("1 the cover", "3–8 one behavior a slide"), or the video's keyframes with their times
("0 s the hook"). A format is seen on 2 or more handles with winners; its design comes
from the per-post notes of its best posts.

**Samples** gives each frame a real picture from a proof post, one sample a frame, in the
order of the Frames line, separated by `|`: `tiktok:<id> slide <n>` (slide n of a
slideshow) or `tiktok:<id> <s> s` (a video's frame at second s). The page shows that
slide or that video frame with its text, and the frame opens the post. Pick them so the
row reads as the format's sequence: the cover or the hook first, then the body, then the
app's slide or the screen, then the end, and each picture matches its frame's label
(frame 3 "a map of pins" is a slide that shows a map of pins). The samples may come from
different proof posts. Look at the pictures before you write the line:

- a niche batch post: `apps/<slug>/niche/batches/<date>/<handle>/<id>/slide-NN.jpg`, or
  for a video `video.mp4` and its contact sheets `sheet-N.jpg` (4×4 frames at 1 frame a
  second: sheet 1 is seconds 0 to 15, read left to right, top to bottom);
- a harvested post: `research/<slug>/<app>/<handle>/<id>/slide-NN.jpg` or `video.mp4`
  (to see its seconds, make a sheet in a temporary folder, for example
  `ffmpeg -i video.mp4 -vf "fps=1,scale=150:266,tile=10x8" -frames:v 1 /tmp/peek.jpg`;
  never write into the research folders).

Use only pictures already on disk: never fetch a post for a sample, and spend nothing.
When no proof post on disk shows a frame, write `—` in its place: the page then draws
that frame from the fields, so the Picture, Text, Camera and Text on screen lines must
still say what the post looks like.

### The grammar the page reads

Fixed headings and bold-led lines; no tables, no other markdown. A proof is a post key,
`tiktok:<id>`, or a competitor app, `app:<app>`. A post key can name the rate its chip
shows: `tiktok:<id>/saves` or `tiktok:<id>/shares` (else the higher one). A job is
`reach`, `saves` or `both`.

```markdown
# Strategy — <App>
Written <YYYY-MM-DD> from <N> niche posts in <B> batches and <A> competitor apps.

## What works
- **<The pattern.>** <One or two sentences.> tiktok:<id>
- Not: **<what does not work.>** <One sentence.> tiktok:<id>/saves

**Agree and differ:** <one line>

## In three lines
- <decision one>
- <decision two>
- <decision three>

## Formats
### <Format name>
**Kind:** slideshow
**Job:** reach
**Frames:** 1 the hook | 2 a worry | 3–8 one a slide | 9 the app's card | 10 the last one
**Samples:** tiktok:<id> slide 1 | tiktok:<id> slide 2 | tiktok:<id> slide 4 | tiktok:<id> slide 9 | —
**Slides:** …
**Picture:** …
**Text:** …
**Last slide:** …
**Sound:** …
**CTA:** …
**Proof:** tiktok:<id>, tiktok:<id>
**For <App>:** <how the app uses it, one line>

## Topics
- **<Topic>** — reach. tiktok:<id>

**Avoid:** <topics, at most 5>

## Angles
- **<Angle>** — saves. <One line.> tiktok:<id>

## Hooks
### <Hook shape>
- "<the hook, verbatim>" — tiktok:<id>

## Rules
- **<Do or don't.>** <Its source, one line.> [tiktok:<id>]

## The app's place
<One paragraph.> [tiktok:<id>]

## Later
### Post picks
- tiktok:<id> <one line>
### Reaction candidates
- tiktok:<id> <the range in seconds and what the face does>
```

### The proof rules

- Every proof is a **winner**: a niche post with 50,000 views or more and saves/view at
  the niche median or above (the Niche tab's rule, `lib/niche-win.ts`), or a competitor
  app's top post (`TOP-POSTS.md`). A post the user ruled out (`marks.json`, `out`) is
  never proof. A Study post is preferred over one with the same numbers.
- Every number on the page is read from the proof post's own row, so do not type a
  post's numbers into a bullet where the chip already shows them.
- **Jobs**: "reach" when the proof posts' shares/view is above their saves/view, "saves"
  when the reverse, "both" when both are above the niche median.
- Hooks are copied from `HOOKS.tsv` verbatim: spelling, capitals, emoji. Pick the best
  hook of each shape by views.
- Rules change what gets made; no general advice.

## 4. A rewrite

After a later niche read (a new batch, the weekly refresh), run this skill again. Copy
the old file to `STRATEGY.md.bak-<YYYY-MM-DD>` first, run the hook bank again, rewrite
the file, and fill **Changed** with at most 3 lines: what moved, and why.

## Finish

    scripts/state.py set <slug> niche-strategy done

Check the page: `/app/<slug>/strategy` shows every section, and no chip says a post is
missing (a missing post is a proof key that is not in the research files: fix the key).
Then open it, the research's end: `scripts/atlas.sh --open "/app/<slug>/strategy"`.
Report the file's size and lines, the counts (formats, topics, angles, hooks), the three
lines, and the hooks in the bank. The research is done. The account set, the handles,
the plan and production belong to the content factory, ugckit.
