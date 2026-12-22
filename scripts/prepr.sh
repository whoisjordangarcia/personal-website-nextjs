#!/usr/bin/env bash
#
# Everything CI does not run, in one command. Run before opening a PR:
#
#   bun run prepr
#
# Format, lint, knip, unit tests and typecheck + build, in parallel.
set -euo pipefail

cd "$(dirname "$0")/.."
command -v bun >/dev/null || { echo "prepr: bun is not installed" >&2; exit 1; }

# Checks run side by side, each logging to its own file; a failing one prints its log at the end.
logs=$(mktemp -d)
names=() pids=()
cleanup() {
  local pid
  for pid in ${pids[@]+"${pids[@]}"}; do kill "$pid" 2>/dev/null || true; done
  rm -rf "$logs"
}
trap cleanup EXIT
lane() { # lane <name> <command>
  bash -c "$2" >"$logs/${#names[@]}" 2>&1 &
  names+=("$1") pids+=("$!")
}
join() {
  local i failed=0
  for i in "${!pids[@]}"; do
    if wait "${pids[$i]}"; then
      echo "✓ ${names[$i]}"
    else
      failed=1
      echo "✗ ${names[$i]}"
      sed 's/^/    /' "$logs/$i"
    fi
  done
  pids=()
  [ "$failed" = 0 ] || { echo "prepr: failed." >&2; exit 1; }
}
step() {
  echo
  echo "==> $*"
}

step 'checks (in parallel)'
lane 'format' 'bun run format:check'
lane 'lint' 'bun run lint'
lane 'knip' 'bun run knip'
lane 'unit tests' 'bun run test:unit'
# One lane: tsc reads the types the build writes.
lane 'typecheck + build' 'bun run typecheck && bun run build'
join

echo
echo "prepr: all checks passed."
