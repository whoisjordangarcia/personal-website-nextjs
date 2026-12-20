import type { MetadataRoute } from "next";

import { getAllArticles } from "@/lib/articles";
import { absoluteUrl, ogImagePath, SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getAllArticles();
  // The home page and the index change when an article is published.
  const latest = articles[0] ? new Date(articles[0].date) : undefined;

  return [
    {
      url: absoluteUrl("/"),
      lastModified: latest,
      changeFrequency: "monthly",
      priority: 1,
      images: [`${SITE_URL}${ogImagePath.home}`],
    },
    {
      url: absoluteUrl("/articles"),
      lastModified: latest,
      changeFrequency: "weekly",
      priority: 0.8,
      images: [`${SITE_URL}${ogImagePath.articles}`],
    },
    ...articles.map((article) => ({
      url: absoluteUrl(`/articles/${article.slug}`),
      lastModified: new Date(article.date),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      images: [`${SITE_URL}${ogImagePath.article(article.slug)}`],
    })),
  ];
}
