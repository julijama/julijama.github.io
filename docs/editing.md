# Where to change what

| To change…                         | Edit                                                        |
| ---------------------------------- | ----------------------------------------------------------- |
| Name, role, email, LinkedIn, what she's open to | `SITE` in `src/site.ts` (the CV has its own copy of the contacts) |
| Text of Home and About             | `src/pages/index.astro`, `src/pages/about.astro`            |
| The two examples on Home           | `selected` in `src/data/work.ts`; the drawing beside SignD is `src/components/home/VerificationRoute.astro` |
| Header, footer, contact band       | `src/components/Header.astro`, `Footer.astro`, `ContactBand.astro` |
| Case studies                       | `projects` in `src/data/work.ts`; the gallery is `src/pages/work/index.astro`, a case study `src/pages/work/[id].astro`, their parts `src/components/work/`, the images `src/assets/work/` |
| Julija's pictures                  | `src/components/JulijaFigure.astro` (one drawing for all of them; `about/Avatar.astro` is the round crop) |
| The dachshund                      | `src/components/Dachshund.astro` (picks the pose); the images are made by `scripts/dachshund/` |
| The CV                             | `src/content/cv.md`, or the editor at `/admin/` → CV; see [The CV](cv.md) |
| The CV page and its PDF            | `src/pages/cv.astro` (layout and print styles), `src/components/cv/`, `src/lib/cv.ts`; the PDF: `integrations/cv-pdf.mjs` |
| Blog posts                         | `src/content/blog/<post>/index.md`, or the editor at `/admin/`; see [The blog](blog.md) |
| The blog page, topics, search      | `src/components/blog/BlogIndex.astro`; the newest post is `blog/LeadPost.astro`, the others `blog/PostCard.astro` |
| A post's page                      | `src/pages/blog/[id].astro`, with `blog/ShareButtons.astro` and `blog/Comments.astro`; text styles are `.post-body` in `global.css` |
| Comments (Disqus)                  | `COMMENTS` in `src/site.ts`; see [Comments](comments.md)    |
| Link-preview pictures              | the site's: `scripts/og-image.mjs` (run it after changing the headline); a post's: `src/lib/og.ts`, drawn at build time |
| The editor                         | `public/admin/config.yml` (Sveltia CMS)                     |
| Feed, site map                     | `src/pages/blog/rss.xml.ts`, `src/pages/sitemap.xml.ts`, `public/robots.txt` |
| Old addresses that lead to new ones | `redirects` in `astro.config.mjs`; see [Deploying](deploying.md) |
| Page titles (browser tab)          | `pageTitle()` in `src/site.ts`, called by each page          |
| Colours, fonts, shadows, animations | `src/styles/global.css`; see [Design system](design.md)    |
| Favicon                            | `public/favicon.svg` (the `.ico` and `apple-touch-icon.png` are made from it) |

## JavaScript

The pages are plain HTML. A little JavaScript runs the interactive parts: the footer's **Copy**, the case
studies' bar, screen tours, before/after comparisons and picture viewer, and the blog's search, topics,
sharing, table of contents and comments. Without it everything still reads: the menu opens, screen tours
scroll sideways, pictures open as links and every post is listed.
