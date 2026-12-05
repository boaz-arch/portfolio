// No dead ends: every header nav item, Home menu item, in-page link and terminal navigation reaches a real page.
// node scripts/check-links.mjs   (needs the dev or production server running)
// 1. Crawls same-origin links from Home outwards (header, Home menu, footer, page bodies) and asserts each answers 200.
// 2. Runs every navigating terminal command (cd <page>, cd .., systems <level>, open <n>, sudo hire boaz) and asserts
//    the browser lands on the expected path with a page that isn't the 404.
import { chromium } from "@playwright/test";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const results = [];
const ok = (n, p, i = "") => results.push(`${p ? "PASS" : "FAIL"}  ${n}${i ? "  (" + i + ")" : ""}`);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

const isNotFound = () => page.evaluate(() => /^Page not found/.test(document.title) || document.querySelector("h1")?.textContent === "Page not found");
const linksOn = () =>
  page.evaluate(() =>
    [...document.querySelectorAll("a[href]")]
      .map((a) => new URL(a.getAttribute("href"), location.href))
      .filter((u) => u.origin === location.origin && !u.pathname.startsWith("/api/"))
      .map((u) => u.pathname),
  );

// 1. Crawl
const seen = new Map(); // path → status
const queue = ["/"];
const from = new Map([["/", "start"]]);
while (queue.length) {
  const path = queue.shift();
  if (seen.has(path)) continue;
  const isPage = !/\.[a-z0-9]+$/i.test(path);
  if (!isPage) {
    const r = await page.request.get(base + path);
    seen.set(path, r.status());
    continue;
  }
  const res = await page.goto(base + path, { waitUntil: "load" });
  await page.waitForTimeout(400);
  seen.set(path, res.status() === 200 && !(await isNotFound()) ? 200 : res.status());
  for (const l of await linksOn()) if (!seen.has(l) && !queue.includes(l)) (queue.push(l), from.set(l, path));
}
const bad = [...seen].filter(([, s]) => s !== 200);
ok(`crawl: ${seen.size} same-origin links, all 200`, bad.length === 0, bad.map(([p, s]) => `${p} ${s} from ${from.get(p)}`).join(", "));
for (const p of ["/about", "/hobbies", "/contact"]) ok(`crawl reached ${p}`, seen.get(p) === 200);

// The header nav (on a section page) and Home menu, named
await page.goto(base + "/about", { waitUntil: "networkidle" });
const header = await page.locator("header nav[aria-label='Primary'] a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
for (const h of ["/work", "/security", "/systems", "/about", "/hobbies", "/contact"]) ok(`header nav has ${h}`, header.includes(h));
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.waitForTimeout(800);
const main = await page.locator("main a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
for (const h of ["/work", "/security", "/systems", "/about", "/hobbies", "/contact"]) ok(`Home menu has ${h}`, main.includes(h));

// 2. Terminal
const input = page.getByLabel("Terminal command");
async function run(from, cmd, want) {
  if (from) {
    await page.goto(base + from, { waitUntil: "load" });
    await page.waitForTimeout(500);
  }
  if (!(await input.isVisible())) {
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /Open terminal/ }).click();
    await input.waitFor();
  }
  await input.fill(cmd);
  await input.press("Enter");
  try {
    const match = typeof want === "function" ? want : (p) => p === want;
    await page.waitForURL((u) => match(u.pathname), { timeout: 6000 });
    await page.waitForLoadState("load");
    await page.waitForTimeout(300);
    ok(`terminal '${cmd}' → ${new URL(page.url()).pathname}`, !(await isNotFound()));
  } catch {
    ok(`terminal '${cmd}'`, false, `at ${new URL(page.url()).pathname}`);
  }
}
for (const [cmd, want] of [
  ["cd work", "/work"],
  ["cd security", "/security"],
  ["cd systems", "/systems"],
  ["cd about", "/about"],
  ["cd hobbies", "/hobbies"],
  ["cd contact", "/contact"],
  ["cd accessibility", "/accessibility"],
  ["cd ~", "/"],
])
  await run("/" === want ? "/work" : "/", cmd, want);
await run("/hobbies", "cd ..", "/");
await run("/systems/host", "cd ..", "/systems/network");
await run("/systems/internet", "cd ..", "/systems");
await run("/work/placeholder-project-one", "cd ..", "/work");
for (const l of ["internet", "edge", "network", "host", "containers", "os"]) await run("/systems", `systems ${l}`, `/systems/${l}`);
const projects = [...seen.keys()].filter((p) => /^\/work\/[^/]+$/.test(p));
ok(`crawl found case studies (${projects.length})`, projects.length > 0);
for (let i = 1; i <= projects.length; i++) await run("/work", `open ${i}`, (p) => projects.includes(p));
await run("/", "sudo hire boaz", "/contact");

ok("no page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
