#!/usr/bin/env python3
"""The hook bank of an app: every hook the research read, one row a post, in
apps/<slug>/HOOKS.tsv. The `strategy` skill runs it first; the Strategy page shows the
file as its fold "The whole bank". Free: it reads files on disk and calls nothing.

    scripts/hook-bank.py <slug>

It reads:
  - every niche batch file, apps/<slug>/niche/batches/<date>/BATCH.md: each per-post
    heading `### <n>. @<handle> — "<hook>" — <views> views, ...` (a colon in place of
    the dash, and a second quoted line after "+", are read too). The heading's handle and
    views pick the post's row in the batch table above it, for the post id and the
    rates. "same hook" takes the hook of the heading before it.
  - every competitor app's research/<slug>/<app>/TOP-POSTS.md: one row a post read, with
    its hook verbatim (teardown.sh writes it).

It writes one row a post, most views first, in these columns:
    key  source  handle  hook  views  saves_view  shares_view  shape
key is tiktok:<id>; source is `niche` or the competitor app's name. The last column,
shape, is the agent's: the hook shape from the brain's list. A second run keeps every
shape already written, by key, so it can run again after each niche read.
"""
import csv, glob, os, re, sys

ROOT = os.environ.get("PROJ_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COLS = ["key", "source", "handle", "hook", "views", "saves_view", "shares_view", "shape"]
QUOTE = re.compile(r'"([^"]+)"|“([^”]+)”')
VIEWS = re.compile(r"([\d][\d.,]*)\s*([MK])?\s*views", re.I)
HEAD = re.compile(r"^###\s+\d+\.\s+(?:@([\w.]+)\s*(?:—|–|:|-)\s*)?(.*)$")
# A group heading, "### @handle: the shared build": the numbered headings under it with no handle are its posts.
GROUP = re.compile(r"^###\s+@([\w.]+)")


def num(s):
    """'3.59M' 806,883 '12K' -> an int; '' -> 0."""
    m = re.match(r"\s*([\d][\d.,]*)\s*([MK])?", s or "")
    if not m:
        return 0
    v = m.group(1).replace(",", "")
    try:
        f = float(v)
    except ValueError:
        return 0
    return int(round(f * {"M": 1e6, "K": 1e3}.get((m.group(2) or "").upper(), 1)))


def first_table(text):
    """The first markdown table: its rows as lists of cells, the header and the rule dropped."""
    rows, on = [], False
    for line in text.splitlines():
        if line.startswith("|"):
            on = True
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if all(re.fullmatch(r":?-{2,}:?", c) for c in cells if c):
                continue
            rows.append(cells)
        elif on:
            break
    return rows[1:]


def batch_rows(path):
    """The hooks of one BATCH.md, matched to its table rows."""
    text = open(path, encoding="utf-8").read()
    table = []
    for r in first_table(text):
        m = re.search(r"@([\w.]+)", r[0] if r else "")
        pid = re.search(r"\d{15,}", r[1]) if len(r) > 1 else None
        if m and pid:
            table.append({"handle": m.group(1), "id": pid.group(0), "views": num(r[3]) if len(r) > 3 else 0,
                          "saves_view": r[9] if len(r) > 9 else "", "shares_view": r[10] if len(r) > 10 else "", "used": False})
    out, last, group = [], "", ""
    only = {t["handle"] for t in table}
    for line in text.splitlines():
        g = GROUP.match(line)
        if g:
            group = g.group(1)
            continue
        h = HEAD.match(line)
        if not h:
            continue
        rest = h.group(2)
        handle = h.group(1) or group or (next(iter(only)) if len(only) == 1 else "")
        if not handle:
            continue
        vm = VIEWS.search(rest)
        # The hook is the quoted text before the views; a quote in parentheses is a caption, not the hook.
        before = re.sub(r"\([^)]*\)", "", rest[: vm.start()] if vm else rest)
        quotes = [a or b for a, b in QUOTE.findall(before)]
        hook = " / ".join(q.strip() for q in quotes) if quotes else (last if re.match(r"\s*same hook", rest, re.I) else "")
        if not hook:
            continue
        last = hook
        views = num(vm.group(1) + (vm.group(2) or "")) if vm else 0
        cands = [t for t in table if t["handle"] == handle and not t["used"]]
        if not cands:
            continue
        row = min(cands, key=lambda t: abs(t["views"] - views)) if views else cands[0]
        row["used"] = True
        out.append({"key": f"tiktok:{row['id']}", "source": "niche", "handle": "@" + handle, "hook": hook,
                    "views": row["views"] or views, "saves_view": row["saves_view"], "shares_view": row["shares_view"]})
    return out


def top_rows(path, app):
    """The hooks of one competitor app's TOP-POSTS.md."""
    out = []
    for r in first_table(open(path, encoding="utf-8").read()):
        if len(r) < 7:
            continue
        pid = re.search(r"\d{15,}", r[2])
        hook = r[6].replace("\\|", "|").strip()
        if not pid or not hook or hook.startswith("("):
            continue
        out.append({"key": f"tiktok:{pid.group(0)}", "source": app, "handle": r[1] if r[1].startswith("@") else "@" + r[1],
                    "hook": hook, "views": num(r[4]), "saves_view": "", "shares_view": ""})
    return out


def main(slug):
    if not re.fullmatch(r"[\w.-]+", slug):
        sys.exit(f"not a slug: {slug}")
    app_dir = os.path.join(ROOT, "apps", slug)
    if not os.path.isdir(app_dir):
        sys.exit(f"no app folder: apps/{slug}")
    rows = []
    for b in sorted(glob.glob(os.path.join(app_dir, "niche", "batches", "*", "BATCH.md"))):
        rows += batch_rows(b)
    for t in sorted(glob.glob(os.path.join(ROOT, "research", slug, "*", "TOP-POSTS.md"))):
        rows += top_rows(t, os.path.basename(os.path.dirname(t)))
    # One row a post: the copy with the most views (a newer read of the same post).
    by = {}
    for r in rows:
        if r["key"] not in by or r["views"] > by[r["key"]]["views"]:
            by[r["key"]] = r
    out_path = os.path.join(app_dir, "HOOKS.tsv")
    shapes = {}
    if os.path.exists(out_path):
        with open(out_path, encoding="utf-8") as f:
            for r in csv.DictReader(f, delimiter="\t"):
                if r.get("shape"):
                    shapes[r["key"]] = r["shape"]
    clean = lambda s: str(s).replace("\t", " ").replace("\n", " ").strip()
    with open(out_path, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, delimiter="\t", lineterminator="\n", quoting=csv.QUOTE_NONE, escapechar="\\")
        w.writerow(COLS)
        for r in sorted(by.values(), key=lambda r: (-r["views"], r["key"])):
            w.writerow([clean(r["key"]), clean(r["source"]), clean(r["handle"]), clean(r["hook"]), r["views"],
                        clean(r["saves_view"]), clean(r["shares_view"]), shapes.get(r["key"], "")])
    niche = sum(1 for r in by.values() if r["source"] == "niche")
    print(f"apps/{slug}/HOOKS.tsv: {len(by)} hooks ({niche} niche, {len(by) - niche} competitor apps), "
          f"{sum(1 for k in by if k in shapes)} with a shape")


if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] in ("-h", "--help"):
        sys.exit(__doc__)
    main(sys.argv[1])
