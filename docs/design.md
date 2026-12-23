# Design system

- **Colours.** Wine (`primary`, the colour of the dachshund's pullover) for actions, links and icons;
  `primary-soft` for the current page in the menu and for labels; butter (`secondary`) for the highlighter
  (one phrase a page) and **Email me** on the dark band; warm white and white for alternating bands; dark
  wine (`dark`) only for the contact band. Every text pairing passes WCAG AA. The tokens are at the top of
  `src/styles/global.css`; the shared class strings (`BUTTON`, `LINK`, `BADGE`) are in `src/site.ts`, so no
  page invents its own colours.
- **Type.** Bricolage Grotesque for headings and the logo, DM Sans for reading (variable fonts with
  optical sizes). `heading-1` (one per page) → `heading-2` (sections) → `heading-3`, with `lead` under a
  heading and `copy` for body text; `marker` is the butter highlighter. No small label above a heading.
- **Layout.** The line between two sections is the ground: Julija and her dachshund stand on it. One filled
  button per section; the quieter action beside it is a `LINK`.
- **Pictures.** The clay dachshund (on all four paws, at a real dachshund's size next to Julija),
  Julija (one drawing for every picture of her), her project screens in the site's own device frames
  (drawn in CSS) or as close-ups of the part that matters (`work/Closeup.astro`), and one line-icon set
  (`src/components/Icon.astro`).
- **Motion.** The dachshund wags for under five seconds, then rests; nothing moves for ever, and nothing
  moves at all for people who ask for less motion.
- **Accessibility** (WCAG 2.2 AA). A visible focus on every link and button, a way past the header
  ("Skip to content"), Escape closes the menu and enlarged pictures and returns to where you were, and the
  before/after comparisons work without dragging. A picture that shows a decision is described in words;
  a decorative one has an empty `alt`.

## The dachshund

A clay render (`design/originals/juma-dachshund.png`). The scripts in `scripts/dachshund/` dress him in a
burgundy pullover, lengthen his ears and cut him out; `scripts/dachshund/pose/` builds his poses
(standing with a wagging tail, jumping, worried, sitting, and the detective with a magnifying glass). Running
them rebuilds every dog picture byte for byte; see `scripts/dachshund/README.md`. The PNG masters are in
`design/dachshund/poses/`.

## Case-study pictures

Every picture on the Work pages is Julija's own, from the case studies on her earlier site.
`scripts/work/import_masters.py` turns them into the masters in `src/assets/work/<project>/` (WebP, at
most 2400 px on a side), and `scripts/work/extract_screens.py` cuts the Swapy and e-shop screens out of
her phone mockups. Astro makes every size the pages need at build time. To add a picture, put its master
there and add it to the project in `src/data/work.ts` with a description (`alt`) and a caption.

## The link-preview picture

`public/og-image.png` is the top of the home page at 1200 × 630. After changing the headline, the role or
the drawing, run `node scripts/og-image.mjs` with `npm run dev` running. Each blog post gets its own at
build time.
