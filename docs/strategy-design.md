# The strategy: the research's last step — design

Status: a design for review. Nothing in the Atlas, the skills or ugckit changes until it
is approved. The clickable mock is [`docs/mocks/strategy.html`](mocks/strategy.html).

## 1. The problem

The research ends at the niche read. That step appends to three findings files:
`learnings.md`, `anatomy.md` and `architecture.md`. They hold evidence, not decisions.

What catwise holds today (`organic-factory/apps/catwise/niche/`, read 2026-12-10):

| File | Size | What it is |
|---|---|---|
| `learnings.md` | 47 KB, 630 lines | 9 dated sections, each restating patterns, density, sound, visuals and who posts |
| `anatomy.md` | 83 KB, 412 lines | the post table, then 20 value tables; the hook shape table alone has 21 values, all with the same weight |
| `architecture.md` | 17 KB, 102 lines | the account table, then the tier and "Confirms" prose |

That is 168 KB for one app. Nothing in it says which 3 formats to make, which hooks to
use first, or what the slides should look like. The user has to read it all and decide.

## 2. The answer: one new last step, one short file, one page

- **Phase 5, "The strategy".** A new skill, `strategy`, runs right after `niche-read`. It
  reads the research and writes **`apps/<slug>/STRATEGY.md`**. No Monid call, no cost.
- **The page `/app/<slug>/strategy`.** It shows the file, one section after another, in
  the Atlas look. It is the research's end: when the file exists, phase 5 is done and the
  phase tracker goes away.
- **The three findings files get short.** They stay as the evidence log the strategy cites.
  The decisions move to the strategy (§ 6).

The research still ends before the content factory: no account set, no handles, no plan,
no posting. The strategy says *what works in this niche and how this app fits it*. ugckit
turns that into accounts, a plan and posts.

## 3. What `STRATEGY.md` holds

Fixed sections, in this order, with hard limits. The limits keep the page calm and force
the agent to choose. The whole file stays under 150 lines and about 10 KB.

| # | Section | Limit | Each item holds |
|---|---|---|---|
| 1 | **What works** | 2 sides, then 2 closing lines; one screen at most | for each side, **from the competitor apps** and **from the niche**: the point (one sentence, at most 15 words), then 3 to 5 evidence lines (at most 30 words each, each with its number and its proof, and at least one line on what does not work), then its source; then **They agree** and **They differ**, one line each |
| 2 | **In three lines** | exactly 3 lines, at most 30 words each | the three decisions, in plain words |
| 3 | **Formats** | 2 to 4, slideshows and videos | a name; its kind (slideshow or video); its job (reach, saves, or both); **the frames** and **the design** in fixed fields; 2 or 3 proof posts; one line on how the app uses it |
| 4 | **Topics** | 4 to 6, plus one **Avoid** line (at most 5 topics) | a name; its job; 1 proof post |
| 5 | **Angles** | 3 or 4 | a name; one line; its job; 1 or 2 proof posts |
| 6 | **Hooks** | 8 to 12, under at most 5 hook shapes | the hook **verbatim**; its proof post. The whole hook bank is in `HOOKS.tsv` (§ 5) |
| 7 | **Rules** | 3 to 5 | one do or don't line; its source (a post, a user decision, the brain) |
| 8 | **The app's place** | one paragraph, at most 60 words | where the app sits in a post, and the proof |
| 9 | **Later** | at most 3 post picks, at most 5 reaction candidates | the post key and one line. For the content factory; folded on the page |
| 10 | **Changed** | at most 3 lines, only on a rewrite | what changed since the last strategy, and why |

**What works** comes first because it is the "why" under the three decisions, and it
must brief the user well enough to act on. The competitor side says how the app
accounts reach: what the accounts do, their count, cadence and shape. The niche side
says what wins with the audience: what the top posts share, what gets views, what gets
saves or shares. Each side states its point first, readable alone, then 3 to 5 evidence
lines. Each line holds its number and links its proof: a post key (`tiktok:<id>`) for a
post, or `app:<slug>` for a competitor app's teardown. At least one line on each side
says what does **not** work; it starts with `Not:`. The section ends with where the two
sides agree and where they differ, one line each.

**The design of a format** is what makes a strategy usable: the post as it must look.
A format is a **slideshow** or a **video**, and each kind has its own fixed fields, one
line each. Both kinds end with **CTA**.

A slideshow has six fields:

- **Slides** — how many, and the shape (for example, "hook, then 7 tips, no end slide").
- **Picture** — origin, subject and style (for example, "own iPhone photos of one cat at
  home, plain light"; "one flat black-cat drawing on a cream page"; "stick figures on
  white").
- **Text** — how much, where, what size (for example, "one line, top third, white with
  a black outline").
- **Last slide** — what the last slide shows, or none.
- **Sound** — the kind of sound, when the posts share one.
- **CTA** — the one thing the viewer is asked to do (follow, save, comment, get the app),
  and where the ask sits (a slide, the caption, the voice); or "none", when the winners
  end without an ask.

A video has seven fields:

- **Length** — the seconds the winners run (for example, "55 to 80 s").
- **Beats** — the order, with times (for example, "hook 0–3 s, who I am, the question,
  the answer, a surprise, one thing to try").
- **Camera** — who or what is on screen, the framing and the set (for example, "one
  person, front camera, chest-up, a bedroom corner, jump cuts").
- **Text on screen** — the title card and the captions.
- **Ending** — the last line or shot.
- **Sound** — the voice, the music, or both.
- **CTA** — as for a slideshow.

**The frames.** Each format also has 4 or 5 frames: for a slideshow, the slides in order;
for a video, keyframes at their times. The page draws them from the fields, not from the
posts' pictures, and gives each frame one short label (for example, "1 the cover",
"0 s the hook"). The frames show what the fields say.

The examples in the brief fit the same fields: recipes as slideshows in a food app
(Picture: the dish, step by step, own camera; Slides: one step a slide), messy-house
photos shot on an iPhone in habit tracking (Picture: own iPhone, unstaged rooms), stick
figure cartoons in another niche (Picture: drawn, stick figures, one panel a slide).

### The grammar the page reads

The Atlas reads the file the same way it reads `learnings.md` today: fixed headings and
bold-led lines, no free tables. A post is always named by its key, `tiktok:<id>` (the key
`marks.json` and the Niche tab already use), so every proof links to its post.

```markdown
# Strategy — Catwise
Written 2026-12-10 from 71 niche posts in 30 batches and 5 competitor apps.

## What works
### From the competitor apps
**The reach sits on persona accounts: one face each, a few posts a day.**
- Roamy's 16 personas made 23.8M views on 774 posts; the top persona holds 29.7% of it. app:roamy
- A brand handle with a format of its own wins: Stronger's 5 brand handles hold 60.6% of its reach. app:stronger
- Not: a brand handle that plays a persona: @strongerwithlinda, 24,869 views in a 228M-view network. app:stronger
- …
Source: 5 teardowns: jobstep, potto, roamy, stronger, umax · 110 accounts, 4,832 posts
### From the niche
**One cat and one habit, read as a verdict on the owner.**
- The top slideshows are owner confessions: the same line on two accounts a day apart. tiktok:7648424634030771477 tiktok:7648638581749206294
- Not: an app slide in an advice deck gets the lowest saves of its batch, 0.53 to 0.88%. tiktok:7657658973415410977 tiktok:7660605513754823968
- …
Source: 71 posts in 30 batches · 20 videos in the talking-head study
**They agree:** one face or one cat, the same shape again and again, wins on both sides.
**They differ:** none of the five apps posts in the cat niche: they teach how to run the accounts, the niche teaches what to post.

## In three lines
- Lead with what your cat's habits say about *you*: those posts are shared, not only saved.
- …

## Formats
### Owner confession, real photos
**Kind:** slideshow
**Job:** reach
**Frames:** the hook | a worry | a worry | the answer | the last confession
**Slides:** 6 to 9; the hook, then one confession a slide; no end slide
**Picture:** own iPhone photos of one cat at home, plain light, no staging
**Text:** one line a slide, top third, white with a black outline
**Last slide:** none, or the app as one more confession
**Sound:** a trending sound, low
**CTA:** none; the winners end on the last confession
**Proof:** tiktok:7648424634030771477, tiktok:7648638581749206294
**For Catwise:** the last confession is "I filmed her and the app told me what it meant".

### The cat explainer, a talking head
**Kind:** video
**Job:** reach
**Frames:** 0 s the hook | 3 s who I am | 10 s the question | 30 s the answer | 50 s try it
**Length:** 55 to 80 s
**Beats:** the hook 0–3 s; who I am; "what's that about?"; the answer; a surprise; one thing to try
**Camera:** one person, front camera, chest-up, a bedroom corner, jump cuts; no cat needed
**Text on screen:** the hook as a title card for the whole video; word-by-word captions
**Ending:** "so maybe you should try it back"
**Sound:** the voice only, no music
**CTA:** "drop yours in the comments", said in the voice
**Proof:** tiktok:7675364042776513823, tiktok:7686828975573847326
**For Catwise:** reply to a photo comment ("what does it mean when she sits like this") with the app's card.

## Hooks
### Decoder with ACTUALLY or SECRETLY
- "weird signs your cat is ACTUALLY bonded with you" — tiktok:7709682616294853902
…
```

## 4. Where each item comes from

Every item names its proof, and every number on the page is read from the proof post's
row, not typed into the strategy. The agent decides; the files prove.

| Section | Read from | Chosen by |
|---|---|---|
| What works | from the competitor apps: the `competitor apps` section of the findings (`apps-learnings`) and the teardowns (`research/<slug>/<app>/TEARDOWN.md`); from the niche: the batch tables and the Niche tab's winners | on each side, the pattern with the most reach behind it as the point; the lines are the numbers that prove it, and the clearest failure. Agree and differ: the agent, after both sides |
| In three lines | the sections below | the agent, after it writes them |
| Formats | the niche post tables (`batches/<date>/BATCH.md`, the `Kind` and format tag columns); the per-post notes (picture, text, slides; for a video, the beats with their times, the camera and the transcript's first and last lines); the competitor teardowns, § formats (`research/<slug>/<app>/TEARDOWN.md`) | formats seen on 2 or more handles with winners; the design fields from the per-post notes of their best posts; the CTA from what the winners ask for, on the last slide, in the caption or in the voice |
| Topics | the BATCH.md topic tag; the user's Study marks (`niche/marks.json`); `niche/CLEANUP.md` for **Avoid** | topics of winner posts; a topic only of Rule-out posts goes to Avoid |
| Angles | the BATCH.md angle tag; the learnings' "Hook patterns seen" families | angles with winners on 2 or more handles; the job from saves/view against shares/view |
| Hooks | the hook bank `HOOKS.tsv`: the niche hooks (BATCH.md per-post notes) and the competitor apps' hooks (`TOP-POSTS.md`) | the best hook of each shape by views, the hook shapes from the brain's list |
| Rules | the user's decisions in chat and in `CLEANUP.md`; the learnings' "Contradicts" lines; the brain | rules that change what gets made; not general advice |
| The app's place | the `competitor apps` section of the findings (`apps-learnings`); the anatomy's product slot; `APP.md` hero features | the slot the app accounts use, matched to one hero feature that reads as a still |
| Later | "a video worth recreating" in BATCH.md; the teardown's single pick; BATCH.md "Reaction candidates" | as written there; nothing new is judged |

**A proof post must be a winner.** It is a post the Niche tab marks as a winner
(`lib/niche-win.ts`), or a teardown top post. A post the user ruled out is never proof.
A post the user marked Study is preferred over one with the same numbers.

**Jobs.** "Reach" when the proof posts' shares/view is above their saves/view; "saves"
when the reverse; "both" when both are above the niche median.

## 5. The hook bank

The hook bank stays and shows on the Strategy page, and every hook links to the post that
proves it.

- **`apps/<slug>/HOOKS.tsv`** is the whole bank. A script writes it, not the agent:
  `scripts/hook-bank.py <slug>` reads every BATCH.md per-post heading and every
  `TOP-POSTS.md` row, and writes one row a post: key, source (`niche` or the competitor
  app), handle, the hook verbatim, views, saves/view, shares/view. The agent adds one
  column, the shape, from the brain's list. Catwise has 71 niche hooks today.
- **The page** shows the 8 to 12 hooks the strategy chose, grouped by shape, then one fold,
  "The whole bank: 71 hooks", most views first. No picker and no filter in the fold.
- **A hook links to its post**: `/app/<slug>/niche/post/tiktok/<id>` for a niche post,
  the post page for a competitor post.

## 6. What happens to the three findings files

| File | Today | After |
|---|---|---|
| `learnings.md` | a long dated section per read: patterns, density, sound, visuals, who posts, videos, confirms | **trimmed**: one dated section per read, at most 20 lines: the source line, "Hook patterns seen" with numbers, and at most 3 lines of confirms, contradicts or new. The conclusions go to the strategy |
| `anatomy.md` | the post table, then 20 value tables with evidence lists | **the post table only**. The value tables stop: each value is already a column of the post table, and the strategy's format designs say which values matter |
| `architecture.md` | the account table, then tier and confirms prose | **the account table only** |

Existing files are not rewritten. The new rules apply to new reads. For catwise, the
target is a strategy of about 10 KB on top of the logs, in place of a 168 KB read.

The Niche tab keeps its findings section: it already shows only the newest dated section
and the post table. Its "parameter values" fold empties once the value tables stop; that
fold goes in the Atlas change.

## 7. The Strategy page

`/app/<slug>/strategy`, the mock's first screen. One column, the file's order, one thing
at a time.

- **The head**: "Strategy" and one line: what it was written from, and when.
- **What works**: a full section, with a heading like every other section, and no boxes.
  Two columns, "From the competitor apps" and "From the niche". Each column has its point
  in bold, large type, then its evidence lines in body text. Each line ends with its
  proof as a small chip: a post chip (handle, views, saves or shares) opens the post; an
  app chip opens that app on the Competitors tab. A `Not:` line is marked with a small
  ✕. The source is in small type under the column. Under both columns, after a rule:
  **They agree** and **They differ**, one line each. The whole section fits one screen.
  On a narrow screen the columns stack.
- **In three lines**: the three decisions, numbered, in large type, under their own
  heading, right under What works.
- **Formats**: one card each, with its kind (slideshow or video) and its job. The frames
  come first, across the full width of the card: 5 slides, or 5 video keyframes with their
  times, each with a short label. The fields come below the frames, one row each, and
  end with CTA. Then the proof posts as small chips (handle, views, saves or shares per
  view). A chip opens the post.
- **Topics**, then **Angles**: one row each, with the job and one proof chip. **Avoid** is
  one quiet line under the topics.
- **Hooks**: the chosen hooks under their shape, each with its proof chip; then the bank
  fold.
- **Rules** and **The app's place**: short lines.
- **Later**: one fold, closed, "For the content factory: post picks and reaction
  candidates".

No side column, no filters, no edit mode. The only controls are links and folds.

**Before the strategy exists** the page shows the same headings as quiet empty rooms
("fills at the strategy"), as the Niche tab does before the niche read.

### The Setup page, the tracker and the nav

- **Setup** gets a fifth card, "The strategy", with its state, like the other four.
  When all five phases are done, the head says "5 of 5 phases done" and one line under it
  leads to the strategy: "The research is done. Read the strategy." (the mock's second
  screen).
- **`/`** goes to the default app's Strategy page once it exists; before that, to its
  Setup page, as today.
- **The tracker** gets a fifth step, "The strategy". It shows on Niche, All posts and
  Competitors while any phase is not done, and goes away when the strategy is written
  (the mock's third screen shows the step in progress).
- **The nav** gets a fourth tab, "Strategy", first: Strategy, Niche, All posts,
  Competitors. Before the file exists it leads to the empty page.

## 8. What the build changes, once approved

- A new skill `template/.claude/skills/strategy/SKILL.md`; `niche-read` ends by starting it.
- `scripts/hook-bank.py` (free, offline) and a test for it.
- `lib/setup.ts`: phase 5; `lib/strategy.ts`: the parser, with tests on a fixture.
- The page `app/app/[slug]/strategy/`, the tracker's fifth step, the nav tab, `/`.
- `niche-read`, `apps-learnings`: the trimmed findings rules of § 6.
- `AGENTS.md`, both `CLAUDE.md` files, the README, the atlas skill: the research ends at
  the strategy.

## 9. Conflicts and open questions

- **The repo's own rule.** `CLAUDE.md` says: "Do not add a skill, a script or an Atlas page
  for a step after the niche read." The strategy is such a step. The build needs that
  rule changed to "after the strategy". This design round adds no skill, script or page.
- **ugckit reads the findings files.** The findings' shape is shared with ugckit (its
  `app-fit` reads them). Trimming them (§ 6) and the new `STRATEGY.md` must go together
  with a ugckit change. The overlap with ugckit's `app-fit` must be settled: the
  proposal is that `app-fit` reads `STRATEGY.md` and decides only the account set and
  the plan.
- **Four formats at most.** The limit is now 2 to 4, slideshows and videos together, so a
  niche with both kinds can show its best of each. The mock shows four for catwise: three
  slideshows and one talking-head video, taken from the 2026-10-01 talking-head study.
- **A rewrite.** After each later niche read the agent rewrites the file. The old one is
  kept as `STRATEGY.md.bak-<date>`, as ugckit keeps its other files, and **Changed** says
  what moved.
