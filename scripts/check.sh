#!/usr/bin/env bash
# Full local check suite: lint, format, types, tests, card build and card tests.
# Usage: scripts/check.sh [python]   (python must have the HA test harness installed)
set -euo pipefail
PY=${1:-python}
cd "$(dirname "$0")/.."
$PY -m ruff check custom_components tests
$PY -m ruff format --check custom_components tests
$PY -m mypy custom_components
$PY -m pytest -q tests
(cd frontend && npm ci --no-audit --no-fund && npm run typecheck && npm run build \
  && git diff --exit-code -- ../custom_components/remote_ua/frontend/remote-ua-card.js \
  && npx esbuild test/ha-stubs.ts --bundle --format=esm --outfile=test/.build/ha-stubs.js \
  && node --test test/card.test.mjs)
