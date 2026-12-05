// /hobbies: Off duty in the Eilat layout, achievements as pins (BRIEF.md: Hobbies; DESIGN.md: Off duty).
// node scripts/check-hobbies.mjs <outDir>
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
const target = (page) => page.evaluate(() => window.__geo.getTarget());
const settle = (page, ms = 1400) => page.waitForTimeout(ms);
const status = (page) => page.locator('[data-inspect="HobbyList"] p[aria-live]').innerText();
const button = (page, name) => page.getByRole("button", { name, exact: false });

{
  const page = await newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(base + "/hobbies", { waitUntil: "networkidle" });
  await settle(page, 2000);
  ok("one h1 'Hobbies'", (await page.locator("h1").allInnerTexts()).join() === "Hobbies");
  ok("location line: Eilat", (await page.locator('[data-inspect="LocationLine"]').innerText()).includes("Eilat"));
  ok("layout split, Eilat loaded", await page.evaluate(() => document.documentElement.dataset.layout === "split" && performance.getEntriesByType("resource").some((r) => r.name.endsWith("/geo/cities/hobbies.json"))));
  ok("map attribution", (await page.getByRole("link", { name: /OpenStreetMap contributors/ }).count()) === 1);
  const rest = await target(page);
  const pins = await page.evaluate(() => window.__geo.pins());
  ok("located achievements are pins", pins.length === 4, String(pins.length));
  ok("hobby filter group", (await page.getByRole("group", { name: "Show hobbies" }).getByRole("button").count()) === 4);
  ok("status: all", /Showing all 3 hobbies, 5 achievements/.test(await status(page)), await status(page));
  ok("each hobby is a section with an h2", (await page.locator('[data-inspect="HobbySection"] h2').count()) === 3);
  ok("stats are a definition list", (await page.locator('[data-inspect="HobbySection"] dl dt').count()) >= 5);
  await page.screenshot({ path: `${out}/hobbies-1440.png` });

  // Filter: one hobby, map fits its places
  await page.getByRole("group", { name: "Show hobbies" }).getByRole("button", { name: "Hiking" }).click();
  await settle(page);
  ok("filter: Hiking pressed, others hidden", (await page.locator('[data-inspect="HobbySection"]:visible').count()) === 1);
  ok("status: in Hiking", /Showing 2 achievements in Hiking/.test(await status(page)), await status(page));
  const fit = await target(page);
  ok("hobby fits its places (pulls out of Eilat)", fit.zoom < rest.zoom / 4 && fit.lat > 30, `zoom ${fit.zoom.toFixed(1)} vs ${rest.zoom.toFixed(1)}, lat ${fit.lat.toFixed(2)}`);
  await page.screenshot({ path: `${out}/hobbies-filter-hiking-1440.png` });

  // Achievement outside Eilat: regional view on it
  const hermon = button(page, "Winter ascent of Mount Hermon");
  await hermon.click();
  await settle(page);
  const t = await target(page);
  ok("achievement expands", (await hermon.getAttribute("aria-expanded")) === "true");
  ok("Hermon: map on it, regional view", Math.abs(t.lat - 33.416) < 1e-6 && t.zoom < rest.zoom / 4, `zoom ${t.zoom.toFixed(1)}`);
  await page.screenshot({ path: `${out}/hobbies-hermon-1440.png` });
  await page.setViewportSize({ width: 1400, height: 880 });
  await settle(page, 800);
  ok("resize keeps the focus", Math.abs((await target(page)).lat - 33.416) < 1e-6);
  await page.setViewportSize({ width: 1440, height: 900 });

  // All returns to Eilat
  await page.getByRole("group", { name: "Show hobbies" }).getByRole("button", { name: "All" }).click();
  await settle(page);
  const back = await target(page);
  ok("All returns to Eilat", Math.abs(back.lat - rest.lat) < 1e-6 && Math.abs(back.zoom - rest.zoom) < 1e-6);

  // Achievement inside Eilat: street level
  await button(page, "First 30 m dive").click();
  await settle(page);
  const nb = await target(page);
  ok("North Beach: stays at street level", Math.abs(nb.zoom - rest.zoom) < 1e-6 && Math.abs(nb.lat - 29.553) < 1e-6);

  // Pin → list
  await page.getByRole("group", { name: "Show hobbies" }).getByRole("button", { name: "All" }).click();
  await settle(page);
  const drawn = await page.evaluate(() => window.__geo.pins());
  const nbPin = drawn.find((p) => p.id === "a:north-beach-depth");
  ok("North Beach pin in the map area", !!nbPin && nbPin.x > 740, JSON.stringify(nbPin));
  if (nbPin) {
    await button(page, "First 30 m dive").click(); // collapse it first (focus selects it: the map pans to it)
    await settle(page, 1600);
    const pin = (await page.evaluate(() => window.__geo.pins())).find((p) => p.id === "a:north-beach-depth");
    await page.mouse.move(pin.x, pin.y);
    await page.waitForTimeout(500);
    ok("pin hover marks its achievement", await page.locator('[data-pin="a:north-beach-depth"]').evaluate((el) => el.hasAttribute("data-pin-hot")));
    await page.mouse.click(pin.x, pin.y);
    await page.waitForTimeout(800);
    const b = page.locator('[data-pin="a:north-beach-depth"] h3 button');
    ok("pin click expands and focuses the achievement", (await b.getAttribute("aria-expanded")) === "true" && (await b.evaluate((el) => el === document.activeElement)));
  }
  await page.close();
}

{
  const page = await newPage({ viewport: { width: 1024, height: 768 } });
  await page.goto(base + "/hobbies", { waitUntil: "load" });
  await settle(page, 1500);
  const g = await splitFits(page);
  ok("1024: split, nothing overflows", g.ok, JSON.stringify(g));
  await page.screenshot({ path: `${out}/hobbies-1024.png` });
  await page.close();
}

{
  const page = await newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  await page.goto(base + "/hobbies", { waitUntil: "load" });
  await settle(page, 1800);
  const g = await page.evaluate(() => ({ strip: "strip" in document.documentElement.dataset, scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth, pins: window.__geo.pins().length }));
  ok("375: strip with pins, no sideways scroll", g.strip && g.scroll === 0 && g.pins > 0, JSON.stringify(g));
  await page.screenshot({ path: `${out}/hobbies-375.png` });
  await page.close();
}

{
  // Reduced motion: a selection jumps, no in-between frames
  const page = await newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await page.goto(base + "/hobbies", { waitUntil: "load" });
  await settle(page, 1500);
  const zs = [];
  await page.exposeFunction("__rec", (z) => zs.push(z));
  const z0 = (await target(page)).zoom;
  await page.evaluate(() => {
    let n = 0;
    const f = () => {
      window.__rec(window.__geo.getCamera().zoom);
      if (++n < 60) requestAnimationFrame(f);
    };
    f();
  });
  await button(page, "Winter ascent of Mount Hermon").click();
  await settle(page, 1200);
  const z1 = (await target(page)).zoom;
  ok("reduced motion: the map jumps", zs.every((z) => Math.abs(z - z0) < 1e-6 || Math.abs(z - z1) < 1e-6));
  await page.close();
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(base + "/hobbies", { waitUntil: "load" });
  ok("no-JS: every hobby and achievement listed", (await page.locator("section h2").count()) === 3 && (await page.locator("section li h3").count()) === 5);
  await ctx.close();
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => localStorage.setItem("theme", "light"));
  const page = await ctx.newPage();
  await page.goto(base + "/hobbies", { waitUntil: "load" });
  await settle(page, 2000);
  await page.screenshot({ path: `${out}/hobbies-light-1440.png` });
  await ctx.close();
}

ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
