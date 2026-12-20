import type { Metadata } from "next";

import {
  OG_IMAGE,
  PERSON,
  SITE_LOCALE,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
} from "./site";

type PageSeo = {
  /** Site path, e.g. "/articles". Becomes the canonical URL. */
  path: string;
  /** Page title without the site name (the layout's template adds it). */
  title: string;
  description: string;
  /** Site path of the 1200x630 share card. */
  image: string;
  imageAlt: string;
  /** Full title for og:title / twitter:title; defaults to "<title> — Jordan Garcia". */
  socialTitle?: string;
  article?: { publishedTime: string; tags?: string[] };
};

/**
 * Per-page metadata: canonical URL plus complete Open Graph and Twitter
 * cards. Next replaces (not merges) a parent's openGraph/twitter objects, so
 * every page sets all of it here.
 */
export function pageMetadata({
  path,
  title,
  description,
  image,
  imageAlt,
  socialTitle = `${title} — ${SITE_NAME}`,
  article,
}: PageSeo): Metadata {
  const url = absoluteUrl(path);
  const images = [
    {
      url: `${SITE_URL}${image}`,
      width: OG_IMAGE.width,
      height: OG_IMAGE.height,
      alt: imageAlt,
      type: "image/png",
    },
  ];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...(article
        ? {
            type: "article",
            publishedTime: article.publishedTime,
            authors: [SITE_URL],
            tags: article.tags,
          }
        : path === "/"
          ? {
              type: "profile",
              firstName: "Jordan",
              lastName: "Garcia",
              username: PERSON.xHandle.slice(1),
            }
          : { type: "website" }),
      url,
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      locale: SITE_LOCALE,
      images,
    },
    twitter: {
      card: "summary_large_image",
      site: PERSON.xHandle,
      creator: PERSON.xHandle,
      title: socialTitle,
      description,
      images,
    },
  };
}
