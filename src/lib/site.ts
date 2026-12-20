/**
 * Facts about the site and its owner, shared by metadata, JSON-LD, robots,
 * the sitemap, llms.txt and the share-card generator. Everything here is
 * also visible on the site itself; keep it that way.
 */
export const SITE_URL = "https://jordangarcia.me";
export const SITE_NAME = "Jordan Garcia";
export const SITE_LOCALE = "en_US";

/** Catppuccin Mocha base, the default theme. */
export const THEME_COLOR = "#1e1e2e";

export const PERSON = {
  name: "Jordan Garcia",
  jobTitle: "Senior Software Engineer",
  employer: { name: "Nest Genomics", url: "https://www.nestgenomics.com/" },
  locality: "Palm Beach",
  region: "FL",
  country: "US",
  skills: ["TypeScript", "Python", "Bash"],
  xHandle: "@jordandotbuilds",
} as const;

export const SITE_DESCRIPTION =
  "Jordan Garcia is a senior software engineer in Palm Beach, building full-stack systems for genomics at Nest Genomics in TypeScript, Python and Bash. Writing on tooling, iOS, AI and the craft of building software.";

export const HOME_TITLE = "Jordan Garcia — Senior Software Engineer";
export const HOME_IMAGE_ALT =
  "Jordan Garcia, Senior Software Engineer: TypeScript, Python and Bash, Palm Beach, building at Nest Genomics";

export const ARTICLES_DESCRIPTION =
  "Writing on tooling, iOS development, AI, and the craft of building software.";

/** Absolute URL of a site path ("/" for the home page). */
export function absoluteUrl(path: string): string {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

/**
 * Share cards are static PNGs made by `bun run og` (scripts/og), not a
 * next/og route, so no image WASM ships with the server.
 */
export const OG_IMAGE = { width: 1200, height: 630 } as const;
export const ogImagePath = {
  home: "/opengraph-image.png",
  articles: "/og/articles.png",
  article: (slug: string) => `/og/articles/${slug}.png`,
};
