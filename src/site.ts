/** Site-wide settings, shared by every page. */
export const SITE = {
  url: "https://julijamartinkute.com",
  name: "Julija Martinkutė",
  role: "Product Manager & Product Designer",
  /** Every "Work with me" / "Email me" button writes to this address. */
  email: "julija.mart93@gmail.com",
  linkedin: "https://www.linkedin.com/in/julija-m-26228172/",
};

/** Browser-tab titles: "About — Julija Martinkutė", or the name and role on the home page. */
export const pageTitle = (page?: string) => (page ? `${page} — ${SITE.name}` : `${SITE.name} — ${SITE.role}`);

/** A mailto link with a subject line, so Julija knows what the visitor clicked. */
export const mailto = (subject?: string) => `mailto:${SITE.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

/*
 * Colour roles. Every page uses only these, so nothing on the site is a one-off colour:
 *  wine (primary)        actions, links, active states, numbers, icons
 *  primary-soft          icon tiles and category tags (with wine text)
 *  butter (secondary)    the highlighter and small badges, sparingly
 *  white / warm white    alternating section bands, cards
 *  dark wine             only the "let's talk" band at the bottom of each page
 */

/** The one card look: white, hairline border, soft shadow, round corners. */
export const CARD = "rounded-3xl border border-line bg-card shadow-soft";

/** A neutral rounded label, for tools and skills. */
export const CHIP = "inline-flex items-center rounded-full bg-muted px-3 py-1 text-sm font-medium text-foreground";

/** A category label (wine on soft pink). */
export const TAG = "inline-flex items-center rounded-full bg-primary-soft px-3 py-1 text-xs font-bold tracking-[0.1em] text-primary uppercase";

/** A small highlight badge (butter). Use sparingly. */
export const BADGE = "inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground";

/** The square icon tile in front of card titles. */
export const ICON_TILE = "grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary";

/** Buttons, so every page uses the same three. */
const BTN =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold transition duration-200 hover:-translate-y-0.5 active:translate-y-0";
export const BUTTON = {
  primary: `${BTN} bg-primary text-primary-foreground shadow-[0_12px_24px_-12px_var(--primary)] hover:bg-primary-hover`,
  secondary: `${BTN} bg-secondary text-secondary-foreground shadow-[0_12px_24px_-14px_oklch(55%_0.12_92)] hover:brightness-105`,
  plain: `${BTN} border border-line bg-card text-foreground shadow-soft hover:border-foreground/25`,
};

/**
 * Comments under the blog posts, by Disqus (free plan: Disqus shows ads with the comments). Readers
 * comment with a Disqus, Google, Facebook, X, Microsoft or Apple account, or as guests if Julija allows
 * it (a guest's comment waits for her approval). To keep the blog free of trackers until a reader asks,
 * the comments load only after a click on "Show the comments" (remembered on that device). They run
 * only on the live site under published posts, never on drafts or on your computer (everything Disqus
 * creates is public). Until the shortname is filled in, a post offers "Reply by email" only. How to set
 * it up: docs/comments.md.
 */
export const COMMENTS = {
  /** the site's Disqus shortname (it's in the Disqus admin's address, <shortname>.disqus.com/admin/), e.g. "julijamartinkute" */
  disqusShortname: "julijamartinkute",
};
export const commentsReady = () => Boolean(COMMENTS.disqusShortname);
