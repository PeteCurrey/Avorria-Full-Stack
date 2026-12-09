/**
 * AVORRIA — acceptance screenshots (HANDOFF.md §7).
 *
 * Shoots the prototype and the Next build side by side at the same scroll
 * points and viewports, and reports any console error either page logs.
 *
 *   node scripts/compare.mjs
 *
 * Channel 'chrome' is required: Playwright's bundled Chromium has no H.264,
 * so both films would render blank and every pair would look broken.
 */

import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";

const PROTO = process.env.PROTO_URL || "http://localhost:3011";
const BUILD = process.env.BUILD_URL || "http://localhost:3007";
const OUT = "screenshots";

const VIEWPORTS = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "390x844", width: 390, height: 844 },
];

/** Scroll a progress point through a pinned/tall section. */
const atProgress = (sel, p) => ({ kind: "progress", sel, p });
/** Scroll a section to the top of the viewport. */
const atSection = (sel, offset = 0) => ({ kind: "section", sel, offset });

const HOME_SHOTS = [
  ["movement-p000", atProgress("#movement", 0)],
  ["movement-p035", atProgress("#movement", 0.35)],
  ["movement-p065", atProgress("#movement", 0.65)],
  ["movement-p095", atProgress("#movement", 0.95)],
  ["movement-p100", atProgress("#movement", 1)],
  ["hero", atSection("#top")],
  ["cap", atSection("#cap", 0.5)],
  ["handoff", atSection("#handoff", 0.5)],
  ["work", atSection("#work")],
];

const ABOUT_SHOTS = [
  ["film-p025", atProgress("#film", 0.25)],
  ["film-p075", atProgress("#film", 0.75)],
];

async function apply(page, shot) {
  await page.evaluate(
    ({ kind, sel, p, offset }) => {
      const el = document.querySelector(sel);
      if (!el) throw new Error(`missing ${sel}`);
      const top = el.getBoundingClientRect().top + window.scrollY;
      if (kind === "progress") {
        const span = el.offsetHeight - window.innerHeight;
        window.scrollTo(0, Math.round(top + span * p));
      } else {
        window.scrollTo(0, Math.round(top + window.innerHeight * offset));
      }
    },
    shot,
  );
  /* Scrubbed video lerps at 0.12–0.14 per frame; give it time to land. */
  await page.waitForTimeout(2600);
}

async function shootPage(browser, label, base, path, shots, viewport, errors) {
  const ctx = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 2,
  });
  const page = await ctx.newPage();
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`${label} ${path}: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`${label} ${path}: ${e.message}`));

  await page.goto(base + path, { waitUntil: "load" });
  /* Both pages run a 1.7–3.5 s entrance before anything settles. */
  await page.waitForTimeout(7000);

  for (const [name, shot] of shots) {
    await apply(page, shot);
    await page.screenshot({
      path: `${OUT}/${viewport.name}/${name}--${label}.png`,
    });
    process.stdout.write(`  ${viewport.name} ${name} ${label}\n`);
  }
  await ctx.close();
}

const errors = [];
const browser = await chromium.launch({ channel: "chrome" });

for (const v of VIEWPORTS) {
  await mkdir(`${OUT}/${v.name}`, { recursive: true });
  await shootPage(browser, "proto", PROTO, "/index.html", HOME_SHOTS, v, errors);
  await shootPage(browser, "build", BUILD, "/", HOME_SHOTS, v, errors);
  await shootPage(browser, "proto", PROTO, "/about.html", ABOUT_SHOTS, v, errors);
  await shootPage(browser, "build", BUILD, "/about", ABOUT_SHOTS, v, errors);
}

await browser.close();
await writeFile(`${OUT}/console-errors.txt`, errors.join("\n") || "none\n");
console.log(errors.length ? `\nconsole errors:\n${errors.join("\n")}` : "\nno console errors");
