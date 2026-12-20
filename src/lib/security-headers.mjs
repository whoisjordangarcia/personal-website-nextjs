// Plain JS (not .ts) because next.config.js imports it.

/**
 * The CSP is deliberately limited to directives that cannot break the site:
 * no script-src/default-src, because Next's inline bootstrap scripts, the
 * theme/font boot script and the Tally tracker would need nonces. If a
 * script-src is ever added, allow https://tally.sahgood.com. The site has no
 * forms that post off-origin, so form-action is 'self'.
 */
export const CONTENT_SECURITY_POLICY = [
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
].join("; ");

/**
 * Security headers sent on every HTML and API response (next.config.js
 * `headers()`, source `/:path*`).
 *
 * @type {ReadonlyArray<{ key: string; value: string }>}
 */
export const SECURITY_HEADERS = Object.freeze([
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
]);

/**
 * next.config `headers()` entries applying SECURITY_HEADERS to every path.
 *
 * @returns {Array<{ source: string; headers: Array<{ key: string; value: string }> }>}
 */
export function securityHeaderRules() {
  return [
    { source: "/:path*", headers: SECURITY_HEADERS.map((h) => ({ ...h })) },
  ];
}
