import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { MDXContent } from "mdx/types";

import { parseFrontmatter } from "./frontmatter";

export type ArticleMeta = {
  title: string;
  slug: string;
  date: string;
  description: string;
  readingTime: number;
};

export type Article = {
  meta: ArticleMeta;
  content: string;
};

/**
 * Path of an article source. The default branch is statically scoped so
 * Next's file tracing ships only src/content/articles with the server (the
 * homepage reads them per request); tests pass their own `dir`.
 */
function sourcePath(file: string, dir?: string): string {
  return dir
    ? join(/*turbopackIgnore: true*/ dir, file)
    : join(process.cwd(), "src/content/articles", file);
}

function metaFrom(data: Record<string, unknown>): ArticleMeta {
  return {
    title: data.title as string,
    slug: data.slug as string,
    date: data.date as string,
    description: data.description as string,
    readingTime: data.readingTime as number,
  };
}

export async function getAllArticles(dir?: string): Promise<ArticleMeta[]> {
  const files = (await readdir(sourcePath("", dir))).filter((f) =>
    f.endsWith(".mdx"),
  );
  const articles = await Promise.all(
    files.map(async (file) =>
      metaFrom(
        parseFrontmatter(await readFile(sourcePath(file, dir), "utf-8")).data,
      ),
    ),
  );
  return articles.sort((a, b) => b.date.localeCompare(a.date));
}

/** Article slugs are file names; anything else never reaches the filesystem. */
const SLUG = /^[a-z0-9][a-z0-9-]*$/;

export async function getArticle(slug: string, dir?: string): Promise<Article> {
  if (!SLUG.test(slug)) throw new Error(`Article not found: ${slug}`);
  const { data, content } = parseFrontmatter(
    await readFile(sourcePath(`${slug}.mdx`, dir), "utf-8"),
  );
  return { meta: metaFrom(data), content };
}

/** The article's body, compiled to a component at build time (@next/mdx). */
export type ArticleContent = MDXContent;

type Loader = (slug: string) => Promise<{ default: ArticleContent }>;

const loadCompiled: Loader = (slug) =>
  import(`../content/articles/${slug}.mdx`) as Promise<{
    default: ArticleContent;
  }>;

/** The article's body as a component; throws for an unknown slug. */
export async function loadArticleContent(
  slug: string,
  load: Loader = loadCompiled,
): Promise<ArticleContent> {
  if (!SLUG.test(slug)) throw new Error(`Article not found: ${slug}`);
  try {
    return (await load(slug)).default;
  } catch {
    throw new Error(`Article not found: ${slug}`);
  }
}
