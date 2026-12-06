// Security: page order, the challenge end to end (in-site paths only), Restart / End challenge,
// robots.txt, the ops page header, write-ups (Declassify), detection coverage (live), mobile.
// node scripts/check-security.mjs <outDir>
import { chromium } from "@playwright/test";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? ".";
const results = [];
const ok = (n, p, i = "") => results.push(`${p ? "PASS" : "FAIL"}  ${n}${i ? "  (" + i + ")" : ""}`);
const browser = await chromium.launch();
const errors = [];
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
ctx.on("page", (p) => p.url().includes("cv.pdf") && p.close().catch(() => {}));
const page = await ctx.newPage();
page.setDefaultTimeout(10000);
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && !m.text().includes("404 (Not Found)") && errors.push(m.text()));

const stage = () => page.evaluate(() => JSON.parse(sessionStorage.getItem("ctf-progress") ?? "{}"));
const tracker = () => page.getByRole("complementary", { name: "Mission tracker" });
const term = () => page.getByRole("dialog", { name: "Site terminal" });
const type = async (line) => {
  await page.getByLabel("Terminal command").fill(line);
  await page.getByLabel("Terminal command").press("Enter");
  await page.waitForTimeout(250);
};
const log = () => term().getByRole("log").innerText();

// Page order: h1, then the skip link, then the brief.
await page.goto(base + "/security", { waitUntil: "networkidle" });
await page.waitForTimeout(800);
ok("h1 Security", (await page.getByRole("heading", { level: 1, name: "Security" }).count()) === 1);
const order = await page.evaluate(() => {
  const h1 = document.querySelector("main h1");
  const skip = [...document.querySelectorAll("main a")].find((a) => a.textContent.includes("Skip the challenge"));
  const brief = document.getElementById("brief-title");
  const f = (a, b) => !!(a && b && a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  return f(h1, skip) && f(skip, brief);
});
ok("order: h1 → skip CV link → brief", order);
ok("HTML comment in source", (await page.content()).includes("<!-- TODO(ops)"));
{
  const cov = page.locator("section", { has: page.getByRole("heading", { name: "Detection coverage" }) });
  const summary = await cov.getByText(/techniques detected/).first().innerText();
  const detected = await cov.locator("td").filter({ hasText: "Detected" }).count();
  ok("coverage live: summary from the Navigator layer, 19 detected, 1 partial", /^19 of 20 techniques detected · 1 partial/.test(summary) && detected === 19 && (await cov.getByText("Coming soon").count()) === 0, summary);
  ok("coverage: T1059.001 detected at level 14", (await cov.locator("td", { hasText: "T1059.001" }).getByText("Detected").count()) === 1 && (await cov.locator("td", { hasText: "T1059.001" }).getByText("level 14", { exact: true }).count()) === 1);
  ok("coverage: T1098 partial via built-in 60154", (await cov.locator("td", { hasText: "T1098" }).getByText("Partial").count()) === 1 && (await cov.locator("td", { hasText: "T1098" }).getByText("built-in 60154").count()) === 1);
  const links = await cov.locator("td a").evaluateAll((as) => as.map((a) => a.href));
  ok("coverage: every technique links to the Home-SOC-Lab repo", links.length === 20 && links.every((h) => h.startsWith("https://github.com/boaz-arch/Home-SOC-Lab")), String(links.length));
  ok("coverage: tactic columns", (await cov.locator("th[scope=col]").evaluateAll((ths) => ths.map((th) => th.firstChild.textContent.trim()))).join("|") === "Execution|Persistence|Defense Evasion|Credential Access|Command and Control|Impact");
  ok("coverage: scrolls inside its own region", (await cov.locator('[role="region"][tabindex="0"]').count()) === 1);
}
ok("SOC write-up first, shipped, Informational", (await page.locator("article[data-inspect=Writeup] h3").first().innerText()) === "A rule that never fires looks like a rule that works" && (await page.locator("article[data-inspect=Writeup]").first().getByText("Informational").count()) === 5);
ok("planned write-up hidden", (await page.getByText("Attack and detect: SSH brute force").count()) === 0);
ok("no tracker before start", (await tracker().count()) === 0);
ok("no controls before start", (await page.getByRole("button", { name: "End challenge" }).count()) === 0);

// Declassify
const declass = page.getByRole("button", { name: "Declassify" }).first();
const barsBefore = await page.locator(".redaction-bar:visible").count();
await declass.click();
await page.waitForTimeout(600);
ok("declassify pressed", (await declass.getAttribute("aria-pressed")) === "true");
ok("declassify removes bars", barsBefore > 0 && (await page.locator(".redaction-bar:visible").count()) < barsBefore, `${barsBefore} before`);
await page.screenshot({ path: `${out}/security-1440.png`, fullPage: true });

// Start engagement → terminal in challenge mode (the live region is the same node before and after)
await page.evaluate(() => (window.__live = document.querySelector("[data-challenge-live]")));
// The page scrolls smoothly: let the long scroll back up from the write-ups settle before clicking.
await page.getByRole("button", { name: "Start engagement" }).scrollIntoViewIfNeeded();
await page.waitForTimeout(1500);
await page.getByRole("button", { name: "Start engagement" }).click();
await page.waitForTimeout(400);
ok("terminal opens in challenge mode", (await term().getByText("Challenge: guest@target").count()) === 1);
ok("tracker shows stage 1", (await tracker().innerText()).includes("Stage 1 of 6"));
ok("live region kept on start", await page.evaluate(() => !!window.__live && window.__live === document.querySelector("[data-challenge-live]") && window.__live.textContent.includes("Engagement started")));
await type("ls");
ok("ls lists notes.txt", (await log()).includes("notes.txt"));
await type("cat notes.txt");
ok("cat notes.txt", (await log()).includes("lantern-42"));
await page.keyboard.press("Escape");
await page.waitForTimeout(300);

// Stage 1 → 2: Code layer shows the comment
await page.locator('[data-layer-toggle="code"]:visible').first().click();
await page.waitForTimeout(1200);
await page.getByRole("button", { name: "Show values as list" }).first().click();
await page.waitForTimeout(400);
ok("code layer lists the comment", (await page.getByText("HTML comment in this page").count()) >= 1);
ok("stage 2 after code layer", (await stage()).stage === 2);
await page.screenshot({ path: `${out}/code-layer-comment-1440.png` });
await page.getByRole("button", { name: "Close values list" }).click();
await page.locator('[data-layer-toggle="code"]:visible').first().click();

// robots.txt
const robots = await (await page.request.get(base + "/robots.txt")).text();
ok("robots.txt disallows ops", robots.includes("Disallow: /ops-7f3a"));

// Stage 2 → 3 → 4: ops page, System layer header
const res = await page.goto(base + "/ops-7f3a", { waitUntil: "networkidle" });
ok("ops header sent", !!res.headers()["x-ops-hint"]);
ok("ops noindex", (res.headers()["x-robots-tag"] ?? "").includes("noindex"));
await page.waitForTimeout(600);
ok("stage 3 on ops page", (await stage()).stage === 3);
await page.locator('[data-layer-toggle="system"]:visible').first().click();
await page.waitForTimeout(1500);
ok("system layer lists X-Ops-Hint", (await page.getByText("X-Ops-Hint", { exact: true }).count()) >= 1);
ok("stage 4 after system layer", (await stage()).stage === 4);
const hint = res.headers()["x-ops-hint"];
await page.locator('[data-layer-toggle="system"]:visible').first().click();
await page.waitForTimeout(400);

// Restart mid-way (tracker), then cancel and confirm
await tracker().getByRole("button", { name: /Mission/ }).click();
await tracker().getByRole("button", { name: "Restart" }).click();
ok("restart asks first", (await tracker().getByText("Restart from stage 1?").count()) === 1);
ok("focus on confirm", await page.evaluate(() => document.activeElement?.textContent === "Restart"));
await page.keyboard.press("Escape");
await page.waitForTimeout(200);
ok("Escape cancels, focus back", await page.evaluate(() => document.activeElement?.textContent === "Restart" && !document.body.innerText.includes("Restart from stage 1?")));
ok("cancel keeps progress", (await stage()).stage === 4);
await tracker().getByRole("button", { name: "Restart" }).click();
await page.screenshot({ path: `${out}/tracker-restart-confirm-1440.png` });
await tracker().getByRole("button", { name: "Restart", exact: true }).click();
await page.waitForTimeout(300);
const afterRestart = await stage();
ok("restart → stage 1, started, no hints", afterRestart.stage === 1 && afterRestart.started && Object.keys(afterRestart.hints).length === 0);
ok("restart announced", (await page.locator("[data-challenge-live]").innerText()).includes("Engagement restarted"));

// Fast-forward through the terminal: decode → ssh → sudo
await page.evaluate(() => window.dispatchEvent(new CustomEvent("terminal:open", { detail: { mode: "challenge" } })));
await page.waitForTimeout(400);
ok("machine reset to guest@target", (await term().getByText("Challenge: guest@target").count()) === 1);
await type(`decode ${hint}`);
ok("decode shows the hint", (await log()).includes("passphrase=the ops codename"));
await page.getByLabel("Terminal command").fill("ssh boaz@ops");
await page.getByLabel("Terminal command").press("Enter");
await page.getByLabel("SSH passphrase").fill("lantern-42");
await page.getByLabel("SSH passphrase").press("Enter");
await page.waitForTimeout(400);
ok("ssh as boaz", (await term().getByText("Challenge: boaz@ops").count()) === 1);
await type("sudo -l");
ok("sudo -l rule", (await log()).includes("/usr/bin/cat /var/log/*"));
await type("sudo cat /var/log/../../root/cv.pdf");
await page.waitForTimeout(1200);
ok("access granted", (await log()).includes("ACCESS GRANTED"));
ok("stage 7", (await stage()).stage === 7);
await page.keyboard.press("Escape");
await page.goto(base + "/security", { waitUntil: "networkidle" });
await page.waitForTimeout(600);
ok("completion card", (await page.getByText("What you just did").count()) >= 1);
ok("tracker complete", (await tracker().innerText()).includes("Complete"));
await page.screenshot({ path: `${out}/security-complete-1440.png`, fullPage: true });

// End challenge from the brief, with the terminal open in challenge mode
const brief = page.locator("[data-inspect=TargetBrief]");
await brief.getByRole("button", { name: "End challenge" }).click();
ok("end asks first", (await brief.getByText("End the engagement?").count()) === 1);
await page.evaluate(() => (window.__live = document.querySelector("[data-challenge-live]")));
await brief.getByRole("button", { name: "End challenge" }).click();
await page.waitForTimeout(400);
ok("end clears progress", !(await stage()).started);
ok("tracker gone", (await tracker().count()) === 0);
ok("brief back to Start", (await page.getByRole("button", { name: "Start engagement" }).count()) === 1);
ok("focus on Start engagement", await page.evaluate(() => document.activeElement?.id === "start-engagement"));
ok("end announced in the same live region", await page.evaluate(() => window.__live === document.querySelector("[data-challenge-live]") && window.__live.textContent.includes("Engagement ended")));
ok("completion card gone", (await page.getByText("What you just did").count()) === 0);

// Terminal leaves challenge mode on End (the page is inert while the terminal is open, so End runs with it closed)
await page.getByRole("button", { name: "Start engagement" }).click();
await page.waitForTimeout(400);
await page.keyboard.press("Escape");
await page.waitForTimeout(300);
await brief.getByRole("button", { name: "End challenge" }).click();
await brief.getByRole("button", { name: "End challenge" }).click();
await page.waitForTimeout(300);
await page.evaluate(() => window.dispatchEvent(new CustomEvent("terminal:open", { detail: {} })));
await page.waitForTimeout(300);
ok("terminal back to site mode", (await term().getByText("Engagement ended. Type 'ctf'").count()) === 1 && (await term().getByText("Challenge:").count()) === 0);
await page.keyboard.press("Escape");

// Mobile
const m = await (await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true })).newPage();
await m.goto(base + "/security", { waitUntil: "networkidle" });
await m.waitForTimeout(800);
ok("mobile: no sideways scroll (layout stays 375 wide)", await m.evaluate(() => innerWidth === 375 && document.documentElement.scrollWidth <= innerWidth));
await m.getByRole("button", { name: "Start engagement" }).click();
await m.waitForTimeout(400);
await m.keyboard.press("Escape");
await m.waitForTimeout(300);
await m.getByRole("complementary", { name: "Mission tracker" }).getByRole("button", { name: /Mission/ }).click();
await m.waitForTimeout(200);
ok("mobile: controls in tracker", (await m.getByRole("complementary", { name: "Mission tracker" }).getByRole("button", { name: "End challenge" }).count()) === 1);
await m.screenshot({ path: `${out}/security-tracker-375.png` });
await m.screenshot({ path: `${out}/security-375.png`, fullPage: true });

ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
