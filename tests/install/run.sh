#!/usr/bin/env bash
# The install test: install.sh into a temporary folder, then check the workspace it made.
# Free: no network except the Atlas packages (npm), and no Monid call.
#
#   tests/install/run.sh            # skips the Atlas packages (SKIP_NPM=1 is the default)
#   SKIP_NPM=0 tests/install/run.sh # installs them too (a minute or two)
#
# Exit 1 when any expectation fails.
set -uo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
W="$(mktemp -d)/ws"
trap 'rm -rf "$(dirname "$W")"' EXIT
PASS=0; FAIL=0
expect() { if eval "$2"; then echo "ok   $1"; PASS=$((PASS+1)); else echo "FAIL $1"; FAIL=$((FAIL+1)); fi; }

if [ "${SKIP_NPM:-1}" = 1 ]; then
  # A PATH without npm: the installer says the packages come at the first atlas run.
  NONPM="$(mktemp -d)"; for t in ffmpeg ffprobe curl git python3 node monid; do p="$(command -v $t)" && ln -s "$p" "$NONPM/$t"; done
  PATH="$NONPM:/usr/bin:/bin" bash "$REPO/install.sh" "$W" > "$W.log" 2>&1; rc=$?; rm -rf "$NONPM"
else
  bash "$REPO/install.sh" "$W" > "$W.log" 2>&1; rc=$?
fi
expect "install.sh exits 0" '[ "$rc" = 0 ]'
expect "the contract and the command" '[ -f "$W/AGENTS.md" ] && [ -f "$W/CLAUDE.md" ] && [ -x "$W/researcher" ]'
expect "the 14 research skills, no other" '[ "$(ls "$W/.claude/skills" | sort | tr "\n" " ")" = "apps apps-learnings atlas harvest network niche-curate niche-fetch niche-hunt niche-read niche-search product setup strategy teardown " ]'
expect "Codex sees the same skills" '[ -L "$W/.agents/skills" ]'
expect "the Atlas serves on 3220, not on 3210" 'grep -q "ATLAS_PORT:-3220" "$W/scripts/atlas.sh" && grep -q "next start -p 3220" "$W/atlas/package.json" && ! grep -rqE "localhost:3210|-p 3210" "$W/scripts" "$W/researcher" "$W/atlas/package.json" "$W/AGENTS.md" "$W/CLAUDE.md" "$W/.claude/skills"'
expect "the brain: three files, read-only" '[ "$(ls "$W/brain" | grep -c "\.md$")" = 4 ] && [ ! -w "$W/brain/SLIDESHOW-ANATOMY.md" ]'
expect "no factory script" '! ls "$W/scripts" | grep -qE "supagen|images|posting|render|hashtag|codex|library" && [ ! -d "$W/scripts/character" ] && [ ! -d "$W/scripts/reference" ]'
expect "no factory page in the Atlas" '[ ! -d "$W/atlas/app/production" ] && [ ! -d "$W/atlas/app/reactions" ] && [ ! -d "$W/atlas/app/handles" ]'
expect "the strategy: its page, its skill and the hook bank script" '[ -f "$W/atlas/app/app/[slug]/strategy/page.tsx" ] && [ -f "$W/.claude/skills/strategy/SKILL.md" ] && [ -x "$W/scripts/hook-bank.py" ]'
expect "the app pages at /app/<slug>/<page>" '( for pg in setup competitors niche posts; do [ -f "$W/atlas/app/app/[slug]/$pg/page.tsx" ] || exit 1; done )'
expect "no old top-level app page" '[ ! -e "$W/atlas/app/atlas" ] && [ ! -e "$W/atlas/app/posts" ] && [ ! -e "$W/atlas/app/app/[slug]/canvas" ] && [ ! -e "$W/atlas/lib/canvas.ts" ] && [ ! -e "$W/atlas/components/factory/StateBand.tsx" ]'
expect "the Atlas rule files, no built index" '[ -f "$W/atlas/data/hook-rules.json" ] && [ ! -f "$W/atlas/data/index.json" ]'
expect "an empty .env from the example" '[ -f "$W/.env" ] && grep -q "^MONID_API_KEY=$" "$W/.env"'
expect "a .venv" '[ -x "$W/.venv/bin/python3" ]'
expect "the doctor passes with no key" '"$W/researcher" doctor --quiet'
expect "state init works" '"$W/researcher" state init demo >/dev/null && "$W/researcher" state show demo >/dev/null'
expect "a search with no key stops before any call" '! (cd "$W" && env -u MONID_API_KEY ./researcher apps demo "demo app" >/dev/null 2>&1)'
echo "upgrade" >> "$W/.claude/skills/apps/SKILL.md"
# Pages an earlier version shipped: the upgrade removes them.
mkdir -p "$W/atlas/app/atlas" "$W/atlas/app/posts" "$W/atlas/app/app/[slug]/canvas"; touch "$W/atlas/app/atlas/page.tsx" "$W/atlas/lib/canvas.ts" "$W/atlas/components/factory/StateBand.tsx"
bash "$REPO/install.sh" "$W" > "$W.log2" 2>&1; rc=$?
expect "a second install (the upgrade) exits 0" '[ "$rc" = 0 ]'
expect "the upgrade keeps a file the user changed" '[ "$(tail -1 "$W/.claude/skills/apps/SKILL.md")" = upgrade ]'
expect "the upgrade removes the retired pages" '[ ! -e "$W/atlas/app/atlas" ] && [ ! -e "$W/atlas/app/posts" ] && [ ! -e "$W/atlas/app/app/[slug]/canvas" ] && [ ! -e "$W/atlas/lib/canvas.ts" ] && [ ! -e "$W/atlas/components/factory/StateBand.tsx" ]'
# With no folder name, the installer makes ~/tiktok-research (HOME points into the temporary folder).
H="$(dirname "$W")/home"; mkdir -p "$H"
# This run also has a python3 whose venv fails in ensurepip, as a new Homebrew Python can:
# the installer makes the .venv with the next Python and says which one.
NONPM="$(mktemp -d)"; for t in ffmpeg ffprobe curl git node monid; do p="$(command -v $t)" && ln -s "$p" "$NONPM/$t"; done
printf '#!/bin/sh\ncase " $* " in *" -m venv "*) echo "Error: ensurepip failed (the test)" >&2; exit 1;; esac\nexec "%s" "$@"\n' "$(command -v python3)" > "$NONPM/python3"; chmod +x "$NONPM/python3"
(cd "$H" && PATH="$NONPM:/usr/bin:/bin" HOME="$H" bash "$REPO/install.sh" > "$W.log3" 2>&1 </dev/null); rc=$?
expect "with no folder name, it installs into ~/tiktok-research" '[ "$rc" = 0 ] && [ -x "$H/tiktok-research/researcher" ]'
expect "a python3 that cannot make a venv: the next Python makes it, and the installer says which" 'grep -q "could not make the .venv: trying the next Python" "$W.log3" && grep -q "created .venv with " "$W.log3" && ! grep -q "created .venv with $NONPM" "$W.log3" && "$H/tiktok-research/.venv/bin/python3" -m pip --version >/dev/null'
rm -rf "$H/tiktok-research/.venv"
DOC="$(PATH="$NONPM:/usr/bin:/bin" python3 "$H/tiktok-research/scripts/doctor.py" 2>&1)"
expect "the doctor names the Python that can make the .venv" 'case "$DOC" in *"it makes the .venv with "*) true;; *) false;; esac'
rm -rf "$NONPM"
echo; echo "$PASS/$((PASS+FAIL)) passed"
[ "$FAIL" = 0 ]
