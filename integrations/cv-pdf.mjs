// @ts-check
/**
 * The CV's PDF. Chrome prints the CV page (/cv/, made from src/content/cv.md) into /cv/julija-martinkute-cv.pdf,
 * so the PDF always says what the page says and looks like it (the page's print styles lay it out on A4).
 *  - npm run build: once the site is built, Chrome prints the built page into dist/. Nothing is fetched
 *    from the internet while it prints.
 *  - npm run dev: "Download PDF" prints the page right then, with your latest changes.
 * No Chrome on the computer? Then the page offers "Save as PDF" (the browser's print dialog) instead, and
 * the build says so. Which browsers count, and how to pick another: integrations/browser.mjs.
 */
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { CV_PAGE, CV_PDF, findBrowser } from "./browser.mjs";

/** Where the old site (until December 2026) kept her CV. */
const OLD_CV_PDF = "/cv_julija_martinkute.pdf";

/**
 * @param {string} url the CV page
 * @param {string} executablePath the browser
 * @param {(route: import("playwright-core").Route) => unknown} [serve] decides about each of the page's requests
 */
async function print(url, executablePath, serve) {
  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({ executablePath });
  try {
    const page = await browser.newPage();
    if (serve) await page.route("**/*", serve);
    const response = await page.goto(url, { waitUntil: "load" });
    if (!response?.ok()) throw new Error(`${url} answered ${response?.status()}`);
    // every font the page declares, also the accented letters' cuts that only the page footer uses ("ė")
    await page.evaluate(async () => {
      await Promise.all([...document.fonts].map((font) => font.load().catch(() => undefined)));
      await document.fonts.ready;
    });
    return await page.pdf({ format: "A4", preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  } finally {
    await browser.close();
  }
}

/** @returns {import("astro").AstroIntegration} */
export default function cvPdf() {
  const browser = findBrowser();
  return {
    name: "cv-pdf",
    hooks: {
      "astro:server:setup": ({ server, logger }) => {
        server.middlewares.use(async (req, res, next) => {
          if (!browser || req.url?.split("?")[0] !== CV_PDF) return next();
          try {
            // Without the dev server's live reload: right after a change it would reload the page while it's
            // being printed. The page is loaded fresh each time, so the PDF has the change anyway.
            const pdf = await print(`http://${req.headers.host}${CV_PAGE}`, browser, (route) => (route.request().url().includes("/@vite/client") ? route.abort() : route.continue()));
            res.writeHead(200, { "Content-Type": "application/pdf", "Cache-Control": "no-store" });
            res.end(pdf);
          } catch (error) {
            logger.error(`Couldn't print the CV: ${error}`);
            next(error);
          }
        });
      },
      "astro:build:done": async ({ dir, logger }) => {
        if (!browser) {
          logger.warn(
            process.env.CV_PDF === "off"
              ? 'CV_PDF=off, so the CV has no PDF this time: its page offers "Save as PDF" instead.'
              : 'No Google Chrome (or Chromium, Edge, Brave) on this computer, so the CV has no PDF this time: its page offers "Save as PDF" instead. Another browser: set CHROME_PATH.',
          );
          return;
        }
        const root = fileURLToPath(dir);
        const origin = "http://cv.localhost";
        const pdf = await print(origin + CV_PAGE, browser, (route) => {
          const url = new URL(route.request().url());
          if (url.origin !== origin) return route.abort(); // only the built site, nothing from the internet
          let file = normalize(join(root, decodeURIComponent(url.pathname)));
          if (url.pathname.endsWith("/")) file = join(file, "index.html");
          if (!file.startsWith(root) || !existsSync(file)) return route.fulfill({ status: 404 });
          return route.fulfill({ path: file });
        });
        const out = join(root, CV_PDF);
        await mkdir(dirname(out), { recursive: true });
        await writeFile(out, pdf);
        // the old site's CV address too, so links to it get today's CV
        await writeFile(join(root, OLD_CV_PDF), pdf);
        logger.info(`CV printed to ${CV_PDF} and ${OLD_CV_PDF} (${Math.round(pdf.length / 1024)} kB)`);
      },
    },
  };
}
