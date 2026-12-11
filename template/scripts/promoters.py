#!/usr/bin/env python3
"""The promoter self-check (R2): the creators the evidence settles, with no question to the user.

    scripts/promoters.py <project> [app ...]      # every confirmed app when none is named
    scripts/promoters.py <project> [app ...] --dry   # print the decisions, write nothing

network.sh runs it after each run; run it again after you keep or reject handles. It reads
what R1 and R2 already saved (candidates.tsv, the posts in the searches, the bios in
searches/profiles/, store.json): no Monid call, no cost. For each creator of each app:

1. **The app's own account.** The handle is the app's name (`miotravelapp` for Mio
   Travel, `rhyme.travel` for Rhyme: the name, with `app`, `official`, `hq` or the store
   genre, or `get`/`try`/`use` before it), and the account shows it is the brand: other
   creators tag it as `@handle`, or its posts name the app. Or the app's store page or
   site links to it (the app row's `official`, set by `state.py app-set <p> <app>
   official <handle>[,<handle>]`), or its display name is the app's name and two
   creators tag it. Marked `own yes`, checked by itself (`checked_by own`): it goes to
   the brand's own group, never to the user.
2. **Strong evidence: confirmed by itself** (`checked_by evidence`, the proof in
   `proof`), any one of:
   - the bio names the app: the official handle (`@rhyme.travel ambassador`), the app's
     link, or the app's name next to ambassador, partner, code, affiliate, promo,
     discount, sponsor or collab;
   - the app's campaign hashtag on two posts or more (`#TakeOffTripPlanner`,
     `#takeoff`, `#trytakeoff0320`, `#beenapp`);
   - a caption tags the app's official handle (`@rhyme.travel`, `@miotravelapp`);
   - two posts or more name the app in the caption;
   - the app's own sound on two posts or more;
   - the same campaign line as a creator confirmed above (a caption, without its
     hashtags and tags, of five words or more: not a common
     phrase such as 'take my advice'), on a post that names the app.
3. **In doubt.** Some evidence, but weak or single: one post names the app, the bio names
   it with no partner word, the handle looks like the app's name, one use of its sound.
   Printed with one line on why; a creator you keep gets that line as `doubt`, and
   `state.py to-check` sends it to the user with it.

A creator the user or you already decided is left as it is: a rejected handle, a handle
with `checked` set (yes, or `no` after `state.py uncheck`), an `own no`.
"""
import fcntl, glob, json, os, re, sys, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import state  # noqa: E402
from research_rows import rows as read_rows  # noqa: E402

SUFFIXES = ("app", "official", "hq", "theapp", "team")
PREFIXES = ("get", "try", "use", "the")
PARTNER = re.compile(r"^(ambassador|partner|affiliat|promo|discount|sponsor|collab)", re.I)
CODE = {"code", "codes"}
MENTION = re.compile(r"@([A-Za-z0-9_.]+)")


def compact(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]", "", s.lower())


def short_name(store_name):
    """'Rhyme - Itinerary Planner' -> 'Rhyme'; 'Mio Travel' stays."""
    return re.split(r"\s[-–—|:]\s|:\s|\s\(", store_name or "", maxsplit=1)[0].strip()


class App:
    """What names one app: its words, its handle forms, its links, its official handles."""

    def __init__(self, key, store=None, row=None):
        store, row = store or {}, row or {}
        self.key = key
        self.label = short_name(store.get("name", "")) or key
        words = [re.findall(r"[a-z0-9]+", key.lower())]
        sn = re.findall(r"[a-z0-9]+", self.label.lower())
        if sn and sn not in words:
            words.append(sn)
        self.words = [w for w in words if w]
        base = {compact(key), compact(self.label), compact(store.get("name", ""))} - {""}
        genre = compact(store.get("genre", ""))
        self.base = base
        self.forms = set(base)
        for b in base:
            self.forms.update(b + s for s in SUFFIXES + ((genre,) if genre else ()))
            self.forms.update(p + b for p in PREFIXES)
        self.official = {h.strip().lstrip("@").lower() for h in str(row.get("official", "")).split(",") if h.strip()}
        links = []
        m = re.search(r"/id(\d{6,})", store.get("url", "") or "")
        if m:
            links.append(f"id{m.group(1)}")
        links += [x.strip().lower() for x in str(row.get("site", "")).split(",") if x.strip()]
        self.links = links
        self.links_text = json.dumps(store).lower() + " " + str(row.get("site", "")).lower()

    def tag_matches(self, tag):
        t = re.sub(r"\d+$", "", compact(tag))
        return bool(t) and t in self.forms

    def named_in(self, text):
        """The app's name as a word or words (not 'rhymes', not 'romio'), written as a name:
        a capital, or after @ or #."""
        toks = [(m.group(0), m.group(0).lstrip("@#").lower()) for m in re.finditer(r"[@#]?[^\W_]+", text or "")]
        for words in self.words:
            n = len(words)
            for i in range(len(toks) - n + 1):
                if [t[1] for t in toks[i:i + n]] == words:
                    raw = toks[i][0]
                    if raw[0] in "@#" or raw[0].isupper():
                        return i, i + n, toks
        return None

    def mentions_official(self, text):
        for h in self.official:
            if re.search(r"@" + re.escape(h) + r"(?![a-z0-9_]|\.[a-z0-9_])", text or "", re.I):
                return h
        return None


def bio_proof(app, bio):
    """The bio line that clearly names the app, or None."""
    for seg in re.split(r"[\n|•·]+|\s{2,}", bio or ""):
        seg = seg.strip()
        if not seg:
            continue
        if app.mentions_official(seg):
            return seg
        if any(link in seg.lower() for link in app.links):
            return seg
        hit = app.named_in(seg)
        if hit:
            a, b, toks = hit
            near = [t[1] for t in toks[max(0, a - 4):a] + toks[b:b + 4]]
            if any(PARTNER.match(w) or w in CODE for w in near):
                return seg
    return None


def tags(p):
    """A post's hashtags as plain names (a row may hold strings or {"name": ...})."""
    out = []
    for t in p.get("hashtags") or []:
        t = t.get("name") if isinstance(t, dict) else t
        if t:
            out.append(str(t).lstrip("#"))
    return out


def caption_line(title):
    """A caption without its hashtags and tags, for the campaign-line match."""
    t = re.sub(r"[#@][^\s#@]+", " ", title or "").lower()
    t = re.sub(r"[^\w\s']", " ", t)
    t = " ".join(t.split())
    return t if len(t.split()) >= 5 else ""


def bio_of(profiles, h):
    f = os.path.join(profiles, f"{h}.json")
    if not os.path.exists(f):
        return None
    try:
        t = open(f, encoding="utf-8").read()
        j = json.loads(t, strict=False)
    except Exception:
        return None
    if isinstance(j, dict) and j.get("missing"):
        return ""
    m = re.search(r'"signature"\s*:\s*("(?:[^"\\]|\\.)*")', t)
    return json.loads(m.group(1)) if m else ""


def read_tsv(path):
    if not os.path.exists(path):
        return []
    lines = [l for l in open(path, encoding="utf-8").read().split("\n") if l.strip()]
    if not lines:
        return []
    cols = lines[0].split("\t")
    return [dict(zip(cols, l.split("\t"))) for l in lines[1:]]


def num(v):
    try:
        return int(float(str(v).replace(",", "")))
    except Exception:
        return 0


def judge(app, cands, posts, bios):
    """Decide every candidate of one app. cands: candidates.tsv rows; posts: handle -> list
    of post rows (apidojo shape); bios: handle -> bio text or None. Returns handle ->
    (kind, line), kind one of own, strong, doubt, none."""
    # Who tags whom: @handle in a caption or a bio, by another creator.
    tagged = {}
    for h, ps in posts.items():
        texts = [p.get("title") or "" for p in ps] + [bios.get(h) or ""]
        for t in texts:
            for m in MENTION.finditer(t):
                x = m.group(1).rstrip(".").lower()
                if x != h.lower():
                    tagged.setdefault(x, set()).add(h)
    out = {}
    # 1. the app's own accounts
    for r in cands:
        h = r["handle"]
        hc, dc = compact(h), compact(r.get("name", ""))
        ps = posts.get(h, [])
        naming = sum(1 for p in ps if app.named_in(p.get("title")) or any(app.tag_matches(t) for t in tags(p)))
        by = len(tagged.get(h.lower(), ()))
        why = None
        if h.lower() in app.official:
            why = "the app's official handle (its store page or site)"
        elif re.search(r"tiktok\.com/@" + re.escape(h.lower()) + r"(?![a-z0-9_.])", app.links_text):
            why = "the app's store page or site links to it"
        elif hc in app.forms and (by or naming or num(r.get("in_sound"))):
            why = f"the handle is the app's name, and {f'{by} creator(s) tag @{h}' if by else f'{naming} of its posts name the app'}"
        elif dc in app.base and by >= 2:
            why = f"the display name is the app's name, and {by} creators tag @{h}"
        if why:
            out[h] = ("own", why)
            app.official.add(h.lower())
    # 2. strong evidence
    lines = {}
    for r in cands:
        h = r["handle"]
        if h in out:
            continue
        ps = posts.get(h, [])
        proof = None
        b = bios.get(h)
        if b is None:
            b = r.get("bio") or ""
        bp = bio_proof(app, b)
        tag_posts = [p for p in ps if any(app.tag_matches(t) for t in tags(p))]
        tag_off = next((p for p in ps if app.mentions_official(p.get("title"))), None)
        name_posts = [p for p in ps if app.named_in(p.get("title"))]
        sound = num(r.get("in_sound"))
        if bp:
            proof = f"bio: '{bp}'"
        elif tag_off is not None:
            proof = f"a caption tags @{app.mentions_official(tag_off.get('title'))}"
        elif len(tag_posts) >= 2:
            tg = sorted({"#" + t for p in tag_posts for t in tags(p) if app.tag_matches(t)})
            proof = f"{len(tag_posts)} posts carry {' '.join(tg[:3])}"
        elif len(name_posts) >= 2:
            proof = f"{len(name_posts)} posts name {app.label} in the caption"
        elif sound >= 2:
            proof = f"{sound} posts use {app.label}'s own sound"
        if proof:
            out[h] = ("strong", proof)
            for p in ps:
                ln = caption_line(p.get("title"))
                if ln:
                    lines.setdefault(ln, h)
    # 2b. the same campaign line as a confirmed creator, on a post that names the app
    for r in cands:
        h = r["handle"]
        if h in out:
            continue
        for p in posts.get(h, []):
            ln = caption_line(p.get("title"))
            names = app.named_in(p.get("title")) or any(app.tag_matches(t) for t in tags(p))
            if ln and names and ln in lines and lines[ln] != h:
                out[h] = ("strong", f"the campaign line '{ln}', as @{lines[ln]}")
                break
    # 3. in doubt, or nothing
    for r in cands:
        h = r["handle"]
        if h in out:
            continue
        ps = posts.get(h, [])
        b = bios.get(h)
        if b is None:
            b = r.get("bio") or ""
        name_posts = [p for p in ps if app.named_in(p.get("title")) or any(app.tag_matches(t) for t in tags(p))]
        if name_posts:
            why = f"one post names {app.label}, nothing else does"
        elif app.named_in(b):
            why = f"the bio names {app.label}, but not as a partner or with a code"
        elif num(r.get("in_sound")):
            why = f"one post uses {app.label}'s own sound, nothing else names it"
        elif compact(h) in app.forms or compact(r.get("name", "")) in app.base:
            why = f"the name looks like {app.label}'s, but no post or bio names the app"
        else:
            out[h] = ("none", "")
            continue
        out[h] = ("doubt", why)
    return out


def load_app(root, project, app_key, row):
    d = os.path.join(root, "research", project, app_key)
    try:
        store = json.load(open(os.path.join(d, "store.json")))
    except Exception:
        store = {}
    app = App(app_key, store, row)
    cands = read_tsv(os.path.join(d, "candidates.tsv"))
    want = {r["handle"] for r in cands}
    posts = {}
    seen = set()
    files = sorted(glob.glob(os.path.join(root, "research", project, "searches", "*.json"))) + \
        sorted(glob.glob(os.path.join(d, "searches", "*.json")))
    for f in files:
        for p in read_rows(f):
            u = (p.get("channel") or {}).get("username") or ""
            key = (u, p.get("id"))
            if u in want and key not in seen:
                seen.add(key)
                posts.setdefault(u, []).append(p)
    profiles = os.path.join(root, "research", project, "searches", "profiles")
    bios = {h: bio_of(profiles, h) for h in want}
    return app, cands, posts, bios


def main(argv):
    dry = "--dry" in argv
    a = [x for x in argv if x != "--dry"]
    if not a:
        sys.exit("usage: promoters.py <project> [app ...] [--dry]")
    project, apps = a[0], a[1:]
    root = os.path.dirname(HERE)
    d = state.load()
    p = state.project(d, project)
    rejected = set(p["research"].get("rejected", {}))
    names = apps or [k for k, r in p["research"]["apps"].items() if r.get("confirmed") == "yes"]
    for key in names:
        row = state.app_row(p, key)
        app, cands, posts, bios = load_app(root, project, key, row)
        cands = [r for r in cands if r["handle"] not in rejected]
        res = judge(app, cands, posts, bios)
        own, strong, doubt, left = [], [], [], []
        for r in cands:
            h = r["handle"]
            kind, line = res[h]
            led = row["handles"].get(h)
            decided = led is not None and ("checked" in led or led.get("harvested") == "yes" or led.get("own") == "no")
            if kind in ("own", "strong") and not decided:
                (own if kind == "own" else strong).append((h, line))
                if not dry:
                    led = state.handle_row(p, key, h, create=True)
                    led.setdefault("evidence", line)
                    led["checked"] = "yes"
                    led["checked_by"] = "own" if kind == "own" else "evidence"
                    led["proof"] = line
                    if kind == "own":
                        led["own"] = "yes"
            elif kind == "doubt" and not (led and (led.get("checked") == "yes" or led.get("harvested") == "yes")):
                if led is not None:
                    doubt.append((h, line))
                    if not dry:
                        led["doubt"] = line
                else:
                    left.append((h, line))
        print(f"{key}: {len(own)} own {'account' if len(own) == 1 else 'accounts'}, "
              f"{len(strong)} confirmed on strong evidence, {len(doubt)} kept and in doubt (for the user), "
              f"{len(left)} with weak evidence, not kept")
        for h, line in own:
            print(f"  own     @{h}: {line}")
        for h, line in strong:
            print(f"  strong  @{h}: {line}")
        for h, line in doubt:
            print(f"  doubt   @{h}: {line}")
        for h, line in left:
            print(f"  weak    @{h}: {line}  (keep it with state.py handle, or reject it)")
    if not dry:
        state.save(d)


if __name__ == "__main__":
    os.makedirs(os.path.dirname(state.STATE), exist_ok=True)
    with open(state.STATE + ".lock", "a") as _lock:
        fcntl.flock(_lock, fcntl.LOCK_EX)
        main(sys.argv[1:])
