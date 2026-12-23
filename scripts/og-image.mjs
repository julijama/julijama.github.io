// Makes public/og-image.png, the picture people see when they share the site's address (1200 × 630): the
// top of the home page, without its menu and buttons. Run it again after changing the headline, the role
// or Julija's drawing, with `npm run dev` running:  node scripts/og-image.mjs
// (Blog posts get theirs during the build: src/lib/og.ts.)
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { findBrowser } from "../integrations/browser.mjs";

const site = process.argv[2] ?? "http://localhost:4321";
const browser = await chromium.launch({ executablePath: findBrowser() });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
await page.goto(site, { waitUntil: "networkidle" });
await page.addStyleTag({
  content: `
    astro-dev-toolbar, header, footer, main > :not(:first-child), main .lead, main .lead + div { display: none !important }
    main > section { height: 630px; max-width: none !important; padding: 0 56px 0 72px !important; grid-template-columns: 1fr 372px !important; column-gap: 0 !important; border-bottom: 14px solid var(--primary) }
    main > section > div:first-child { align-self: center !important; padding: 0 !important }
    main > section > div:first-child > p:nth-of-type(1) { font-size: 46px !important }
    main > section > div:first-child > p:nth-of-type(2) { margin-top: 8px !important; font-size: 27px !important }
    #home-title { margin-top: 40px !important; font-size: 67px !important; white-space: nowrap }
    main > section > [role="img"] { height: 560px !important; margin: 0 0 0 auto !important }
  `,
});
await page.waitForTimeout(300);
const picture = await page.screenshot();
await browser.close();
await sharp(picture).png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL("../public/og-image.png", import.meta.url)));
console.log("public/og-image.png");
