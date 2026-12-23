// The blog's posts: one folder per post in src/content/blog/, holding index.md and its pictures
// (src/content/blog/my-first-post/index.md is published at /blog/my-first-post/). The editor at
// /admin/ writes exactly this shape; see public/admin/config.yml and docs/blog.md.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// The editor may write an empty value for an optional field it was given no answer for.
const blank = (v: unknown) => (v === "" || v === null ? undefined : v);

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        /** One or two sentences: shown on the cards, in search results and in link previews. */
        description: z.string().min(1),
        /** An optional short story to open with on the home page and the Blog page (without it, the description). */
        teaser: z.preprocess(blank, z.string().optional()),
        /** An optional case study to link to after the post, by its id in src/data/work.ts, such as "camera". */
        related: z.preprocess(blank, z.string().optional()),
        /** The day it was published (the posts are listed newest first). */
        date: z.coerce.date(),
        /** The day it last changed in a way readers should know about. */
        updated: z.preprocess(blank, z.coerce.date().optional()),
        /** Topics, such as "Product management"; each gets a page at /blog/topic/<topic>/. */
        tags: z.preprocess(blank, z.array(z.string().min(1)).default([])),
        /** An optional picture at the top of the post and on its card (in the post's folder). */
        cover: z.preprocess(blank, image().optional()),
        /** What the cover picture shows, for people who can't see it. Needed when there's a cover. */
        coverAlt: z.preprocess(blank, z.string().optional()),
        /** A draft shows only on your own computer (npm run dev), never on the live site. */
        draft: z.preprocess(blank, z.boolean().default(false)),
      })
      .refine((post) => !post.cover || post.coverAlt, {
        message: "Describe the cover picture in coverAlt (what it shows, in a sentence).",
        path: ["coverAlt"],
      }),
});

// Julija's CV: one file, src/content/cv.md, shown at /cv/ and printed to its PDF. The fields at the top are
// the CV's header; the text below them is the CV itself (how it's laid out: docs/cv.md).
const cv = defineCollection({
  loader: glob({ pattern: "cv.md", base: "./src/content" }),
  schema: z.object({
    name: z.string().min(1),
    /** The line under the name: the role you are, or are applying for. */
    headline: z.string().min(1),
    /** A line of keywords under the headline, separated by " · ". */
    focus: z.preprocess(blank, z.string().optional()),
    location: z.preprocess(blank, z.string().optional()),
    email: z.preprocess(blank, z.string().optional()),
    /** Public: everything in the CV is on the website. */
    phone: z.preprocess(blank, z.string().optional()),
    website: z.preprocess(blank, z.string().optional()),
    linkedin: z.preprocess(blank, z.string().optional()),
    /** Her round portrait at the top (the same drawing as everywhere on the site). */
    portrait: z.preprocess(blank, z.boolean().default(true)),
    /** The sections (## headings) that go in the narrow side column. */
    side: z.preprocess(blank, z.array(z.string().min(1)).default([])),
  }),
});

export const collections = { blog, cv };
