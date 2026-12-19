# Deploying

`.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages on every push to `main`,
the CV's PDF included. The repository settings: **Settings → Pages → Source: GitHub Actions**, and
**Custom domain: julijamartinkute.com** with **Enforce HTTPS** ticked. The blog editor saves into this
repository, so new posts go live the same way.

## The old site's addresses

Until 19 December 2026 julijamartinkute.com was a Hugo site. Its addresses lead on to the new pages:

- the case studies under `/designs/` and `/contact/`: `redirects` in `astro.config.mjs`
- the old CV, `/cv_julija_martinkute.pdf`: the build writes the current CV there too
- the service worker the old site installed in visitors' browsers: `public/service-worker.js` removes it

## Other hosts

`dist/` is a plain static site, so Netlify or Cloudflare Pages work too (build command `npm run build`,
publish directory `dist`). Their build machines don't have Chrome, though: there the CV page offers
**Save as PDF** instead of the download (see [The CV](cv.md)).
