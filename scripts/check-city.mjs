// Work city map: city layer, camera, strip, pins and list link, case studies (DESIGN.md: Work city map).
// node scripts/check-city.mjs <outDir>
import { chromium } from "@playwright/test";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? ".";
const results = [];
const ok = (n, p, i = "") => results.push(`${p ? "PASS" : "FAIL"}  ${n}${i ? "  (" + i + ")" : ""}`);
const browser = await chromium.launch();
const errors = [];
const newPage = async (opts) => {
  const p = await (await browser.newContext(opts)).newPage();
  p.setDefaultTimeout(15000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && !m.text().includes("404 (Not Found)") && errors.push(m.text()));
  return p;
};
// Water-coloured pixels on the map canvas: proof the city layer is drawn.
const water = (page) =>
  page.evaluate(() => {
    const cv = document.querySelector(".geo-map canvas");
    const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
    let n = 0;
    for (let p = 0; p < d.length; p += 16) if (d[p] === 0x0b && d[p + 1] === 0x10 && d[p + 2] === 0x14) n++;
    return n;
  });

// Desktop: direct load
{
  const page = await newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(base + "/work", { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  ok("1440: city data fetched", await page.evaluate(() => performance.getEntriesByType("resource").some((r) => r.name.endsWith("/geo/work-city.json"))));
  ok("1440: sea drawn", (await water(page)) > 1000, String(await water(page)));
  ok("1440: full strength", (await page.evaluate(() => getComputedStyle(document.querySelector(".geo-map")).opacity)) === "1");
  ok("1440: attribution", (await page.getByRole("link", { name: /OpenStreetMap contributors/ }).count()) === 1);
  ok("1440: no strip", !(await page.evaluate(() => "geoStrip" in document.documentElement.dataset)));
  await page.screenshot({ path: `${out}/work-1440.png` });
  await page.close();
}

// Mobile: Home → Work dives into the strip; the strip scrolls away
{
  const page = await newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: "Work" }).tap();
  await page.waitForTimeout(600);
  await page.getByRole("link", { name: "Enter Work" }).tap();
  await page.waitForURL("**/work", { timeout: 8000 });
  await page.waitForTimeout(3000);
  const strip = await page.evaluate(() => {
    const s = document.querySelector("[data-map-strip]").getBoundingClientRect();
    const m = document.querySelector(".geo-map").getBoundingClientRect();
    return { s: [s.top, s.height].map(Math.round), m: [m.top, m.height].map(Math.round), on: "geoStrip" in document.documentElement.dataset };
  });
  ok("375: strip mode on", strip.on);
  ok("375: map sits in the strip", Math.abs(strip.s[0] - strip.m[0]) <= 1 && Math.abs(strip.s[1] - strip.m[1]) <= 1, JSON.stringify(strip));
  ok("375: sea drawn in strip (dive landed)", (await water(page)) > 200, String(await water(page)));
  await page.screenshot({ path: `${out}/work-375.png` });
  await page.evaluate(() => window.scrollTo(0, 300));
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => {
    const s = document.querySelector("[data-map-strip]").getBoundingClientRect();
    const m = document.querySelector(".geo-map").getBoundingClientRect();
    return [Math.round(s.top), Math.round(m.top)];
  });
  ok("375: strip scrolls with the page", Math.abs(after[0] - after[1]) <= 1, after.join(" vs "));
  await page.screenshot({ path: `${out}/work-375-scrolled.png` });
  await page.close();
}

ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
