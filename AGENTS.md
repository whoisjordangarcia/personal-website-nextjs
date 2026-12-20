# AGENTS.md

Rules and traps for any coding agent in this repo, one line each. Anything readable from the source stays there.
There is deliberately no `CLAUDE.md` (it would hide this file).

## What it is

jordangarcia.me: a terminal-themed personal site and blog. Next.js App Router run on Cloudflare Workers by
**vinext** (marketing-site shape of the Sahgood setup), with a small read-only tRPC + Drizzle/libsql API.

## Commands

- Bun `1.5.0` (`packageManager`), never npm/yarn/pnpm (npm writes no `bun.lock`, so changes never land). Node from
  `.nvmrc` (26, needs TypeScript stripping) for vite and `cf`; Vite refuses to run under Bun.
- `bun run dev` (vite dev in workerd) · `bun run build` · `bun run preview` (the built Worker locally)
- `bun run typecheck` (TypeScript 7 `tsc --noEmit`) · `bun run lint` (oxlint `--deny-warnings`) ·
  `bun run format` / `format:check` (oxfmt) · `bun run knip`
- `bun run test:unit` (vitest + happy-dom) · `bun run test:coverage` (counts every `src` file) · no e2e suite yet
- `bun run prepr` · `bun run deploy` (owner only) · DB: `db:generate`, `db:migrate`, `db:push`, `db:studio`
  (drizzle-kit against `DATABASE_URL`, default `file:local.db`)

## Before committing / before a PR

- `bun install` sets `core.hooksPath=.githooks`; the pre-commit hook checks oxfmt + oxlint on **staged files only**,
  then runs the unit tests. Don't bypass it with `--no-verify`.
- Run `bun run prepr` before opening a PR (precommit, knip, typecheck, build, Worker size).
- CI runs only the `check` job (typecheck, unit, build, Worker size); a push to `main` then deploys.
- Conventional commits (`feat:`, `fix:`, `chore:`, `content:`, ...). Lint passing does not mean formatting passes.

## Config and secrets

- Server vars reach the Worker only when declared in `cloudflare.config.ts`; `src/env.js` validates them with zod
  at startup (in-house `src/lib/create-env.js`). Skip validation with `SKIP_ENV_VALIDATION=1`.
- Secrets (`DATABASE_URL`) are Worker secrets set with `cf`; plain vars (`GIT_COMMIT_*`) come from the deploy
  shell; `NEXT_PUBLIC_*` are inlined at build time.
- Locally, `.dev.vars` (gitignored) is the **only** source of Worker secrets when it exists; otherwise `.env*`
  and the shell.
- `DATABASE_URL` is optional and fails closed: `getDb()` throws when it is unset. On Workers it must be
  `libsql://`/`https://` (the web client cannot open `file:`), so `vite dev` needs `turso dev` or a remote URL for
  `/api/trpc`; pages never touch the database.
- Never commit secrets or `.env*`/`.dev.vars` files; `scripts/deploy-preflight.sh` refuses a dev `NODE_ENV`.

## Layout

- `src/app/` routes; `src/app/_components/` UI (agent and opencode skins, theme/font menu); the homepage text lives
  in `src/app/_components/agent/` and `opencode/`, not in markdown.
- `src/content/articles/*.mdx` articles, bundled with `import.meta.glob` (`src/lib/articles.ts`).
- `src/lib/` helpers (security headers, env, git info, frontmatter); `src/server/` tRPC + Drizzle
  (`db/schema.ts`), migrations in `drizzle/`.
- Tests sit next to the code as `*.test.ts(x)`; shell scripts in `scripts/`.

## Traps

- A Worker has no filesystem: never read files at request time; bundle content with `import.meta.glob`.
- Articles are compiled to components at build time by the `@mdx-js/rollup` plugin in `vite.config.ts` (code
  highlighting included). Never evaluate MDX at runtime: Workers forbid `new Function`. Frontmatter is the flat
  `key: value` subset `src/lib/frontmatter.ts` parses.
- The free plan caps the Worker at 3 MiB gzipped; `scripts/worker-size.sh` gates it (JS + WASM). Don't add `next/og`
  image routes or other WASM-heavy deps; the OG image is the static `public/opengraph-image.png`.
- Security headers live in `src/lib/security-headers.mjs` (wired in `next.config.js`). If a CSP `script-src` is
  ever added, allow `https://tally.sahgood.com` and the inline theme/font boot scripts.
- `/api/trpc` has no auth: never add a procedure that writes (a test pins that none exists).
- JSX text apostrophes: use `&rsquo;`/`&apos;`. Colors: Catppuccin CSS variables (`text-(--ctp-*)`).
- `bun install` in any worktree rewrites the **shared** `core.hooksPath`, which also changes the other worktrees.

## Owner-only actions

Stop and ask before: deploys, DNS (moving jordangarcia.me to Cloudflare), Cloudflare/Turso/GitHub account or token
changes, setting secrets (`cf` secrets, `CLOUDFLARE_API_TOKEN`, `DISCORD_WEBHOOK_URL`, `BILLING_TOKEN`),
disconnecting Vercel, and merging to `main` (a push to `main` deploys).
