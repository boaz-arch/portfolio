// Behaviour check for the site terminal: openers, commands, history, completion, navigation and reopen, focus return.
// node scripts/check-terminal.mjs <outDir>   (needs the dev or production server running)
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? ".";
const results = [];
const ok = (name, pass, info = "") => results.push(`${pass ? "PASS" : "FAIL"}  ${name}${info ? "  (" + info + ")" : ""}`);

const browser = await chromium.launch();
const c = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await c.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(e.message));

const dlg = page.getByRole("dialog", { name: "Site terminal" });
const input = page.getByLabel("Terminal command");
const logText = () => page.locator("[role=log]").innerText();
async function type(cmd) {
  await input.fill(cmd);
  await input.press("Enter");
  await page.waitForTimeout(150);
}

await page.goto(base + "/", { waitUntil: "networkidle" });
await page.waitForTimeout(800);

// Button opener and focus return
const btn = page.getByRole("button", { name: /Open terminal/ });
await btn.click();
ok("opens from button", await dlg.isVisible());
ok("input focused", await input.evaluate((el) => el === document.activeElement));
ok("greeting", (await logText()).includes("Type 'help'"));
await page.keyboard.press("Escape");
await page.waitForTimeout(100);
ok("Escape closes", !(await dlg.isVisible()));
ok("focus back on button", await btn.evaluate((el) => el === document.activeElement));

// Backquote opener
await page.locator("body").click({ position: { x: 1300, y: 850 } });
await page.keyboard.press("Backquote");
ok("opens on backquote", await dlg.isVisible());

await type("help");
ok("help lists groups", /Navigate[\s\S]*sudo hire boaz/.test(await logText()));
await type("whoami");
ok("whoami", (await logText()).includes("Boaz King"));
await type("projects");
ok("projects", (await logText()).includes("01"));
await type("lss");
ok("did you mean", (await logText()).includes("Did you mean 'ls'"));
await type("decode aGVsbG8gd29ybGQ=");
ok("decode", (await logText()).includes("hello world"));
await type("theme light");
ok("theme light", (await page.locator("html").getAttribute("data-theme")) === "light");
await type("theme dark");

// History and completion
await input.press("ArrowUp");
ok("history up", (await input.inputValue()) === "theme dark");
await input.fill("pw");
await input.press("Tab");
ok("tab completes", (await input.inputValue()) === "pwd ");
await input.fill("cd wo");
await input.press("Tab");
ok("tab completes arg", (await input.inputValue()) === "cd work ");

await type("clear");
ok("clear", (await logText()).trim() === "");

// Navigation: closes, travels, reopens
await type("cd work");
await page.waitForURL("**/work", { timeout: 8000 });
await page.waitForTimeout(1200);
ok("cd navigates", page.url().endsWith("/work"));
ok("reopens on arrival", await dlg.isVisible());
ok("says where", (await logText()).includes("Now at /work"));
ok("input focused after nav", await input.evaluate((el) => el === document.activeElement));
await page.screenshot({ path: `${out}/terminal-work-1440.png` });

await type("exit");
ok("exit closes", !(await dlg.isVisible()));

// Shortcut off: backquote does nothing
await page.getByRole("button", { name: "Open terminal" }).first().click();
await page.getByRole("button", { name: "Keyboard shortcut for terminal" }).click();
await page.keyboard.press("Escape");
await page.locator("body").click({ position: { x: 1300, y: 850 } });
await page.keyboard.press("Backquote");
ok("shortcut off respected", !(await dlg.isVisible()));

ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
console.log(results.join("\n"));
await browser.close();
