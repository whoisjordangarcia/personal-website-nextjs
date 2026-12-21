import { describe, expect, it } from "vitest";

import { TALLY_SITE_ID, crawlerReport } from "./tally-crawl";

describe("Tally crawler beacon", () => {
  it("reports a crawler with the per-site token", () => {
    const report = crawlerReport("tcr_secret", "GPTBot/1.0", "/articles");
    expect(report).toEqual({
      url: "https://tally.arickho.workers.dev/api/crawl",
      init: {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer tcr_secret",
        },
        body: JSON.stringify({
          site: TALLY_SITE_ID,
          ua: "GPTBot/1.0",
          path: "/articles",
        }),
      },
    });
  });

  it("ignores normal visitors and an unset token", () => {
    expect(
      crawlerReport(
        "tcr_secret",
        "Mozilla/5.0 (Macintosh) Chrome/120.0.0.0 Safari/537.36",
        "/",
      ),
    ).toBeNull();
    expect(crawlerReport(undefined, "GPTBot/1.0", "/")).toBeNull();
  });
});
