// Systems: overview, live levels (diagram, details panel, work, blocks), the dive (links, stack keys), both request traces, mobile.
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
const rows = page.locator("main ol li");
ok("overview lists six levels as live", (await rows.filter({ hasText: "Live" }).count()) === 6 && (await rows.filter({ hasText: "Coming soon" }).count()) === 0);
await page.screenshot({ path: `${out}/systems-overview-1440.png` });

await page.getByRole("link", { name: /Enter the stack/ }).click();
await page.waitForURL("**/systems/internet", { timeout: 8000 });
await page.waitForTimeout(1200);
ok("enter goes to internet", page.url().endsWith("/systems/internet"));
ok("h1 focused after nav", await page.evaluate(() => document.activeElement?.tagName === "H1"));
ok("description line", (await page.getByText("Level 1 · Internet:").count()) === 1);
ok("no coming soon panel", (await page.getByRole("heading", { name: "Coming soon" }).count()) === 0);
ok("gauge current", (await page.getByRole("navigation", { name: "Stack depth" }).locator('[aria-current="page"]').first().textContent()).includes("Internet"));

// Diagram and details panel
const diagram = page.locator("[data-inspect=LevelDiagram]");
const nodes = diagram.locator("ul button[aria-pressed]");
ok("five node buttons", (await nodes.count()) === 5, String(await nodes.count()));
ok("nodes say 'Has related work' in text", (await nodes.filter({ hasText: "Has related work" }).count()) >= 1);
ok("way down is a link to Edge", (await diagram.getByRole("link", { name: "Go deeper: Edge" }).count()) === 1);
ok("links drawn", (await diagram.locator("svg line").count()) >= 2, String(await diagram.locator("svg line").count()));
ok("connections listed in text", (await page.getByRole("list", { name: "Connections" }).getByText(/Velhunt game server: HTTPS and Socket\.IO/).count()) === 1);
await nodes.filter({ hasText: "Velhunt game server" }).click();
await page.waitForTimeout(300);
const panel = page.getByRole("region", { name: "Velhunt game server" });
ok("selecting a node fills the panel and focuses its heading", (await panel.count()) === 1 && (await page.evaluate(() => document.activeElement?.textContent)) === "Velhunt game server");
ok("panel lists related work", (await panel.getByRole("link", { name: "Velhunt" }).count()) === 1);
await page.keyboard.press("Escape");
ok("Escape returns focus to the node", await page.evaluate(() => document.activeElement?.getAttribute("aria-pressed") === "true"));
await page.screenshot({ path: `${out}/systems-internet-panel-1440.png` });

// Work, next, blocks
ok("work at this level: featured Velhunt", (await page.getByRole("heading", { name: "Work at this level" }).count()) === 1 && (await page.getByRole("link", { name: /case study/ }).count()) === 1);
ok("also at this level: This portfolio", (await page.getByRole("heading", { level: 4, name: "This portfolio" }).count()) === 1);
ok("three info blocks", (await page.getByRole("heading", { level: 2, name: /^(What lives here|How I secure it|Tools I use)$/ }).count()) === 3);
ok("no placeholder text", !/placeholder/i.test(await page.locator("main").innerText()));

// Trace a request: two traces
await page.getByRole("button", { name: "A page of this site" }).click();
await page.waitForTimeout(300);
const stops = page.locator("[data-inspect=TraceRequest] ol > li");
ok("site trace has five stops", (await stops.count()) === 5);
ok("every stop shown (no coming soon)", (await stops.filter({ hasText: "Coming soon" }).count()) === 0);
ok("live path label", (await page.getByText("Live path: this site").count()) === 1);
ok("I worked here links", (await stops.getByText("I worked here:").count()) >= 1);
await page.getByRole("button", { name: "Next step" }).click();
ok("next step moves", (await stops.nth(1).getAttribute("aria-current")) === "step");
await page.getByRole("button", { name: "A Velhunt location update" }).click();
await page.waitForTimeout(300);
ok(
  "toggle switches trace",
  (await page.getByRole("button", { name: "A Velhunt location update" }).getAttribute("aria-pressed")) === "true" &&
    (await page.getByRole("button", { name: "A page of this site" }).getAttribute("aria-pressed")) === "false",
);
ok("Velhunt trace has six stops, from Phone GPS", (await stops.count()) === 6 && (await stops.first().innerText()).includes("Phone GPS"));
ok("Velhunt trace restarts at step 1", (await stops.nth(0).getAttribute("aria-current")) === "step");
await page.screenshot({ path: `${out}/systems-internet-velhunt-trace-1440.png`, fullPage: true });

// Every other level is live, with its own featured work
for (const [id, featured, next] of [
  ["edge", "Velhunt relay", true],
  ["network", "Angie", true],
  ["host", "VerseScape", true],
  ["containers", "Wazuh home SOC lab", true],
  ["os", "myshell", true],
]) {
  const q = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  q.on("pageerror", (e) => errors.push(e.message));
  await q.goto(base + "/systems/" + id, { waitUntil: "networkidle" });
  ok(`${id}: live, featured ${featured}`, (await q.getByRole("heading", { level: 3, name: featured }).count()) === 1 && (await q.getByRole("heading", { name: "Coming soon" }).count()) === 0);
  ok(`${id}: no placeholder text`, !/placeholder/i.test(await q.locator("main").innerText()));
  ok(`${id}: next at this level`, ((await q.getByText("Next at this level:").count()) === 1) === next);
  await q.close();
}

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

// Jump via gauge, OS end
await page.getByRole("navigation", { name: "Stack depth" }).first().getByRole("link", { name: /OS/ }).click();
await page.waitForURL("**/systems/os", { timeout: 8000 });
await page.waitForTimeout(700);
ok("gauge jump to OS", page.url().endsWith("/systems/os"));
ok("OS: no way down", (await page.locator("[data-inspect=LevelDiagram]").getByRole("link", { name: /Go deeper/ }).count()) === 0);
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
ok("mobile bar", await m.getByText("Level 4 of 6 · Host").isVisible());
ok(
  "mobile: nodes stacked, panel after the diagram, no sideways scroll",
  await m.evaluate(() => {
    const b = [...document.querySelectorAll("[data-inspect=LevelDiagram] ul button")].map((x) => x.getBoundingClientRect());
    const panel = document.querySelector("[data-inspect=LevelDiagram] section[role=region]").getBoundingClientRect();
    return b.every((r, i) => i === 0 || r.top > b[i - 1].top) && panel.top > b[b.length - 1].bottom && document.documentElement.scrollWidth === document.documentElement.clientWidth;
  }),
);
await m.screenshot({ path: `${out}/systems-host-375.png`, fullPage: true });
await m.goto(base + "/systems", { waitUntil: "networkidle" });
await m.screenshot({ path: `${out}/systems-overview-375.png` });

ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
await browser.close();
