// The link-preview picture of a blog post (1200 × 630, /blog/<post>/og.png): what LinkedIn, X, Slack
// and WhatsApp show when someone shares it. The post's title on the site's warm white, with the
// "juma." mark, its topics, Julija's name with her round portrait, the date and the cover picture if
// the post has one. Drawn at build time with satori (text becomes shapes) and saved as PNG with sharp.
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import satori from "satori";
import sharp from "sharp";
import Avatar from "../components/about/Avatar.astro";
import { SITE } from "../site";
import { formatDate, readingMinutes, type Post } from "./blog";

export const OG = { width: 1200, height: 630 };

const ROOT = process.cwd();
const FONTS = join(ROOT, "src/assets/fonts/og");

// Static cuts of the site's two typefaces (satori can't read the variable WOFF2 files the pages use).
// The latin-ext half (Lithuanian ė, š, ž, ų…) goes by its own name: satori keeps one file per name
// and weight, and finds a missing letter in the next family of the list (SANS, DISPLAY below).
type Weight = 400 | 600 | 700 | 800;
const faces: [string, Weight, string][] = [
  ["Bricolage Grotesque", 700, "bricolage-grotesque-latin-700-normal.woff"],
  ["Bricolage Grotesque Ext", 700, "bricolage-grotesque-latin-ext-700-normal.woff"],
  ["Bricolage Grotesque", 800, "bricolage-grotesque-latin-800-normal.woff"],
  ["Bricolage Grotesque Ext", 800, "bricolage-grotesque-latin-ext-800-normal.woff"],
  ["DM Sans", 400, "dm-sans-latin-400-normal.woff"],
  ["DM Sans Ext", 400, "dm-sans-latin-ext-400-normal.woff"],
  ["DM Sans", 600, "dm-sans-latin-600-normal.woff"],
  ["DM Sans Ext", 600, "dm-sans-latin-ext-600-normal.woff"],
];
const DISPLAY = "Bricolage Grotesque, Bricolage Grotesque Ext";
const SANS = "DM Sans, DM Sans Ext";
let shared: Promise<{ fonts: { name: string; weight: Weight; style: "normal"; data: Buffer }[]; portrait: string }> | undefined;
const load = () =>
  (shared ??= (async () => ({
    fonts: await Promise.all(faces.map(async ([name, weight, file]) => ({ name, weight, style: "normal" as const, data: await readFile(join(FONTS, file)) }))),
    portrait: await portraitData(192),
  }))());

/** Julija's round portrait (the same drawing as on the pages), as a PNG data URL. */
async function portraitData(size: number) {
  const container = await AstroContainer.create();
  let svg = await container.renderToString(Avatar);
  svg = svg.slice(svg.indexOf("<svg"));
  if (!/^<svg[^>]*xmlns=/.test(svg)) svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  const png = await sharp(Buffer.from(svg), { density: 400 }).resize(size, size).png().toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

async function pngData(file: string, width: number, height?: number) {
  const png = await sharp(file).resize(width, height, { fit: "cover" }).png().toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

/** Where the post's cover picture is on disk (the value in its front matter, beside index.md). */
async function coverFile(post: Post): Promise<string | undefined> {
  if (!post.data.cover || !post.filePath) return undefined;
  const fsPath = (post.data.cover as { fsPath?: string }).fsPath;
  if (fsPath) return fsPath;
  const source = await readFile(join(ROOT, post.filePath), "utf8");
  const value = source.match(/^cover:\s*["']?([^"'\n]+?)["']?\s*$/m)?.[1];
  return value ? resolve(ROOT, dirname(post.filePath), value) : undefined;
}

// satori takes a tree like React elements; every box with more than one child is a flex box.
type El = { type: string; props: Record<string, unknown> };
const el = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): El => ({
  type,
  props: { style: { display: "flex", ...style }, children, ...extra },
});

const INK = "#22171c";
const MUTED = "#61545a";
const WINE = "#871f3e";
const MARK = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none"><path d="M27 7v17c0 7-4 10-10 10S7 30 7 25" stroke="${WINE}" stroke-width="7" stroke-linecap="round"/><path d="m10 6 1.5 4L16 12l-4.5 1.5L10 18l-1.5-4.5L4 12l4.5-2Z" fill="${WINE}"/></svg>`,
)}`;

export async function ogImage(post: Post): Promise<Buffer> {
  const { fonts, portrait } = await load();
  const file = await coverFile(post);
  // the cover as a print pinned beside the title, 16:10 like the cards on the blog page
  const COVER = { width: 460, height: 288 };
  const cover = file ? await pngData(file, COVER.width * 2, COVER.height * 2) : undefined;
  const { title, tags, date } = post.data;
  const long = title.length;
  const size = cover ? (long <= 34 ? 66 : long <= 60 ? 56 : 46) : long <= 34 ? 84 : long <= 60 ? 70 : 58;

  const top = el("div", { alignItems: "center", gap: 14 }, [
    el("img", { width: 46, height: 46 }, undefined, { src: MARK, width: 46, height: 46 }),
    el("div", { fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, letterSpacing: -2.6, color: INK }, [
      el("span", {}, "juma"),
      el("span", { color: WINE }, "."),
    ]),
    el("div", { marginLeft: 10, padding: "6px 18px", borderRadius: 999, background: "#feeaed", color: WINE, fontFamily: SANS, fontWeight: 600, fontSize: 22 }, "Blog"),
  ]);

  const middle = el("div", { flexDirection: "column", gap: 22 }, [
    ...(tags.length
      ? [el("div", { color: WINE, fontFamily: SANS, fontWeight: 600, fontSize: 22, letterSpacing: 2.6, textTransform: "uppercase" }, tags.slice(0, 3).join("  ·  "))]
      : []),
    el(
      "div",
      { fontFamily: DISPLAY, fontWeight: 700, fontSize: size, lineHeight: 1.06, letterSpacing: -size * 0.025, color: INK, lineClamp: 4, textWrap: "balance" },
      title,
    ),
  ]);

  const bottom = el("div", { alignItems: "center", gap: 18 }, [
    el("img", { width: 72, height: 72, borderRadius: 999, background: "#feeaed" }, undefined, { src: portrait, width: 72, height: 72 }),
    el("div", { flexDirection: "column", gap: 2 }, [
      el("div", { fontFamily: SANS, fontWeight: 600, fontSize: 26, color: INK }, SITE.name),
      el("div", { fontFamily: SANS, fontWeight: 400, fontSize: 21, color: MUTED }, `${formatDate(date)}  ·  ${readingMinutes(post)} min read`),
    ]),
  ]);

  // fixed sizes: the padding is 64 on every side; with a cover, the text keeps 564 px and the print 460
  const inner = { width: OG.width - 128, height: OG.height - 128 };
  const textWidth = cover ? inner.width - COVER.width - 48 : inner.width;
  const text = el("div", { flexDirection: "column", justifyContent: "space-between", width: textWidth, height: inner.height, flexShrink: 0 }, [top, middle, bottom]);

  const tree = el(
    "div",
    {
      width: OG.width,
      height: OG.height,
      padding: 64,
      backgroundColor: "#fcfaf6",
      backgroundImage: "radial-gradient(circle at 0% 0%, #feeaed 0%, rgba(254,234,237,0) 55%), radial-gradient(circle at 100% 100%, #fff4d2 0%, rgba(255,244,210,0) 55%)",
    },
    cover
      ? [
          text,
          el(
            "div",
            {
              marginLeft: 48,
              alignSelf: "center",
              flexShrink: 0,
              padding: 12,
              borderRadius: 30,
              background: "#ffffff",
              transform: "rotate(3deg)",
              boxShadow: "0 28px 56px -24px rgba(49,16,25,0.42)",
            },
            el("img", { width: COVER.width - 24, height: COVER.height - 24, borderRadius: 20, objectFit: "cover" }, undefined, {
              src: cover,
              width: COVER.width - 24,
              height: COVER.height - 24,
            }),
          ),
        ]
      : [text],
  );

  const svg = await satori(tree as never, { ...OG, fonts });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
