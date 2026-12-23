# The blog

## Writing a post

**In the editor:** open `julijamartinkute.com/admin/`, choose **Sign In Using Access Token** and paste a
GitHub token (GitHub → Settings → Developer settings → Fine-grained tokens, for this repository only,
with **Contents: Read and write**; the browser remembers it). Then **Blog posts → New**. New posts start as
drafts; turning **Draft** off and saving commits the post, and it's live a minute or two later. The editor
is [Sveltia CMS](https://sveltiacms.app); its settings, `public/admin/config.yml`, must match the fields
in `src/content.config.ts`.

To try the editor on your own computer: run `npm run dev`, open <http://localhost:4321/admin/index.html>
in Chrome or Edge, choose **Work with Local Repository** and pick the project folder.

**By hand:** make a folder in `src/content/blog/` (its name is the post's address: lower case, with
dashes) with an `index.md` in it and the post's pictures beside it:

```md
---
title: What a week of user interviews taught me
description: One or two sentences for the top of the post, search results and link previews.
date: 2026-12-16
teaser: An optional short story that makes people want to read on.
related: camera
tags:
  - Research
  - Product management
cover: cover.jpg
coverAlt: What the cover picture shows, in a sentence.
draft: true
---

The post, in Markdown. ![What this picture shows](screen.png)
```

- `teaser` shows instead of the description on Home and at the top of the Blog, while the post is the newest.
- `related` links a case study at the end of the post, by its id (`eloop`, `swapy`, `eshop` or `camera`).
- `updated: 2027-01-10` marks a later change.

The build checks every post and says what's missing.

## Drafts

`draft: true` posts show only while you work on the site (`npm run dev`), never on the live site. With
no published post, the menu has no Blog link and `/blog/` says the first posts are on their way.
`BLOG_DRAFTS=1 npm run build` builds with the drafts, for checking; never deploy that build.

Three example drafts that explain the blog ("How to write a post", "How readers find your posts",
"Sharing and comments") are switched off in `src/content/blog-examples/`, which the site doesn't read.
Move a folder back into `src/content/blog/` to see it again.

## Topics, search and pictures

- **Topics** are the `tags`: each has a page at `/blog/topic/<topic>/`. Their buttons show on the blog page
  once they sort the posts into different groups; with one post, picking a topic would change nothing.
- **Search** looks through the titles, summaries, topics and full text of every post, ignoring capitals
  and accents. The search box shows from the second post on. The search and the topic are in the address
  (`/blog/topic/research/?q=interviews`), so a search can be shared; Escape clears it.
- **Pictures** are made the right size for every screen. A cover is cut to 16:9 on the post and 16:10 on
  its card; a post without one gets a drawn card.

## Sharing, feed and site map

Every post has share links (LinkedIn, X, Facebook, Bluesky, Threads, WhatsApp, email) and Copy link.
They're plain links, so nothing from those sites loads until someone clicks. Its link-preview picture,
`/blog/<post>/og.png`, is drawn at build time by `src/lib/og.ts`. `/blog/rss.xml` is the RSS feed,
`/sitemap.xml` lists every page, and `/robots.txt` points to it.

**Citations.** End a post with a heading called "References" and a numbered list of sources, and every
citation in the text, such as `[5]` or `[3, 4]`, links to its entry in that list. Write them as plain text;
the page adds the links (the script in `src/pages/blog/[id].astro`).

Comments: see [Comments](comments.md).
