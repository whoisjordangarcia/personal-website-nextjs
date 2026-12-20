import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { getAllArticles } from "./articles";
import { ogImagePath } from "./site";

/** Width and height from a PNG's IHDR chunk. */
function pngSize(path: string) {
  const buf = readFileSync(path);
  expect(buf.subarray(1, 4).toString()).toBe("PNG");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const pub = (p: string) => join(process.cwd(), "public", p);

// The cards are static files made by `bun run og`; this fails when an
// article has none, or when one is too big for WhatsApp (~300 KB).
describe("share cards", () => {
  it("every page has a 1200x630 card under 300 KB", async () => {
    const paths = [
      ogImagePath.home,
      ogImagePath.articles,
      ...(await getAllArticles()).map((a) => ogImagePath.article(a.slug)),
    ];
    for (const p of paths) {
      expect(pngSize(pub(p)), p).toEqual({ width: 1200, height: 630 });
      expect(statSync(pub(p)).size, p).toBeLessThan(300 * 1024);
    }
  });

  it("has the app icons iMessage and installs fall back to", () => {
    expect(pngSize(join(process.cwd(), "src/app/apple-icon.png"))).toEqual({
      width: 180,
      height: 180,
    });
    expect(pngSize(pub("/icon-192.png"))).toEqual({ width: 192, height: 192 });
    expect(pngSize(pub("/icon-512.png"))).toEqual({ width: 512, height: 512 });
    expect(
      statSync(join(process.cwd(), "src/app/favicon.ico")).size,
    ).toBeGreaterThan(0);
  });
});
