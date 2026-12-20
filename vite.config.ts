import mdx from "@mdx-js/rollup";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { staticAssetsAdapter } from "@vinext/cloudflare/cache/static-assets-adapter";
import rehypePrettyCode from "rehype-pretty-code";
import vinext from "vinext";
import { defineConfig, type Plugin } from "vite";

import { parseFrontmatter } from "./src/lib/frontmatter.ts";

/**
 * Compiles articles (src/content/articles/*.mdx) to components at build time.
 * Runtime MDX evaluation needs `new Function`, which Workers forbid, and code
 * highlighting at build time keeps shiki out of the Worker. The frontmatter
 * is stripped first (src/lib/articles.ts reads it from the `?raw` import), and
 * `?raw` imports are left alone.
 */
function articles(): Plugin {
  const compiler = mdx({
    rehypePlugins: [[rehypePrettyCode, { theme: "catppuccin-macchiato" }]],
  });
  return {
    // vinext injects its own MDX plugin unless one is registered under this name.
    name: "@mdx-js/rollup",
    enforce: "pre",
    async transform(code, id) {
      if (!id.endsWith(".mdx")) return null;
      const out = await compiler.transform.call(
        this as never,
        parseFrontmatter(code).content,
        id,
      );
      // @mdx-js/rollup is typed against Rollup's source maps, Vite 8 against Rolldown's.
      return out ? { code: out.code, map: out.map as never } : null;
    },
  };
}

export default defineConfig({
  plugins: [
    articles(),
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
