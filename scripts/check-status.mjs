// Project status: planned hidden everywhere, in-progress badge and build log, numbering without gaps.
// node scripts/check-status.mjs <outDir>
import { chromium } from "@playwright/test";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? ".";
const results = [];
const ok = (n, p, i = "") => results.push(`${p ? "PASS" : "FAIL"}  ${n}${i ? "  (" + i + ")" : ""}`);
const browser = await chromium.launch();
for (const w of [1440, 375]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await page.goto(base + "/work", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const rows = page.locator("article[data-inspect=ProjectRow]");
  const n = await rows.count();
  ok(`${w} four visible rows`, n === 4, String(n));
  ok(`${w} planned project hidden`, (await page.getByText("Project five").count()) === 0);
  const nums = await page.locator("article[data-inspect=ProjectRow] .tabular-nums.text-title").allTextContents();
  ok(`${w} numbers without gaps`, nums.map((t) => t.replace("Project ", "").trim()).join(",") === "01,02,03,04", nums.join(","));
  ok(`${w} in-progress badge on row`, (await rows.nth(3).getByText("In progress · week 3 of 4").count()) === 1);
  await page.screenshot({ path: `${out}/work-status-${w}.png`, fullPage: false });
}
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const r = await page.goto(base + "/work/placeholder-project-five");
ok("planned case study 404s", r.status() === 404, String(r.status()));
await page.goto(base + "/work/placeholder-project-four", { waitUntil: "networkidle" });
await page.waitForTimeout(800);
ok("case study badge", (await page.getByText("In progress · week 3 of 4").count()) >= 1);
ok("build log replaces outcome", (await page.locator("#build-log").count()) === 1 && (await page.locator("#outcome").count()) === 0);
ok("section nav says Build log", (await page.getByRole("navigation", { name: "On this page" }).getByRole("link", { name: "Build log" }).count()) === 1);
await page.locator("#build-log").scrollIntoViewIfNeeded();
await page.screenshot({ path: `${out}/case-build-log-1440.png` });
await page.goto(base + "/work/placeholder-project-three", { waitUntil: "networkidle" });
ok("shipped case keeps outcome", (await page.locator("#outcome").count()) === 1);
ok("pager skips planned", (await page.getByText("Project five").count()) === 0);
console.log(results.join("\n"));
await browser.close();
