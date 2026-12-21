// Server-side crawler beacon for Tally's bot traffic card: crawlers that never run JavaScript are
// reported from the Next proxy. Only the cheap UA filter runs here; Tally classifies and caps the hit.

export const TALLY_SITE_ID = "fc443b28-935e-4441-8347-83a4ad6cd7d8";

const CRAWLER_UA_RE =
  /bot|crawl|spider|slurp|-user\/|perplexity|bytespider|externalagent|headless|python|curl|wget|go-http|node-fetch|axios|scrapy/i;

export interface CrawlReport {
  url: string;
  init: {
    method: "POST";
    headers: { "content-type": string; authorization: string };
    body: string;
  };
}

/** The Tally beacon request for a crawler, or null when the token is unset or the UA is not a crawler. */
export function crawlerReport(
  token: string | undefined,
  ua: string,
  path: string,
): CrawlReport | null {
  if (!token || !CRAWLER_UA_RE.test(ua)) return null;
  return {
    url: "https://tally.arickho.workers.dev/api/crawl",
    init: {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ site: TALLY_SITE_ID, ua, path }),
    },
  };
}
