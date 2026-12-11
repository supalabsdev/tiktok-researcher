#!/usr/bin/env python3
"""The offline test of scripts/promoters.py, the promoter self-check of R2, and of the
short list it leaves for the user (state.py to-check). Free: no network, no Monid.
Not shipped (the installer copies template/ only).

    python3 tests/promoters/run.py

A temporary workspace with the cases of a real run (supatrip, 2026-12-11):
  - @miotravelapp, Mio Travel's own account, kept but unchecked: marked own, never asked;
  - @rhyme.travel, found by the account search only, tagged by two creators: own;
  - @brooke.traveltips, bio "@rhyme.travel ambassador": confirmed on the bio;
  - @everydayecho4, #TakeOffTripPlanner on two posts: confirmed on the hashtag;
  - @ines.travel.tips and @fitsforyou04 tag the official handle in a caption: confirmed;
  - @babany881, the campaign line of @everydayecho4 on a #takeoff post: confirmed;
  - @meegz.traveltips (one caption), @traveltips.marg (bio with no partner word) and
    @user626781657 (one caption): in doubt, the only ones the user sees, each with why;
  - look-alikes stay out: @miotravel_, @takeoffapp (a name only), "Nursery Rhymes",
    "romio.app";
  - --dry writes nothing; a rejected handle stays rejected; state.py uncheck sends a
    confirmed creator back to the user's list, and a second run leaves it there.

Exit 1 when any expectation fails.
"""
import json, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
RESULTS = []

COLS = ["handle", "name", "followers", "posts", "names_app", "in_handle", "in_sound", "in_bio",
        "slideshows", "source", "best_views", "best_url", "profile", "bio", "caption"]


def expect(label, good):
    RESULTS.append(bool(good))
    print(f"{'ok  ' if good else 'FAIL'} {label}")


def cand(handle, name="", bio="", source="r1", sound=0):
    return {"handle": handle, "name": name or handle, "followers": "1000", "posts": "1", "names_app": "0",
            "in_handle": "no", "in_sound": str(sound), "in_bio": "?", "slideshows": "0", "source": source,
            "best_views": "1000", "best_url": "", "profile": f"https://www.tiktok.com/@{handle}", "bio": bio,
            "caption": ""}


N = [0]


def post(handle, title, tags=(), name="", bio=""):
    N[0] += 1
    return {"id": str(7000000000000000000 + N[0]), "title": title, "hashtags": [{"name": t} for t in tags],
            "views": 1000, "postPage": f"https://www.tiktok.com/@{handle}/video/{N[0]}",
            "channel": {"username": handle, "name": name or handle, "bio": bio}}


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w", encoding="utf-8").write(text)


def run(root, *args):
    r = subprocess.run([sys.executable, *args], capture_output=True, text=True, cwd=root)
    return r.returncode, r.stdout + r.stderr


with tempfile.TemporaryDirectory() as root:
    shutil.copytree(os.path.join(REPO, "template", "scripts"), os.path.join(root, "scripts"))
    R = os.path.join(root, "research", "supatrip")
    ledger = {"version": 1, "projects": {"supatrip": {
        "created": "2026-12-11T00:00:00Z", "stages": {}, "notes": [], "costs": [],
        "research": {"niche": "", "product": "", "rejected": {}, "apps": {
            "rhyme": {"confirmed": "yes", "handles": {
                "meegz.traveltips": {"evidence": "caption: 'Build the perfect itinerary in minutes with Rhyme'"},
                "traveltips.marg": {"evidence": "bio names Rhyme"}}},
            "mio": {"confirmed": "yes", "handles": {
                "miotravelapp": {"evidence": "the app's own account, 6 posts"}}},
            "takeoff": {"confirmed": "yes", "handles": {
                "user626781657": {"evidence": "caption: 'Takeoff Trip Planner: 12/10 Best one ive tried'"}}},
        }}}}}
    write(os.path.join(root, "pipeline", "state", "pipeline.json"), json.dumps(ledger))

    stores = {
        "rhyme": {"name": "Rhyme - Itinerary Planner", "genre": "Travel", "url": "https://apps.apple.com/us/app/rhyme-itinerary-planner/id6748781672?uo=4"},
        "mio": {"name": "Mio Travel", "genre": "Travel", "url": "https://apps.apple.com/us/app/mio-travel/id6754081668?uo=4"},
        "takeoff": {"name": "Takeoff - Trip Planner", "genre": "Travel", "url": "https://apps.apple.com/us/app/takeoff-trip-planner/id6756601057?uo=4"},
    }
    cands = {
        "rhyme": [cand("rhyme.travel", source="account"),
                  cand("brooke.traveltips", bio="Full time traveling ✈️ @rhyme.travel ambassador"),
                  cand("ines.travel.tips"), cand("meegz.traveltips"),
                  cand("traveltips.marg", bio="full time traveler showing you my fav travel hacks🌍✈️🌞 Building Rhyme Travel🙌"),
                  cand("twinkovo.kids.tv", bio="🎵 Fun Nursery Rhymes for Kids 🌈 Stories, Songs & Learning Adventures"),
                  cand("rhyme.travel_frank", source="account")],
        "mio": [cand("miotravelapp", source="account,r1"), cand("fitsforyou04"),
                cand("miotravel_", name="MIO", source="account"),
                cand("biana.fanfics", bio="Fictional men over real men 💋 im in love with my man at romio.app")],
        "takeoff": [cand("everydayecho4"), cand("babany881"), cand("user626781657"),
                    cand("takeoffapp", name="Takeoff (Available Now 🚀)", source="account")],
    }
    for app in stores:
        write(os.path.join(R, app, "store.json"), json.dumps(stores[app]))
        write(os.path.join(R, app, "candidates.tsv"),
              "\t".join(COLS) + "\n" + "".join("\t".join(c[k] for k in COLS) + "\n" for c in cands[app]))
    posts = [
        post("brooke.traveltips", "This is a game changer", bio="Full time traveling ✈️ @rhyme.travel ambassador"),
        post("ines.travel.tips", "itinerary in two minutes @rhyme.travel"),
        post("meegz.traveltips", "Build the perfect itinerary in minutes with Rhyme"),
        post("traveltips.marg", "Been travelling for 7 years and NOW i find this"),
        post("miotravelapp", "Save spots with Mio"), post("miotravelapp", "Your saved TikToks, on a map: Mio"),
        post("fitsforyou04", "save to the mio app @miotravelapp"),
        post("everydayecho4", "im an expert in traveling at this point", ["TakeOffTripPlanner", "takeoff"]),
        post("everydayecho4", "they planned it all for me", ["TakeOffTripPlanner"]),
        post("babany881", "im an expert in traveling at this point", ["takeoff"]),
        post("user626781657", "Takeoff Trip Planner: 12/10 Best one ive tried"),
    ]
    write(os.path.join(R, "searches", "travel-planner.LAST_SIX_MONTHS.json"), json.dumps(posts))
    led_path = os.path.join(root, "pipeline", "state", "pipeline.json")
    PROM = os.path.join(root, "scripts", "promoters.py")
    STATE = os.path.join(root, "scripts", "state.py")

    before = open(led_path).read()
    code, out = run(root, PROM, "supatrip", "--dry")
    expect("--dry prints the decisions and writes nothing", code == 0 and "own     @miotravelapp" in out and open(led_path).read() == before)

    code, out = run(root, PROM, "supatrip")
    print(out if code else "", end="")
    hs = lambda app: json.load(open(led_path))["projects"]["supatrip"]["research"]["apps"][app]["handles"]
    mio, rhyme, take = hs("mio"), hs("rhyme"), hs("takeoff")
    expect("the brand's own account @miotravelapp: own, confirmed by itself", code == 0 and mio["miotravelapp"].get("own") == "yes" and mio["miotravelapp"].get("checked") == "yes" and mio["miotravelapp"].get("checked_by") == "own")
    expect("@rhyme.travel, tagged by two creators: own", rhyme.get("rhyme.travel", {}).get("own") == "yes")
    expect("@brooke.traveltips: confirmed on the bio line", rhyme.get("brooke.traveltips", {}).get("checked_by") == "evidence" and "@rhyme.travel ambassador" in rhyme["brooke.traveltips"].get("proof", ""))
    expect("@ines.travel.tips and @fitsforyou04: a caption tags the official handle", "tags @rhyme.travel" in rhyme.get("ines.travel.tips", {}).get("proof", "") and "tags @miotravelapp" in mio.get("fitsforyou04", {}).get("proof", ""))
    expect("@everydayecho4: the campaign hashtag on two posts", "#TakeOffTripPlanner" in take.get("everydayecho4", {}).get("proof", "") and take["everydayecho4"].get("checked") == "yes")
    expect("@babany881: the same campaign line as @everydayecho4", "campaign line" in take.get("babany881", {}).get("proof", "") and take["babany881"].get("checked") == "yes")
    expect("the doubts are kept unchecked, each with why", all(r.get("checked") is None and r.get("doubt") for r in (rhyme["meegz.traveltips"], rhyme["traveltips.marg"], take["user626781657"])))
    expect("the look-alikes stay out of the ledger", not ({"miotravel_", "biana.fanfics"} & set(mio)) and not ({"twinkovo.kids.tv", "rhyme.travel_frank"} & set(rhyme)) and "takeoffapp" not in take)

    code, out = run(root, STATE, "to-check", "supatrip")
    listed = sorted(l.split()[0].rsplit("@", 1)[1] for l in out.splitlines() if l.startswith("https://"))
    expect("the user's list holds only the three in doubt", code == 0 and listed == ["meegz.traveltips", "traveltips.marg", "user626781657"])
    expect("each with one line on why", "one post names Rhyme" in out and "not as a partner" in out and "one post names Takeoff" in out)

    run(root, STATE, "reject", "supatrip", "ines.travel.tips", "test")
    run(root, STATE, "uncheck", "supatrip", "brooke.traveltips")
    code, out = run(root, PROM, "supatrip")
    rhyme = hs("rhyme")
    expect("a rejected handle stays rejected", "ines.travel.tips" not in rhyme)
    code, out = run(root, STATE, "to-check", "supatrip")
    expect("an undone confirmation goes back to the user's list and stays there", rhyme["brooke.traveltips"].get("checked") == "no" and "@brooke.traveltips" in out)

print(f"{sum(RESULTS)} of {len(RESULTS)} passed")
sys.exit(0 if all(RESULTS) else 1)
