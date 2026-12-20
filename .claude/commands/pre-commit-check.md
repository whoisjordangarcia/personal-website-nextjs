Run all quality gates before creating a PR and report results:

1. `bun run prepr` (format check, lint, unit tests, knip, typecheck, build)

If a step fails, fix the issue and re-run. Summarize pass/fail for each step; only report details for failures.
