import { NextRequest, type NextFetchEvent } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { proxy } from "./proxy";

const waitUntil = vi.fn<(promise: Promise<unknown>) => void>();
const event = { waitUntil } as unknown as NextFetchEvent;
const visit = (ua: string) =>
  proxy(
    new NextRequest("https://jordangarcia.me/articles", {
      headers: { "user-agent": ua },
    }),
    event,
  );

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  waitUntil.mockClear();
});

describe("proxy (crawler beacon)", () => {
  it("answers a crawler without waiting for Tally", () => {
    vi.stubEnv("TALLY_CRAWL_TOKEN", "tcr_test");
    const hanging = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal("fetch", hanging);

    expect(visit("GPTBot/1.0").headers.get("x-middleware-next")).toBe("1");
    expect(hanging).toHaveBeenCalledTimes(1);
    expect(waitUntil).toHaveBeenCalledTimes(1);
  });

  it("swallows a failed beacon", async () => {
    vi.stubEnv("TALLY_CRAWL_TOKEN", "tcr_test");
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("down")));

    visit("GPTBot/1.0");
    await expect(waitUntil.mock.calls[0]?.[0]).resolves.toBeUndefined();
  });

  it("sends nothing for a normal visitor", () => {
    vi.stubEnv("TALLY_CRAWL_TOKEN", "tcr_test");
    const send = vi.fn();
    vi.stubGlobal("fetch", send);

    visit("Mozilla/5.0 (Macintosh) Safari/537.36");
    expect(send).not.toHaveBeenCalled();
  });
});
