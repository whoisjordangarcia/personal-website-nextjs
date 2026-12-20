import { describe, it, expect } from "vitest";
import { getAllArticles, getArticle, loadArticleContent } from "./articles";

const FIXTURES = import.meta.glob<string>("./__fixtures__/articles/*.mdx", {
  query: "?raw",
  import: "default",
  eager: true,
});

describe("getAllArticles", () => {
  it("returns all articles as ArticleMeta objects", async () => {
    const articles = await getAllArticles(FIXTURES);
    expect(articles).toHaveLength(2);
  });

  it("returns articles sorted newest first by date", async () => {
    const articles = await getAllArticles(FIXTURES);
    expect(articles[0]!.date).toBe("2026-06-01");
    expect(articles[1]!.date).toBe("2026-05-01");
  });

  it("returns correct frontmatter fields", async () => {
    const articles = await getAllArticles(FIXTURES);
    const article = articles.find((a) => a.slug === "test-article-two");
    expect(article).toMatchObject({
      title: "Test Article Two",
      slug: "test-article-two",
      date: "2026-06-01",
      description: "Second fixture article for testing.",
      readingTime: 5,
    });
  });
});

describe("getArticle", () => {
  it("returns meta and content for a valid slug", async () => {
    const { meta, content } = await getArticle("test-article-one", FIXTURES);
    expect(meta.title).toBe("Test Article One");
    expect(content).toContain("content of test article one");
  });

  it("throws for a slug that does not exist", async () => {
    await expect(getArticle("does-not-exist", FIXTURES)).rejects.toThrow();
  });
});

describe("loadArticleContent", () => {
  const Body = () => null;
  const modules = {
    "../content/articles/test-article-one.mdx": () => Promise.resolve(Body),
  };

  it("loads the compiled body for a slug", async () => {
    await expect(loadArticleContent("test-article-one", modules)).resolves.toBe(
      Body,
    );
  });

  it("throws for a slug that does not exist", async () => {
    await expect(loadArticleContent("nope", modules)).rejects.toThrow(
      /not found/,
    );
  });
});
