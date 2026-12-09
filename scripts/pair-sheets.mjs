/**
 * Builds one side-by-side sheet per screenshot pair (prototype left,
 * build right) so the §7 comparison can be read at a glance.
 *
 *   node scripts/pair-sheets.mjs
 */
import { chromium } from "playwright";
import { readdir, mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

/* Inlined as data URLs: a page served from about:blank cannot load file://. */
const dataUrl = async (p) =>
  `data:image/png;base64,${(await readFile(p)).toString("base64")}`;

const OUT = "screenshots";
const browser = await chromium.launch({ channel: "chrome" });

for (const vp of await readdir(OUT, { withFileTypes: true })) {
  if (!vp.isDirectory()) continue;
  const dir = `${OUT}/${vp.name}`;
  const files = (await readdir(dir)).filter((f) => f.endsWith("--proto.png"));
  await mkdir(`${OUT}/pairs`, { recursive: true });

  for (const f of files) {
    const name = f.replace("--proto.png", "");
    const a = await dataUrl(resolve(dir, f));
    const b = await dataUrl(resolve(dir, `${name}--build.png`));
    const page = await browser.newPage({ viewport: { width: 1600, height: 560 } });
    await page.setContent(`<body style="margin:0;background:#111;font:12px -apple-system">
      <div style="display:flex;gap:8px;padding:8px">
        <figure style="margin:0;flex:1"><figcaption style="color:#9aa;padding:4px">prototype — ${name} ${vp.name}</figcaption>
          <img src="${a}" style="width:100%;display:block"></figure>
        <figure style="margin:0;flex:1"><figcaption style="color:#9aa;padding:4px">build — ${name} ${vp.name}</figcaption>
          <img src="${b}" style="width:100%;display:block"></figure>
      </div></body>`);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/pairs/${vp.name}--${name}.png`, fullPage: true });
    await page.close();
  }
}
await browser.close();
console.log("pairs written to screenshots/pairs");
