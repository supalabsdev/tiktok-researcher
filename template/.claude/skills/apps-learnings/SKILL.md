---
name: apps-learnings
description: Phase 3, last step — the cross-app read. Reads every teardown of the ledger against the others and writes the first source of the user's findings beside the brain, marked "competitor apps", slideshows and videos alike. No script, no cost.
---

# Phase 3 — the cross-app read (apps-learnings)

No script. The `teardown` skill describes one app at a time and says "the cross-app
learnings are a later stage". This is that stage. Run it once every app in the ledger
has its `TEARDOWN.md`, before the niche phase.

## What you read

Every `research/<slug>/<app>/TEARDOWN.md`, side by side, with the files under them:
`index.tsv` and `promo.tsv` per handle (the numbers, the promotional posts), the videos
and slides the harvest pulled (`<handle>/<postId>/`), every `notes.md` and each app's `TOP-POSTS.md` (the verbatim hooks of the posts read). Read the
brain first: `brain/learnings-slideshows.md` gives you the format definitions and the
hook shapes to name things by; `brain/SLIDESHOW-ANATOMY.md` and
`brain/ACCOUNT-ARCHITECTURE.md` give you the columns. Then read the app: `apps/<slug>/APP.md`.

## What you write

Three files under `apps/<slug>/niche/`, in the brain's shape, so that every later
phase reads the brain and these together with one reading rule. Create them if they
do not exist; the niche phase appends its own sections and rows later. Every section
and every row names its source: **`competitor apps`**.

They are the evidence log the strategy (phase 5) cites, not the decisions: keep them
short.

1. **`learnings.md`** — one dated section, `## <YYYY-MM-DD> — From the competitor apps`,
   **at most 20 lines**. Its first line is `Source: competitor apps — <the app names>,
   <N> accounts, <M> posts read`. Then a block **Hook patterns seen**: bullets with the
   hook verbatim, its app and its view count, slideshows and videos alike (`kind: video`
   on a video), and the slot the app sits on. Then at most 3 lines, each starting
   **Confirms**, **Contradicts** or **New**: what the read confirms in the brain, what
   goes against it, what is new (the account shape, brand plus personas or personas only,
   with its numbers, goes in one of them). The conclusions go to the strategy.
2. **`anatomy.md`** — **the post table only**: `## Post table`, one row per top post read,
   the anatomy's columns exactly, plus two columns at the end: `Source` (`competitor
   apps`) and `Kind` (`slideshow` | `video`). No value tables: each value is already a
   column of the post table.
3. **`architecture.md`** — **the account table only**: `## Account table`, one row per
   competitor account read, the architecture's columns exactly, plus `Source`
   (`competitor apps`).

Every number is quoted from a file and every hook verbatim, as in `teardown`. Nothing
is written into `brain/`.

## Where the sample is thin

Two apps with one account each is a thin read. Say so in the section's first block, not
only in a caveat, and keep the section short. A niche with few apps (`apps/SKILL.md`
§ When the niche has few apps) still gets the section: what the few apps do, marked
thin.

## Finish

    scripts/state.py set <slug> apps-learnings done

Report the three files, the number of post rows and account rows, and the one or two
findings the strategy (phase 5, after the niche read) will lean on (the app's slot, the handle that names it, the best
video format if any). The niche search does not wait for this skill: it started with the
promoter search (the `network` skill, § The niche search starts too). Go on with the niche
work where it stands (`niche-hunt`, `niche-read`).
