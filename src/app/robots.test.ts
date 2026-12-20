import { describe, expect, it } from "vitest";

import robots, { AI_CRAWLERS } from "./robots";

describe("robots", () => {
  const result = robots();
  const rules = Array.isArray(result.rules) ? result.rules : [result.rules];

  it("allows every crawler on the public site", () => {
    const all = rules.find((r) => r.userAgent === "*");
    expect(all?.allow).toBe("/");
    expect(all?.disallow).toEqual(["/dotfiles/"]);
  });

  it("names the AI search and answer crawlers explicitly", () => {
    const ai = rules.find((r) => Array.isArray(r.userAgent));
    for (const bot of [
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
    ]) {
      expect(ai?.userAgent).toContain(bot);
    }
    expect(ai?.userAgent).toEqual(AI_CRAWLERS);
    expect(ai?.allow).toBe("/");
  });

  it("points at the sitemap", () => {
    expect(result.sitemap).toBe("https://jordangarcia.me/sitemap.xml");
  });
});
