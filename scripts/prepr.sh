#!/usr/bin/env bash
#
# Everything CI does not run, in one command. Run before opening a PR:
#
#   bun run prepr
#
# precommit (oxfmt, oxlint, unit) + knip + typecheck + build.
set -euo pipefail

cd "$(dirname "$0")/.."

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

echo
echo "prepr: all checks passed."
