import type { MDXComponents } from "mdx/types";

// Required by @next/mdx in the App Router. Article styling is passed as the
// `components` prop in src/app/articles/[slug]/page.tsx instead.
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return components;
}
