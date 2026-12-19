// @ts-check
// Where the CV page lives, where its PDF goes, and which browser prints it: Google Chrome, or Chromium,
// Microsoft Edge or Brave. integrations/cv-pdf.mjs prints with it; src/pages/cv.astro asks it whether
// there will be a PDF to link to. Another browser: set CHROME_PATH to its program file. CV_PDF=off
// builds the site without the PDF.
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/** The CV page. */
export const CV_PAGE = "/cv/";
/** Its PDF, printed from the page. */
export const CV_PDF = "/cv/julija-martinkute-cv.pdf";

/** @param {string} app @param {string} program */
const mac = (app, program) => [`/Applications/${app}.app/Contents/MacOS/${program}`, join(homedir(), `Applications/${app}.app/Contents/MacOS/${program}`)];
/** @param {string} path */
const windows = (path) => [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].flatMap((dir) => (dir ? [join(dir, path)] : []));

/** @type {Record<string, string[]>} */
const PLACES = {
  darwin: [...mac("Google Chrome", "Google Chrome"), ...mac("Chromium", "Chromium"), ...mac("Microsoft Edge", "Microsoft Edge"), ...mac("Brave Browser", "Brave Browser")],
  linux: [
    "/opt/google/chrome/chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/snap/bin/chromium",
    "/usr/bin/microsoft-edge",
    "/usr/bin/brave-browser",
  ],
  win32: [...windows("Google\\Chrome\\Application\\chrome.exe"), ...windows("Microsoft\\Edge\\Application\\msedge.exe"), ...windows("BraveSoftware\\Brave-Browser\\Application\\brave.exe")],
};

/** The browser that prints the CV, or undefined if there is none (or CV_PDF=off). */
export function findBrowser() {
  if (process.env.CV_PDF === "off") return undefined;
  const own = process.env.CHROME_PATH;
  if (own) return existsSync(own) ? own : undefined;
  return (PLACES[process.platform] ?? []).find((path) => existsSync(path));
}
