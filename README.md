# TikTok Researcher

## Start here: from a clean machine to the niche read (steps 1 to 20)

### 1. What you need first

- A Mac or a Linux computer.
- Access to the private GitHub repo `supalabsdev/tiktok-researcher`.
- The GitHub CLI, signed in: `brew install gh`, then `gh auth login`, then `gh auth setup-git`.
- git, curl, Python 3.9 or newer, and ffmpeg: `brew install git python ffmpeg`.
  On Debian or Ubuntu: `sudo apt install git curl python3 python3-venv ffmpeg`.
- Node 22.18 or newer, for the Atlas and the Monid CLI: https://nodejs.org.
- Claude Code (`npm install -g @anthropic-ai/claude-code`), or Codex.
- A Monid account with a few dollars of credit: https://app.monid.ai. You need it only at
  step 3, before the first search.

### 2. Install

The one-liner. The repo is private, so curl sends your GitHub token:

    curl -fsSL -H "Authorization: Bearer $(gh auth token)" \
      https://raw.githubusercontent.com/supalabsdev/tiktok-researcher/main/install.sh \
      | bash -s -- ~/tiktok-research

Or, from a clone:

    git clone https://github.com/supalabsdev/tiktok-researcher.git
    ./tiktok-researcher/install.sh ~/tiktok-research

Without a folder name, the installer uses `~/tiktok-research`. The installer checks the tools. Then it makes the folder with the 13 skills, the
scripts, the brain, the Atlas, a `.venv` and the Atlas packages. It spends nothing and asks
for no key. To upgrade later, run `./researcher update` in the folder, or run the same
install command again. Your changed files are kept.

### 3. Start the agent

    cd ~/tiktok-research
    claude

Say this first:

    take me through setup

The agent asks for your app first: the repo, the App Store link or the website. In the
same turn it checks the machine and opens the Atlas at http://localhost:3210.

### 4. The Monid key

The agent asks for the key just before the first search, not before. When it asks:

1. Get the key at https://app.monid.ai/access/api-keys.
2. In Claude Code, type `! ./researcher key`. Paste the key when the prompt asks. The
   prompt hides the key. Never paste the key into the chat.
3. If the `monid` CLI is not there, the agent installs it: `npm install -g @monid-ai/cli`.

### 5. The research, steps 1 to 20

The agent takes you through the 20 steps in order, in these groups. Before each search, it tells you the
cost and waits for your yes. A round costs a few cents.

1. Install and setup (above).
2. Your app: the agent reads it and writes the store facts.
3. R1, the competitor apps: up to five apps that promote on TikTok (`apps`).
4. R2, the promoters: who really promotes each app (`network`).
5. R3, the harvest: their posts (`harvest`).
6. R4, the teardown: the top posts frame by frame, one teardown per app (`teardown`).
7. The cross-app read (`apps-learnings`).
8. The niche: the search, the scroll on your phone, the fetch, the cleanup and the niche
   read (`niche-search`, `niche-hunt`, `niche-fetch`, `niche-curate`, `niche-read`).

The work shows in the Atlas, in three tabs: Niche, All posts and Atlas. To open it again
later, run `./researcher atlas`. The research ends at the niche read. The content factory
is in ugckit.

## About

The TikTok research engine from Supalabs, carved out of ugckit.

Give it your app. It finds up to five competitor apps that promote on TikTok, finds who
really promotes each one, harvests their posts, reads the top posts frame by frame, and
writes one teardown per app and one read across all of them. Then it searches and reads
your niche. An AI agent (Claude Code or Codex) runs every step; you answer its questions
and give a yes before each spend. The searches run through Monid, with TikHub and other
fallback endpoints, and cost cents.

The Atlas shows the work in your browser, in three tabs: Niche, All posts and Atlas.

## What it covers

Steps 1 to 20 of the research flow: the install, the app, the competitor app search (R1),
the promoter search (R2), the harvest (R3), the teardown (R4), the cross-app read, the
niche search, the phone scroll, the niche fetch, the cleanup and the niche read.

The content factory (the account set, the handles, the plan, the pictures, the posting
and the videos) stays in ugckit. ugckit uses this engine for its research.

## Tests

    tests/run-all.sh

The tests are offline and spend nothing. See `docs/carve-out-report.md` for what was
carved out of ugckit and the open decisions.
