# The CV

`src/content/cv.md` is the CV: the page at `/cv/` and its PDF are both made from it. Edit it in any text
editor, or in the editor at `/admin/` → **CV**. Everything in it is public, so it has no phone number.

The fields at the top are the header: name, headline (the role you're after), a line of keywords, city,
email, website, LinkedIn, whether the portrait shows, and which sections go in the side column (`side`).
Below them is the CV itself, in Markdown:

```md
## Experience

### Senior Product Manager
backbone.one · Vienna, Austria · Jun 2024 – Present

Startup building fintech and renewable energy products for the Internet of Energy.

- Own the product roadmap and backlog for fintech and energy products, …
```

- `##` starts a section; `###` starts a job, degree, certificate or group of skills.
- The line right under `###` says who, where and when, split by ` · ` (the part with a year or "Present"
  goes on the right). Leave out what doesn't apply.
- Then, optionally, a sentence about the company, and the bullet points. In the side column, bullets
  show as tags.
- To add a job, copy a whole job (from `###` to its last bullet), put it in place (newest first) and
  change the words.

**Keep it short.** A profile of at most 45 words; up to three bullets a job (what you owned, a decision, a
result or something you delivered); earlier roles in a sentence each. Use a figure only if you can say how it
was measured, and over what time.

Every job has an address of its own, made from the company's name (`/cv/#signd-identity-gmbh`). Home links
to one of them, so renaming that company means changing `selected.product.company` in `src/data/work.ts` too.

## The PDF

**Download PDF** saves `Julija_Martinkute_CV.pdf`: Chrome prints the page onto A4, with the name and page
number at the foot of each page. `npm run build` prints it into `dist/` (GitHub's build machines have
Chrome); in `npm run dev` the button prints your latest changes on the spot. Chromium, Edge and Brave
work too (`CHROME_PATH` picks another browser). With none of them, the page offers **Save as PDF** (the
browser's print dialog) instead. The fonts are embedded as real text, so recruiters' software (ATS) can
read every word. Keep it to two pages: the foot of each page says `1 / 2`.
