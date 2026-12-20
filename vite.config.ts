import { fileURLToPath } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { staticAssetsAdapter } from "@vinext/cloudflare/cache/static-assets-adapter";
import vinext from "vinext";
import { defineConfig } from "vite";

export default defineConfig({
  resolve: {
    // Only "shiki" itself (rehype-pretty-code's import), not "shiki/core".
    alias: [
      {
        find: /^shiki$/,
        replacement: fileURLToPath(
          new URL("src/lib/shiki.ts", import.meta.url),
        ),
      },
    ],
  },
  plugins: [
    // Tailwind v4 compiles CSS in its own Vite plugin; no PostCSS step.
    tailwindcss(),
    vinext({
      cache: { cdn: staticAssetsAdapter() },
      prerender: { routes: "*" },
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
