// Everything the blog pages share: which posts to show, their topics, dates and reading times.
import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;
export interface Topic {
  name: string;
  slug: string;
  count: number;
}

/**
 * Drafts show while you work on the site (npm run dev) and never on the live site. To check a
 * draft in a production build: BLOG_DRAFTS=1 npm run build (never deploy that build).
 */
export const SHOW_DRAFTS = import.meta.env.DEV || process.env.BLOG_DRAFTS === "1";

/** The posts to show, newest first. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection("blog", ({ data }) => SHOW_DRAFTS || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.data.title.localeCompare(b.data.title));
}

export const postUrl = (post: Post | string) => `/blog/${typeof post === "string" ? post : post.id}/`;

/** "Product management" → "product-management"; accents go ("Dizainas ė" → "dizainas-e"). */
export const topicSlug = (name: string) =>
  name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "topic";

export const topicUrl = (name: string) => `/blog/topic/${topicSlug(name)}/`;

/** Every topic used by the posts, the most used first. Spellings that differ only in case or accents count as one. */
export function getTopics(posts: Post[]): Topic[] {
  const bySlug = new Map<string, { names: Map<string, number>; count: number }>();
  for (const post of posts) {
    for (const name of new Set(post.data.tags)) {
      const slug = topicSlug(name);
      const t = bySlug.get(slug) ?? { names: new Map(), count: 0 };
      t.count += 1;
      t.names.set(name, (t.names.get(name) ?? 0) + 1);
      bySlug.set(slug, t);
    }
  }
  return [...bySlug]
    .map(([slug, t]) => ({ slug, count: t.count, name: [...t.names].sort((a, b) => b[1] - a[1])[0]![0] }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/**
 * Whether the topics sort the posts into different groups. With one post, or the same topics on every
 * post, picking a topic would change nothing, so the site doesn't offer the choice (the topic pages stay).
 */
export const topicsSeparate = (posts: Post[]) => getTopics(posts).some((t) => t.count < posts.length);

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** The words of a post, without any markup: for search and reading time. */
export function plainText(post: Post): string {
  const html = post.rendered?.html;
  const text = html
    ? html
        .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
        // a block ends a word; an inline tag (bold, a link) doesn't
        .replace(/<\/?(p|h[1-6]|li|ul|ol|blockquote|pre|table|thead|tbody|tr|td|th|div|figure|figcaption|br|hr|img)\b[^>]*>/gi, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
          e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e.toLowerCase()] ?? m),
        )
    : (post.body ?? "")
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/[#>*_`~|-]/g, " ");
  return text.replace(/\s+/g, " ").trim();
}

/** Minutes to read, at an unhurried 230 words a minute; never less than one. */
export function readingMinutes(post: Post): number {
  const words = plainText(post).split(" ").filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return Math.max(1, Math.round(words / 230));
}

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
/** 16 December 2026 */
export const formatDate = (date: Date) => DATE.format(date);
/** 2026-12-16 */
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/** The post before and after this one in time (newer is closer to today). */
export function neighbours(post: Post, posts: Post[]) {
  const i = posts.findIndex((p) => p.id === post.id);
  return { newer: i > 0 ? posts[i - 1] : undefined, older: i >= 0 && i < posts.length - 1 ? posts[i + 1] : undefined };
}

/** Up to `n` other posts on the same topics (most topics in common first, then the newest). */
export function relatedPosts(post: Post, posts: Post[], n = 3, skip: (Post | undefined)[] = []): Post[] {
  const mine = new Set(post.data.tags.map(topicSlug));
  const skipIds = new Set([post.id, ...skip.filter(Boolean).map((p) => p!.id)]);
  return posts
    .filter((p) => !skipIds.has(p.id))
    .map((p) => ({ p, shared: p.data.tags.filter((t) => mine.has(topicSlug(t))).length }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.shared - a.shared || b.p.data.date.valueOf() - a.p.data.date.valueOf())
    .slice(0, n)
    .map((x) => x.p);
}
