#!/usr/bin/env bash
# Every offline test of the repo. Free: no Monid call.
#   tests/run-all.sh
set -uo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
rc=0
echo "== the niche marks";  python3 "$REPO/tests/niche-marks/run.py" | tail -1 || rc=1
echo "== the promoter self-check"; python3 "$REPO/tests/promoters/run.py" | tail -1 || rc=1
echo "== the hook bank";    python3 "$REPO/tests/hook-bank/run.py" | tail -1 || rc=1
echo "== the install";      bash "$REPO/tests/install/run.sh" | tail -1 || rc=1
echo "== the Atlas libraries"
if [ -d "$REPO/template/atlas/node_modules" ]; then
  ( cd "$REPO/template/atlas" && npm test 2>&1 | grep -E "^ℹ (pass|fail)" ) || rc=1
  ( cd "$REPO/template/atlas" && npx tsc --noEmit -p . && echo "type check ok" ) || rc=1
else
  echo "skipped: cd template/atlas && npm install, then run this again"
fi
exit $rc
