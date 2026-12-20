import { describe, expect, it } from "vitest";

import { getAllArticles } from "./articles";
import {
  articleJsonLd,
  articlesJsonLd,
  homeJsonLd,
  sameAs,
  serializeJsonLd,
} from "./json-ld";

type Node = Record<string, unknown>;
const graph = (data: Node) => data["@graph"] as Node[];
const ofType = (data: Node, type: string) =>
  graph(data).find((n) => n["@type"] === type);

describe("JSON-LD", () => {
  it("home is a ProfilePage about the Person, with WebSite", () => {
    const data = homeJsonLd();
    expect(data["@context"]).toBe("https://schema.org");
    const page = ofType(data, "ProfilePage");
    const person = ofType(data, "Person");
    expect(page?.mainEntity).toEqual({ "@id": person?.["@id"] });
    expect(person?.name).toBe("Jordan Garcia");
    expect(person?.jobTitle).toBe("Senior Software Engineer");
    expect(ofType(data, "WebSite")?.url).toBe("https://jordangarcia.me/");
  });

  it("sameAs is the profile links shown on the homepage", () => {
    expect(sameAs).toEqual([
      "https://github.com/whoisjordangarcia",
      "https://linkedin.com/in/whoisjordangarcia",
      "https://x.com/jordandotbuilds",
      "https://instagram.com/whoisjordangarcia",
    ]);
  });

  it("the index is a Blog of every post with a breadcrumb", async () => {
    const articles = await getAllArticles();
    const data = articlesJsonLd(articles);
    const blog = ofType(data, "Blog");
    const posts = (blog?.blogPost ?? []) as Node[];
    expect(posts.map((p) => p.headline)).toEqual(articles.map((a) => a.title));
    expect(ofType(data, "BreadcrumbList")).toBeTruthy();
  });

  it("an article is a BlogPosting matching its frontmatter", async () => {
    const [a] = await getAllArticles();
    if (!a) throw new Error("no articles");
    const data = articleJsonLd(a);
    const post = ofType(data, "BlogPosting");
    expect(post?.headline).toBe(a.title);
    expect(post?.datePublished).toBe(a.date);
    expect(post?.description).toBe(a.description);
    expect(post?.image).toBe(
      `https://jordangarcia.me/og/articles/${a.slug}.png`,
    );
    const crumbs = ofType(data, "BreadcrumbList")?.itemListElement as Node[];
    expect(crumbs.map((c) => c.position)).toEqual([1, 2, 3]);
    expect(crumbs[2]?.item).toBe(`https://jordangarcia.me/articles/${a.slug}`);
  });

  it("serializes to valid JSON that cannot close its script tag", () => {
    const out = serializeJsonLd({ name: "</script><script>alert(1)" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out)).toEqual({ name: "</script><script>alert(1)" });
    expect(() => JSON.parse(serializeJsonLd(homeJsonLd()))).not.toThrow();
  });
});
