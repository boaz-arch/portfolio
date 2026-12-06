// /about: git log of me in the Jerusalem split layout (BRIEF.md: About; DESIGN.md: The workbench).
// node scripts/check-about.mjs <outDir>
import { chromium } from "@playwright/test";
import { splitFits } from "./check-lib.mjs";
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

{
  const page = await newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(base + "/about", { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  ok("one h1 'About'", (await page.locator("h1").allInnerTexts()).join() === "About");
  ok("title", (await page.title()).startsWith("About"), await page.title());
  ok("location line: Jerusalem", (await page.locator('[data-inspect="LocationLine"]').innerText()).includes("Jerusalem"));
  ok("layout split, Jerusalem loaded", await page.evaluate(() => document.documentElement.dataset.layout === "split" && performance.getEntriesByType("resource").some((r) => r.name.endsWith("/geo/cities/about.json"))));
  ok("HEAD panel with Now", (await page.getByRole("heading", { level: 2, name: "Now" }).count()) === 1 && (await page.getByText("HEAD", { exact: true }).count()) === 1);
  const commits = page.locator('ol[aria-label="Commits, newest first"] > li');
  ok("commits are a list", (await commits.count()) === 11, String(await commits.count()));
  ok("HEAD: looking for and languages", (await page.getByRole("heading", { name: "Looking for" }).count()) === 1 && (await page.getByText(/Hebrew \(native\), English \(native\)/).count()) === 1);
  ok("no placeholder text on the page", !/placeholder/i.test(await page.locator("main").innerText().then((t) => t.replace(/Download CV.*/g, ""))));
  ok("no certifications section while there are none", (await page.getByRole("heading", { name: "Certifications" }).count()) === 0);
  const first = commits.nth(4).locator("h3 button");
  ok("commit collapsed", (await first.getAttribute("aria-expanded")) === "false");
  await first.click();
  await page.waitForTimeout(400);
  const panel = page.locator(`#${await first.getAttribute("aria-controls")}`);
  ok("commit expands", (await first.getAttribute("aria-expanded")) === "true" && (await panel.isVisible()));
  ok("diff lines say 'added' to screen readers", (await panel.locator(".sr-only", { hasText: "added" }).count()) >= 1);
  ok("merge says so in text", (await page.getByText("Merge: hands-on IT into Computer Science").count()) === 1);
  ok("branch rail drawn and hidden from AT", (await page.locator('ol[aria-label="Commits, newest first"] > li > div[aria-hidden="true"]').count()) === 11);
  const velhunt = commits.filter({ hasText: "Velhunt" }).locator("h3 button");
  await velhunt.click();
  await page.waitForTimeout(400);
  ok("Velhunt commit links to velhunt.com", (await page.getByRole("link", { name: /velhunt\.com/ }).getAttribute("href")) === "https://velhunt.com");
  const cs = page.getByRole("link", { name: "Case study: Velhunt" });
  ok("Velhunt commit links to its case study, same tab", (await cs.getAttribute("href")) === "/work/velhunt" && (await cs.getAttribute("target")) === null);
  ok("Velhunt commit lists its stack", (await commits.filter({ hasText: "Velhunt" }).getByText("Socket.IO").count()) === 1);
  await page.screenshot({ path: `${out}/about-1440.png` });
  // SOC lab: both commits link to the new repo
  for (const name of ["SOC lab v2", "Built a home SOC lab"]) {
    const c = commits.filter({ hasText: name });
    await c.locator("h3 button").click();
    await page.waitForTimeout(300);
    const hrefs = await c.getByRole("link").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    ok(`${name}: links to Home-SOC-Lab and the case study`, hrefs.includes("https://github.com/boaz-arch/Home-SOC-Lab") && hrefs.includes("/work/home-soc-lab") && !hrefs.some((h) => h.includes("Home-SOC-Platform")), hrefs.join(" "));
  }
  ok("v2 commit is newest", (await commits.first().innerText()).includes("SOC lab v2: 36 rules, CI-tested detections, Wazuh 4.14"));

  const diff = page.getByRole("button", { name: "Diff: then ↔ now" });
  await diff.click();
  await page.waitForTimeout(300);
  const d = page.locator('section[aria-label="Skills then and now"]');
  ok("diff toggle pressed, comparison shown", (await diff.getAttribute("aria-pressed")) === "true" && (await d.isVisible()));
  ok("diff summary counts", /\d+ added, \d+ removed/.test(await d.innerText()));
  ok("diff removed lines say so", (await d.locator(".sr-only", { hasText: "removed" }).count()) >= 1);
  await d.screenshot({ path: `${out}/about-diff-1440.png` });

  // How I work: fills as it scrolls into view
  const steps = page.locator(".how-step");
  ok("six steps in order", (await steps.count()) === 6 && (await steps.first().innerText()).includes("Research") && (await steps.last().innerText()).includes("Launch"));
  await steps.last().evaluate((el) => el.scrollIntoView({ block: "center" }));
  // Smooth scroll: a long page takes longer than a fixed wait, so wait for the fill (up to 4 s).
  await page.waitForFunction(() => document.querySelectorAll(".how-step[data-reached]").length === 6, null, { timeout: 4000 }).catch(() => {});
  const reachedN = await page.locator(".how-step[data-reached]").count();
  ok("steps fill when reached", reachedN === 6, String(reachedN));
  ok("toolbox grouped by area", (await page.locator('[data-inspect="Toolbox"] h3').count()) >= 4);
  ok("CV link", (await page.getByRole("link", { name: /Download CV/ }).count()) === 1);
  ok("map attribution", (await page.getByRole("link", { name: /OpenStreetMap contributors/ }).count()) === 1);
  await page.screenshot({ path: `${out}/about-lower-1440.png` });
  await page.close();
}

{
  const page = await newPage({ viewport: { width: 1024, height: 768 } });
  await page.goto(base + "/about", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const g = await splitFits(page);
  ok("1024: split, nothing overflows", g.ok, JSON.stringify(g));
  await page.screenshot({ path: `${out}/about-1024.png` });
  await page.close();
}

{
  const page = await newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  await page.goto(base + "/about", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const g = await page.evaluate(() => ({ strip: "strip" in document.documentElement.dataset, scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
  ok("375: strip, no sideways scroll", g.strip && g.scroll === 0, JSON.stringify(g));
  ok("375: rail hidden", !(await page.locator('ol[aria-label="Commits, newest first"] > li > div[aria-hidden="true"]').first().isVisible()));
  await page.screenshot({ path: `${out}/about-375.png`, fullPage: true });
  await page.close();
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => localStorage.setItem("theme", "light"));
  const page = await ctx.newPage();
  await page.goto(base + "/about", { waitUntil: "load" });
  await page.waitForTimeout(2000);
  await page.locator('ol[aria-label="Commits, newest first"] > li h3 button').first().click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/about-light-1440.png` });
  await ctx.close();
}

{
  // No JavaScript: every step reads as filled, the log still reads
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(base + "/about", { waitUntil: "load" });
  ok("no-JS: commits listed", (await page.locator('ol[aria-label="Commits, newest first"] > li').count()) === 11);
  await ctx.close();
}

ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
