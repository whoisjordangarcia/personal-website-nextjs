#!/usr/bin/env bash
#
# Prints the compressed size of the built Worker and fails above the free
# plan's 3 MB limit, measured as gzip -9 of all JS and WASM in the server bundle.
# Run after `bun run build`.
set -euo pipefail

cd "$(dirname "$0")/.."
BUNDLE=".cloudflare/output/v1/workers/default/bundle"
LIMIT=3145728 # 3 MB

if [[ ! -d "$BUNDLE" ]]; then
  echo "error: $BUNDLE not found; run \`bun run build\` first." >&2
  exit 1
fi

size=$(find "$BUNDLE" -type f \( -name '*.js' -o -name '*.wasm' \) -exec cat {} + | gzip -9 | wc -c | tr -d ' ')

echo "Worker size (gzip -9 of $BUNDLE/**/*.{js,wasm}): $size bytes ($((size / 1024)) KiB) / limit $LIMIT bytes"

if ((size > LIMIT)); then
  echo "error: the Worker exceeds the 3 MB compressed limit." >&2
  exit 1
fi
