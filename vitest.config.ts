import { defineConfig } from "vitest/config";
import { resolve } from "path";

export default defineConfig({
  // Tests only need JSX compiled; Vite 8's built-in oxc transform does that,
  // so @vitejs/plugin-react (fast refresh, Babel) isn't needed here.
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "happy-dom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: [
        "node_modules/",
        "src/test/setup.ts",
        "**/*.d.ts",
        "**/*.config.*",
        "**/env.js",
      ],
    },
  },
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
      // Next.js resolves "server-only" itself (no npm package installed);
      // give tests an empty module so server files can be imported here.
      "server-only": resolve(import.meta.dirname, "./src/test/server-only.ts"),
    },
  },
});
