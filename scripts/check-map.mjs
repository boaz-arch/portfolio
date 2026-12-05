// Behaviour check for the map Home: flights, cards, navigation, Back/Forward, dialog, mobile, reduced motion.
// node scripts/check-map.mjs <outDir>   (needs the dev or production server running)
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
// Expected places come from content/locations.ts (hand-edited), not hard-coded names.
const placeOf = (id) => {
  const src = readFileSync(new URL("../content/locations.ts", import.meta.url), "utf8");
  const block = src.slice(src.indexOf(`id: "${id}"`)).split("route:")[0];
  const get = (k) => block.match(new RegExp(`${k}: "?([^",\n]+)`))[1].trim();
  return { name: get("name"), lat: Math.abs(+get("lat")).toFixed(2), lon: Math.abs(+get("lon")).toFixed(2) };
};
const WORK = placeOf("work");
const SECURITY = placeOf("security");

const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? ".";
const results = [];
const ok = (name, pass, info = "") => results.push(`${pass ? "PASS" : "FAIL"}  ${name}${info ? "  (" + info + ")" : ""}`);

const browser = await chromium.launch();

async function ctx(opts = {}) {
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await c.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return { c, page, errors };
}
const coords = (page) => page.locator("[data-inspect=CoordsLine]").textContent();

// ---- Desktop, full motion ----
{
  const { c, page, errors } = await ctx();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  const rest = await coords(page);
  ok("rest coordinates", rest.includes("Jerusalem") && rest.includes("31.78"), rest);

  const work = page.getByRole("link", { name: "Work" });
  await work.hover();
  await page.waitForTimeout(350);
  const mid = await coords(page);
  await page.screenshot({ path: `${out}/flight-mid-1440.png` });
  await page.waitForTimeout(700);
  const end = await coords(page);
  ok("hover flies (mid-flight values differ)", mid !== rest && mid !== end, mid);
  ok(`hover lands on ${WORK.name}`, end.includes(WORK.name) && end.includes(WORK.lat) && end.includes(WORK.lon), end);
  const card = await page.locator(".menu-card").count();
  ok("description card shown on hover", card === 1);
  const desc = await work.evaluate((el) => document.getElementById(el.getAttribute("aria-describedby"))?.textContent ?? "");
  ok("aria-describedby text", desc.includes("Projects across"), desc.slice(0, 40));
  await page.screenshot({ path: `${out}/hover-work-1440.png` });

  // Short hop: Eilat zooms in on the region
  await page.getByRole("link", { name: "Hobbies" }).hover();
  await page.waitForTimeout(1000);
  ok("hover Hobbies lands on Eilat", (await coords(page)).includes("Eilat"));
  await page.screenshot({ path: `${out}/hover-hobbies-1440.png` });

  // Leave: drift back
  await page.mouse.move(1000, 850);
  await page.waitForTimeout(1100);
  ok("drift back to rest", (await coords(page)).includes("31.78") && (await coords(page)).startsWith("Jerusalem"), await coords(page));

  // Keyboard: focus shows the card; Escape hides it
  await page.getByRole("link", { name: "Security" }).focus();
  await page.waitForTimeout(900);
  ok(`focus flies to ${SECURITY.name}`, (await coords(page)).includes(SECURITY.name));
  ok("card on focus", (await page.locator(".menu-card").count()) === 1);
  await page.keyboard.press("Escape");
  ok("Escape hides card", (await page.locator(".menu-card").count()) === 0);

  // "?" dialog
  const q = page.getByRole("button", { name: "About this site" });
  await q.click();
  const focusedH2 = await page.evaluate(() => document.activeElement?.tagName + ":" + document.activeElement?.textContent);
  ok("dialog opens, focus on heading", focusedH2.startsWith("H2:How this site works"), focusedH2);
  await page.screenshot({ path: `${out}/dialog-1440.png` });
  await page.keyboard.press("Escape");
  const back = await page.evaluate(() => document.activeElement?.textContent?.trim());
  ok("Escape closes, focus back on ?", back?.includes("About this site") ?? false, back);

  // Navigate Home -> Work, then Back and Forward
  await page.getByRole("link", { name: "Work" }).click();
  await page.waitForURL("**/work");
  await page.waitForTimeout(1200);
  ok("click Work navigates", page.url().endsWith("/work"));
  ok("geo mode section", (await page.evaluate(() => document.documentElement.dataset.geo)) === "section");
  ok("h1 focused after nav", (await page.evaluate(() => document.activeElement?.textContent)) === "Work");
  await page.screenshot({ path: `${out}/after-enter-work-1440.png` });

  await page.mouse.move(1000, 850); // off the menu, so Home doesn't preview under the pointer
  await page.goBack();
  await page.waitForTimeout(1200);
  ok("Back returns to Home", new URL(page.url()).pathname === "/", page.url());
  ok("Home h1 after Back", (await page.locator("h1").textContent())?.includes("King") ?? false);
  ok("no header on Home after Back", (await page.locator("header").count()) === 0);
  ok("map back at rest after Back", (await coords(page)).includes("31.78") && (await coords(page)).startsWith("Jerusalem"), await coords(page));

  await page.goForward();
  await page.waitForTimeout(1200);
  ok("Forward returns to Work", page.url().endsWith("/work"));

  // Work -> Accessibility -> Back
  await page.getByRole("link", { name: "Accessibility statement" }).click();
  await page.waitForURL("**/accessibility");
  await page.waitForTimeout(900);
  await page.goBack();
  await page.waitForTimeout(900);
  ok("Back from Accessibility to Work", page.url().endsWith("/work"), page.url());

  // Work -> case study -> Back
  await page.locator("article a").first().click();
  await page.waitForURL("**/work/**");
  await page.waitForTimeout(900);
  await page.goBack();
  await page.waitForTimeout(900);
  ok("Back from case study to Work", page.url().endsWith("/work"), page.url());

  // Return to map
  await page.getByRole("link", { name: "Return to map" }).click();
  await page.waitForURL(base + "/");
  await page.waitForTimeout(900);
  ok("Return to map goes Home", new URL(page.url()).pathname === "/");
  await page.goBack();
  await page.waitForTimeout(900);
  ok("Back after Return to map", page.url().endsWith("/work"), page.url());

  ok("no console errors (desktop)", errors.length === 0, errors.join(" | "));
  await c.close();
}

// ---- Reduced motion ----
{
  const { c, page, errors } = await ctx({ reducedMotion: "reduce" });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.getByRole("link", { name: "Systems" }).hover();
  await page.waitForTimeout(150);
  ok("reduced: coordinates jump at once", (await coords(page)).includes("43.65"), await coords(page));
  await page.getByRole("link", { name: "Systems" }).click().catch(() => {});
  await page.waitForTimeout(800);
  await page.goto(base + "/work");
  await page.waitForTimeout(500);
  await page.getByRole("link", { name: "Accessibility statement" }).click();
  await page.waitForURL("**/accessibility");
  await page.goBack();
  await page.waitForTimeout(600);
  ok("reduced: Back works", page.url().endsWith("/work"), page.url());
  ok("no console errors (reduced)", errors.filter((e) => !e.includes("404")).length === 0, errors.join(" | "));
  await c.close();
}

// ---- Mobile ----
{
  const { c, page, errors } = await ctx({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const btn = page.getByRole("button", { name: "Work" });
  ok("mobile: items are buttons", (await btn.count()) === 1);
  await btn.tap();
  await page.waitForTimeout(900);
  ok("mobile: tap expands", (await btn.getAttribute("aria-expanded")) === "true");
  ok("mobile: tap previews (map flies)", (await coords(page)).includes(WORK.name));
  await page.screenshot({ path: `${out}/mobile-preview-375.png` });
  await page.getByRole("link", { name: "Enter Work" }).tap();
  await page.waitForURL("**/work");
  await page.waitForTimeout(900);
  ok("mobile: Enter link navigates", page.url().endsWith("/work"));
  await page.screenshot({ path: `${out}/mobile-work-375.png` });
  await page.goBack();
  await page.waitForTimeout(900);
  ok("mobile: Back returns Home", new URL(page.url()).pathname === "/");
  ok("no console errors (mobile)", errors.length === 0, errors.join(" | "));
  await c.close();
}

// ---- No JavaScript ----
{
  const { c, page } = await ctx({ javaScriptEnabled: false });
  await page.goto(base + "/");
  const links = await page.locator("nav[aria-label=Sections] a").count();
  ok("no-JS: six menu links", links === 6, String(links));
  ok("no-JS: How this site works visible", await page.getByRole("heading", { name: "How this site works" }).isVisible());
  ok("no-JS: ? button hidden", !(await page.getByRole("button", { name: "About this site" }).isVisible()));
  await c.close();
}

await browser.close();
console.log(results.join("\n"));
