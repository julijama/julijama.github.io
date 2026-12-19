// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import cvPdf from "./integrations/cv-pdf.mjs";

export default defineConfig({
  site: "https://julijamartinkute.com",
  // prints the CV page to its PDF (see integrations/cv-pdf.mjs)
  integrations: [cvPdf()],
  // The old site's pages (until December 2026) send visitors on to their new places, so old links and
  // search results keep working.
  redirects: {
    "/designs": "/work/",
    "/designs/eloop-improvements": "/work/eloop/",
    "/designs/knowledge-exchange-platform": "/work/swapy/",
    "/designs/safeguard-analytics": "/work/", // was /work/votura/, switched off for now
    "/designs/eshop-experience": "/work/eshop/",
    "/designs/rd-camera": "/work/camera/",
    "/contact": "/#contact",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
