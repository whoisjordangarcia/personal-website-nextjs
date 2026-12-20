import { securityHeaderRules } from "./src/lib/security-headers.mjs";

/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
await import("./src/env.js");

/** @type {import("next").NextConfig} */
const config = {
  // Let phones/tablets on the LAN load dev resources (HMR, chunks).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  // Stop `next dev` writing its managed agent-rules block into AGENTS.md.
  agentRules: false,
  // HSTS, nosniff, frame and CSP headers on every response, including
  // prerendered pages.
  headers() {
    return Promise.resolve(securityHeaderRules());
  },
  experimental: {
    agentUpgrade: "security",
  },
};

export default config;
