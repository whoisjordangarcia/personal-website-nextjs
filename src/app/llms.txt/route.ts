import { getAllArticles } from "@/lib/articles";
import { buildLlmsTxt } from "@/lib/llms";

// Built once at build time, like the pages it describes.
export const dynamic = "force-static";

export async function GET() {
  return new Response(buildLlmsTxt(await getAllArticles()), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
