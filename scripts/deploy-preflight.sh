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

# The Worker uses @libsql/client's web client, which cannot open file: URLs.
db="${DATABASE_URL:-}"
if [[ -n "$db" && "$db" != libsql://* && "$db" != https://* && "$db" != wss://* ]]; then
  problems+=("DATABASE_URL must be a libsql://, https:// or wss:// URL on Workers (file: and http:// are local only)")
fi
if [[ -z "$db" ]]; then
  echo "note: DATABASE_URL is not set; /api/trpc will answer errors (no page uses it)." >&2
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
