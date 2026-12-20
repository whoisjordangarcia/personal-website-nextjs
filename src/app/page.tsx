import type { Metadata } from "next";
import React from "react";
import { env } from "@/env";
import { getAllArticles } from "@/lib/articles";
import { gitInfoFrom } from "@/lib/git-info";
import { homeJsonLd } from "@/lib/json-ld";
import { pageMetadata } from "@/lib/seo";
import {
  HOME_IMAGE_ALT,
  HOME_TITLE,
  SITE_DESCRIPTION,
  ogImagePath,
} from "@/lib/site";
import { JsonLd } from "./_components/JsonLd";
import AgentTerminal from "./_components/agent/AgentTerminal";
import HomeVariant from "./_components/HomeVariant";
import OpencodeTranscript from "./_components/opencode/OpencodeTranscript";

export const metadata: Metadata = {
  ...pageMetadata({
    path: "/",
    title: HOME_TITLE,
    socialTitle: HOME_TITLE,
    description: SITE_DESCRIPTION,
    image: ogImagePath.home,
    imageAlt: HOME_IMAGE_ALT,
  }),
  title: { absolute: HOME_TITLE },
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ ui?: string | string[] }>;
}) {
  const { ui } = await searchParams;
  const articles = (await getAllArticles())
    .slice(0, 3)
    .map(({ title, slug, date }) => ({ title, slug, date }));

  return (
    <main className="px-8 py-8 pb-[calc(var(--bar-h,12rem)+1.5rem)] lg:w-3/5">
      <JsonLd data={homeJsonLd()} />
      <h1 className="sr-only">Jordan Garcia — Senior Software Engineer</h1>
      <HomeVariant
        initial={ui === "opencode" ? "opencode" : "agent"}
        agent={<AgentTerminal articles={articles} />}
        opencode={<OpencodeTranscript articles={articles} />}
        articles={articles}
        git={gitInfoFrom(env)}
      />
    </main>
  );
}
