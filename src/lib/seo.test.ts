import { describe, expect, it } from "vitest";

import { pageMetadata } from "./seo";

describe("pageMetadata", () => {
  const meta = pageMetadata({
    path: "/articles/example",
    title: "Example",
    description: "An example.",
    image: "/og/articles/example.png",
    imageAlt: "Example card",
    article: { publishedTime: "2026-01-01" },
  });

  it("sets an absolute canonical URL", () => {
    expect(meta.alternates?.canonical).toBe(
      "https://jordangarcia.me/articles/example",
    );
  });

  it("sets complete Open Graph and Twitter cards", () => {
    expect(meta.openGraph).toMatchObject({
      type: "article",
      url: "https://jordangarcia.me/articles/example",
      siteName: "Jordan Garcia",
      title: "Example — Jordan Garcia",
      locale: "en_US",
      images: [
        {
          url: "https://jordangarcia.me/og/articles/example.png",
          width: 1200,
          height: 630,
          alt: "Example card",
        },
      ],
    });
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      creator: "@jordandotbuilds",
      title: "Example — Jordan Garcia",
    });
  });
});
