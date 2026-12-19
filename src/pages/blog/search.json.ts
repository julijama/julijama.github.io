// The words of every post, for the search box on the blog page (fetched the first time someone
// searches). Titles, summaries and topics are on the page already; this adds the text itself.
import type { APIRoute } from "astro";
import { getPosts, plainText } from "../../lib/blog";

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const body = JSON.stringify(posts.map((post) => ({ id: post.id, text: plainText(post) })));
  return new Response(body, { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
