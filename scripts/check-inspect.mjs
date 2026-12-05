// Inspect layers on Home and /work: film drawn, legend values, System sheet, Escape turns all off.
// node scripts/check-inspect.mjs <outDir>
import { chromium } from "@playwright/test";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? ".";
const results = [];
const ok = (n, p, i = "") => results.push(`${p ? "PASS" : "FAIL"}  ${n}${i ? "  (" + i + ")" : ""}`);
const browser = await chromium.launch();

for (const [path, w, h] of [["/", 1440, 900], ["/work", 1440, 900], ["/", 375, 812]]) {
  const c = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await c.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const tag = `${path === "/" ? "home" : path.slice(1)}-${w}`;
  const t = (id) => page.locator(`[data-layer-toggle=${id}]:visible`).first();

  await t("ui").click();
  await page.waitForTimeout(1200);
  const uiLines = await page.locator("[data-film=ui] .film-line").count();
  ok(`${tag} UI film drawn`, uiLines > 10, `${uiLines} lines`);
  await page.screenshot({ path: `${out}/inspect-ui-${tag}.png` });
  await t("ui").click();

  await t("code").click();
  await page.waitForTimeout(1000);
  ok(`${tag} Code film drawn`, (await page.locator("[data-film=code] .film-line").count()) > 4);
  await page.screenshot({ path: `${out}/inspect-code-${tag}.png` });
  // Page source (DESIGN.md: Code layer → Page source), in the values list
  const list = page.getByRole("button", { name: "Show values as list" }).first();
  if (await list.isVisible().catch(() => false)) await list.click();
  else if (await page.locator("#inspect-legend button[aria-expanded=false]").count()) await page.locator("#inspect-legend button[aria-expanded=false]").first().click();
  await page.locator("[data-page-source] details").first().waitFor({ timeout: 8000 }).catch(() => {});
  const src = page.locator("[data-page-source]");
  const files = await src.locator("details").count();
  const paths = await src.locator("summary").allInnerTexts();
  ok(`${tag} page source lists the files`, files > 20 && paths.some((p) => p.includes("app/layout.tsx")) && paths.some((p) => p.includes("app/globals.css")), `${files} files`);
  ok(`${tag} challenge engine withheld`, !paths.some((p) => p.includes("lib/challenge/")) && (await src.getByText("lib/challenge/sim.tsx").count()) === 1);
  ok(`${tag} status counts the page source`, /page source: \d+ files/.test(await page.locator("[aria-live=polite].sr-only").allTextContents().then((a) => a.join(" "))));
  await src.locator("summary").first().click();
  await page.waitForTimeout(300);
  ok(`${tag} a file opens to its full code`, (await src.locator("[data-code-panel]").count()) === 1);
  await page.screenshot({ path: `${out}/inspect-page-source-${tag}.png` });
  await t("code").click();

  await t("system").click();
  await page.waitForTimeout(1200);
  const sys = w >= 1024 ? await page.locator("#system-sheet-title").isVisible() : (await page.getByText(/How this site is served/).count()) > 0;
  ok(`${tag} System shown`, sys);
  await page.screenshot({ path: `${out}/inspect-system-${tag}.png` });

  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  ok(`${tag} Escape turns off`, (await page.locator(".film, #system-sheet-title").count()) === 0);
  ok(`${tag} no errors`, errors.length === 0, errors.slice(0, 2).join(" | "));
  await c.close();
}
console.log(results.join("\n"));
await browser.close();
