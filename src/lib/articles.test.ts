import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { getAllArticles, getArticle, loadArticleContent } from "./articles";

const FIXTURES = resolve(import.meta.dirname, "./__fixtures__/articles");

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
  const modules = (slug: string) =>
    slug === "test-article-one"
      ? Promise.resolve({ default: Body })
      : Promise.reject(new Error("Cannot find module"));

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

  it("refuses a slug that is not a file name", async () => {
    await expect(loadArticleContent("../x", modules)).rejects.toThrow(
      /not found/,
    );
  });
});
