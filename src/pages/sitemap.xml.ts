// The site map for search engines: every page, with the date each blog post last changed.
import type { APIRoute } from "astro";
import { projects } from "../data/work";
import { getPosts, getTopics, isoDate, postUrl } from "../lib/blog";
import { SITE } from "../site";

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL(SITE.url);
  const posts = await getPosts();
  const pages: { path: string; lastmod?: Date }[] = [
    { path: "/" },
    { path: "/about/" },
    { path: "/cv/" },
    { path: "/work/" },
    ...projects.map((p) => ({ path: `/work/${p.id}/` })),
    ...(posts.length
      ? [
          { path: "/blog/", lastmod: posts[0]!.data.updated ?? posts[0]!.data.date },
          ...posts.map((post) => ({ path: postUrl(post), lastmod: post.data.updated ?? post.data.date })),
          ...getTopics(posts).map((t) => ({ path: `/blog/topic/${t.slug}/` })),
        ]
      : []),
  ];
  const urls = pages.map(({ path, lastmod }) => `  <url><loc>${new URL(path, base).href}</loc>${lastmod ? `<lastmod>${isoDate(lastmod)}</lastmod>` : ""}</url>`);
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
