import React from "react";
import { env } from "@/env";
import { getAllArticles } from "@/lib/articles";
import { gitInfoFrom } from "@/lib/git-info";
import AgentTerminal from "./_components/agent/AgentTerminal";
import HomeVariant from "./_components/HomeVariant";
import OpencodeTranscript from "./_components/opencode/OpencodeTranscript";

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
