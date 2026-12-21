import { NextRequest, type NextFetchEvent } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { proxy } from "./proxy";

function event() {
  const waiting: Promise<unknown>[] = [];
  return {
    event: { waitUntil: (p: Promise<unknown>) => waiting.push(p) },
    waiting,
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("proxy (Tally crawler beacon)", () => {
  it("reports a crawler to Tally in the background", async () => {
    vi.stubEnv("TALLY_CRAWL_TOKEN", "tcr_test");
    const fetchMock = vi.fn(() => Promise.resolve(new Response()));
    vi.stubGlobal("fetch", fetchMock);
    const { event: e, waiting } = event();

    const res = proxy(
      new NextRequest("https://jordangarcia.me/articles?ref=x", {
        headers: { "user-agent": "ClaudeBot/1.0" },
      }),
      e as unknown as NextFetchEvent,
    );
    await Promise.all(waiting);

    expect(res.headers.get("x-middleware-next")).toBe("1");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe("https://tally.sahgood.com/api/crawl");
    expect(JSON.parse(init.body as string)).toMatchObject({
      site: "fc443b28-935e-4441-8347-83a4ad6cd7d8",
      ua: "ClaudeBot/1.0",
      path: "/articles?ref=x",
    });
  });

  it("does nothing for a normal browser or without a token", () => {
    const fetchMock = vi.fn(() => Promise.resolve(new Response()));
    vi.stubGlobal("fetch", fetchMock);
    const normal = "Mozilla/5.0 (Macintosh) Chrome/120.0.0.0 Safari/537.36";
    vi.stubEnv("TALLY_CRAWL_TOKEN", "tcr_test");
    proxy(
      new NextRequest("https://jordangarcia.me/", {
        headers: { "user-agent": normal },
      }),
      event().event as unknown as NextFetchEvent,
    );
    vi.stubEnv("TALLY_CRAWL_TOKEN", "");
    proxy(
      new NextRequest("https://jordangarcia.me/", {
        headers: { "user-agent": "GPTBot/1.0" },
      }),
      event().event as unknown as NextFetchEvent,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
