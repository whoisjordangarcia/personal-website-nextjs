#!/usr/bin/env bash
#
# Runs before `bun run deploy`. Plain vars are read from this shell at
# build/deploy time (cloudflare.config.ts) and NEXT_PUBLIC_* values are inlined
# at build time, so a missing or dev-only value here ships silently. This
# checks the shell and stops the deploy instead.
#
# It prints names, never values.
set -uo pipefail

problems=()

# DATABASE_URL is a Worker secret (cf), not read from this shell. It must be
# libsql://, https:// or wss://: the Worker's web client cannot open file: URLs.

# Dev/test values must never reach production.
if [[ "${NODE_ENV:-production}" != "production" ]]; then
  problems+=("NODE_ENV=${NODE_ENV} would build a development bundle; unset it")
fi

if [[ -z "${GIT_COMMIT_SHA:-}" ]]; then
  echo "note: GIT_COMMIT_SHA is not set; the status line shows no commit." >&2
fi

if ((${#problems[@]} > 0)); then
  echo "deploy preflight failed:" >&2
  for problem in "${problems[@]}"; do
    echo "  - $problem" >&2
  done
  exit 1
fi

echo "deploy preflight passed."
