# Where to change what

| To change…                         | Edit                                                        |
| ---------------------------------- | ----------------------------------------------------------- |
| Text of a page                     | the arrays at the top of `src/pages/index.astro` and `about.astro`; the case studies in `src/data/work.ts` |
| Page titles (browser tab)          | `pageTitle()` in `src/site.ts`, called by each page          |
| Contact email, LinkedIn            | `src/site.ts`                                               |
| Header ("Work with me"), footer, the "let's talk" band | `src/components/Header.astro`, `Footer.astro`, `CtaBand.astro` |
| Home hero and its "Try, stay or leave?" switch | `src/components/home/ServiceHero.astro`           |
| Services, "Show more", "Add your own" | `services` in `src/pages/index.astro`; behaviour in `src/components/home/Services.astro` |
| "Pick your problem"                | `situations` in `src/pages/index.astro`; behaviour and the dog in `src/components/home/ProblemPicker.astro` |
| Ways to work, "How a project goes" | `ways` and `process` in `src/pages/index.astro`; the switch is `src/components/home/Process.astro` |
| Questions and the searching dog    | `faqs` in `src/pages/index.astro`; the dog is `src/components/home/FaqDog.astro` |
| About hero (Julija at her desk)    | `src/components/about/HeroStage.astro`                      |
| Julija's pictures                  | `src/components/JulijaFigure.astro` (one drawing for all of them; `about/Avatar.astro` is the round crop) |
| The dachshund's tour               | `stops` in `src/pages/about.astro`; the cards are `about/TourIntro.astro`, the floating guide `about/TourGuide.astro` |
| Case studies                       | `projects` in `src/data/work.ts`; the gallery is `src/pages/work/index.astro`, a case study `src/pages/work/[id].astro`, their parts `src/components/work/`, the images `src/assets/work/` |
| The dachshund                      | `src/components/Dachshund.astro` (picks the pose), `DogNote.astro` (with a speech bubble); the images are made by `scripts/dachshund/` |
| The CV                             | `src/content/cv.md`, or the editor at `/admin/` → CV; see [The CV](cv.md) |
| The CV page and its PDF            | `src/pages/cv.astro` (layout and print styles), `src/components/cv/`, `src/lib/cv.ts`; the PDF: `integrations/cv-pdf.mjs` |
| Blog posts                         | `src/content/blog/<post>/index.md`, or the editor at `/admin/`; see [The blog](blog.md) |
| The blog page, topics, search      | `src/components/blog/BlogIndex.astro`, the cards `blog/PostCard.astro` |
| A post's page                      | `src/pages/blog/[id].astro`, with `blog/ShareButtons.astro` and `blog/Comments.astro`; text styles are `.post-body` in `global.css` |
| Comments (Disqus)                  | `COMMENTS` in `src/site.ts`; see [Comments](comments.md)    |
| Link-preview pictures of posts     | `src/lib/og.ts` (drawn at build time; fonts in `src/assets/fonts/og/`) |
| The editor                         | `public/admin/config.yml` (Sveltia CMS)                     |
| Feed, site map                     | `src/pages/blog/rss.xml.ts`, `src/pages/sitemap.xml.ts`, `public/robots.txt` |
| Old addresses that lead to new ones | `redirects` in `astro.config.mjs`; see [Deploying](deploying.md) |
| Colours, fonts, shadows, animations | `src/styles/global.css`; see [Design system](design.md)    |
| Favicon, link-preview image        | `public/favicon.svg` (the `.ico` and `apple-touch-icon.png` are made from it), `public/og-image.png` |

## JavaScript

The pages are plain HTML. A little JavaScript runs the interactive parts: the home page's switches,
service list, problem picker and FAQ dog; the About tour; the case studies' bar, screen tours,
before/after sliders and picture viewer; and the blog's search, topics, sharing, table of contents and
comments. Without it, everything still reads: every answer shows, screen tours scroll sideways, pictures
open as links and every post is listed.
