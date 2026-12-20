import { describe, expect, it } from "vitest";

import {
  CONTENT_SECURITY_POLICY,
  SECURITY_HEADERS,
  securityHeaderRules,
} from "./security-headers.mjs";

const header = (key: string) =>
  SECURITY_HEADERS.find((h) => h.key === key)?.value;

describe("security headers", () => {
  it("sends the baseline headers", () => {
    expect(header("Strict-Transport-Security")).toBe(
      "max-age=31536000; includeSubDomains",
    );
    expect(header("X-Content-Type-Options")).toBe("nosniff");
    expect(header("X-Frame-Options")).toBe("DENY");
    expect(header("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(header("Permissions-Policy")).toContain("camera=()");
  });

  it("forbids framing, base-uri hijacks, plugins and off-site form posts", () => {
    expect(CONTENT_SECURITY_POLICY).toContain("frame-ancestors 'none'");
    expect(CONTENT_SECURITY_POLICY).toContain("base-uri 'self'");
    expect(CONTENT_SECURITY_POLICY).toContain("object-src 'none'");
    expect(CONTENT_SECURITY_POLICY).toContain("form-action 'self'");
  });

  it("does not restrict scripts (inline boot scripts and Tally need it)", () => {
    expect(CONTENT_SECURITY_POLICY).not.toContain("script-src");
    expect(CONTENT_SECURITY_POLICY).not.toContain("default-src");
  });

  it("applies to every path with fresh copies", () => {
    const rules = securityHeaderRules();
    expect(rules).toHaveLength(1);
    expect(rules[0]?.source).toBe("/:path*");
    expect(rules[0]?.headers).toEqual([...SECURITY_HEADERS]);
    expect(rules[0]?.headers[0]).not.toBe(SECURITY_HEADERS[0]);
  });
});
