#!/usr/bin/env bash
#
# Everything CI does not run, in one command. Run before opening a PR:
#
#   bun run prepr
#
# precommit (oxfmt, oxlint, unit) + knip + typecheck + build + Worker size.
set -euo pipefail

cd "$(dirname "$0")/.."

# vite and cf load cloudflare.config.ts through Node's type stripping.
if ! node -e 'process.exit(process.features.typescript ? 0 : 1)' 2>/dev/null; then
  echo "error: $(command -v node || echo node) ($(node --version 2>/dev/null || echo missing)) cannot load .ts files." >&2
  echo "       Use the Node version in .nvmrc (>= 22.19 with TypeScript stripping)." >&2
  exit 1
fi

step() {
  echo
  echo "==> $*"
}

step 'precommit (oxfmt, oxlint, unit tests)'
bun run precommit

step 'knip (unused files, exports, dependencies)'
bun run knip

step 'typecheck'
bun run typecheck

step 'build'
bun run build

step 'Worker size'
bash scripts/worker-size.sh

echo
echo "prepr: all checks passed."
