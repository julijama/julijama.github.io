// The blog's RSS feed, for feed readers: every post, newest first, with its title, summary and topics.
import type { APIRoute } from "astro";
import { getPosts, postUrl } from "../../lib/blog";
import { SITE } from "../../site";

const xml = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL(SITE.url);
  const posts = await getPosts();
  const items = posts.map((post) => {
    const url = new URL(postUrl(post), base).href;
    return [
      "    <item>",
      `      <title>${xml(post.data.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${post.data.date.toUTCString()}</pubDate>`,
      `      <description>${xml(post.data.description)}</description>`,
      ...post.data.tags.map((tag) => `      <category>${xml(tag)}</category>`),
      "    </item>",
    ].join("\n");
  });
  const latest = posts[0] && (posts[0].data.updated ?? posts[0].data.date);
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(`${SITE.name}’s blog`)}</title>
    <link>${new URL("/blog/", base).href}</link>
    <atom:link href="${new URL("/blog/rss.xml", base).href}" rel="self" type="application/rss+xml" />
    <description>${xml(`Notes on product management, product design and getting things live, by ${SITE.name}.`)}</description>
    <language>en</language>${latest ? `\n    <lastBuildDate>${latest.toUTCString()}</lastBuildDate>` : ""}
${items.join("\n")}
  </channel>
</rss>
`;
  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
