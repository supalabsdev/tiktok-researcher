#!/usr/bin/env bash
# The TikTok Researcher installer — scaffolds a research workspace in the target folder.
#
#   ./install.sh [target-dir]          # from a clone; the folder is ~/tiktok-research by default
#   curl -fsSL <raw-url>/install.sh | bash -s -- ~/tiktok-research
#
# Idempotent: re-running upgrades scripts and skills and never touches your .env,
# your prompts or anything you have generated.
set -euo pipefail

REPO="${RESEARCHER_REPO:-https://github.com/supalabsdev/tiktok-researcher}"
BRANCH="${RESEARCHER_BRANCH:-main}"
TARGET="${1:-$HOME/tiktok-research}"

# Two ways in: run from a clone (template/ sits next to this script), or piped straight
# from curl, in which case there is no template/ and we fetch one into a temp dir.
SELF_DIR="$(cd "$(dirname "$0")" 2>/dev/null && pwd || echo "")"
if [ -n "$SELF_DIR" ] && [ -d "$SELF_DIR/template" ]; then
  SRC="$SELF_DIR/template"
  VERSION="$(cat "$SELF_DIR/VERSION" 2>/dev/null || echo dev)"
else
  command -v git >/dev/null 2>&1 || { echo "git is required to bootstrap; install it first" >&2; exit 1; }
  TMP="$(mktemp -d)"
  trap 'rm -rf "$TMP"' EXIT
  echo "fetching the researcher from $REPO ..."
  # The whole history without the file contents (they are fetched when needed): an upgrade
  # looks up the version of a file the last install shipped, to merge the user's changes.
  git clone --filter=blob:none --branch "$BRANCH" "$REPO" "$TMP/researcher" >/dev/null 2>&1 \
    || git clone --depth 1 --branch "$BRANCH" "$REPO" "$TMP/researcher" >/dev/null 2>&1 \
    || { echo "could not clone $REPO (branch $BRANCH)" >&2; exit 1; }
  SRC="$TMP/researcher/template"
  VERSION="$(cat "$TMP/researcher/VERSION" 2>/dev/null || echo dev)"
fi

b()  { printf '\033[1m%s\033[0m\n' "$*"; }
ok() { printf '  \033[32m✓\033[0m %s\n' "$*"; }
no() { printf '  \033[31m✗\033[0m %s\n' "$*"; }
hm() { printf '  \033[33m!\033[0m %s\n' "$*"; }

echo
b "tiktok-researcher $VERSION"
echo

# ---------------------------------------------------------------- prerequisites
b "checking prerequisites"
MISSING=0
need() {
  if command -v "$1" >/dev/null 2>&1; then ok "$1"; else no "$1 not found — $2"; MISSING=1; fi
}
# Optional: absence is reported but never blocks the install.
want() {
  if command -v "$1" >/dev/null 2>&1; then ok "$1"; else hm "$1 not found — $2"; fi
}
need ffmpeg  "brew install ffmpeg   (macOS)  |  sudo apt install ffmpeg   (Debian/Ubuntu)"
need ffprobe "ships with ffmpeg"
need curl    "preinstalled on macOS and most Linux"
need git     "https://git-scm.com/downloads"
# Neither stops the install: setup asks for Node (the Atlas opens then), and monid comes with the Monid key.
want monid   "the research needs it; the agent installs it with the Monid key, before the first spend — npm install -g @monid-ai/cli"
want node    "the Atlas opens during setup and needs Node 22.18+ — https://nodejs.org"

if command -v python3 >/dev/null 2>&1; then
  PYV=$(python3 -c 'import sys; print("%d.%d" % sys.version_info[:2])')
  if python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3,9) else 1)'; then
    ok "python3 $PYV"
  else
    no "python3 $PYV is too old — need 3.9+"; MISSING=1
  fi
else
  no "python3 not found — https://www.python.org/downloads/"; MISSING=1
fi

if [ "$MISSING" = 1 ]; then
  echo
  no "install the missing tools above, then re-run."
  echo
  exit 1
fi

# ---------------------------------------------------------------- scaffold
# A researcher install is a folder with AGENTS.md, .claude/skills and the researcher file.
is_kit() { [ -e "$1/AGENTS.md" ] && [ -d "$1/.claude/skills" ] && [ -e "$1/researcher" ]; }

# Data is a project under research/, an app under apps/, or the pipeline ledger.
has_data() {
  [ -n "$(find "$1/research" "$1/apps" -mindepth 1 -maxdepth 1 -type d 2>/dev/null)" ] \
    || [ -f "$1/pipeline/state/pipeline.json" ]
}

# The upgrade trap: running the install command with the folder name as the argument
# while already inside that folder would make <name>/<name> and upgrade the empty copy.
# If this folder is already a researcher install and the argument names nothing that exists,
# or names only the empty nested copy an earlier run made, the argument was the folder we
# are in. An existing install elsewhere is used as named.
if [ "$TARGET" != "." ] && is_kit "."; then
  if ! [ -e "$TARGET" ]; then
    hm "this folder is already a researcher install and $TARGET does not exist here — upgrading this folder"
    TARGET="."
  elif [ "$TARGET" = "$(basename "$PWD")" ] && is_kit "$TARGET" && ! has_data "$TARGET"; then
    hm "this folder is already a researcher install and $TARGET is only its empty nested copy — upgrading this folder"
    TARGET="."
  fi
fi

echo
b "scaffolding into $TARGET"
mkdir -p "$TARGET"
DEST="$(cd "$TARGET" && pwd)"

# A nested copy from an earlier run of that trap: <name>/<name>, a researcher install with
# no data in it. Say so; the user removes it, not the installer.
NESTED="$DEST/$(basename "$DEST")"
if [ -d "$NESTED" ] && is_kit "$NESTED" && ! has_data "$NESTED"; then
  hm "found a nested copy at $NESTED (a researcher install with no research, pipeline or apps data) — you can remove it"
fi

if [ "$DEST" = "$SRC" ]; then
  no "refusing to install the template over itself"; exit 1
fi

# An upgrade is the same command in the same folder. A managed file the user changed
# (an atlas/ tweak, a reworded skill, an app's own feature) is not replaced but merged:
# the kit's changes since the version the last install shipped go into the user's file,
# and the user's changes stay; the file from before the merge is copied to
# .researcher-backup/<old version>/<path>. Where the two touch the same lines, the user's file is
# left as it is and the kit's version is written beside it as <path>.researcher-new.
# "Changed by the user" is decided against .researcher-manifest, the checksums of the files
# the previous install shipped; a folder installed before the manifest existed falls
# back to "differs from the file shipping now", which also counts the kit's own updates.
FIRST=1; [ -e "$DEST/AGENTS.md" ] && FIRST=0
OLD="$(cat "$DEST/.researcher-version" 2>/dev/null || echo unknown)"
BACKUP="$DEST/.researcher-backup/$OLD"
OLDMAN="$DEST/.researcher-manifest"
SAVED="$(mktemp)"; NEWMAN="$(mktemp)"; KEPT="$(mktemp)"; MERGED="$(mktemp)"; CLASH="$(mktemp)"
sum() { cksum < "$1" | cut -d' ' -f1; }

# The kit's git history (the clone this installer runs from), to find the version of a
# file that the last install shipped: the one whose checksum the manifest holds.
KITGIT=""
if git -C "$SRC/.." rev-parse --git-dir >/dev/null 2>&1; then KITGIT="$(cd "$SRC/.." && pwd)"; fi
base_of() {  # <rel> <checksum> -> that version's content on stdout; fails when not found
  [ -n "$KITGIT" ] || return 1
  for c in $(git -C "$KITGIT" log --format=%H -- "template/$1" 2>/dev/null); do
    if [ "$(git -C "$KITGIT" show "$c:template/$1" 2>/dev/null | cksum | cut -d' ' -f1)" = "$2" ]; then
      git -C "$KITGIT" show "$c:template/$1"; return 0
    fi
  done
  return 1
}

# A managed file the user changed, in a folder with a manifest: keep it, merge the kit's
# changes into it, or leave it and put the kit's version beside it.
keep_or_merge() {
  rel="$1"; shipped="$2"
  base="$(mktemp)"
  if base_of "$rel" "$shipped" > "$base"; then
    if cmp -s "$base" "$SRC/$rel"; then
      echo "$rel" >> "$KEPT"                       # the kit did not change it: nothing to do
    else
      merged="$(mktemp)"; cp "$DEST/$rel" "$merged"
      if git merge-file -q "$merged" "$base" "$SRC/$rel" 2>/dev/null; then
        mkdir -p "$BACKUP/$(dirname "$rel")"; cp "$DEST/$rel" "$BACKUP/$rel"   # the only case that writes over theirs
        cp "$merged" "$DEST/$rel"; echo "$rel" >> "$MERGED"
      else
        cp "$SRC/$rel" "$DEST/$rel.researcher-new"; echo "$rel" >> "$CLASH"
      fi
      rm -f "$merged"
    fi
  else
    cp "$SRC/$rel" "$DEST/$rel.researcher-new"; echo "$rel" >> "$CLASH"   # the shipped version is not in the history
  fi
  rm -f "$base"
}

# Files we replace on upgrade: code and instructions.
# Files we never clobber: anything the user authored or generated.
copy_managed() {
  rel="$1"
  mkdir -p "$DEST/$(dirname "$rel")"
  if [ "$FIRST" = 0 ] && [ -f "$DEST/$rel" ]; then
    shipped=""
    if [ -f "$OLDMAN" ]; then shipped="$(awk -v r="$rel" 'substr($0, index($0, " ") + 1) == r { print $1 }' "$OLDMAN")"; fi
    changed=0
    if [ -n "$shipped" ]; then
      if [ "$(sum "$DEST/$rel")" != "$shipped" ] && ! cmp -s "$SRC/$rel" "$DEST/$rel"; then
        keep_or_merge "$rel" "$shipped"
        echo "$(sum "$SRC/$rel") $rel" >> "$NEWMAN"   # the kit's version, so the next upgrade finds the change again
        return
      fi
    elif ! cmp -s "$SRC/$rel" "$DEST/$rel"; then changed=1; fi
    if [ "$changed" = 1 ]; then
      mkdir -p "$BACKUP/$(dirname "$rel")"
      cp "$DEST/$rel" "$BACKUP/$rel"
      echo "$rel" >> "$SAVED"
    fi
  fi
  cp "$SRC/$rel" "$DEST/$rel"
  echo "$(sum "$SRC/$rel") $rel" >> "$NEWMAN"
}
copy_once() {
  rel="$1"
  if [ -e "$DEST/$rel" ]; then hm "kept your $rel"; return; fi
  mkdir -p "$DEST/$(dirname "$rel")"
  cp "$SRC/$rel" "$DEST/$rel"
}

# A file the kit's git ignores is a build output of this clone (the Atlas index, the search
# file, a tsbuildinfo), never part of the kit: copied, it would overwrite the workspace's own.
# With git, check-ignore names them; without it (a tarball), the Atlas build outputs are known.
not_ignored() {
  if [ -n "$KITGIT" ]; then
    list="$(mktemp)"; cat > "$list"
    ( cd "$SRC" && git check-ignore --stdin < "$list" ) > "$list.ign" 2>/dev/null || true
    grep -vxF -f "$list.ign" "$list" || true
    rm -f "$list" "$list.ign"
  else
    grep -vE '^atlas/(data/(index|apps|niche-.*|production-.*|handles-.*)\.json|public/search\.json|tsconfig\.tsbuildinfo|next-env\.d\.ts)$' || true
  fi
}

# -prune keeps a developer's local __pycache__ out of a fresh install.
( cd "$SRC" && find scripts .claude docs atlas \
    \( -name __pycache__ -o -name .DS_Store -o -name node_modules -o -name .next \) -prune -o -type f -print ) | not_ignored | while read -r rel; do
  copy_managed "$rel"
done
ok "scripts, skills, docs and the atlas"

for f in AGENTS.md CLAUDE.md researcher; do copy_managed "$f"; done
ok "AGENTS.md, CLAUDE.md, researcher"

# Codex reads skills from .agents/skills (the repo-level folder of codex-cli 0.154), not
# from .claude/skills. One link, so there is one copy of every skill to maintain. A real
# folder already there is the user's; it is left alone and said.
if [ -L "$DEST/.agents/skills" ]; then
  :
elif [ -e "$DEST/.agents/skills" ]; then
  hm ".agents/skills exists and is not a link; Codex will not see .claude/skills through it"
else
  mkdir -p "$DEST/.agents" && ln -s ../.claude/skills "$DEST/.agents/skills" && ok ".agents/skills -> .claude/skills (Codex reads the same skills)"
fi

# The brain: the learnings files, replaced on
# every upgrade and read-only on disk so nobody edits the copy the next upgrade overwrites.
# The user's own findings go beside it, under apps/<slug>/niche/ (see apps/README.md).
( cd "$SRC" && find brain -type f \( -name '*.md' -o -name '*.json' \) ) | not_ignored | while read -r rel; do
  [ -e "$DEST/$rel" ] && chmod u+w "$DEST/$rel"
  copy_managed "$rel"
  chmod 444 "$DEST/$rel"
done
ok "brain/ (read-only)"
copy_once "apps/README.md"

# Files an earlier version shipped and this one does not. Left in place, a retired skill
# is still a skill the agent can pick up, and a retired Atlas page is still a route, so they
# go. Only ever paths we authored. One per line.
RETIRED="atlas/app/atlas
atlas/app/posts
atlas/app/app/[slug]/canvas
atlas/lib/canvas.ts
atlas/components/factory/StateBand.tsx"
GONE=""
while IFS= read -r rel; do
  [ -n "$rel" ] || continue
  if [ -e "$DEST/$rel" ]; then rm -rf "$DEST/$rel"; GONE="${GONE:+$GONE, }$rel"; fi
done <<< "$RETIRED"
[ -z "$GONE" ] || hm "removed retired: $GONE"

for f in .env.example .gitignore requirements.txt requirements-video.txt; do copy_once "$f"; done

( cd "$SRC" && find pipeline research -type d ) | while read -r d; do
  mkdir -p "$DEST/$d"
  [ -f "$DEST/$d/.gitkeep" ] || touch "$DEST/$d/.gitkeep"
done
ok "pipeline/ and research/ directories"

chmod +x "$DEST/researcher" "$DEST"/scripts/*.sh "$DEST"/scripts/*.py 2>/dev/null || true

if [ ! -f "$DEST/.env" ]; then
  cp "$SRC/.env.example" "$DEST/.env"
  ok ".env created from template (empty — you fill it in)"
else
  hm "kept your existing .env"
fi

printf '%s\n' "$VERSION" > "$DEST/.researcher-version"
mv "$NEWMAN" "$OLDMAN"
N="$(wc -l < "$SAVED" | tr -d ' ')"; rm -f "$SAVED"
if [ "$N" -gt 0 ]; then
  if [ "$OLD" = unknown ]; then
    hm "$N managed file(s) differed from this version and were replaced; the old versions are in .researcher-backup/$OLD/ (an atlas/ tweak lives there too, under the same path; most of these are the kit's own updates, since this folder predates the manifest)"
  else
    hm "$N file(s) you had changed were replaced; your versions are in .researcher-backup/$OLD/ (an atlas/ tweak lives there too, under the same path)"
  fi
fi
list() { sed 's/^/      /' "$1"; }
NK="$(wc -l < "$KEPT" | tr -d ' ')"; NM="$(wc -l < "$MERGED" | tr -d ' ')"; NC="$(wc -l < "$CLASH" | tr -d ' ')"
if [ "$NK" -gt 0 ]; then hm "$NK file(s) you had changed are kept as they are (this version does not change them):"; list "$KEPT"; fi
if [ "$NM" -gt 0 ]; then hm "$NM file(s) you had changed now have this version's changes merged in, and keep yours (before the merge: .researcher-backup/$OLD/):"; list "$MERGED"; fi
if [ "$NC" -gt 0 ]; then
  no "$NC file(s) you had changed could not be merged. Yours are kept as they are; this version's file is beside each one as <file>.researcher-new. Ask your agent to merge them (the setup skill, § 0):"
  list "$CLASH"
fi
rm -f "$KEPT" "$MERGED" "$CLASH"

# ---------------------------------------------------------------- python env
echo
b "python environment"
# A venv is good when its Python runs pip. A failed `python -m venv` (ensurepip) leaves
# a .venv with no pip: that one is made again.
venv_ok() { [ -x "$1/bin/python3" ] && "$1/bin/python3" -m pip --version >/dev/null 2>&1; }
# Every Python 3.9+ here, one per real file, as "path<TAB>version": python3 first, then
# the others, newest first. Some python3 cannot make a venv (a new Homebrew Python whose
# ensurepip fails); then the next one is tried.
py_list() {
  local d p info rank=1
  {
    p="$(command -v python3 2>/dev/null)" && echo "$p"
    local IFS=:
    for d in $PATH:/opt/homebrew/bin:/usr/local/bin:/usr/bin; do
      for p in "$d"/python3 "$d"/python3.[0-9] "$d"/python3.[0-9][0-9]; do [ -x "$p" ] && echo "$p"; done
    done
  } | while IFS= read -r p; do
    info="$("$p" -c 'import os, sys; v = sys.version_info
if v < (3, 9): sys.exit(1)
print("%d\t%d\t%d\t%s" % (v[0], v[1], v[2], os.path.realpath(sys.executable)))' 2>/dev/null)" || continue
    printf '%s\t%s\t%s\n' "$rank" "$info" "$p"; rank=0
  done | sort -t "$(printf '\t')" -k1,1nr -k2,2nr -k3,3nr -k4,4nr | awk -F '\t' '!seen[$5]++ { print $6 "\t" $2 "." $3 "." $4 }'
}
if [ -d "$DEST/.venv" ] && venv_ok "$DEST/.venv"; then
  ok ".venv already present ($("$DEST/.venv/bin/python3" -c 'import sys; print("Python %d.%d.%d" % sys.version_info[:3])'))"
else
  if [ -d "$DEST/.venv" ]; then hm "the .venv has no working pip: making it again"; rm -rf "$DEST/.venv"; fi
  USED=""; TRIED=""; VLOG="$(mktemp)"
  while IFS="$(printf '\t')" read -r p v; do
    [ -n "$p" ] || continue
    if "$p" -m venv "$DEST/.venv" >"$VLOG" 2>&1 && venv_ok "$DEST/.venv"; then USED="$p"; USEDV="$v"; break; fi
    hm "$p (Python $v) could not make the .venv: trying the next Python"
    TRIED="$TRIED $p ($v),"; rm -rf "$DEST/.venv"
  done <<PYS
$(py_list)
PYS
  if [ -n "$USED" ]; then
    rm -f "$VLOG"
    ok "created .venv with $USED (Python $USEDV)"
  else
    no "no Python 3.9+ here could make the .venv.${TRIED:+ Tried:${TRIED%,}.}"
    [ -s "$VLOG" ] && sed 's/^/      /' "$VLOG" | tail -3
    rm -f "$VLOG"
    no "fix: install a Python that can (macOS: brew install python@3.13  |  Debian/Ubuntu: sudo apt install python3-venv), then run this installer again."
    exit 1
  fi
fi
"$DEST/.venv/bin/python3" -m pip install --quiet --upgrade pip || hm "could not upgrade pip in the .venv; the one it has is used"
# Only the light packages. The transcription package (faster-whisper: large) is in
# requirements-video.txt and comes in just in time, at the first niche video.
if "$DEST/.venv/bin/pip" install --quiet -r "$DEST/requirements.txt"; then
  ok "dependencies installed (the transcription package comes later, at the first niche video)"
else
  no "dependency install failed — run: .venv/bin/pip install -r requirements.txt"
fi

# ---------------------------------------------------------------- atlas packages
# Now, not at the first `researcher atlas`: setup opens the Atlas in its first turn,
# and nobody should wait for a few hundred MB of packages then. Again on an upgrade
# whose package.json changed. A failure here is not fatal: atlas.sh installs on first run.
echo
b "atlas packages"
if ! command -v npm >/dev/null 2>&1; then
  hm "npm not found — the Atlas packages install at the first ./researcher atlas, once Node is installed"
elif [ -d "$DEST/atlas/node_modules" ] && [ "$DEST/atlas/node_modules/.package-lock.json" -nt "$DEST/atlas/package.json" ]; then
  ok "atlas packages already installed"
elif [ -d "$DEST/atlas/node_modules" ] && [ -f "$DEST/atlas/node_modules/.researcher-package-sum" ] \
     && [ "$(cd "$DEST/atlas" && cat package.json package-lock.json 2>/dev/null | cksum)" = "$(cat "$DEST/atlas/node_modules/.researcher-package-sum")" ]; then
  # An upgrade copies package.json again, which makes it newer than the mark; the same
  # content (package.json and package-lock.json) needs no install. Refresh the mark, so atlas.sh does not install either.
  touch "$DEST/atlas/node_modules/.package-lock.json"
  ok "atlas packages already installed (package.json unchanged)"
else
  echo "  installing the Atlas packages (a minute or two, once)"
  if ( cd "$DEST/atlas" && npm install --no-fund --no-audit --loglevel=error >/dev/null && touch node_modules/.package-lock.json \
       && { cat package.json package-lock.json 2>/dev/null | cksum > node_modules/.researcher-package-sum; } ); then
    ok "atlas packages installed"
  else
    no "atlas package install failed — it is retried at the first ./researcher atlas"
  fi
fi

# ---------------------------------------------------------------- git
if [ ! -d "$DEST/.git" ] && command -v git >/dev/null 2>&1; then
  ( cd "$DEST" && git init -q ) && ok "git repository initialised"
fi

# ---------------------------------------------------------------- done
cat <<EOF

$(b "installed.")

  Next:

    1.  cd $TARGET
    2.  claude                            the agent reads AGENTS.md and takes over
                                          — say "take me through setup"

  Setup starts with your app: the first question is which app we research (the
  repository you can share, the App Store link or the website). In the same turn the
  agent checks the machine and starts the Atlas. Then it reads your app, finds the
  competitor apps and how each one is promoted, reads their top posts, reads the
  niche, and ends with a short strategy: what to make and how it must look.

  No key now. The Monid key (the research spends through it, a few cents a round) is
  asked for just before the first search: the agent gives you ./researcher key then.

    ./researcher atlas                    the Atlas at http://localhost:3220

EOF
