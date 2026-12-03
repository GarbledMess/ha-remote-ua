#!/usr/bin/env bash
# Build the release zip HACS installs (hacs.json: zip_release + filename).
# HACS extracts the zip straight into config/custom_components/remote_ua/,
# so the integration's files (manifest.json etc.) sit at the zip root.
# Usage: scripts/build_release.sh [outdir]   -> <outdir>/remote_ua.zip
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=${1:-dist}
mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)

# Fresh card bundle, and it must match the committed one.
(cd frontend && npm ci --no-audit --no-fund && npm run build)
git diff --exit-code -- custom_components/remote_ua/frontend/remote-ua-card.js \
  || { echo "Committed card bundle is stale: run 'npm run build' in frontend/ and commit." >&2; exit 1; }

# Only tracked files go in, so caches and local junk never ship.
rm -f "$OUT/remote_ua.zip"
(cd custom_components/remote_ua && git ls-files -z . | xargs -0 zip -q -X "$OUT/remote_ua.zip")

python3 - "$OUT/remote_ua.zip" <<'PY'
import json, sys, zipfile
z = zipfile.ZipFile(sys.argv[1])
names = set(z.namelist())
need = {"manifest.json", "__init__.py", "frontend/remote-ua-card.js", "brand/icon.png"}
missing = need - names
assert not missing, f"missing from zip root: {sorted(missing)}"
assert not any(n.startswith("custom_components/") for n in names), "zip must not nest custom_components/"
print("remote_ua.zip:", len(names), "files, version", json.loads(z.read("manifest.json"))["version"])
PY
