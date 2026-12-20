/**
 * Renders the share cards and app icons to static PNGs:
 *
 *   bun run og
 *
 * Outputs (all committed): public/opengraph-image.png (home card),
 * public/og/articles.png, public/og/articles/<slug>.png, public/icon-192.png,
 * public/icon-512.png, src/app/apple-icon.png and src/app/favicon.ico. Re-run after adding or
 * retitling an article; src/lib/share-cards.test.ts fails until you do.
 *
 * They are files rather than a next/og route on purpose: a route would ship
 * the resvg/yoga WASM with the server for images that only change with the
 * content.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";

import { getAllArticles } from "../../src/lib/articles";
import { ARTICLES_DESCRIPTION, OG_IMAGE, PERSON } from "../../src/lib/site";
import { ArticleCard, HomeCard, IndexCard, Icon } from "./cards";

const root = join(import.meta.dirname, "../..");

async function font(file: string) {
  return readFile(join(import.meta.dirname, "fonts", file));
}

const fonts = [
  {
    name: "Geist Mono",
    data: await font("GeistMono-Regular.ttf"),
    weight: 400 as const,
  },
  {
    name: "Geist Mono",
    data: await font("GeistMono-Bold.ttf"),
    weight: 700 as const,
  },
];

async function png(
  element: ReactElement,
  size: { width: number; height: number },
): Promise<Buffer> {
  return Buffer.from(
    await new ImageResponse(element, { ...size, fonts }).arrayBuffer(),
  );
}

async function save(out: string, data: Buffer) {
  const path = join(root, out);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, data);
  // oxlint-disable-next-line no-console -- CLI output
  console.log(`${out}  ${Math.round(data.length / 1024)} KB`);
}

/** An .ico holding PNG images (supported by every current browser). */
function ico(images: { size: number; data: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

async function render(
  out: string,
  element: ReactElement,
  size: { width: number; height: number } = OG_IMAGE,
) {
  await save(out, await png(element, size));
}

await render(
  "public/opengraph-image.png",
  <HomeCard
    name={PERSON.name}
    role={PERSON.jobTitle}
    skills={PERSON.skills.join(" · ")}
    place={`${PERSON.locality} · building at @nestgenomics`}
  />,
);

const articles = await getAllArticles();
await render(
  "public/og/articles.png",
  <IndexCard count={articles.length} description={ARTICLES_DESCRIPTION} />,
);
for (const a of articles) {
  await render(
    `public/og/articles/${a.slug}.png`,
    <ArticleCard
      title={a.title}
      date={a.date}
      readingTime={a.readingTime}
      slug={a.slug}
    />,
  );
}

for (const size of [192, 512]) {
  await render(`public/icon-${size}.png`, <Icon size={size} />, {
    width: size,
    height: size,
  });
}
await render("src/app/apple-icon.png", <Icon size={180} />, {
  width: 180,
  height: 180,
});

const favicon = await Promise.all(
  [16, 32, 48].map(async (size) => ({
    size,
    data: await png(<Icon size={size} />, { width: size, height: size }),
  })),
);
await save("src/app/favicon.ico", ico(favicon));
