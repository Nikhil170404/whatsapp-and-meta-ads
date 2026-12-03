// Photographs every template in each of its colour sets, for the template gallery.
// Run with the app started: node scripts/make-thumbs.mjs http://localhost:3000
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:3000";
const rows = [...readFileSync("lib/site/templates.ts", "utf8").matchAll(/^ {2}\["(\w+)", "[^"]+", "[^"]+", "\w+", "([\w,]+)",/gm)];
mkdirSync("public/thumbs", { recursive: true });
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 1, reducedMotion: "reduce" })).newPage();
for (const [, id, colours] of rows) {
  await page.goto(`${base}/templates/${id}`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  for (const colour of colours.split(",")) {
    await page.goto(`${base}/templates/${id}?colour=${colour}`, { waitUntil: "load" });
    await page.waitForTimeout(350);
    const bar = await page.locator("[data-storefront] > div").first().boundingBox();
    await page.screenshot({ path: `public/thumbs/${id}-${colour}.jpg`, type: "jpeg", quality: 62, clip: { x: 0, y: bar.height, width: 390, height: 640 } });
  }
}
await browser.close();
console.log(rows.length, "templates photographed");
