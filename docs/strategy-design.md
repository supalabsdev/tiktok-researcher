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
| 1 | **In short** | exactly 3 lines, at most 30 words each | the three decisions, in plain words |
| 2 | **Formats** | 2 or 3 | a name; its job (reach, saves, or both); **the design** in 5 fixed fields; 2 or 3 proof posts; one line on how the app uses it |
| 3 | **Angles** | 3 or 4 | a name; one line; its job; 1 or 2 proof posts |
| 4 | **Topics** | 4 to 6, plus one **Avoid** line (at most 5 topics) | a name; its job; 1 proof post |
| 5 | **Hooks** | 8 to 12, under at most 5 hook shapes | the hook **verbatim**; its proof post. The whole hook bank is in `HOOKS.tsv` (§ 5) |
| 6 | **Rules** | 3 to 5 | one do or don't line; its source (a post, a user decision, the brain) |
| 7 | **The app's place** | one paragraph, at most 60 words | where the app sits in a post, and the proof |
| 8 | **Later** | at most 3 post picks, at most 5 reaction candidates | the post key and one line. For the content factory; folded on the page |
| 9 | **Changed** | at most 3 lines, only on a rewrite | what changed since the last strategy, and why |

**The design of a format** is what makes a strategy usable: the slideshow as it must look.
It has five fixed fields, one line each:

- **Slides** — how many, and the shape (for example, "hook, then 7 tips, no end slide").
- **Picture** — origin, subject and style (for example, "own iPhone photos of one cat at
  home, plain light"; "one flat black-cat drawing on a cream page"; "stick figures on
  white").
- **Text** — how much, where, what size (for example, "one line, top third, white with
  a black outline").
- **Last slide** — the ask, or none.
- **Sound** — the kind of sound, when the posts share one.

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

## In short
- Lead with what your cat's habits say about *you*: those posts are shared, not only saved.
- …

## Formats
### Owner confession, real photos
**Job:** reach
**Slides:** 6 to 9; the hook, then one confession a slide; no end slide
**Picture:** own iPhone photos of one cat at home, plain light, no staging
**Text:** one line a slide, top third, white with a black outline
**Last slide:** none, or the app as one more confession
**Sound:** a trending sound, low
**Proof:** tiktok:7648424634030771477, tiktok:7648638581749206294
**For Catwise:** the last confession is "I filmed her and the app told me what it meant".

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
| In short | the sections below | the agent, after it writes them |
| Formats | the niche post tables (`batches/<date>/BATCH.md`, the `Kind` and format tag columns); the per-post notes (picture, text, slides); the competitor teardowns, § formats (`research/<slug>/<app>/TEARDOWN.md`) | formats seen on 2 or more handles with winners; the design fields from the per-post notes of their best posts |
| Angles | the BATCH.md angle tag; the learnings' "Hook patterns seen" families | angles with winners on 2 or more handles; the job from saves/view against shares/view |
| Topics | the BATCH.md topic tag; the user's Study marks (`niche/marks.json`); `niche/CLEANUP.md` for **Avoid** | topics of winner posts; a topic only of Rule-out posts goes to Avoid |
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
- **In short**: three lines in large type. The only thing above the fold besides the head.
- **Formats**: one card each. The card shows the design as a row of three small slide
  sketches drawn from the design fields, then the five fields, then the proof posts as
  small chips (handle, views, saves or shares per view). A chip opens the post.
- **Angles** and **Topics**: one row each, with the job and one proof chip. **Avoid** is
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
- **Video formats.** The limit of 3 formats counts videos too. A niche led by video (a
  talking head, a POV clip) gets a video format with the same five fields (Slides becomes
  "Length and beats").
- **A rewrite.** After each later niche read the agent rewrites the file. The old one is
  kept as `STRATEGY.md.bak-<date>`, as ugckit keeps its other files, and **Changed** says
  what moved.
