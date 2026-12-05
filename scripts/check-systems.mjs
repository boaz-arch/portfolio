// Systems: overview, coming-soon levels, the dive (links, stack keys), trace a request, mobile bar.
// node scripts/check-systems.mjs <outDir>
import { chromium } from "@playwright/test";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? ".";
const results = [];
const ok = (n, p, i = "") => results.push(`${p ? "PASS" : "FAIL"}  ${n}${i ? "  (" + i + ")" : ""}`);
const browser = await chromium.launch();
const errors = [];
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && !m.text().includes("404 (Not Found)") && errors.push(m.text()));

await page.goto(base + "/systems", { waitUntil: "networkidle" });
await page.waitForTimeout(1000);
ok("overview h1", (await page.getByRole("heading", { level: 1, name: "Systems" }).count()) === 1);
ok("overview lists six levels as coming soon", (await page.locator("main ol li").filter({ hasText: "Coming soon" }).count()) >= 6);
await page.screenshot({ path: `${out}/systems-overview-1440.png` });

await page.getByRole("link", { name: /Enter the stack/ }).click();
await page.waitForURL("**/systems/internet", { timeout: 8000 });
await page.waitForTimeout(800);
ok("enter goes to internet", page.url().endsWith("/systems/internet"));
ok("h1 focused after nav", await page.evaluate(() => document.activeElement?.tagName === "H1"));
ok("description line", (await page.getByText("Level 1 · Internet:").count()) === 1);
ok("coming soon panel", (await page.getByRole("heading", { name: "Coming soon" }).count()) === 1);
ok("planned project named", (await page.getByText("This portfolio").count()) >= 1);
ok("outline diagram", (await page.getByRole("img", { name: /Outline of the Internet diagram/ }).count()) >= 1);
ok("no work section", (await page.getByText("Work at this level").count()) === 0);
ok("gauge current", (await page.getByRole("navigation", { name: "Stack depth" }).locator('[aria-current="page"]').first().textContent()).includes("Internet"));

// Trace a request
await page.getByRole("button", { name: "Trace a request" }).click();
await page.waitForTimeout(300);
const stops = page.locator("[data-inspect=TraceRequest] ol > li");
ok("trace has five stops", (await stops.count()) === 5);
ok("all stops coming soon", (await stops.filter({ hasText: "Coming soon" }).count()) === 5);
ok("live path label", (await page.getByText("Live path: this site").count()) === 1);
await page.getByRole("button", { name: "Next step" }).click();
ok("next step moves", (await stops.nth(1).getAttribute("aria-current")) === "step");
await page.screenshot({ path: `${out}/systems-internet-trace-1440.png`, fullPage: true });

// Stack keys: with focus in the stack UI, ArrowDown goes deeper
await page.getByRole("button", { name: "Next step" }).focus();
await page.keyboard.press("ArrowDown");
await page.waitForURL("**/systems/edge", { timeout: 8000 });
ok("ArrowDown goes deeper", page.url().endsWith("/systems/edge"));
await page.waitForTimeout(700);
await page.getByRole("link", { name: /Go up: Internet/ }).focus();
await page.keyboard.press("ArrowUp");
await page.waitForURL("**/systems/internet", { timeout: 8000 });
ok("ArrowUp goes up", page.url().endsWith("/systems/internet"));
await page.waitForTimeout(700);

// Jump via gauge, Go deeper, OS end
await page.getByRole("navigation", { name: "Stack depth" }).first().getByRole("link", { name: /OS/ }).click();
await page.waitForURL("**/systems/os", { timeout: 8000 });
await page.waitForTimeout(700);
ok("gauge jump to OS", page.url().endsWith("/systems/os"));
ok("OS: back to surface", (await page.getByRole("link", { name: /Back to surface/ }).count()) === 1);
ok("OS: link to security", (await page.getByRole("link", { name: "See how I attack and defend this stack" }).count()) === 1);
await page.screenshot({ path: `${out}/systems-os-1440.png` });
await page.goBack();
await page.waitForURL("**/systems/internet", { timeout: 8000 });
ok("Back returns", page.url().endsWith("/systems/internet"));

const r = await page.goto(base + "/systems/nope");
ok("unknown level 404", r.status() === 404, String(r.status()));

// Mobile
const m = await (await browser.newContext({ viewport: { width: 375, height: 812 } })).newPage();
m.on("pageerror", (e) => errors.push(e.message));
await m.goto(base + "/systems/host", { waitUntil: "networkidle" });
await m.waitForTimeout(800);
ok("mobile bar", (await m.getByText("Level 4 of 6 · Host").isVisible()));
ok("mobile outline bars", (await m.getByRole("img", { name: /Outline of the Host diagram/ }).last().isVisible()));
await m.screenshot({ path: `${out}/systems-host-375.png`, fullPage: true });
await m.goto(base + "/systems", { waitUntil: "networkidle" });
await m.screenshot({ path: `${out}/systems-overview-375.png` });

ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
console.log(results.join("\n"));
await browser.close();
