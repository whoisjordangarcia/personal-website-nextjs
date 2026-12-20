/**
 * schema.org structured data, rendered server-side by <JsonLd>. Entities
 * share @ids so the Person, WebSite and pages link into one graph. Every
 * fact here is also visible on the page.
 */
import { profileLinks } from "@/app/_components/home/profile";

import type { ArticleMeta } from "./articles";
import {
  ARTICLES_DESCRIPTION,
  PERSON,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  ogImagePath,
} from "./site";

type Thing = Record<string, unknown>;

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Profile URLs linked from the homepage (email is not a profile). */
export const sameAs = profileLinks
  .map((l) => l.href)
  .filter((href) => href.startsWith("https://"));

export function personJsonLd(): Thing {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PERSON.name,
    url: absoluteUrl("/"),
    jobTitle: PERSON.jobTitle,
    description: SITE_DESCRIPTION,
    worksFor: {
      "@type": "Organization",
      name: PERSON.employer.name,
      url: PERSON.employer.url,
    },
    knowsAbout: [...PERSON.skills, "TUIs", "developer tooling"],
    address: {
      "@type": "PostalAddress",
      addressLocality: PERSON.locality,
      addressRegion: PERSON.region,
      addressCountry: PERSON.country,
    },
    email: "mailto:hello@jordangarcia.me",
    sameAs,
  };
}

export function websiteJsonLd(): Thing {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: absoluteUrl("/"),
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    inLanguage: "en",
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Homepage: a ProfilePage about the Person, inside the WebSite. */
export function homeJsonLd(): Thing {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profile`,
        url: absoluteUrl("/"),
        name: `${PERSON.name} — ${PERSON.jobTitle}`,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
        primaryImageOfPage: `${SITE_URL}${ogImagePath.home}`,
      },
      personJsonLd(),
      websiteJsonLd(),
    ],
  };
}

function postingSummary(a: ArticleMeta): Thing {
  return {
    "@type": "BlogPosting",
    "@id": `${absoluteUrl(`/articles/${a.slug}`)}#article`,
    headline: a.title,
    url: absoluteUrl(`/articles/${a.slug}`),
    datePublished: a.date,
    description: a.description,
  };
}

/** /articles: a Blog listing every post. */
export function articlesJsonLd(articles: ArticleMeta[]): Thing {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${absoluteUrl("/articles")}#blog`,
        url: absoluteUrl("/articles"),
        name: `Articles by ${PERSON.name}`,
        description: ARTICLES_DESCRIPTION,
        isPartOf: { "@id": WEBSITE_ID },
        author: { "@id": PERSON_ID },
        blogPost: articles.map(postingSummary),
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Articles", path: "/articles" },
      ]),
      personJsonLd(),
      websiteJsonLd(),
    ],
  };
}

/** /articles/<slug>: the BlogPosting and its breadcrumb trail. */
export function articleJsonLd(a: ArticleMeta): Thing {
  const url = absoluteUrl(`/articles/${a.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...postingSummary(a),
        mainEntityOfPage: url,
        dateModified: a.date,
        image: `${SITE_URL}${ogImagePath.article(a.slug)}`,
        timeRequired: `PT${a.readingTime}M`,
        inLanguage: "en",
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": `${absoluteUrl("/articles")}#blog` },
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Articles", path: "/articles" },
        { name: a.title, path: `/articles/${a.slug}` },
      ]),
      personJsonLd(),
    ],
  };
}

/**
 * JSON for a <script type="application/ld+json">: "<" is escaped so no
 * string can close the script element.
 */
export function serializeJsonLd(data: Thing): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
