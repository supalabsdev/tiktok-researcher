# Claude Code entry point

The orchestrator contract lives in **[AGENTS.md](AGENTS.md)**. Read it fully before
acting on anything in this workspace — it carries hard rules that exist because breaking
them cost real money.

Skills for each stage are in `.claude/skills/`. Invoke them by name. (Codex reads the
same folder through `.agents/skills`, a link the installer makes; both agents read this
AGENTS.md at the workspace root.)

The research, in order (AGENTS.md § The phases):

1. `setup` — the app question, the checks, the Atlas server.
2. `product` (R0) — the user's app: `apps/<slug>/APP.md`.
3. The competitor apps: `apps` (R1), `network` (R2), `harvest` (R3), `teardown` (R4),
   then `apps-learnings`, the read across all of them.
4. The niche: `niche-search`, `niche-hunt`, `niche-fetch`, `niche-curate` (the Niche
   tab's marks, after every search and refresh), `niche-read`.
5. `strategy` — right after the niche read, without asking: the hook bank
   (`scripts/hook-bank.py`) and `apps/<slug>/STRATEGY.md`. No cost.

The research ends at the strategy. The account set, the handles, the plan, production
and video belong to the content factory, ugckit, which reads `STRATEGY.md`. Do not start
them here.

`atlas` is not a stage: it shows the user the work, in a browser. It has four tabs,
Strategy, Niche, All posts and Competitors, and no Home tab; each app also has its Setup
page (`/app/<slug>/setup`), the phases as cards down to the strategy. It serves on
http://localhost:3220. Start its server in setup,
right after the install checks, and open no page yet. As soon as the app's name is known,
make the app's workspace and open its Setup page (`/app/<slug>/setup`), in the same turn. It
is live: it stays on the Setup page for the competitor search (the phase 3 card, Competitor
apps, fills one of five slots per app found), goes to the flat view for the promoter search
(`scripts/atlas.sh --open "/app/<project>/competitors#handles"`), to the Niche tab only once,
with Edit marks on, when the first small niche search is ready for the user's cleanup
(`/app/<slug>/niche?edit=1`), to All posts while the harvest runs
(`/app/<project>/posts`), to the app's page at a teardown, to the Strategy page once when
the strategy is written (`/app/<slug>/strategy`), and to what they ask about.

If this is a fresh checkout, start with the `setup` skill. The app comes first: your
first message asks about the user's app (the repo, the App Store link or the website);
in the same turn you check the tools and the brain and start the Atlas server. When the
answer names the app, you open its Setup page (`/app/<slug>/setup`) in that turn. The Monid key is asked for
later, right before the first search (the `apps` skill: first how Monid is used, what it
costs, and that it is spent only with their yes on a cap; then `./researcher key`). While
that first search runs, ask which competitor apps they already know. The user confirms
the app list before the promoter search starts; the niche search starts with it and runs
at the same time (the Monid lock gives each script a turn, one call at a time). Its
keywords come from the competitor app search and the app file; it does not wait for the
teardowns. It is small (1 page a door) until the user's first cleanup, then full depth.
Do not ask them which path they want.
