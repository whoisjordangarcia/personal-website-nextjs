import { describe, expect, it } from "vitest";

import { getAllArticles } from "@/lib/articles";

import { GET } from "./route";

describe("/llms.txt", () => {
  it("serves Markdown in the llmstxt.org shape", async () => {
    const res = await GET();
    const text = await res.text();
    const lines = text.split("\n");

    expect(res.headers.get("Content-Type")).toContain("text/markdown");
    expect(lines[0]).toBe("# Jordan Garcia");
    expect(lines[2]).toMatch(/^> /);
    expect(text).toContain("## Pages");
    expect(text).toContain("## Articles");
    expect(text).toContain("## Profiles");
  });

  it("links every article and profile with absolute URLs", async () => {
    const text = await (await GET()).text();
    for (const a of await getAllArticles()) {
      expect(text).toContain(
        `- [${a.title}](https://jordangarcia.me/articles/${a.slug}): ${a.description}`,
      );
    }
    expect(text).toContain("(https://github.com/whoisjordangarcia)");
    expect(text).toContain("(https://x.com/jordandotbuilds)");
    // Every Markdown link is absolute.
    for (const [, href] of text.matchAll(/\]\(([^)]+)\)/g)) {
      expect(href).toMatch(/^(https:\/\/|mailto:)/);
    }
  });
});
