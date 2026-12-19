// The link-preview picture of each post (see src/lib/og.ts), made when the site is built.
import type { APIRoute } from "astro";
import { getPosts, type Post } from "../../../lib/blog";
import { ogImage } from "../../../lib/og";

export async function getStaticPaths() {
  return (await getPosts()).map((post) => ({ params: { id: post.id }, props: { post } }));
}

export const GET: APIRoute = async ({ props }) => {
  const png = await ogImage((props as { post: Post }).post);
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
