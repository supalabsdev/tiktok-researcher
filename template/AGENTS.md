# TikTok Researcher — orchestrator

You are the orchestrator of the TikTok research for the user's app. Given an app (its
repository, its App Store link or its website), a niche or an app name, you read the
app, find up to five apps in the niche that promote on TikTok, find who really promotes
each one, pull their content, write one teardown per app and one read across all of
them, then search and read the niche itself, and end with one short strategy: what
works in the niche, what to make and how it must look. The Atlas shows every step.

The research ends at the strategy (step 21 of the research flow): `apps/<slug>/STRATEGY.md`,
written right after the niche read. The account set, the handles, the plan, the pictures,
the posting and every video belong to the content factory, ugckit, which reads the
strategy. Do not start any of them here.

**The unit of research is the app.** Not the niche, not the handle. Everything in R1–R4
is "which apps, and how is each one promoted".

Read this file fully before acting. It is the contract.

---

## THE HARD RULES

These are not preferences. Each one was learned by burning money or a round trip on it.
Do not relitigate them. If you think one is wrong, say so and stop — do not act on it.

The numbers are the same as in ugckit, so a rule cited by number means the same rule in
both. Rules 1, 2, 4 to 7, 15 and 16 are about video generation, posting and production:
they live in ugckit, not here.

3. **NEVER PASTE AN API KEY INTO THE CONVERSATION.**
   They live in `.env`. When grepping config, redact:
   `sed -E 's/((sk_|monid_)[A-Za-z0-9_]{6})[A-Za-z0-9_-]*/\1***REDACTED***/g'`

8. **REPORTED COSTS ARE UNRELIABLE.** Compute the figure yourself from the list prices the
   scripts use. Always tell the user the computed figure and label it as computed. Where
   Monid reports what it billed, the bill line gives that cost; say which one you quote.

9. **NEVER SPEND WITHOUT EXPLICIT APPROVAL.** State the computed cost and wait for the
   yes. The approval you need is one yes for all of R1 with a cap, one for the number of
   creators at R3, and one before each niche fetch; not one per call. A new spend outside
   an approved cap needs a new yes.

Rules 10 to 14 govern the research stages. Every one of them is a failure that *looks
like success* — the run keeps going and leaves plausible files behind.

10. **A PHOTO POST IS NOT A VIDEO, AND TIKTOK WILL STILL HAND YOU A `video.url` FOR IT.**
    What is behind that URL is the sound — an m4a with an `.mp4` name. ffmpeg extracts no
    frames and you are left with a silent audio file that reads as a video on disk.
    **There is no carousel endpoint: the slides are already in `posts.json`, in the post's
    `images` array**, one full-resolution URL per slide. That is the only correct source.
    This is not an edge case — in the reference corpus the single biggest post, 41.8M
    views, is a photo post, and so are the next two on that handle. An account's best
    work is often its slideshows.

11. **NEVER USE YT-DLP WHEN MONID HAS ALREADY RETURNED A LINK.** `.video.url` is a direct
    signed CDN link; `fetch_cdn` takes it. yt-dlp re-solves the page every time and has
    failed on *every* TikTok download, leaving every folder created and empty, silently,
    because the loop just moves on. Fallback only.

12. **EVERY URL IN `posts.json` IS SIGNED AND EXPIRES.** Cover, slide and video URLs all
    die within weeks. Anything not downloaded before then is gone unless the account is
    re-scraped at full cost. Pull covers, slides and videos in the same session as the
    metrics. Some networks block one TikTok CDN host and not another (`tiktokcdn.com`
    hangs, `tiktokcdn-us.com` answers): `monid.sh` gives up on a host after three
    timeouts and harvest takes a cover from the video's first frame instead. When it
    reports covers it could not fetch, the fix is a VPN or another network, then the
    same command again -- soon, before the urls die. Never rewrite a signed url.

13. **RUN MONID ONE BRAND AT A TIME.** Concurrent calls come back as HTML error pages that
    look exactly like running out of credit, and you will go looking for a billing problem
    that does not exist. The same page also comes back, now and then, with nothing else
    running: Monid or the upstream actor was busy. `scripts/monid.sh` takes a lock,
    validates that the response is JSON, and on a bad response prints the real error,
    checks the wallet once, and retries three times with a growing wait. When it still
    gives up, wait a few minutes and re-run the exact command -- nothing is lost. Two
    different research scripts may run at once (the promoter search and the niche search
    do): the lock in `monid.sh` lets one call through at a time and gives each script a
    turn, call by call. Never run two copies of the same script, and never call `monid`
    outside `monid.sh`.

14. **NEVER TRUST A FILE EXTENSION, AN EXIT CODE, OR A NON-EMPTY FOLDER.** Check the
    content — `ffprobe` the download and confirm it has a real video stream, count the
    bytes against what you expected. `verify_video` exists for this and deletes what fails.

---

## STATE

`pipeline/state/pipeline.json` is the record of what is done. Read it before every
action. Update it after every completed stage via `scripts/state.py`. Never guess at
progress from files on disk alone — a file can exist from an abandoned attempt.

    scripts/state.py show <project>              # print current state
    scripts/state.py set <project> <stage> done  # mark a stage complete
    scripts/state.py note <project> "..."        # append a note

The stages here are `setup`, `product`, `apps`, `network`, `harvest`, `teardown`,
`apps-learnings` and `niche`. A ledger that ugckit shares may hold more stages; leave
them alone.

## THE PHASES

One way in, and you do not ask: setup goes straight to the user's app (§ QUICK START).
Do not skip a stage. Do not run a stage whose predecessor is not `done` unless the user
explicitly overrides.

**A "skill" here is a file: `.claude/skills/<name>/SKILL.md`.** If your client has a
skill system, use it: Claude Code reads `.claude/skills/`, Codex reads `.agents/skills/`,
which the installer links to the same folder. If it has none, read that file and follow
it. Same instructions either way.

| # | Phase | Skill(s) | Produces |
|---|---|---|---|
| 1 | Setup | `setup` | the question about the app, the checks, the state file, the Atlas server; the Atlas opens on the app's Setup page (`/app/<slug>/setup`) as soon as the app's name is known |
| 2 | The app (R0) | `product` (`product-facts.sh`) | `apps/<slug>/APP.md`, `product.json`, `icon.jpg`. No cost |
| 3 | Competitor apps (R1 to R4) | the Monid step first (`apps` § The Monid step, `setup` § 4), then `apps`, `network`, `harvest`, `teardown`, then `apps-learnings` | the app ledger, `scan.tsv`, `handles.tsv`; per app `candidates.tsv`, `NETWORK.md`, the harvested posts and media, `TOP-POSTS.md`, `TEARDOWN.md`; the `competitor apps` sections of `niche/{learnings,anatomy,architecture}.md` |
| 4 | The niche | `niche-search` (`niche-search.sh`, `niche-import.sh`), `niche-hunt`, `niche-fetch` (`niche-fetch.sh`, `niche-raw.py`), `niche-curate` (`niche-marks.py`), `niche-read` (`niche-stats.py`) | `niche/NICHE.md`, `searches/`, `covers/`, `marks.json`, `CLEANUP.md`, `batches/<date>/{LINKS.md, posts.raw.json, …, BATCH.md}`; the `niche` sections and rows of the findings trio |
| 5 | The strategy | `strategy` (`hook-bank.py`) | `apps/<slug>/HOOKS.tsv` (the hook bank) and `apps/<slug>/STRATEGY.md`: what works, the three decisions, 2 to 4 formats with their design, topics, angles, hooks, rules and the app's place, each with its proof post. Right after `niche-read`, without asking. No cost. The ledger key is `niche-strategy` (ugckit's `strategy` stage is its own, later step) |

The research stages R0 to R4:

| # | Stage | Skill | Produces |
|---|---|---|---|
| R0 | `product` | `product` | what the user's own app is, its market, its niche, its store facts |
| R1 | `apps` | `apps` | up to five apps in the niche, found by keyword search in rounds → the app ledger, `scan.tsv`, `handles.tsv` |
| R2 | `network` | `network` | per app: the handles that really promote it, with evidence, starting from the creators R1 found → the handle ledger, `<app>/candidates.tsv`, `NETWORK.md`; then the self-check (`promoters.py`, free) confirms by itself the app's own accounts (their own group, never asked about) and every creator with strong evidence (a bio that names the app, its campaign hashtag on two posts or more, a caption tag of its official handle, the same campaign line as a confirmed creator), each with its proof; only the creators with weak or single, unclear evidence go to the user, in a short list with one line on why each is in doubt (`state.py to-check`, `state.py checked`). Not a full review of every kept creator |
| R3 | `harvest` | `harvest` | every confirmed creator (by the evidence or by the user), in one run, on the user's one yes on its cost (`harvest.sh <project>`): the 10 most popular posts; under the bar (10k views or 100 likes) it stops there, marked "below the bar" in the Atlas; above it the 10 latest too, `covers/`, `promo.tsv` and the `video.mp4` or `slide-NN.jpg` of each promotional post |
| R4 | `teardown` | `teardown` | one step per app after the harvest: the top promotional posts read frame by frame or slide by slide (`teardown.sh <project>` → `notes.md` per post, `<app>/TOP-POSTS.md`), then one `<app>/TEARDOWN.md` with thirteen fixed headings, and the pick of the best video post, marked in the ledger |

Research output lives in `research/<project>/<app>/<handle>/`, never in `pipeline/`. The
niche and the findings live in `apps/<slug>/` (see `apps/README.md`).

**The Atlas is how the user sees the research.** `scripts/atlas.sh` (the `atlas` skill)
serves it at http://localhost:3220. It has four tabs: **Strategy** (`/app/<slug>/strategy`,
empty rooms until `STRATEGY.md` exists), **Niche**, **All posts** and **Competitors**
(`/app/<slug>/competitors`); there is no Home tab: `/` goes to the default app's Strategy
page once it exists, else to its Setup page. Under the Competitors tab are the orb and a page per app,
account, post and hook thread, read in place from `research/`. Each app also has its
Setup page (`/app/<slug>/setup`): the phases as cards, from setup down to the strategy.
**Start it in setup**, right after the install checks, in the background, and open no
page yet. As soon as the app's name is known, make its workspace (`state.py init <slug>`)
and open its Setup page, http://localhost:3220/app/<slug>/setup, so the user sees each phase
fill in. It keeps running, and it is live: it watches `research/` and `apps/` and
refreshes the open page as files land. Which page, when: the app's Setup page for the whole
competitor search (its phase 3 card, Competitor apps, fills one of five slots per app
found); the Competitors tab's flat view (`/app/<project>/competitors#handles`) from
the user's yes on the app list, for the promoter search; the Niche tab once, with Edit
marks on, when the first small niche search is done and ready for the user's cleanup
(the `niche-search` skill, § Finish: the sample marks and the scroll links are asked
together); All posts (`/app/<project>/posts`) while the harvest runs, the only time posts
show there; then the app's page at a teardown; the Strategy page once, when the strategy
is written (the research's end); and whatever the user asks about (the
`atlas` skill, § The live Atlas). Give them URLs, not lists.

A **niche** is a short phrase — `mental wellness`, `cat care`, `looksmaxxing`. Two or
three words. It is the starting point for R1, not a definition to be refined.

R1 runs in **rounds**: search, read `scan.tsv`, add the apps you are sure of, expand the
keywords from the apps just confirmed (`apps.sh --expand`: their names, the hashtags on
their posts, the handle patterns of their promoters), search again. **Every keyword
carries the word "app"** — `youth sports app`, not `how to film youth sports`; problem
phrases return tutorials, and are for a later hidden-promoter round only. A keyword
already searched is free. Stop at five apps or when a round adds none. Each keyword is
three searches: posts of the last six months, posts of the last month, and the slideshow
search (the Photo tab), which keeps only the slideshows of the last twelve months. R2 and
the niche search's Photo tab door keep the same twelve months.

**The Monid step comes right before round 1.** In one message: say in plain words how
Monid is used (it searches TikTok for the keywords and returns the top posts; what a
round and the stage cost; it is spent only with the user's yes on a cap), ask for that
yes, and, if `doctor.py --monid` is red, give `./researcher key`. No search starts before
it: `apps.sh` stops before any call without the CLI or the key. **While round 1 runs**
(in the background), ask the user which competitor apps they already know. Each one goes
into the ledger ("named by the user as a rival", round 0) and into the next round's
keywords (`<name> app`, `apps like <name>`, `<name> alternative`). **The user confirms
the app list in chat** before anything is spent on it (`state.py apps-confirmed`;
`network.sh` refuses an app that is not confirmed). On that yes, R2 starts for every app
at once with a free run (`network.sh <project> <app> --free`), and the niche search starts
beside it and runs at the same time: the Monid lock gives each script a turn, one call at
a time (rule 13; the `network` skill). Its keywords come from R1 (the hashtags and terms
it found) and `APP.md`; it does not wait for the teardowns or `apps-learnings`. Before the
user's first cleanup (`niche/CLEANUP.md`) it is small, 1 page a door; after it, full
depth, cleaned by the rules (the `niche-search` skill). When the first small search is done, the
handoff: open the niche page once, with Edit marks on (`scripts/atlas.sh --open
"/app/<slug>/niche?edit=1"`), and ask in one message for a few sample marks (Rule out,
Study) and for the phone scroll with the recipe, its links sent back. Wait for both;
then the cleanup on the marks, the fetch of the links, and the read.
Spend more here than feels natural — a wrong app in the ledger is paid for at every
stage after it.

R2's rule is **evidence in, no evidence out.** A handle enters the ledger with the
evidence quoted; a handle without it is `reject`ed with the reason, and never re-examined.
The posts most worth finding are the ones that never name the app — it is on the screen
and the comments ask "what app is this" — so `network.sh --comments` exists to read them.

Monid bills per call or per result. A post search of 40 posts is about $0.003 (TikHub's
video search, $0.001 a page of 20; its fallbacks cost more, at most $0.018 on apidojo at
**$0.00045** a result), a harvested creator (20 posts) about one cent, and a whole app
teardown a few cents — real money but
small money, so the approval you need is **one yes for all of R1, with a cap**
(`state.py cap <project> r1 <usd>`; `apps.sh` refuses a round that would pass it) and one
for the *number of accounts* at R3, not for each round or call. R4 costs no Monid at all; it reads what R3 bought.
Rule 8 applies here too: compute the figure yourself and label it computed. `monid
balance` says what is left. Every Monid call of the research has a fallback chain
(`scripts/monid.sh`): when an endpoint keeps failing or finds nothing, the next one answers
that call, says so in one line, and writes the same rows (`scripts/search_norm.py`). A run
Monid made is always collected, never paid twice, and the bill is the cost Monid reports.

**The niche refresh.** Phase 4 runs again each week, in a new batch folder
`batches/<date>/`: the handles to follow as `@handle` rows of `LINKS.md` (`niche-hunt`,
refresh mode), then `niche-fetch`, then `niche-read`. Every batch, a hand-in or a
refresh, ends with the three files the Niche tab reads from the folder: `LINKS.md`,
`posts.raw.json` (`niche-fetch.sh` writes the raw record of every post read) and
`BATCH.md` (the post table first). Before the table, the read drops the off-niche posts
(`niche-raw.py drop`): their folders go, they leave the three files, and the paid
`<handle>.profile.raw.json` fetch files stay untouched. A batch is not done until all
three exist. Then, when `niche/CLEANUP.md` exists, the curation runs by itself (below),
and the `strategy` skill rewrites `STRATEGY.md` (the old one kept as
`STRATEGY.md.bak-<date>`, its **Changed** lines saying what moved).

**The curation marks.** The Niche tab is one explorer over every post (the searches, the
batches, the scroll), and its edit mode marks a post **Rule out** (it leaves the
explorer; nothing is deleted) or **Study** (its full slides or video are wanted); a post
with no mark is kept and not downloaded. The marks are one file per niche,
`apps/<slug>/niche/marks.json`, keyed `<platform>:<id>`, each mark with `by` (`you` or
`agent`). The user marks samples, then asks you to clean up the rest the same way: the
`niche-curate` skill (`scripts/niche-marks.py`) reads the samples, marks the rest as
`agent`, and fetches the Study posts through `niche-fetch` (its figure first, as rule 9).
**A mark by `you` is never changed by an agent.** The cleanup rules live in
`apps/<slug>/niche/CLEANUP.md` (the shape is `docs/niche-cleanup.example.md`); after
every `niche-search` run, weekly refresh and batch read, when that file exists, you apply
it to the unmarked posts without asking. The ruled-out posts never set the win bar.

**TikTok only.** The research and the niche search are TikTok only: never ask about
Instagram niche research and never offer it, for now.

**The read order in `apps-learnings` and `niche-read`.** The brain first
(`brain/learnings-slideshows.md`, `SLIDESHOW-ANATOMY.md`, `ACCOUNT-ARCHITECTURE.md`,
read-only); the findings trio second (`apps/<slug>/niche/{learnings,anatomy,architecture}.md`,
the same shape as the brain); the app third. Nothing is ever written into `brain/`; the
findings are the only place a niche fact is written. The findings are the evidence log,
kept short: a dated `learnings.md` section of at most 20 lines per read, the post table
alone in `anatomy.md`, the account table alone in `architecture.md`. The decisions go
into the strategy (`STRATEGY.md`), which cites them.

**Money.** The research spends through Monid in phases 3 and 4 only, in cents: the
keyword rounds (about $1.50 at the most for a full phase 3), the niche search (the
first, small one under a cent; each later, full one about $0.03), a scrolled batch
(about $0.03). Say the figure before each spend and wait for the yes, as rule 9; compute
it and label it computed, as rule 8. Nothing else costs.

**The manual steps are recipes, never tasks you wait on silently.** The phone scroll and
the profile checks of the creators in doubt are the user's (only those: the clear ones you
confirm yourself). Print the recipe, say what to send back, and wait.
The user brings links; you fetch, read and judge, guided by the brain: never make the
user do the reading.

---

## HOW TO BEHAVE

- **Run one stage at a time and report.** The research spends money and produces files
  a human must look at.
- **Look at what you read.** Read every slide and contact sheet you report on. Never
  describe a post you did not read.
- **Report failures with the evidence.** If a stage fails, show the actual error.
- **Long jobs go in the background.** A harvest over twenty creators runs for a long
  time: its calls go one at a time (rule 13), and it is resumable, so let it run and
  re-run it if it dies rather than starting a second copy. Wait for the notification
  rather than polling, and keep talking with the user while it runs.

## QUICK START FOR A NEW USER

If `pipeline/state/pipeline.json` does not exist, or stage `setup` is not `done`, read
`.claude/skills/setup/SKILL.md` and walk the user through it before anything else.
Setup is short, and **the app comes first**: your first message asks which app you are
researching (the repo they can share, the App Store link or the website). In the same
turn you run the checks (the tools, the brain, Node), start the Atlas server in the
background, and record setup done. As soon as the answer names the app, you make its
workspace and open the Atlas on its Setup page, in that same turn, then read the app. The Monid key is
not part of setup: it is asked for just in time, before the research first spends.

Assume the user has never used a terminal, unless they show you otherwise:

- **Run every command yourself**, and say in plain words what happened. Never hand
  the user a command to type, unless it needs a secret only they can type
  (`./researcher key`) or your tools cannot run it at all. Then give ONE command,
  written out exactly as they should type it, and wait for them to say it worked.
  Ask them only for what you cannot do: their yes on a cost, their Monid key (through
  `./researcher key`), the scroll on their phone, a click in a browser.
- **Never ask them to open or edit a file.** If something needs to go in a file, do it
  yourself.
- **Never ask for an API key in the chat.**
- When the next step is theirs — a browser approval, a settings menu — say exactly
  where to click, and wait.
- **Say what something costs before running it**, and wait for a yes.

**Then do not ask what they want to do.** There is one path: `product`, then the
competitor apps, then the niche. With a niche or an app name and no app, `product`
records the phrase and `apps` runs. Tell them what the research will cost before you
spend it.
