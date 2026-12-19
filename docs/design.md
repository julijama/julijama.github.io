# Design system

- **Colours.** Wine (`primary`, the colour of the dachshund's pullover) for actions, links, active
  states and icons; `primary-soft` behind icon tiles and tags; butter (`secondary`) only for the
  highlighter and small badges; warm white and white for alternating bands and cards; dark wine (`dark`)
  only for the "let's talk" band. Every text pairing passes WCAG AA. The tokens are at the top of
  `src/styles/global.css`; the shared class strings (`CARD`, `CHIP`, `TAG`, `BADGE`, `ICON_TILE`,
  `BUTTON`) are in `src/site.ts`, so no page invents its own colours.
- **Type.** Bricolage Grotesque for headings and the logo, DM Sans for reading (variable fonts with
  optical sizes). `eyebrow` → `heading-1` (one per page) → `heading-2` (sections) → `heading-3` (cards),
  with `lead` under a heading and `copy` for body text; `marker` is the butter highlighter.
- **Layout.** Every page opens the same way (pill, headline, lead, buttons, a picture on a `stage`),
  then sections through `src/components/Section.astro`, then the dark "let's talk" band.
- **Pictures.** The clay dachshund (on all four paws, at a real dachshund's size next to Julija),
  Julija (one drawing for every picture of her), her project screens in the site's own device frames
  (drawn in CSS), small product UIs built in HTML, and one line-icon set (`src/components/Icon.astro`).
  Animations are the `.ui-*` and `.dog-*` rules in `global.css`, and they rest for reduced motion.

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
