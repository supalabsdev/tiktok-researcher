#!/usr/bin/env python3
"""The offline test of scripts/hook-bank.py, the hook bank of the strategy.
Free: no network. Not shipped (the installer copies template/ only).

    python3 tests/hook-bank/run.py

A temporary workspace with one niche batch and one competitor app, then:
  - every per-post heading is a row, matched to its table row by handle and views;
  - a heading under a group heading, "same hook", two quoted lines and a caption in
    parentheses are read as the batch files write them;
  - TOP-POSTS.md rows come in with the app as their source; an unread post does not;
  - the file is sorted by views, and a second run keeps the agent's shapes.

Exit 1 when any expectation fails.
"""
import csv, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(os.path.dirname(os.path.dirname(HERE)), "template", "scripts", "hook-bank.py")
RESULTS = []


def expect(label, good):
    RESULTS.append(bool(good))
    print(f"{'ok  ' if good else 'FAIL'} {label}")


def run(root, *args):
    r = subprocess.run([sys.executable, SCRIPT, *args], capture_output=True, text=True, env={**os.environ, "PROJ_ROOT": root})
    return r.returncode, r.stdout + r.stderr


BATCH = """# 5 posts the user found while scrolling

## The table

| Handle | Post id | Date | Views | Likes | Comments | Shares | Saves | Slides / length | Saves/view | Shares/view | Likes/view | Sound | Kind |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| @demo.one | 7000000000000000001 | 2026-10-01 | 3,586,238 | 1 | 1 | 1 | 1 | 9 slides | 0.72% | 1.32% | 1% | x | slideshow |
| @demo.two | 7000000000000000002 | 2026-10-02 | 2,518,420 | 1 | 1 | 1 | 1 | 6 slides | 1.88% | 1.48% | 1% | x | slideshow |
| @demo.rank | 7000000000000000003 | 2026-10-03 | 806,883 | 1 | 1 | 1 | 1 | 9 slides | 0.70% | 0.90% | 1% | x | slideshow |
| @demo.rank | 7000000000000000004 | 2026-10-04 | 57,001 | 1 | 1 | 1 | 1 | 9 slides | 0.40% | 0.30% | 1% | x | slideshow |
| @demo.guide | 7000000000000000005 | 2026-10-05 | 421,996 | 1 | 1 | 1 | 1 | 5 slides | 0.92% | 0.62% | 1% | x | slideshow |

## Per-post notes (slides read from disk)

### 1. @demo.one — "Things I bothered the vet with" — 3.59M views, 9 slides
### 2. @demo.two — same hook, 2.52M views, 6 slides
### @demo.rank: the shared build
### 3. "what your cat's purr is SECRETLY telling you" — 57,001 views, 9 slides
### 4. "weird signs your cat is ACTUALLY bonded" + "you didn't know" (806,883 views), 9 slides
### 5. @demo.guide — "Understanding Cat Love: 6 Signs" (caption "a caption, not the hook") — 421,996 views, 5 slides
"""

TOP = """# appy: the top promotional posts, read

| # | Creator | Post | Kind | Views | Likes | Hook | Notes |
|---|---|---|---|---|---|---|---|
| 1 | @appy.persona | 7100000000000000001 | video | 1200000 | 50000 | POV: you finally know why | a/notes.md |
| 2 | @appy.persona | 7100000000000000002 | video | 900000 | 1000 | (not read yet) | - |
"""

with tempfile.TemporaryDirectory() as root:
    b = os.path.join(root, "apps", "demo", "niche", "batches", "2026-10-05")
    os.makedirs(b)
    open(os.path.join(b, "BATCH.md"), "w").write(BATCH)
    os.makedirs(os.path.join(root, "research", "demo", "appy"))
    open(os.path.join(root, "research", "demo", "appy", "TOP-POSTS.md"), "w").write(TOP)

    code, out = run(root, "demo")
    expect("the script runs", code == 0)
    path = os.path.join(root, "apps", "demo", "HOOKS.tsv")
    rows = list(csv.DictReader(open(path), delimiter="\t"))
    by = {r["key"]: r for r in rows}
    expect("the columns", list(rows[0].keys()) == ["key", "source", "handle", "hook", "views", "saves_view", "shares_view", "shape"])
    expect("6 hooks: 5 niche, 1 competitor; the unread post is out", len(rows) == 6 and sum(r["source"] == "niche" for r in rows) == 5 and "tiktok:7100000000000000002" not in by)
    expect("a heading matches its table row", by["tiktok:7000000000000000001"]["hook"] == "Things I bothered the vet with" and by["tiktok:7000000000000000001"]["saves_view"] == "0.72%")
    expect("same hook takes the one before", by["tiktok:7000000000000000002"]["hook"] == "Things I bothered the vet with")
    expect("a group heading gives the handle, and the views pick the row", by["tiktok:7000000000000000004"]["hook"].startswith("what your cat's purr") and by["tiktok:7000000000000000003"]["hook"] == "weird signs your cat is ACTUALLY bonded / you didn't know")
    expect("a caption in parentheses is not the hook", by["tiktok:7000000000000000005"]["hook"] == "Understanding Cat Love: 6 Signs")
    expect("a competitor row names its app", by["tiktok:7100000000000000001"]["source"] == "appy" and by["tiktok:7100000000000000001"]["handle"] == "@appy.persona")
    expect("most views first", [int(r["views"]) for r in rows] == sorted((int(r["views"]) for r in rows), reverse=True))

    text = open(path).read().replace("\t0.72%\t1.32%\t\n", "\t0.72%\t1.32%\tconfession\n")
    open(path, "w").write(text)
    code, out = run(root, "demo")
    by = {r["key"]: r for r in csv.DictReader(open(path), delimiter="\t")}
    expect("a second run keeps the agent's shape", code == 0 and by["tiktok:7000000000000000001"]["shape"] == "confession" and "1 with a shape" in out)
    expect("an unknown app is refused", run(root, "nobody")[0] != 0)

print(f"{sum(RESULTS)} of {len(RESULTS)} passed")
sys.exit(0 if all(RESULTS) else 1)
