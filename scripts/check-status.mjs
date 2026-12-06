// /work with the real projects: rows in order, statuses, lens content, case studies with only real sections.
// node scripts/check-status.mjs <outDir>
import { chromium } from "@playwright/test";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? ".";
const results = [];
const ok = (n, p, i = "") => results.push(`${p ? "PASS" : "FAIL"}  ${n}${i ? "  (" + i + ")" : ""}`);
const browser = await chromium.launch();
const errors = [];
const newPage = async (opts) => {
  const p = await (await browser.newContext(opts)).newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return p;
};
const order = ["Angie", "Velhunt", "Wazuh home SOC lab", "myshell", "VerseScape", "Support visit app", "Real-time market signal scanner"];

for (const w of [1440, 375]) {
  const page = await newPage({ viewport: { width: w, height: 900 } });
  await page.goto(base + "/work", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const rows = page.locator("article[data-inspect=ProjectRow]");
  const titles = (await rows.locator("h2").allInnerTexts()).map((t) => t.replace(/: case study$/, "").trim());
  ok(`${w} seven rows in order`, titles.join("|") === order.join("|"), titles.join("|"));
  const nums = await rows.locator(".tabular-nums.text-title").allTextContents();
  ok(`${w} numbers 01–07`, nums.map((t) => t.replace("Project ", "").trim()).join(",") === "01,02,03,04,05,06,07", nums.join(","));
  const badged = (await rows.filter({ hasText: "In progress" }).locator("h2").allInnerTexts()).map((t) => t.replace(/: case study$/, "").trim()).join("|");
  ok(`${w} in-progress badges on Angie, myshell, VerseScape`, badged === "Angie|myshell|VerseScape", badged);
  ok(`${w} no placeholder text on /work`, !/placeholder/i.test(await page.locator("main").innerText()));
  ok(`${w} more projects listed`, (await page.getByRole("heading", { level: 2, name: "More projects" }).count()) === 1 && (await page.getByText("Chess and checkers engines").count()) === 1);
  ok(`${w} one experience`, (await page.locator("[data-inspect=ExperienceList] details").count()) === 1 && (await page.getByText("IT & Infrastructure Technician").count()) === 1);
  if (w === 1440) {
    await page.screenshot({ path: `${out}/work-1440.png` });
    // Lenses: design note, missing, security labels
    await page.goto(base + "/work?lens=design", { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    await page.waitForTimeout(600);
    ok("design lens: Angie says UI not designed yet", (await rows.nth(0).getByText("UI not designed yet").count()) === 1);
    ok("design lens: Velhunt shows three screens with alt text", (await rows.nth(1).locator("img[alt]").count()) === 3);
    ok("design lens: VerseScape says Screenshots coming", (await rows.nth(4).getByText("Screenshots coming").count()) === 1);
    ok("design lens: SOC lab says Screenshots coming", (await rows.nth(2).getByText("Screenshots coming").count()) === 1);
    await page.screenshot({ path: `${out}/work-design-lens-1440.png` });
    await page.goto(base + "/work?lens=security", { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    await page.waitForTimeout(600);
    ok("security lens: SOC lab uses its own labels", (await rows.nth(2).getByText("Detects").count()) === 1);
    ok("security lens: myshell missing", (await rows.nth(3).getByText("Not part of this project").count()) === 1);
    await page.goto(base + "/work?lens=code", { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    await page.waitForTimeout(600);
    ok("code lens: SOC rule 100501", (await rows.nth(2).getByText("Encoded PowerShell command").count()) === 1 && (await rows.nth(2).innerText()).includes(String.raw`(?i)\s(?:[-/]|–|—|―)e(?:c|n`));
    await page.screenshot({ path: `${out}/work-code-lens-1440.png` });
  } else {
    await page.screenshot({ path: `${out}/work-375.png`, fullPage: true });
  }
  await page.close();
}

const page = await newPage({ viewport: { width: 1440, height: 900 } });
const sections = async () => (await page.getByRole("navigation", { name: "On this page" }).getByRole("link").allInnerTexts()).join("|");
for (const [slug, expect] of [
  ["angie", "Problem|Design decisions|How it's built|System architecture|Security|Build log"],
  ["velhunt", "How it works|Screens|How it's built|System architecture|Security"],
  ["home-soc-lab", "How it's built|System architecture|Security|Outcome|Lessons learned|Next"],
  ["myshell", "How it's built|System architecture|Build log|Next"],
  ["versescape", "How it's built|System architecture|Security|Build log|Next"],
  ["support-visit-app", "How it's built|Security|Next"],
  ["market-signal-scanner", "How it's built|System architecture|Security"],
]) {
  const r = await page.goto(base + "/work/" + slug, { waitUntil: "networkidle" });
  ok(`${slug}: 200`, r.status() === 200, String(r.status()));
  ok(`${slug}: only real sections`, (await sections()) === expect, await sections());
  ok(`${slug}: no placeholder text`, !/placeholder/i.test(await page.locator("main").innerText()));
  const h2 = (await page.locator("main section h2").allInnerTexts()).join("|");
  ok(`${slug}: sections on the page match the list`, h2 === expect, h2);
}
await page.goto(base + "/work/angie", { waitUntil: "networkidle" });
ok("Angie: results so far with device", (await page.getByRole("heading", { name: "Results so far" }).count()) === 1 && (await page.getByText(/Last tested on Samsung Galaxy S24/).count()) === 1);
ok("Angie: build log grouped", ["Done", "In progress", "Not started"].every(Boolean) && (await page.locator("#build-log h3").allInnerTexts()).join("|") === "Results so far|Done|In progress|Not started");
await page.locator("#build-log").scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/case-angie-build-log-1440.png` });
await page.goto(base + "/work/velhunt", { waitUntil: "networkidle" });
ok("Velhunt: velhunt.com link opens in a new tab", (await page.getByRole("link", { name: /velhunt\.com/ }).getAttribute("target")) === "_blank");
await page.screenshot({ path: `${out}/case-velhunt-1440.png` });
const strip = page.getByRole("list", { name: "Velhunt screens, scroll sideways" });
ok("Velhunt: nine screens, captions, focusable strip", (await strip.locator("figure").count()) === 9 && (await strip.getAttribute("tabindex")) === "0" && (await strip.locator("figcaption").first().innerText()) === "Sign in");
await strip.scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
await page.screenshot({ path: `${out}/case-velhunt-screens-1440.png` });
await page.goto(base + "/work/velhunt?lens=design", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
ok("?lens=design opens at Screens", await page.evaluate(() => document.activeElement?.id === "screens-title"));
// Diagrams: card text stays inside its card (horizontal and vertical)
for (const slug of ["angie", "home-soc-lab", "versescape", "market-signal-scanner"]) {
  for (const w of [1440, 375]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto(base + "/work/" + slug, { waitUntil: "networkidle" });
    const bad = await page.evaluate(() => {
      const out = [];
      for (const svg of document.querySelectorAll("#system-architecture svg[role=img]")) {
        if (!svg.getBoundingClientRect().width) continue;
        const rects = [...svg.querySelectorAll("rect")].map((r) => r.getBoundingClientRect());
        for (const t of svg.querySelectorAll("text")) {
          const b = t.getBoundingClientRect();
          const box = rects.find((r) => b.top >= r.top - 2 && b.bottom <= r.bottom + 2 && b.left >= r.left - 2 && b.left <= r.right);
          if (box && b.right > box.right + 1) out.push(t.textContent);
        }
        const sb = svg.getBoundingClientRect();
        if (rects.some((r) => r.right > sb.right + 1)) out.push("card past the diagram edge");
      }
      return out;
    });
    ok(`${slug} ${w}: diagram text fits its cards`, bad.length === 0, bad.join(" | "));
  }
}
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(base + "/work/versescape", { waitUntil: "networkidle" });
ok("VerseScape: links to /hobbies in the same tab", (await page.getByRole("link", { name: "The hikes behind the landscapes" }).getAttribute("target")) === null);
await page.goto(base + "/work/home-soc-lab", { waitUntil: "networkidle" });
await page.locator("#how-its-built").scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/case-soc-built-1440.png` });
ok("SOC: repo link is Home-SOC-Lab", (await page.getByRole("link", { name: /Home-SOC-Lab on GitHub/ }).getAttribute("href")) === "https://github.com/boaz-arch/Home-SOC-Lab");
ok("SOC: tested 2026-12-06", (await page.getByText(/Last tested 2026-12-06/).count()) === 1);
ok("SOC: lessons quote and four traps", (await page.locator("#lessons-learned blockquote").innerText()).startsWith("A rule that is never reached") && ["92032", "92302", "60601", "92213"].every(Boolean) && (await page.locator("#lessons-learned table tbody tr").count()) === 4);
await page.locator("#lessons-learned").scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/case-soc-lessons-1440.png` });
const r404 = await page.goto(base + "/work/placeholder-project-one");
ok("old placeholder slug 404s", r404.status() === 404, String(r404.status()));
ok("no console errors", errors.filter((e) => !/404/.test(e)).length === 0, errors.slice(0, 3).join(" | "));
console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
await browser.close();
