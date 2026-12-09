/**
 * HANDOFF.md §6 verification: shoot both pages with reduced motion
 * forced on, at desktop and phone, and report the facts that §6 asks
 * for — that nothing scrubs, that the films are not fetched, that the
 * captions are stacked plain text, that Lenis never starts and that the
 * map is static.
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const BASE = process.env.BASE ?? "http://localhost:3007";
const OUT = fileURLToPath(new URL("../screenshots/reduced-motion/", import.meta.url));
mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  ["desktop", 1440, 900],
  ["phone", 390, 844],
];

const browser = await chromium.launch({ channel: "chrome" });
const report = [];

for (const [vp, width, height] of VIEWPORTS) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });

  for (const [name, path] of [["home", "/"], ["about", "/about"]]) {
    const page = await ctx.newPage();
    const errors = [];
    const media = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("request", (r) => {
      if (/\.mp4$/.test(r.url())) media.push(r.url());
    });

    await page.goto(BASE + path, { waitUntil: "load", timeout: 60000 });
    await page.waitForTimeout(2500);

    const facts = await page.evaluate(() => {
      const h = document.documentElement;
      const caps = [...document.querySelectorAll(".mv__cap, .cap")];
      const opac = caps.map((c) => Number(getComputedStyle(c).opacity));
      const pos = [...new Set(caps.map((c) => getComputedStyle(c).position))];
      const film = document.querySelector("#film, .mv");
      const vids = [...document.querySelectorAll("video")].map((v) => ({
        preload: v.preload,
        src: v.getAttribute("src"),
        t: v.currentTime,
      }));
      return {
        html: h.className,
        pinmode: h.classList.contains("pinmode"),
        reducedClass: h.classList.contains("reduced-motion"),
        lenis: h.classList.contains("lenis"),
        filmHeight: film ? Math.round(film.getBoundingClientRect().height) : null,
        docHeight: document.body.scrollHeight,
        caps: caps.length,
        capsLit: opac.filter((o) => o > 0.99).length,
        capPositions: pos,
        videos: vids,
        canvases: [...document.querySelectorAll("canvas")].length,
      };
    });

    /* The map must not move: two draws a second apart must match. */
    let mapStatic = null;
    if (await page.locator("canvas.wf__canvas").count()) {
      const grab = () =>
        page.locator("canvas.wf__canvas").screenshot().then((b) => b.toString("base64"));
      const a = await grab();
      await page.waitForTimeout(900);
      mapStatic = a === (await grab());
    }

    await page.screenshot({
      path: `${OUT}${vp}--${name}-top.png`,
      fullPage: false,
    });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.3));
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${OUT}${vp}--${name}-mid.png` });

    report.push({ vp, name, ...facts, mapStatic, mp4Requests: media, errors });
    await page.close();
  }
  await ctx.close();
}

await browser.close();
console.log(JSON.stringify(report, null, 2));
