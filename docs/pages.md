# The pages

Every page has the same header (Home, Work, Blog, About, CV and **Email me**; behind a **Menu** button on
small screens) and footer (Julija's name and role, and her email address as text to read or copy). Home,
Work, the case studies and About end with the same contact band.

- **Home** (`/`): four short sections. The introduction (name, role, headline, two sentences, **View my
  work** and **View CV**), two examples of her work (a product decision next to a design one), her latest
  article, and how to reach her.
- **Work** (`/work/`): the case studies as cards. Each opens on a page of its own (`/work/eloop/` and so
  on): a summary (problem, key decision, role, status, evidence), the decision up close, where it started,
  what she did, every screen and what she learned. **All work** goes back to the project's card.
- **Blog** (`/blog/`): her newest post first. Search appears with the second post, and topics once they
  sort the posts into different groups. See [The blog](blog.md).
- **About** (`/about/`): why she designs, one line for each of four roles, and life outside work. Dates,
  education, certificates and tools are in the CV only.
- **CV** (`/cv/`): her CV as a sheet of paper in the site's look, with **Download PDF**. See [The CV](cv.md).

## Limits worth keeping

| Page  | Limit                                                                                          |
| ----- | ---------------------------------------------------------------------------------------------- |
| Home  | 300 words with the menu and footer, and 3 screens at 1363 × 936; an introduction of 40 words; 45 words an example |
| About | 400 words with the menu and footer                                                             |
| CV    | a profile of 45 words; up to three bullets a job; two pages                                    |

So on Home, something new replaces something else. Links to sections the pages used to have (`/#services`,
`/#faq`, `/about/#tour` and others) still land on the section that replaced them.

## A product case study

The first example on Home is a role, not a case study, so it's labelled "Experience" and links to that job
in the CV. Once there is a product case study in `projects` (`src/data/work.ts`), put its id in
`selected.product.caseStudy` in the same file: the label becomes "Case study" and the link "Read the case
study". The count on the Work page and the previous and next links follow by themselves. The Work page
says "mobile design projects"; change those words in `src/pages/work/index.astro`.
