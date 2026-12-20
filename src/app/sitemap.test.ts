import { describe, expect, it } from "vitest";

import { getAllArticles } from "@/lib/articles";

import sitemap from "./sitemap";

describe("sitemap", () => {
  it("lists the home page, the index and every article", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    const articles = await getAllArticles();

    expect(urls).toContain("https://jordangarcia.me/");
    expect(urls).toContain("https://jordangarcia.me/articles");
    for (const a of articles) {
      expect(urls).toContain(`https://jordangarcia.me/articles/${a.slug}`);
    }
    expect(entries).toHaveLength(articles.length + 2);
  });

  it("uses absolute URLs, article dates and share-card images", async () => {
    const entries = await sitemap();
    const post = entries.find((e) => e.url.includes("/articles/"));
    for (const e of entries) {
      expect(e.url).toMatch(/^https:\/\/jordangarcia\.me\//);
    }
    expect(post?.lastModified).toBeInstanceOf(Date);
    expect(post?.images?.[0]).toMatch(
      /^https:\/\/jordangarcia\.me\/og\/articles\/[a-z0-9-]+\.png$/,
    );
  });
});
