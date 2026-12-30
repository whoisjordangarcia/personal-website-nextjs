import { NextRequest, type NextFetchEvent } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { proxy as realProxy } from "./proxy";

const waitUntil = vi.fn<(promise: Promise<unknown>) => void>();
const proxy = (request: NextRequest) =>
  realProxy(request, { waitUntil } as unknown as NextFetchEvent);

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  waitUntil.mockClear();
});

describe("proxy (Tally crawler beacon)", () => {
  it("reports a crawler to Tally", () => {
    vi.stubEnv("TALLY_CRAWL_TOKEN", "tcr_test");
    const fetchMock = vi.fn(() => Promise.resolve(new Response()));
    vi.stubGlobal("fetch", fetchMock);
    const res = proxy(
      new NextRequest("https://jordangarcia.me/articles?ref=x", {
        headers: { "user-agent": "ClaudeBot/1.0" },
      }),
    );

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
    );
    vi.stubEnv("TALLY_CRAWL_TOKEN", "");
    proxy(
      new NextRequest("https://jordangarcia.me/", {
        headers: { "user-agent": "GPTBot/1.0" },
      }),
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers a crawler without waiting for Tally", () => {
    vi.stubEnv("TALLY_CRAWL_TOKEN", "tcr_test");
    vi.stubGlobal("fetch", () => new Promise<Response>(() => {}));
    const res = proxy(
      new NextRequest("https://jordangarcia.me/", {
        headers: { "user-agent": "GPTBot/1.0" },
      }),
    );
    expect(res.headers.get("x-middleware-next")).toBe("1");
    expect(waitUntil).toHaveBeenCalledTimes(1);
  });

  it("ignores a failed report", async () => {
    vi.stubEnv("TALLY_CRAWL_TOKEN", "tcr_test");
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("down")));
    proxy(
      new NextRequest("https://jordangarcia.me/", {
        headers: { "user-agent": "GPTBot/1.0" },
      }),
    );
    await expect(waitUntil.mock.calls[0]?.[0]).resolves.toBeUndefined();
  });
});
