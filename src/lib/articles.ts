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

/** Raw MDX sources keyed by path; the file name (minus .mdx) is the slug. */
type Sources = Record<string, string>;

// Bundled at build time: a Worker has no filesystem to read them from.
const ARTICLES: Sources = import.meta.glob<string>(
  "../content/articles/*.mdx",
  { query: "?raw", import: "default", eager: true },
);

function metaFrom(data: Record<string, unknown>): ArticleMeta {
  return {
    title: data.title as string,
    slug: data.slug as string,
    date: data.date as string,
    description: data.description as string,
    readingTime: data.readingTime as number,
  };
}

export async function getAllArticles(
  sources: Sources = ARTICLES,
): Promise<ArticleMeta[]> {
  const articles = Object.values(sources).map((raw) =>
    metaFrom(parseFrontmatter(raw).data),
  );
  return Promise.resolve(articles.sort((a, b) => b.date.localeCompare(a.date)));
}

export async function getArticle(
  slug: string,
  sources: Sources = ARTICLES,
): Promise<Article> {
  const entry = Object.entries(sources).find(([path]) =>
    path.endsWith(`/${slug}.mdx`),
  );
  if (!entry) throw new Error(`Article not found: ${slug}`);
  const { data, content } = parseFrontmatter(entry[1]);
  return Promise.resolve({ meta: metaFrom(data), content });
}
