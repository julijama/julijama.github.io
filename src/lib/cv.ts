// Julija's CV (src/content/cv.md), read into sections for the CV page (src/pages/cv.astro). The rules are
// the ones at the top of cv.md: "##" starts a section, "###" an entry (a job, a degree, a certificate, a
// group of skills), the line right under "###" says who · where · when, and bullets are bullets (tags in
// the side column). Anything else Markdown can do is shown as it is.
import { getEntry, type CollectionEntry } from "astro:content";
import { Marked, type Tokens } from "marked";

const md = new Marked({ gfm: true, async: false });
const inline = (text: string) => md.parseInline(text.trim()) as string;
const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
const plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|#39);/g, (e) => ENTITIES[e] ?? e).trim();
const slug = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "section";

/** Text, a list, or anything else Markdown makes (a table, a quote), as HTML. */
export type CvBlock = { kind: "text"; html: string } | { kind: "list"; items: string[] } | { kind: "html"; html: string };

/** A job, degree, certificate or group of skills: its title, the who · where · when line, then the rest. */
export interface CvEntry {
  /** its address on the page: /cv/#signd-identity-gmbh (the company or school, or its title without one) */
  id: string;
  title: string;
  org?: string;
  place?: string;
  dates?: string;
  blocks: CvBlock[];
}

export interface CvSection {
  id: string;
  title: string;
  /** what comes before its first entry (the profile's paragraph, the languages) */
  blocks: CvBlock[];
  entries: CvEntry[];
}

// The who · where · when line: parts split by " · " (or " | "); the part with a year in it (or "Present")
// is the dates, the first other part says who (the company, school or issuer), the rest where.
const SEPARATOR = /\s+[·|]\s+/;
const DATES = /\b(?:19|20)\d{2}\b|\b(?:present|today|now|ongoing)\b/i;
const isDetails = (line: string) => line.length <= 160 && (SEPARATOR.test(line) || DATES.test(line));

function details(line: string): Pick<CvEntry, "org" | "place" | "dates"> {
  const parts = line
    .split(SEPARATOR)
    .map((part) => part.trim())
    .filter(Boolean);
  const at = parts.findLastIndex((part) => DATES.test(part));
  const dates = at >= 0 ? parts.splice(at, 1)[0] : undefined;
  const [org, ...place] = parts;
  return {
    org: org ? inline(org) : undefined,
    place: place.length ? inline(place.join(" · ")) : undefined,
    dates: dates ? inline(dates) : undefined,
  };
}

export function parseCv(body: string): CvSection[] {
  const sections: CvSection[] = [];
  const ids = new Set<string>();
  let section: CvSection | undefined;
  let entry: CvEntry | undefined;
  let fresh = false; // just after an entry's title: the next line may be its who · where · when

  // "experience"; a second one of the same name is "experience-2"
  const unique = (text: string) => {
    let id = slug(text);
    for (let n = 2; ids.has(id); n++) id = `${slug(text)}-${n}`;
    ids.add(id);
    return id;
  };
  const open = (title: string) => {
    section = { id: unique(title), title, blocks: [], entries: [] };
    sections.push(section);
    entry = undefined;
    return section;
  };
  const add = (block: CvBlock) => (entry ?? section ?? open("")).blocks.push(block);

  for (const token of md.lexer(body)) {
    // blank lines and <!-- notes --> show nothing, and don't end an entry's heading
    if (token.type === "space" || token.type === "html") continue;
    if (token.type === "heading" && token.depth <= 2) {
      open(plain(inline(token.text)));
      fresh = false;
      continue;
    }
    if (token.type === "heading") {
      entry = { id: "", title: inline(token.text), blocks: [] };
      (section ?? open("")).entries.push(entry);
      fresh = true;
      continue;
    }
    if (token.type === "paragraph") {
      const [first = "", ...rest] = token.text.trim().split("\n");
      if (entry && fresh && isDetails(first.trim())) {
        Object.assign(entry, details(first));
        if (rest.length) add({ kind: "text", html: inline(rest.join("\n")) });
      } else add({ kind: "text", html: inline(token.text) });
    } else if (token.type === "list") {
      add({ kind: "list", items: (token as Tokens.List).items.map((item) => inline(item.text)) });
    } else if (token.type !== "hr") {
      add({ kind: "html", html: md.parser([token]) as string });
    }
    fresh = false;
  }
  for (const s of sections) for (const e of s.entries) e.id = unique(plain(e.org ?? e.title));
  return sections;
}

export type CvData = CollectionEntry<"cv">["data"];

/** The CV: its header fields, and its sections, split into the main and the side column. */
export async function getCv() {
  const entry = await getEntry("cv", "cv");
  if (!entry) throw new Error("The CV is missing: it lives in src/content/cv.md.");
  const sections = parseCv(entry.body ?? "");
  const sideNames = entry.data.side.map((name) => name.trim().toLowerCase());
  const inSide = (s: CvSection) => sideNames.includes(s.title.toLowerCase());
  for (const name of sideNames) {
    if (!sections.some((s) => s.title.toLowerCase() === name)) console.warn(`[cv] "side" lists "${name}", but the CV has no section with that heading.`);
  }
  return { data: entry.data, main: sections.filter((s) => !inSide(s)), side: sections.filter(inSide) };
}

/** One entry of the CV by its company or school, such as "SignD": for links from other pages. */
export async function cvEntry(org: string): Promise<CvEntry & { href: string }> {
  const { main } = await getCv();
  const entry = main.flatMap((s) => s.entries).find((e) => plain(e.org ?? "").startsWith(org));
  if (!entry) throw new Error(`The CV (src/content/cv.md) has no entry for ${org}, but another page links to it.`);
  return { ...entry, href: `/cv/#${entry.id}` };
}

const href = (address: string) => (/^[a-z][a-z\d+.-]*:/i.test(address) ? address : `https://${address}`);
const bare = (address: string) =>
  address
    .replace(/^[a-z][a-z\d+.-]*:\/\//i, "")
    .replace(/^www\./, "")
    .replace(/\/$/, "");

/** The contact line under the name, in this order. */
export function contacts(cv: CvData) {
  return [
    cv.location ? { icon: "pin" as const, text: cv.location } : undefined,
    cv.email ? { icon: "mail" as const, text: cv.email, href: `mailto:${cv.email}` } : undefined,
    cv.phone ? { icon: "phone" as const, text: cv.phone, href: `tel:${cv.phone.replace(/[^\d+]/g, "")}` } : undefined,
    cv.website ? { icon: "globe" as const, text: bare(cv.website), href: href(cv.website) } : undefined,
    cv.linkedin ? { icon: "linkedin" as const, text: bare(cv.linkedin), href: href(cv.linkedin) } : undefined,
  ].filter((c) => c !== undefined);
}

/** The PDF's file name when it's downloaded: "Julija_Martinkute_CV.pdf". */
export const pdfName = (name: string) =>
  `${name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z\d]+/g, "_")
    .replace(/^_+|_+$/g, "")}_CV.pdf`;
