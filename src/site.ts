/** Site-wide settings, shared by every page. */
export const SITE = {
  url: "https://julijamartinkute.com",
  name: "Julija Martinkutė",
  role: "Senior Product Manager & Product Designer",
  /** Every "Email me" button writes to this address, and the footer shows it. The CV has its own copy (src/content/cv.md). */
  email: "julija.mart93@gmail.com",
  linkedin: "https://www.linkedin.com/in/julija-m-26228172/",
  /** What she's open to, in the band that closes most pages (ContactBand.astro). */
  availability: "I’m open to full-time product roles and selected freelance projects.",
  invitation: "Tell me what your team is working on.",
};

/** Where every "Email me" goes: the same address, with no subject filled in. */
export const EMAIL_LINK = `mailto:${SITE.email}`;

/** Browser-tab titles: "About — Julija Martinkutė", or the name and role on the home page. */
export const pageTitle = (page?: string) => (page ? `${page} — ${SITE.name}` : `${SITE.name} — ${SITE.role}`);

/*
 * Colour roles. Every page uses only these, so nothing on the site is a one-off colour:
 *  wine (primary)        actions, links, numbers, icons
 *  primary-soft          the page you're on in the menu, and labels (with wine text)
 *  butter (secondary)    the highlighter, one word per page, and "Email me" on the dark band
 *  white / warm white    alternating section bands, cards
 *  dark wine             only the contact band at the end of a page
 */

/** A small highlight badge (butter), for drafts on your own computer. */
export const BADGE = "inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground";

/** Buttons, so every page uses the same three. */
const BTN =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold transition duration-200 hover:-translate-y-0.5 active:translate-y-0";
export const BUTTON = {
  primary: `${BTN} bg-primary text-primary-foreground shadow-[0_12px_24px_-12px_var(--primary)] hover:bg-primary-hover`,
  secondary: `${BTN} bg-secondary text-secondary-foreground shadow-[0_12px_24px_-14px_oklch(55%_0.12_92)] hover:brightness-105`,
  plain: `${BTN} border border-line bg-card text-foreground shadow-soft hover:border-foreground/25`,
};

/** A link in the text, or the quieter of two actions next to a button. */
export const LINK = "font-semibold text-primary underline decoration-2 underline-offset-4 hover:text-primary-hover";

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
