import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "jordangarcia-me",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-19",
    // Keep the workers.dev URL for testing until jordangarcia.me moves (cf
    // disables it by default when no domains are set).
    workersDev: true,
    // Owner: add the hostname(s) once DNS for jordangarcia.me is on Cloudflare.
    // Until then `cf deploy` gives a workers.dev URL to test on.
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/fonts/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      // Server-side vars only reach the Worker when declared here. Plain vars
      // are read from the shell that runs the build/deploy.
      // libsql/Turso URL for the tRPC post router (libsql:// or https://; a
      // file: URL cannot work inside workerd). Only /api/trpc touches it.
      // A secret because a Turso URL can carry its auth token.
      DATABASE_URL: bindings.secret(),
      // Shown in the homepage status line (set by the deploy job from git).
      GIT_COMMIT_REF: bindings.text(process.env.GIT_COMMIT_REF || ""),
      GIT_COMMIT_SHA: bindings.text(process.env.GIT_COMMIT_SHA || ""),
      GIT_PULL_REQUEST_ID: bindings.text(process.env.GIT_PULL_REQUEST_ID || ""),
    },
  }),
});
