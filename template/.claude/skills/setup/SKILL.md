---
name: setup
description: One-time setup — the app comes first. The first thing you ask is the user's app (the repo, the App Store link or the website); in the same turn you check the tools and the brain and start the Atlas server in the background. As soon as the app's name is known, you make the app's workspace and open the Atlas on that app's Setup page (/app/<slug>/setup), in the same turn, then read the app. The Monid key is not part of setup — it is asked for just in time, before the research first spends (§ 4). Run this before any other stage.
---

# Stage 0 — setup

Runs once per machine + workspace, not once per project. Do not proceed to any other
stage until `scripts/state.py` reports setup done.

**Setup is short, it offers one path, and the app comes first.** The researcher studies
how the user's app can be promoted on TikTok: its competitor apps, who promotes them,
their top posts, and the niche. So the first question is about the app, not about a key:
the one whose repo they can share and connect, or its App Store link, or its website.
Setup checks only what the first steps need (the tools, the brain, Node for the Atlas)
and goes straight on to that app. **Do not ask the user what they want to do**: there is
no fork here.

**The Atlas opens on the app's own Setup page, as soon as the app's name is known.** In
the first turn, start the Atlas server in the background, so it is ready, but do not
open it: there is no blank Setup page before an app exists. When the user's answer names
the app, make its workspace and open its Setup page in the same turn: `/app/<slug>/setup`,
the page "Setup", with the phases as cards, one under the other (1 Setup, 2 The
app, 3 Competitor apps, 4 The niche, 5 The strategy). The research ends at the fifth,
the strategy (`apps/<slug>/STRATEGY.md`, the Strategy tab). Then read the app. The user keeps the page open
and watches each phase fill in as the work goes on.

**The Monid key comes later.** Nothing in setup or in phase 2 (the app) spends money.
The key is asked for only when the research first needs to spend through it (§ 4), and
the Setup page shows phase 3 waiting on it until then. Do not ask for it in setup.

## 0. After an update: the merged files

Skip this on a fresh install. `./researcher update` fetches the researcher and runs its
installer on this folder; `apps/`, `research/`, `pipeline/` and `.env` are never
touched. A managed file the user had changed (an `atlas/` tweak, a reworded skill) is
merged, not replaced. The installer's summary lists three kinds:

- **kept as they are**: the new version does not change the file. Nothing to do.
- **merged**: the researcher's changes are in the user's file and the user's changes
  stayed. The copy from before the merge is in `.researcher-backup/<old version>/<path>`.
  Nothing to do, unless something the user relies on stops working; then compare with
  that copy.
- **could not be merged**: the user's file is untouched and the new version sits beside
  it as `<path>.researcher-new`. Find these with
  `find . -name '*.researcher-new' -not -path './node_modules/*'`. For each one, show the
  user in plain words what the update changed and what they had changed, merge the two
  into `<path>` keeping both where they can live together, ask when they cannot, check
  the result (`bash -n` or `python3 -m py_compile` for a script, `npm run build` in
  `atlas/` for the UI), and then delete the `.researcher-new` file.

## 1. The first turn: the app question, the checks, the Atlas server

**Your first message asks about the app, before any command.** In one or two lines:

> Which app are we researching? Give me the one you can share: the path to its repository
> on this machine, or its App Store link, or its website. Any of the three works; more
> is better.

Then, **in the same turn, without waiting for the answer**, do the three things below,
and end the turn with the question again in one line. The question is the first thing
the user is asked; nothing else is asked before it.

**a. The checks.**

    scripts/doctor.py

Fix everything it marks with a red ✗ yourself, with your own terminal tool. Common cases:

- **Node missing or older than 22.18** → red, because the Atlas server starts now:
  `brew install node` (macOS), or https://nodejs.org. Then run the doctor again.
- **ffmpeg missing** → `brew install ffmpeg` (macOS) or `apt install ffmpeg`.
- **.venv missing, or with no working pip** → run `install.sh` again on this folder. It
  tries `python3` first, then each other Python 3.9+ here, newest first (a new Homebrew
  `python3` can fail in ensurepip). The doctor names the Python that works.
- **python deps missing** → `.venv/bin/pip install -r requirements.txt`. (The
  transcription package, `requirements-video.txt`, is not part of setup: `niche-fetch.sh`
  installs it at the first niche video.)

A red item does not hold back the app question: ask it first, then make the fix.
The Monid key and the `monid` CLI are information lines here ("asked for before the
research first spends, not now"). Leave them: § 4.

The brain (`brain/learnings-slideshows.md`, `SLIDESHOW-ANATOMY.md`,
`ACCOUNT-ARCHITECTURE.md`) is red when missing: re-run `install.sh`.

**b. The Atlas server, not the page yet.** Start it in the background (it keeps
running):

    scripts/atlas.sh

The first start builds for about 20 seconds; with no `atlas/node_modules`, it installs
first, a minute or two. Do not open a page now and do not give a URL: the Atlas opens
on the app's own Setup page as soon as the app's name is known (§ 2). If Node is missing,
the Atlas waits for it; start it right after the fix.

**c. Record setup as done.**

    scripts/state.py set - setup done

**Which agent is reading this.** Claude Code found this file in `.claude/skills/`;
Codex found it through `.agents/skills`, the link `install.sh` makes to the same folder
(`doctor.py` prints its state under "agents"). Tested 2026-09-18 on codex-cli 0.154.0:
without the link Codex lists none of the skills; with it, `codex exec "take me
through setup"` picked this skill by name, read `AGENTS.md` for the rules, ran the
preflight and stopped where told. If the link is missing, the one command is
`mkdir -p .agents && ln -s ../.claude/skills .agents/skills`, then restart Codex.

**The Monid key is not checked here, on purpose.** It is connected the first time it
is needed: § 4 of this skill. `doctor.py` prints its state as information only. Do not
ask for it now; say once that "the key comes later, when we first need it, and I say so
first".

## 2. The app: the workspace and the Atlas first, in the same turn

When the user answers, do these three things in one turn, in this order:

1. **Decide the slug from the app's name** (the `product` skill, § The slug). The name
   is usually in what they gave: the App Store link's path
   (`apps.apple.com/us/app/<name>/id…`), the website's title or domain, the repository's
   folder or package name. If it is not clear, use the name they wrote; `product` can
   correct the display name later, the slug stays.
2. **Make the app's workspace and open the Atlas on its Setup page:**

        mkdir -p apps/<slug>
        scripts/state.py init <slug>

   Then open `http://localhost:3220/app/<slug>/setup` for the user (`open` on macOS,
   `xdg-open` on Linux, or the agent's own browser pane when it has one) and give the
   URL as well. If the server is not serving yet, wait for its "serving" line first.
   Say in one sentence why: "This is where you watch the work: each phase fills in as
   we go." Phase 1 shows done, and phase 2, The app, is in progress.
3. **Start phase 2, reading the app:** the `product` skill (`AGENTS.md` § The phases).
   It is free: an App Store lookup, a website fetch or a read of the repo. The Setup page
   fills as `APP.md`, `product.json` and `icon.jpg` land. If they have only a niche or an app name, `product` records the
   phrase; the app itself is read when they have one.

## 3. Then the research

After the user confirms the niche phrase and the search words, phase 3 (Competitor
apps) starts with the `apps` skill. Its first keyword round is the first search and the
first spend, so the Monid step comes right before it (the `apps` skill, § The Monid
step, with § 4 below for the key): in plain words, what Monid searches, what it costs,
and that it is spent only with the user's yes on a cap; then `./researcher key`. No search
starts before that. Say that nothing costs money until then, and that you will say the
figure first. While round 1 runs, the `apps` skill asks the user which competitor apps
they already know; those go into the ledger and into the next rounds' keywords. The
Atlas stays on the app's Setup page for the whole competitor search: the phase 3 card,
Competitor apps, fills one of its five slots per app found. The user confirms the app list in chat before the
promoter search starts.

## 4. The Monid key — just in time, before the first spend

**When.** Before the first command that spends through Monid, and not earlier: in the
research that is phase 3, the first `apps.sh` round. If another Monid script runs
first (`network.sh`, `harvest.sh`, `niche-search.sh`, `niche-import.sh`,
`niche-fetch.sh`), the step comes before it. A script run without the key stops before any call and points here. Check first:

    scripts/doctor.py --monid

No red ✗ means the key and the CLI are in place: go on. Otherwise, in the same message
as the figure of the first round, first say in plain words how Monid is used: it searches
TikTok for the keywords (`<niche> app` and the like) and returns the top posts with their
accounts, captions, hashtags and views; it usually costs 1-2 cents a keyword, at most
about $0.074 (the posts of the last six months and of the last month, and up to 500
slideshows of the last twelve months), a few tens of cents a round at the most; and it is spent only with the user's yes on a cap, which
the scripts cannot pass. Then: "It needs your Monid key, once." Then the steps below.

**The CLI.** `monid` missing → `npm install -g @monid-ai/cli` (Node is in place since
step 1). Monid publishes its own agent instructions at https://monid.ai/SKILL.md —
`./researcher key` is their "keys add" step done safely; the optional `monid setup --client
<your-agent-name> --email <their email>` signal you may run if they agree.

**The key.** One secret ends up in `.env`: `MONID_API_KEY`. The command also registers
the key with the monid CLI, which keeps its own store and ignores `.env`; `doctor.py`
checks both places. There is one command, and it takes no arguments:

    ./researcher key

It asks for the value and hides what the user types. **Give them exactly that, character
for character.** Do not write `./researcher key MONID_API_KEY` — a name after `key` reads
like a blank to fill in, and what people fill it in with is the secret itself, which
then sits in their shell history.

**Do not tell them to "edit .env" or "open the file".** Many users are not in an editor
and will not know how.

**You cannot run this yourself, and must not try.** It exits non-zero when its input is
not a terminal, because for you to pipe a value in, the value has to be in your context
first — which is the thing being avoided. So:

1. Tell them where the value is: https://app.monid.ai/access/api-keys (an account at
   app.monid.ai first). They also need credit there; a few dollars covers many teardowns.
2. Give them `./researcher key`. In Claude Code they can put `!` in front of it to run it
   inside the session.
3. **Wait.** Do not move on until they say they are done.
4. Verify with `scripts/doctor.py --monid` — never by reading `.env`. The Monid key is
   accepted and the balance is above zero.

Then the round runs, after the user's yes on its figure or on the R1 cap (rule 9). In
phase 3 the `apps` skill then asks, while round 1 runs, which rival apps the user
already knows.

Besides hiding the value, the command fixes the three things that silently break a
hand-edited `.env`: a missing trailing newline welding two variables into one, and the
quotes or trailing space people copy along with the key. All three show up later as a
401 with nothing pointing at the cause.

**Never ask them to paste the key into the chat, and never print it.** If you must
inspect `.env`, redact:

    sed -E 's/((sk_|monid_)[A-Za-z0-9]{6})[A-Za-z0-9_-]*/\1***REDACTED***/g' .env
