#!/usr/bin/env python3
"""Preflight. Run this before anything else, and any time something behaves oddly.

Checks tools, python deps, .env shape and live API auth. Setup needs the tools, the
brain and Node (the Atlas opens during setup). The Monid key and the monid CLI are not
part of setup: they are asked for just in time, before the research first spends, and
are information lines until then. `--monid` is that moment's check: it makes both
required. Never prints secret values --
only their length and prefix, so a mangled key is diagnosable without leaking it.

    scripts/doctor.py            # check everything
    scripts/doctor.py --quiet    # exit code only
    scripts/doctor.py --monid    # before the first spend: the Monid key and CLI are required
"""
import json, os, shutil, subprocess, sys, tempfile, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUIET = "--quiet" in sys.argv
# Before the research first spends (the `apps` skill, or any Monid script run first):
# the Monid key and CLI are required. Without the flag they are "comes later" lines.
MONID = "--monid" in sys.argv
FAIL, WARN = [], []


def say(*a):
    if not QUIET:
        print(*a)


def ok(label, detail=""):
    say(f"  \033[32m✓\033[0m {label}" + (f"  {detail}" if detail else ""))


def bad(label, fix):
    FAIL.append((label, fix))
    say(f"  \033[31m✗\033[0m {label}")


def warn(label, fix):
    WARN.append((label, fix))
    say(f"  \033[33m!\033[0m {label}")


say("\ntools")
for tool, fix in [
    ("ffmpeg",  "brew install ffmpeg   (or: apt install ffmpeg)"),
    ("ffprobe", "ships with ffmpeg"),
    ("curl",    "preinstalled on macOS and most Linux"),
    ("python3", "https://www.python.org/downloads/"),
    ("monid",   "npm install -g @monid-ai/cli   (the research, R1 to R4 and the niche)"),
    ("node",    "https://nodejs.org  (the Atlas needs it)"),
]:
    p = shutil.which(tool)
    if p:
        v = ""
        if tool == "node":
            # The Atlas runs its TypeScript readers straight through node (type stripping),
            # which needs 22.18 or newer; 18 ran the old Atlas but not this one.
            try:
                v = subprocess.run([p, "--version"], capture_output=True, text=True, timeout=10).stdout.strip()
                major, minor = (int(x) for x in v.lstrip("v").split(".")[:2])
                if (major, minor) < (22, 18):
                    bad(f"node {v} is too old for the Atlas",
                    "need Node 22.18+ -- https://nodejs.org (or: brew install node)")
                    continue
            except Exception:
                pass
        if tool == "ffmpeg":
            try:
                out = subprocess.run([p, "-version"], capture_output=True, text=True, timeout=10).stdout
                v = out.split("\n")[0].split(" version ")[-1].split()[0]
            except Exception:
                pass
        ok(tool, v)
    elif tool == "monid":
        # The research runs on it, but it comes with the Monid key, before the first spend.
        if MONID:
            bad(f"{tool} not found", fix)
        else:
            say(f"  - monid not installed yet (installed with the Monid key, before the research first spends: {fix.split('   ')[0]})")
    elif tool == "node":
        # The Atlas opens during setup, so setup needs Node.
        bad(f"{tool} not found", fix)
    else:
        bad(f"{tool} not found", fix)

say("\nthe brain")
# Shipped read-only by install.sh; apps-learnings and the niche read read it.
BRAIN = os.path.join(ROOT, "brain")
for f in ["learnings-slideshows.md", "SLIDESHOW-ANATOMY.md", "ACCOUNT-ARCHITECTURE.md"]:
    path = os.path.join(BRAIN, f)
    if os.path.exists(path) and os.path.getsize(path) > 0:
        ok(f"brain/{f}", f"{os.path.getsize(path) // 1024} KB")
    else:
        bad(f"brain/{f} missing", "re-run install.sh -- it ships the brain")

say("\npython environment")
VENV = os.path.join(ROOT, ".venv", "bin", "python3")
PY = VENV if os.path.exists(VENV) else sys.executable


def pythons():
    """Every Python 3.9+ here, one per real file, as (path, version): python3 first,
    then the others, newest first. install.sh tries them in this order."""
    found, dirs = [], os.environ.get("PATH", "").split(os.pathsep) + ["/opt/homebrew/bin", "/usr/local/bin", "/usr/bin"]
    names = [shutil.which("python3")]
    for d in dirs:
        names.append(os.path.join(d, "python3"))
        if os.path.isdir(d):
            names += sorted(os.path.join(d, n) for n in os.listdir(d) if n.startswith("python3.") and n[8:].isdigit())
    for i, p in enumerate(names):
        if not p or not os.access(p, os.X_OK):
            continue
        try:
            out = subprocess.run([p, "-c", "import os, sys; v = sys.version_info; "
                                  "print(v[0], v[1], v[2], os.path.realpath(sys.executable))"],
                                 capture_output=True, text=True, timeout=10).stdout.split(" ", 3)
            v = tuple(int(x) for x in out[:3])
        except Exception:
            continue
        if v >= (3, 9):
            found.append((i == 0, v, out[3].strip(), p))
    found.sort(key=lambda f: (f[0], f[1]), reverse=True)
    seen, res = set(), []
    for _, v, real, p in found:
        if real not in seen:
            seen.add(real)
            res.append((p, "%d.%d.%d" % v))
    return res


def pip_works(py):
    return subprocess.run([py, "-m", "pip", "--version"], capture_output=True).returncode == 0


def venv_maker():
    """The first Python here that can make a venv with pip, or None. A new Homebrew
    python3 can fail in ensurepip while an older one works."""
    for p, v in pythons():
        with tempfile.TemporaryDirectory() as t:
            env = os.path.join(t, "venv")
            if subprocess.run([p, "-m", "venv", env], capture_output=True).returncode == 0 \
                    and pip_works(os.path.join(env, "bin", "python3")):
                return p, v
    return None


if os.path.exists(VENV) and pip_works(VENV):
    v = subprocess.run([VENV, "-c", "import sys; print('%d.%d.%d' % sys.version_info[:3])"],
                       capture_output=True, text=True).stdout.strip()
    ok(".venv", f"Python {v}")
else:
    label = ".venv has no working pip" if os.path.exists(VENV) else ".venv missing"
    maker = venv_maker()
    if maker:
        bad(label, f"run install.sh again: it makes the .venv with {maker[0]} (Python {maker[1]}). "
            f"By hand: rm -rf .venv && {maker[0]} -m venv .venv && .venv/bin/pip install -r requirements.txt")
    else:
        bad(f"{label}, and no Python 3.9+ here can make one",
            "install a Python that can (macOS: brew install python@3.13  |  Debian/Ubuntu: "
            "sudo apt install python3-venv), then run install.sh again")


def has(mod):
    return subprocess.run([PY, "-c", f"import {mod}"], capture_output=True).returncode == 0


# The transcription package (faster-whisper) is large: requirements-video.txt, installed
# just in time by niche-fetch.sh at the first niche video it transcribes.
if has("faster_whisper"):
    ok("transcription package", "faster_whisper")
else:
    say("  - transcription package not installed (requirements-video.txt; installed just in time, "
        "at the first niche video transcript)")

say("\ncredentials")
ENV = os.path.join(ROOT, ".env")
env = {}
if not os.path.exists(ENV):
    (bad if MONID else warn)(".env missing", "./researcher key   -- it creates the file and asks you for the values")
else:
    raw = open(ENV).read()
    for i, line in enumerate(raw.splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if "=" not in line:
            bad(f".env line {i} has no '='", "each line must be KEY=value")
            continue
        k, v = line.split("=", 1)
        env[k.strip()] = v.strip()
    # The classic failure: `echo VAR=x >> .env` with no trailing newline on the previous
    # line welds two variables together. Catch it by shape, never by printing the value.
    for k, v in env.items():
        if len(v) > 120 and "=" in v:
            bad(f"{k} looks like two variables welded together ({len(v)} chars)",
                "./researcher key  -- it rewrites the lines cleanly")

    # The research runs on Monid, but the key is asked for just in time, before the first
    # spend (the setup skill, § The Monid key). Until then a missing key is information;
    # with --monid it fails.
    mk = env.get("MONID_API_KEY", "")
    if not mk and MONID:
        bad("MONID_API_KEY not set", "the research spends through it -- key at "
            "https://app.monid.ai/access/api-keys, then ./researcher key")
    elif not mk:
        say("  - MONID_API_KEY not set (asked for before the research first spends, not now)")
    elif not mk.startswith("monid_"):
        warn(f"MONID_API_KEY does not start with 'monid_' ({len(mk)} chars)",
             "expected monid_<stage>_<secret> -- re-copy it")
    else:
        ok("MONID_API_KEY", f"{len(mk)} chars, starts {mk[:12]}…")
        # The CLI has its own store; a key only in .env runs nothing.
        if shutil.which("monid"):
            r = subprocess.run(["monid", "keys", "list"], capture_output=True, text=True,
                               env={**os.environ, "NO_COLOR": "1"})
            if r.returncode != 0 or "monid_" not in (r.stdout + r.stderr):
                warn("monid CLI has no stored key", "./researcher key  -- re-enter the Monid key; "
                                                    "it registers it with the CLI as well")
            else:
                ok("monid CLI has a stored key")


say("\nlive auth")
mk = env.get("MONID_API_KEY", "")
if mk:
    # whoami is the cheapest authenticated call; balance is worth printing because
    # every research stage spends against it and an empty wallet fails as an HTML
    # error page that reads like something else entirely (AGENTS.md rule 13).
    def monid_get(path):
        req = urllib.request.Request(f"https://api.monid.ai/v1{path}",
                                     headers={"Authorization": f"Bearer {mk}"})
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read())
    try:
        who = monid_get("/auth/whoami")
        ws, user = who.get("workspace") or {}, who.get("user") or {}
        ok("Monid API key accepted",
           ws.get("name") or ws.get("slug") or user.get("email") or user.get("userId") or "")
        try:
            b = (monid_get("/wallet/balance") or {}).get("balance") or {}
            val = b.get("value")
            if val is not None:
                (ok if val > 0.10 else warn)(
                    f"Monid balance ${val:.2f} {b.get('currency','')}".rstrip(),
                    "top up at https://api.monid.ai/wallet")
        except Exception:
            pass                              # balance is a nicety, not a gate
    except urllib.error.HTTPError as e:
        if e.code in (401, 403):
            bad(f"Monid rejected the API key ({e.code})",
                "check .env for a mangled key -- see the welded-variable check above")
        else:
            bad(f"Monid returned HTTP {e.code}", e.read()[:200].decode(errors="replace"))
    except Exception as e:
        warn(f"could not reach Monid ({e})", "check your network, then re-run")

say("\nagents")
link = os.path.join(ROOT, ".agents", "skills")
if os.path.islink(link) and os.path.isdir(os.path.join(ROOT, ".claude", "skills")):
    say("  - .agents/skills -> .claude/skills: Codex sees the same skills")
else:
    say("  - .agents/skills link missing: Codex will not list the skills (re-run install.sh, or: mkdir -p .agents && ln -s ../.claude/skills .agents/skills)")

say("")
if FAIL:
    say(f"\033[31m{len(FAIL)} blocking problem(s):\033[0m")
    for label, fix in FAIL:
        say(f"  {label}\n      → {fix}")
if WARN:
    say(f"\033[33m{len(WARN)} warning(s):\033[0m")
    for label, fix in WARN:
        say(f"  {label}\n      → {fix}")
if not FAIL and not WARN:
    say("\033[32meverything checks out.\033[0m")
say("")
sys.exit(1 if FAIL else 0)
