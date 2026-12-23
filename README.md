# julijamartinkute.com

The website of Julija Martinkutė, product manager and product designer: [julijamartinkute.com](https://julijamartinkute.com).

A static site built with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com), published on GitHub Pages.

## What's on it

- **Ideas** (`/`): what she offers, with services to tick and send, a problem picker and questions people ask
- **About** (`/about/`): her story, with a short tour guided by her dachshund
- **CV** (`/cv/`): her CV in the site's design, with a PDF download, made from one Markdown file
- **Work** (`/work/`): four case studies, each on a page of its own
- **Blog** (`/blog/`): posts with search, topics, sharing, an RSS feed and comments, and an editor at `/admin/`

## Getting started

```sh
npm install        # once; needs Node 22.23.4 or newer
npm run dev        # live preview at http://localhost:4321
npm run build      # the static site in dist/, with the CV's PDF
npm run preview    # serve dist/ locally
```

Every push to `main` builds the site and publishes it: see [Deploying](docs/deploying.md).

## Project layout

```
src/pages/        the pages: home, about, cv, work, blog
src/components/   their parts
src/content/      the blog posts and the CV, in Markdown
src/data/         the case studies
src/styles/       colours, fonts and shared styles
integrations/     prints the CV page to PDF during the build
public/           files served as they are, and the blog editor (admin/)
scripts/          how the dachshund and the case-study pictures were made
design/           the picture masters
```

## Docs

- [Where to change what](docs/editing.md)
- [The pages](docs/pages.md)
- [Design system](docs/design.md): colours, type, layout and pictures
- [The blog](docs/blog.md): writing posts, drafts, topics, search and sharing
- [Comments](docs/comments.md): Disqus, and how it's set up
- [The CV](docs/cv.md): editing it, and its PDF
- [Deploying](docs/deploying.md): GitHub Pages, and the old site's addresses

## Credits

Fonts: [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) and [DM Sans](https://github.com/googlefonts/dm-fonts) (SIL Open Font License 1.1). Share-button logos: [Simple Icons](https://simpleicons.org) (CC0). The dachshund is a clay render posed by `scripts/dachshund/`; Julija's portrait, the product pictures and the icons are drawn for this site in HTML and SVG. Built with [satori](https://github.com/vercel/satori) (link previews), [marked](https://marked.js.org) and [Playwright](https://playwright.dev) (the CV), [Sveltia CMS](https://sveltiacms.app) (the editor) and [Disqus](https://disqus.com) (comments).

## License

The code is under the [MIT License](LICENSE). The content isn't: the texts, the CV, the blog posts, the case studies and their pictures, and the pictures of Julija and her dachshund are © Julija Martinkutė, all rights reserved. The fonts keep their own licence (SIL Open Font License 1.1).
