import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

/**
 * AI search and answer crawlers, allowed by name so the intent is written
 * down (a rule for a named bot replaces the "*" rule for that bot).
 */
export const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

// The site is all public pages. /dotfiles/ only proxies a shell script for
// `curl | sh`, which is not worth indexing.
const allow = "/";
const disallow = ["/dotfiles/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow, disallow },
      { userAgent: AI_CRAWLERS, allow, disallow },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
