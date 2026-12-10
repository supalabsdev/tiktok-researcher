# TikTok Researcher

The TikTok research engine from Supalabs, carved out of ugckit.

Give it your app. It finds up to five competitor apps that promote on TikTok, finds who
really promotes each one, harvests their posts, reads the top posts frame by frame, and
writes one teardown per app and one read across all of them. Then it searches and reads
your niche. An AI agent (Claude Code or Codex) runs every step; you answer its questions
and give a yes before each spend. The searches run through Monid, with TikHub and other
fallback endpoints, and cost cents.

The Atlas shows the work in your browser, in three tabs: Niche, All posts and Atlas.

## Install

From a clone of this repo:

    ./install.sh ~/my-research

The installer checks ffmpeg, Python 3.9 or newer, curl and git. It makes the folder with
the skills, the scripts, the brain and the Atlas, a `.venv`, and the Atlas packages when
npm is there. Nothing is spent and no key is asked for.

Then open the agent in the new folder and say "take me through setup":

    cd ~/my-research && claude

The agent asks for your app first. It asks for the Monid key later, just before the first
search, and you type it with `./researcher key`.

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
