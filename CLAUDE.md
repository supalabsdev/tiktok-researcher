# TikTok Researcher — working on this repo

This repo is the source of the TikTok Researcher: the research half of ugckit, carved out
on its own. It takes a user from the install to the strategy: the niche read, then one short
`STRATEGY.md` that says what to make (steps 1 to 21 of the research flow). The content factory (the account set, the handles, the plan, the pictures,
the posting and every video) stays in ugckit, which uses this repo for its research.

## The layout

- `install.sh` — installs a research workspace into a folder: copies `template/`, makes
  `.venv`, installs the Atlas packages. Run again on the same folder, it upgrades and
  merges the user's changed files.
- `template/` — everything a workspace holds. It is the product. Its own contract is
  `template/AGENTS.md` (and `template/CLAUDE.md`), read by the agent that runs the
  research in an installed workspace, not by you here.
  - `.claude/skills/` — the 14 research skills: `setup`, `product`, `apps`, `network`,
    `harvest`, `teardown`, `apps-learnings`, `niche-search`, `niche-hunt`,
    `niche-fetch`, `niche-curate`, `niche-read`, `strategy`, `atlas`.
  - `scripts/` — the scripts the skills run. `monid.sh` holds every Monid and TikHub call
    and its fallback chain; `search_norm.py` writes one row format for every endpoint.
  - `atlas/` — the Next.js Atlas, first carved out of ugckit's. Every page of an app lives
    at `/app/<slug>/<page>`: `setup` (the phases as cards, down to the strategy), and the
    four tabs `strategy`, `niche`, `posts` (All posts) and `competitors`. No Home tab: `/`
    goes to the default app's Strategy page once `STRATEGY.md` exists, else to its Setup
    page. A small phase tracker tops the tabs until every phase
    is done. It serves on port 3220 (`ATLAS_PORT` changes it): 3210 is the Organic
    Factory (ugckit) Atlas, and both must run side by side.
  - `brain/` — three read-only reference files, shipped as they are.
  - `researcher` — the workspace command (`./researcher key`, `./researcher atlas`, …).
- `tests/` — offline tests. `tests/run-all.sh` runs all of them.
- `docs/` — notes about this repo, such as the carve-out report.

## Rules for work here

- **Keep the research only.** Nothing after the strategy: do not add a skill, a script
  or an Atlas page for a step after the strategy (`STRATEGY.md`). That work goes into
  ugckit.
- **Keep ugckit's names where ugckit reads them.** The ledger
  (`pipeline/state/pipeline.json`), the file paths under `research/` and `apps/`, the
  hard-rule numbers of `template/AGENTS.md` and the row format of `search_norm.py` are
  shared with ugckit. Change them only together with ugckit.
- **Never run a paid search to test a change.** Monid spends real money. The tests are
  offline. To test a script's guards, run it with `env -u MONID_API_KEY` in a temporary
  workspace. If a paid run is truly needed, ask first and keep it under 10 cents.
- **Tests before a commit:** `tests/run-all.sh`. It needs `template/atlas/node_modules`
  (`cd template/atlas && npm install`) for the Atlas part.
- **The Atlas build fetches Google fonts.** Without network access, `next build` can
  fail on `next/font`. Run it again with network access.
- **Commit in small steps.** Do not push and do not make the repo public unless the user
  asks. The GitHub organization is `supalabsdev`.
