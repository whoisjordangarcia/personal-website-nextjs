import { getAllArticles, getArticle, loadArticleContent } from "@/lib/articles";
import { articleJsonLd } from "@/lib/json-ld";
import { pageMetadata } from "@/lib/seo";
import { ogImagePath } from "@/lib/site";
import Link from "next/link";

import { JsonLd } from "../../_components/JsonLd";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

const mdxComponents = {
  h2: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2 className="mt-8 mb-4 text-xl font-bold text-(--ctp-yellow)" {...props}>
      {children}
    </h2>
  ),
  h3: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3
      className="mt-6 mb-3 text-lg font-semibold text-(--ctp-yellow)"
      {...props}
    >
      {children}
    </h3>
  ),
  a: ({
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a
      className="text-(--ctp-rosewater) underline hover:brightness-110"
      {...props}
    >
      {children}
    </a>
  ),
  code: ({ children, ...props }: React.HTMLAttributes<HTMLElement>) => {
    if (props.className?.includes("language-")) {
      return <code {...props}>{children}</code>;
    }
    return (
      <code
        className="rounded bg-(--ctp-surface0) px-1.5 py-0.5 text-sm text-(--ctp-green)"
        {...props}
      >
        {children}
      </code>
    );
  },
  blockquote: (props: React.BlockquoteHTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      className="my-4 border-l-4 border-(--ctp-teal) pl-4 text-(--ctp-subtext0) italic"
      {...props}
    />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="my-4 leading-relaxed" {...props} />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="my-4 list-disc space-y-1 pl-6" {...props} />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className="my-4 list-decimal space-y-1 pl-6" {...props} />
  ),
};

type Props = { params: Promise<{ slug: string }> };

// Only the prerendered articles exist; any other slug is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  const articles = await getAllArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { meta } = await getArticle(slug);
    return pageMetadata({
      path: `/articles/${meta.slug}`,
      title: meta.title,
      description: meta.description,
      image: ogImagePath.article(meta.slug),
      imageAlt: `${meta.title}, an article by Jordan Garcia (${meta.readingTime} min read)`,
      // og:site_name already says whose it is; keep the share title clean.
      socialTitle: meta.title,
      article: { publishedTime: meta.date },
    });
  } catch {
    return { title: "Article Not Found" };
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;

  let article;
  let Content;
  try {
    article = await getArticle(slug);
    Content = await loadArticleContent(slug);
  } catch {
    notFound();
  }
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!article || !Content) notFound();

  const { meta } = article;

  return (
    <main className="px-8 py-8 pb-24 lg:w-3/5">
      <JsonLd data={articleJsonLd(meta)} />
      <nav aria-label="Breadcrumb" className="text-sm text-(--ctp-overlay0)">
        <Link
          href="/"
          aria-label="Home"
          className="text-(--ctp-teal) hover:underline"
        >
          ~
        </Link>
        {" / "}
        <Link href="/articles" className="text-(--ctp-teal) hover:underline">
          articles
        </Link>
      </nav>
      <h1 className="mt-6 mb-2 text-2xl font-bold text-(--ctp-text)">
        {meta.title}
      </h1>
      <p className="mb-8 text-sm text-(--ctp-overlay0)">
        <time dateTime={meta.date}>{meta.date}</time> · {meta.readingTime} min
        read · by{" "}
        <Link
          href="/"
          rel="author"
          className="text-(--ctp-teal) hover:underline"
        >
          Jordan Garcia
        </Link>
      </p>
      <div className="max-w-[65ch] text-(--ctp-text)">
        <Content components={mdxComponents} />
      </div>
    </main>
  );
}
