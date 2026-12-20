import { profileLinks } from "@/app/_components/home/profile";

import type { ArticleMeta } from "./articles";
import { ARTICLES_DESCRIPTION, PERSON, SITE_NAME, absoluteUrl } from "./site";

/**
 * /llms.txt (https://llmstxt.org): a Markdown map of the site for AI
 * answer engines, built from the same facts and articles the pages show.
 */
export function buildLlmsTxt(articles: ArticleMeta[]): string {
  const profiles = profileLinks.filter((l) => l.href.startsWith("https://"));
  const email = profileLinks.find((l) => l.label === "email");
  return [
    `# ${SITE_NAME}`,
    "",
    `> Personal site and blog of ${PERSON.name}, a ${PERSON.jobTitle.toLowerCase()} in ${PERSON.locality} building full-stack systems for genomics at ${PERSON.employer.name}.`,
    "",
    `${PERSON.name} is an Australian software engineer based in ${PERSON.locality}. He builds full-stack systems for genomics at ${PERSON.employer.name} (${PERSON.employer.url}) in TypeScript, Python and Bash, and cares about type safety, performance, sharp tooling, TUIs, and UI that doesn't make you think. This site is a terminal-themed homepage plus a blog: ${ARTICLES_DESCRIPTION.charAt(0).toLowerCase()}${ARTICLES_DESCRIPTION.slice(1)}`,
    "",
    "## Pages",
    "",
    `- [Home](${absoluteUrl("/")}): who Jordan is, his latest articles and where to find him`,
    `- [Articles](${absoluteUrl("/articles")}): every article, newest first`,
    "",
    "## Articles",
    "",
    ...articles.map(
      (a) =>
        `- [${a.title}](${absoluteUrl(`/articles/${a.slug}`)}): ${a.description} (${a.date}, ${a.readingTime} min read)`,
    ),
    "",
    "## Profiles",
    "",
    ...profiles.map((l) => `- [${l.label}](${l.href}): ${l.text}`),
    ...(email ? [`- [email](${email.href}): ${email.text}`] : []),
    "",
  ].join("\n");
}
