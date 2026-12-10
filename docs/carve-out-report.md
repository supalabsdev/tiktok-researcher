# Carve-out report: the TikTok Researcher from ugckit

Date: 2026-12-10. Source: ugckit, branch `app-first-setup`, commit `3e0f8b7` (read only,
exported with `git archive`; nothing in the ugckit repo was changed). Scope: steps 1 to
20 of `research-flow-2026-12-09.md`, from the install to the niche read.

## The result

- `install.sh` installs a research workspace on its own, from a clone of this repo. A
  second run on the same folder upgrades it and keeps the user's changed files.
- `template/` is the workspace: 13 skills, 20 scripts, the brain, the Atlas, the
  `researcher` command, and a research-only `AGENTS.md` and `CLAUDE.md`.
- The Atlas has three tabs: Niche, All posts and Atlas. There is no Home tab.
- Tests: `tests/run-all.sh`. On 2026-12-10, all pass: niche marks 12/12, install 15/15,
  Atlas libraries 56/56, the type check, and `next build` (15 routes).
- A live run of the installed Atlas: `/` goes to `/atlas`; the Atlas tab, the orb, All
  posts, the Niche tab and the map answer 200; the home base, the studio,
  strategy and reactions answer 404. (Since the correction below, the canvas answers 200.) `./researcher atlas --open` works.
- Money: no paid search ran. Each paid script ran with no key and stopped before any
  call. Spend: $0.00.

## What was carved out (kept)

| Part | Kept | Notes |
|---|---|---|
| Skills | `setup`, `product`, `apps`, `network`, `harvest`, `teardown`, `apps-learnings`, `niche-search`, `niche-hunt`, `niche-fetch`, `niche-curate`, `niche-read`, `atlas` (13 of 42) | Trimmed to the research. They open the canvas as ugckit does. |
| Scripts | `apps.sh`, `network.sh`, `harvest.sh`, `teardown.sh`, `monid.sh`, `search_norm.py`, `research_rows.py`, `niche-search.sh`, `niche-import.sh`, `niche-fetch.sh`, `niche-raw.py`, `niche-stats.py`, `niche-marks.py`, `product-facts.sh`, `app-icon.sh`, `state.py`, `doctor.py`, `setkey.py`, `atlas.sh`, `lib/post-media.sh` | `doctor.py`, `setkey.py` and `state.py` lost their video, Supagen, Codex and Post Bridge parts. |
| Monid and TikHub endpoints | Every chain of steps 5 to 20, in the flow doc's order | The post search (TikHub video search → ScrapeCreators → apidojo); the Photo tab (TikHub → AnyAPI); the general search (TikHub → ScrapeCreators top); the account search (EveryInfra → AnyAPI → ScrapeCreators); the bios (LiteScrape → Crawl4AI → AnyAPI); the comments (scraptik first in R2, then TikHub → ScrapeCreators → AnyAPI); a creator's posts (popular: apidojo → ScrapeCreators → TikHub; latest: apidojo → TikHub → ScrapeCreators); one post with fresh links (LiteScrape → ScrapeCreators); the Monid lock, the run recovery and the wallet check. |
| Brain | `learnings-slideshows.md`, `SLIDESHOW-ANATOMY.md`, `ACCOUNT-ARCHITECTURE.md`, `README.md` | The three files `apps-learnings` and `niche-read` read. |
| Docs | `docs/niche-cleanup.example.md` | The shape of `CLEANUP.md`. |
| Atlas | The Atlas tab (flat view and orb), Niche tab and niche post page, All posts, and the research pages under the Atlas tab (`/orb`, `/brand`, `/account`, `/post`, `/thread`, `/map`), the live updates, the marks API, the media route | 103 of 209 files. |
| Tests | `tests/niche-marks/run.py` (from ugckit), `tests/install/run.sh` (new), `tests/run-all.sh` (new), the Atlas library tests of the kept libraries | |

## What was left out

- **Skills (29):** `account-architecture`, `app-fit`, `callout`, `character-assemble`,
  `character-composite`, `character-deliver`, `character-generate`, `character-motion`,
  `character-review`, `character-shots`, `character-voice`, `deck`, `handles`, `images`,
  `persona-identity`, `plan`, `post`, `posting-provider`, `read`, `reference-read`,
  `render`, `screens`, `slideshow-review`, `supagen-setup`, `sync`, `video-fit`,
  `video-lock`, `video-plan`, `video-script`.
- **Scripts:** `character/`, `planning/` (the reaction library and video planning),
  `reference/`, `codex-images.sh`, `images.sh`, `hashtag-pool.sh`, `library.py`,
  `posting-*.mjs`, `render-*.mjs`, `supagen.py`, `lib/posting/`, `lib/atlas-run.mjs`.
- **Endpoints:** the hashtag chain (TikHub hashtag search → MrScraper) and its
  normaliser. It serves step 24 (the hashtag pool), after the scope.
- **Brain:** `VIDEO-ANATOMY.md`, `video-patterns.json`, `learnings-video.md`.
- **Docs:** `docs/character/`, `character-model-known.md`, `instagram.md`,
  `product-screens.example.md`, `reading.example.json`.
- **Atlas:** the Home tab and the root workspace page, phases 5 to 8 of the canvas, the Studio, Handles,
  Strategy and Reactions tabs and their pages, the production and reaction APIs, "Our
  posts" in All posts, the reaction control on the post pages, and the libraries,
  components and tests that only they used (production, video, Post Bridge, outcome,
  handles, plan, callout and more).
- **Install:** the Supagen MCP step, the character failure ledger, ugckit's list of
  retired files, and the ugckit version migrations in `setup` § 0.
- **Tests:** `character-bridge`, `demo-layout`, `reaction-hook`, `reaction-library`,
  `reference-read`, `video-planning`.
- **Contract:** hard rules 1, 2, 4 to 7, 15 and 16 (video generation, posting and
  production). The other rules keep their ugckit numbers.

## Changes beyond cutting

1. **The canvas stays, cut to phases 1 to 4.** (Corrected on 2026-12-10: the first cut
   removed the canvas and put its competitor slots at the top of the Atlas tab. That
   was a redesign, and it was reverted.) The canvas is at `/app/<slug>/canvas`, as in
   ugckit, with no tab in the nav. The Atlas tab is ugckit's again, with its link
   "Phase 3 on the canvas". Setup, `product` and `apps` open the canvas, as the flow doc
   says (steps 3 to 7).
2. **The command is `./researcher`,** not `./ugckit`. The install files are
   `.researcher-version`, `.researcher-manifest` and `.researcher-backup/`. The Monid CLI
   key label is `tiktok-researcher`. The Atlas wordmark says "TikTok Researcher". The tab
   names stay as they were.
3. **Step 20, the reaction library:** `niche-read` now writes the reaction candidates
   (the post key, the range, a few words) under **Reaction candidates** in `BATCH.md`.
   It no longer calls `scripts/planning/reactions.py`.
4. **Step 18, the pick:** `teardown` marks the pick in the ledger with
   `state.py handle-set <project> <app> <handle> winner <post-id>`. In ugckit, the
   reference read set this mark later.
5. **`state.py`** knows the research stages only, and keeps any other stage that a ledger
   shared with ugckit holds.
6. **`doctor.py`** checks only what the research needs: the tools, the brain, the
   `.venv`, the transcription package (as information), the Monid key and the agent link.

## After the carve-out: the strategy (phase 5)

Added on 2026-12-10, after the approved design (`docs/strategy-design.md`, the mock
`docs/mocks/strategy.html`). The research now ends one step later, at the strategy:

- A 14th skill, `strategy`, runs right after `niche-read`. It runs `scripts/hook-bank.py`
  (`apps/<slug>/HOOKS.tsv`, the hook bank) and writes `apps/<slug>/STRATEGY.md`: what
  works, the three decisions, 2 to 4 formats with their design, topics, angles, hooks,
  rules, the app's place, and the post picks and reaction candidates for later.
- The Atlas has a Strategy tab, `/app/<slug>/strategy`, first in the nav; the Setup page
  and the phase tracker have a fifth phase; `/` goes to the Strategy page once it exists.
- The ledger stage is `niche-strategy`, not `strategy`: ugckit's own `strategy` stage
  (the app fit and the plan, after the handles) keeps its name and its meaning.
- The findings get short for new reads: one `learnings.md` section of at most 20 lines
  per read, the post table alone in `anatomy.md`, the account table alone in
  `architecture.md`. The Niche tab no longer shows the "values seen" fold. Existing
  files are not rewritten.

**ugckit does not use this repo yet, and nothing in ugckit was changed.** When ugckit
links to this repo (open decision 3), it must:

- read `apps/<slug>/STRATEGY.md` (and `HOOKS.tsv`) as the research's output: the proposal
  is that `app-fit` starts from it and decides only the account set and the plan, and
  that the post picks and reaction candidates of its **Later** section feed ugckit's
  recreation and reaction steps;
- stop expecting the findings' value tables and long prose sections in new reads;
- know the ledger stage `niche-strategy` beside its own `strategy` stage;
- settle the Strategy tab: ugckit's Atlas has a Strategy tab of its own (open decision 4).

## Open decisions for the user

1. **The canvas.** Decided: the canvas stays as in ugckit, with the four research phases
   and no tab.
2. **The names.** Is `./researcher` the right command name, and "TikTok Researcher" the
   right wordmark?
3. **How ugckit uses this repo.** Options: (a) ugckit's installer runs this repo's
   `install.sh` first, then adds the factory on top (recommended: one source for the
   research, and the same workspace layout); (b) a git submodule or subtree of
   `template/`; (c) a copy. ugckit must then also read `BATCH.md`'s reaction candidates
   and the ledger's `winner` mark (changes 3 and 4), and the strategy (§ After the
   carve-out: the strategy).
4. **The Atlas in ugckit.** ugckit needs its Home, Studio, Handles, Strategy and
   Reactions tabs back. Should ugckit keep its own full Atlas, or add its tabs to this
   one?
5. **The flow doc.** Step 1's install command (the ugckit clone) differs here. Should the flow doc get a research-only version?
6. **The remote install path.** `curl … | sh` and `./researcher update` fetch
   `github.com/supalabsdev/tiktok-researcher`, branch `main`. They work only after a
   push. Nothing was pushed. Push when you approve.
7. **A license.** ugckit has a LICENSE file and is open source. This repo is private and
   has none. Is that intended?
8. **The hashtag chain.** It was removed as step 24. If ugckit uses this repo's
   `monid.sh`, the hashtag pool needs the chain back, in ugckit or here.
9. **Instagram code in the Atlas.** The research is TikTok only, but the Niche tab keeps
   the platform switch and icons. Remove them, or keep them for later?
10. **CSS.** `production.css` and `endproduct.css` stay, because the kept pages use
    some of their classes. A later pass can cut the unused rules.

## Known issues (also in ugckit, not changed here)

- **The Atlas build fetches Google fonts.** With no network, or a failed font fetch,
  `next build` fails on `next/font`. A second run usually passes. Self-hosting the two
  fonts would remove this.
- **`niche-search.sh` with no Monid key** does not stop at once: the guard refuses every
  call, so nothing is spent, but the script walks each fallback chain and prints the
  refusal for each one. `apps.sh` stops at once. A `monid_ready || exit 1` at the start of
  `niche-search.sh` would match it.
