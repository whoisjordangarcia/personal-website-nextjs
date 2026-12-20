#!/usr/bin/env bash
# Full local gate before opening a PR (Sahgood standard; same file in every repo).
# Runs each step this project defines, in order, and stops at the first failure.
set -euo pipefail
cd "$(dirname "$0")/.."

command -v bun >/dev/null || { echo "prepr: bun is not installed" >&2; exit 1; }

has() { bun -e "process.exit(require('./package.json').scripts?.[process.argv[1]] ? 0 : 1)" "$1"; }

echo "▶ install (frozen lockfile)"
bun install --frozen-lockfile

for step in format:check lint knip typecheck test:unit build test:e2e; do
  if has "$step"; then
    echo "▶ $step"
    bun run "$step"
  else
    echo "– $step: not defined, skipped"
  fi
done

echo "✓ prepr passed"
