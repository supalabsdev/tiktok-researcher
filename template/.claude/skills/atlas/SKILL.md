---
name: atlas
description: Starts the Atlas on http://localhost:3220 and walks the user through it by URL. Four tabs, Strategy, Niche, All posts and Competitors; under the Competitors tab, the orb, a page per app, account, post and thread, and the map; and each app's Setup page, the phases as cards down to the strategy. There is no Home tab. Not a stage; run it whenever there is something new to look at.
---

# The Atlas

The Atlas is the one interface of the researcher. It has four tabs, in this order:
**Strategy**, **Niche**, **All posts** and **Competitors** (at `/app/<slug>/competitors`).
There is no Home tab: `/` goes to the default app's Strategy page once its `STRATEGY.md`
exists, else to its Setup page.
Each app also has its Setup page, `/app/<slug>/setup`: the phases as cards, one under the
other, from setup down to the strategy. It has no tab. Every page of an app lives at
`/app/<slug>/<page>`. The folder is `atlas/` and the command `researcher atlas`.

    scripts/atlas.sh            # rebuilds the index, serves http://localhost:3220
    scripts/atlas.sh --index    # rebuild the index only
    scripts/atlas.sh --dev      # the development server, only to change the Atlas code
    scripts/atlas.sh --open "<path>"   # send the open Atlas to a page (§ The live Atlas)

`install.sh` installs the Node dependencies. If they are missing (Node came after the
install), the first run installs them and takes a minute or two; say so before you start
it. It needs Node 22.18+; if `node` is missing, say how to install it and stop.

## When to run it

- **In setup, right after the install checks** (the `setup` skill, step 1): start the
  server in the background, and open no page. There is no blank Setup page.
- **As soon as the app's name is known** (the `setup` skill, § 2): make its workspace
  (`state.py init <slug>`) and open `http://localhost:3220/app/<slug>/setup`, its Setup page
  (the phase cards), in the same turn. The user watches each phase fill in from there. It stays running.
- When the `harvest` starts: send it to `/app/<project>/posts`. Each creator lands as
  it is pulled, a creator below the bar with its 10 popular posts and the mark; start the
  Atlas again only if it is not running.
- After `harvest` and `teardown`: the videos, slides, notes and the thirteen headings
  appear.
- Whenever the user asks what the research found. The Atlas is the answer; a list in
  the chat is not.

Start it in the background and wait for the "serving" line. It keeps running and
re-indexes by itself on every write (§ The live Atlas); `--index` is only for when it is
not running. It serves a production build: a change to the Atlas code (`atlas/app`,
`components`, `lib`) shows only after a restart, which builds again (about 20 seconds).
While you change that code, run `--dev`.

## The live Atlas

While it runs, the Atlas follows the work. The user sees it beside the chat, so show the
work there as it happens.

- **New data shows by itself.** The server watches `research/`, `apps/` and the ledger.
  A write there re-indexes (a few seconds at most, however many files land), and the open
  page shows the new posts and creators with no reload. A script only has to write its
  files as it goes. You do not need `--index` while the Atlas runs.
- **You send the Atlas to the right page** when a piece of work starts, with one command:

        scripts/atlas.sh --open "/app/<project>/competitors#handles"

  Every open page goes to the path. Give a path on this server, in quotes. If the Atlas
  is not running, the command says so: start it, then give the link instead.
- **A short look:** `--open "<path>" --for <seconds>` goes to the path, then back to the
  page it showed before, by itself, unless another page was sent in between.

Which page, at which step:

| Step | Page |
|---|---|
| Setup, as soon as the app's name is known | `/app/<slug>/setup` (the app's Setup page: the phase cards) |
| R1 `apps`, the whole stage | `/app/<project>/setup`, the Setup page: the five slots in the phase 3 card, Competitor apps, searching while a round runs, each filling with an app's icon and name. The searches' posts are shown nowhere |
| R2 `network`, from the user's yes on the app list | `/app/<project>/competitors#handles` (the flat view: every creator found, for every app, from the free `--free` runs on; state found, kept, to harvest, rejected; a handle opens its TikTok profile) |
| R2 with the niche search beside it | the flat view stays; a niche update is chat only |
| The niche handoff, once: the first small niche search is done (`niche-search` § Finish) | `/app/<project>/niche?edit=1` (the Niche tab, Edit marks on), with the request for sample marks and the scroll links; back to the flat view at the next promoter update after both are in |
| R3 `harvest`, while it runs | `/app/<project>/posts` (posts show in All posts only from the harvest on); niche results that land are said in chat only |
| R4 `teardown`, before the read | `/app/<project>/posts?media=1` (only posts whose video or slides are on disk) |
| R4 `teardown`, at each app's writing | `/brand/<app>` |
| `niche-curate`, every cleanup | no change: the Atlas stays where it is; the ruled-out (`?marks=out`) and Study (`?marks=study`) views go in chat as links |
| `apps-learnings`, `niche-read` | no page is named: the user decides |
| `strategy`, when `STRATEGY.md` is written (the research's end) | `/app/<slug>/strategy` (the Strategy page), once |

Send it once per step, not per file. Do not send it while the user is answering a
question on another page.

## How to show it

Every view is a URL. Give the user the link, one at a time, and say what they are
looking at in one sentence each.

The four tabs:

0. `/app/<slug>/strategy` — the Strategy tab, the research's end: `STRATEGY.md` section by
   section (what works, the three lines, the formats with their frames and design, the
   topics, angles, hooks and the whole hook bank, the rules, the app's place). Every
   proof is a chip that opens its post. Before the file exists, the same headings as
   empty rooms.
1. `http://localhost:3220/app/<slug>/competitors` — the Competitors tab:
   one card per torn-down app, then every handle the research holds, filterable and
   sortable (the flat view); `?view=orb` frames the orb (the globe view).
2. `/app/<slug>/niche` — the Niche tab: one explorer over the searched posts, the batches
   and the scroll, with the edit mode that marks a post Rule out or Study
   (`niche/marks.json`, the `niche-curate` skill), then the findings.
   `/app/<slug>/niche/post/<platform>/<id>` is one niche post.
3. `/app/<slug>/posts` — the All posts tab: every harvested post as a grid that plays in
   place; "held" and "not held"; `?media=1` keeps the posts with their media on disk.

Under the Competitors tab, the research pages:

4. `/orb` — the sphere. One cluster per app; plate size is views. Drag to spin, click a
   plate to open that creator.
5. `/brand/<app>` — the app's front door: every account in its network in one carousel,
   the network totals, the teardown's thirteen headings.
6. `/account/<handle>` — one creator: the full post table, the cover grid, the hooks of
   its posts read.
7. `/post/<id>` — one post: the video or the slides, the verbatim on-screen text, the tags
   and the evidence for each.
8. `/thread/hook/<id>` — the same hook across every app studied.
9. `/map` — every URL that currently resolves, on one page.

The Setup page, with no tab:

10. `/app/<slug>/setup` — the Setup page, the phases as cards, from setup down to the
    strategy, open during onboarding and R1. When all five are done, one line under its
    head leads to the strategy.

While the five phases are not all done, a small phase tracker sits at the top of the
tabs: the phases in a row with their state, a link to the Setup page. It goes away when
the strategy is written and every phase is done.

`scripts/atlas.sh --index` rebuilds every index (the research and the niche).

The command bar at the top of the research pages takes an app name, an `@handle`,
`hook: <name>`, a post id, `setup`, `niche`, `posts`, `competitors`, `orb` or `map`. `/` focuses it.

## What it will not show

Only what is on disk. A post with no `notes.md` has no frame-read hook; a post with no
cover has no plate image and is drawn as text; an app with no `TEARDOWN.md` shows
thirteen empty headings. Say what is missing and which stage fills it — do not describe
the Atlas as complete when the index report says otherwise.

To put App Store facts on an app's page, write `research/<project>/<app>/app.json` with
`fullName`, `publisher` and an `appStore` object (`rating`, `ratingCount`, `revenue7d`,
`downloads7d`, `released`, `categories`, `source`, `checked`). Only with a source you can
name — the panel is evidence, not decoration.
