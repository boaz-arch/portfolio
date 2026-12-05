// /hobbies: Off duty in the Eilat layout, hike pins and the trail map (BRIEF.md: Hobbies, Trail map; DESIGN.md: Off duty).
// node scripts/check-hobbies.mjs <outDir>
import { readdirSync, statSync } from "node:fs";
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
const hike = (page, name) => page.locator("li h3 button", { hasText: name });
const filterBtn = (page, name) => page.getByRole("group", { name: "Show hobbies" }).getByRole("button", { name, exact: true });
const trail = (page) => page.evaluate(() => { const t = window.__geo.trail(); return t && { id: t.data.id, planned: t.planned, progress: t.progress, alpha: t.alpha, bbox: t.data.bbox }; });
const trailFiles = (page) => page.evaluate(() => performance.getEntriesByType("resource").map((r) => r.name).filter((n) => n.includes("/geo/trails/")).map((n) => n.split("/").pop()));
/** Is the trail's bbox inside the map area on screen (the camera's projection, as the geo layer draws it)? */
const fitsMap = (page, bbox) =>
  page.evaluate((b) => {
    const c = window.__geo.getCamera();
    const vw = innerWidth, vh = innerHeight;
    const ky = (c.zoom * Math.max(vw, vh)) / 360;
    const kx = ky * Math.cos((c.lat * Math.PI) / 180);
    const x = (lon) => c.ax * vw + (lon - c.lon) * kx;
    const y = (lat) => c.ay * vh - (lat - c.lat) * ky;
    const m = document.querySelector(".geo-map").getBoundingClientRect();
    const box = { l: x(b[0]), r: x(b[2]), t: y(b[3]), b: y(b[1]) };
    return { ok: box.l >= m.left && box.r <= m.right && box.t >= m.top && box.b <= m.bottom, box, map: { l: m.left, r: m.right, t: m.top, b: m.bottom } };
  }, bbox);

// Trail files: baked, small
{
  const dir = new URL("../public/geo/trails/", import.meta.url);
  const files = readdirSync(dir);
  const sizes = files.map((f) => [f, statSync(new URL(f, dir)).size]);
  ok("trail files baked, each < 60 KB", files.length === 6 && sizes.every(([, s]) => s < 60 * 1024), sizes.map(([f, s]) => `${f} ${(s / 1024).toFixed(1)}K`).join(", "));
}

{
  const page = await newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(base + "/hobbies", { waitUntil: "networkidle" });
  await settle(page, 2000);
  ok("one h1 'Hobbies'", (await page.locator("h1").allInnerTexts()).join() === "Hobbies");
  ok("location line: Eilat", (await page.locator('[data-inspect="LocationLine"]').innerText()).includes("Eilat"));
  ok("layout split, Eilat loaded", await page.evaluate(() => document.documentElement.dataset.layout === "split" && performance.getEntriesByType("resource").some((r) => r.name.endsWith("/geo/cities/hobbies.json"))));
  ok("OpenStreetMap credited", (await page.getByRole("link", { name: /OpenStreetMap contributors/ }).count()) === 1);
  const rest = await target(page);
  ok("hobby filter group", (await page.getByRole("group", { name: "Show hobbies" }).getByRole("button").count()) === 5);
  ok("status: all", /Showing all 4 hobbies, 5 achievements/.test(await status(page)), await status(page));
  ok("each hobby is a section with an h2", (await page.locator('[data-inspect="HobbySection"] h2').count()) === 4);
  ok("no placeholder text", !/placeholder/i.test(await page.locator("main").innerText()));
  ok("cooking specialties as text", (await page.getByText(/Specialties: Desserts, lasagna/).count()) === 1);
  ok("Next up line", (await page.getByText(/The full Israel National Trail in one go/).count()) === 1);
  ok("no trail file loaded before anything is selected", (await trailFiles(page)).length === 0);
  const et = page.locator("li[data-pin]").filter({ has: page.locator("h3 button", { hasText: "Eilat → Timna" }) });
  ok("Eilat → Timna: start → finish as text, 54 km, 15 h", /Eilat → Timna Park/.test(await et.innerText()) && /54 km/.test(await et.innerText()) && /15 h/.test(await et.innerText()));
  await page.screenshot({ path: `${out}/hobbies-1440.png` });

  // Hover prefetches; focus prefetches and never moves the map
  await hike(page, "Golan Trail").hover();
  await page.waitForTimeout(500);
  ok("hover prefetches its trail", (await trailFiles(page)).includes("golan-trail.json"));
  await hike(page, "Jisr az-Zarqa").focus();
  await page.waitForTimeout(900);
  const t0 = await target(page);
  ok("focus prefetches, the map stays", (await trailFiles(page)).includes("jisr-tel-aviv.json") && Math.abs(t0.lat - rest.lat) < 1e-9 && !(await trail(page)));

  // Select a hike: fit, then trace
  await hike(page, "Eilat → Timna").click();
  const samples = [];
  for (let i = 0; i < 14; i++) {
    samples.push((await trail(page))?.progress ?? -1);
    await page.waitForTimeout(180);
  }
  await settle(page, 1200);
  const tr = await trail(page);
  ok("hike selected: trail shown and fully traced", tr?.id === "eilat-timna" && tr.progress === 1 && !tr.planned, JSON.stringify(tr && { ...tr, bbox: undefined }));
  ok("the trace runs after the flight (0 first, then growing to 1)", samples[0] === 0 && samples.some((p) => p > 0 && p < 1), samples.map((p) => p.toFixed(2)).join(" "));
  const f1 = await fitsMap(page, tr.bbox);
  ok("the whole trail fits the map area", f1.ok, JSON.stringify(f1));
  ok("focus stays in the list", await hike(page, "Eilat → Timna").evaluate((el) => el === document.activeElement));
  await page.screenshot({ path: `${out}/hobbies-trail-eilat-timna-1440.png` });

  // Hike to hike: straight there, never back to Eilat
  await page.evaluate(() => {
    window.__lats = [];
    const f = () => {
      window.__lats.push(window.__geo.getTarget().lat);
      if (window.__lats.length < 120) requestAnimationFrame(f);
    };
    f();
  });
  await hike(page, "Sea to Sea").click();
  await settle(page, 2600);
  const lats = await page.evaluate(() => window.__lats);
  const s2s = await trail(page);
  ok("hike to hike: no return to Eilat in between", lats.every((l) => Math.abs(l - rest.lat) > 1e-6), `${lats.length} samples`);
  ok("Sea to Sea traced and fitted", s2s?.id === "sea-to-sea" && s2s.progress === 1 && (await fitsMap(page, s2s.bbox)).ok);
  const s2sLi = page.locator("li[data-pin]").filter({ has: page.locator("h3 button", { hasText: "Sea to Sea" }) });
  ok("every completion listed, the fastest in words", (await s2sLi.locator("ol li").count()) === 5 && (await s2sLi.locator("ol li", { hasText: "Fastest" }).innerText()).includes("16:08 h"));
  ok("a multi-year hike shows its period", (await s2sLi.innerText()).includes("2025–2026"));
  await page.screenshot({ path: `${out}/hobbies-trail-sea-to-sea-1440.png` });
  await page.setViewportSize({ width: 1400, height: 880 });
  await settle(page, 800);
  ok("resize keeps the trail fitted", (await fitsMap(page, s2s.bbox)).ok);
  await page.setViewportSize({ width: 1440, height: 900 });
  await settle(page, 600);

  // Closing the shown hike returns to Eilat
  await hike(page, "Sea to Sea").click();
  await settle(page, 1600);
  const back = await target(page);
  ok("closing the hike returns to Eilat", !(await trail(page)) && Math.abs(back.lat - rest.lat) < 1e-6 && Math.abs(back.zoom - rest.zoom) < 1e-6);

  // Planned: dashed line, toggle pressed, file loaded only now
  const planned = page.getByRole("button", { name: "Show planned route on map" });
  await planned.click();
  await settle(page, 2000);
  const pl = await trail(page);
  ok("planned line: pressed, shown, int.json loaded on demand", (await planned.getAttribute("aria-pressed")) === "true" && pl?.planned && pl.id === "int" && pl.alpha === 1 && (await trailFiles(page)).includes("int.json"));
  ok("planned line fits the map", (await fitsMap(page, pl.bbox)).ok);
  await page.screenshot({ path: `${out}/hobbies-planned-1440.png` });

  // A hobby without hikes, then All: no trail, back to Eilat
  await filterBtn(page, "Cooking").click();
  await settle(page, 1600);
  ok("a hobby without hikes: no trail, Eilat", !(await trail(page)) && Math.abs((await target(page)).lat - rest.lat) < 1e-6 && /Showing Cooking, no achievements listed/.test(await status(page)), await status(page));
  await filterBtn(page, "Thru-hiking").click();
  await settle(page, 1600);
  const fit = await target(page);
  ok("Thru-hiking fits its hikes (pulls out of Eilat)", fit.zoom < rest.zoom / 4 && /Showing 5 achievements in Thru-hiking/.test(await status(page)), `zoom ${fit.zoom.toFixed(1)}`);
  const pins = await page.evaluate(() => window.__geo.pins());
  ok("each hike is a pin at its start", pins.length === 5, String(pins.length));

  // Pin → list
  const golan = pins.find((p) => p.id === "a:golan-trail");
  if (golan) {
    await page.mouse.move(golan.x, golan.y);
    await page.waitForTimeout(500);
    ok("pin hover marks its hike", await page.locator('[data-pin="a:golan-trail"]').evaluate((el) => el.hasAttribute("data-pin-hot")));
    await page.mouse.click(golan.x, golan.y);
    await settle(page, 2800);
    const b = hike(page, "Golan Trail");
    const g = await trail(page);
    ok("pin click: expands, focuses, draws its trail", (await b.getAttribute("aria-expanded")) === "true" && (await b.evaluate((el) => el === document.activeElement)) && g?.id === "golan-trail" && g.progress === 1);
    ok("the selected hike's pin gives way to the start marker", !(await page.evaluate(() => window.__geo.pins())).some((p) => p.id === "a:golan-trail"));
  } else ok("Golan pin drawn", false);
  await filterBtn(page, "All").click();
  await settle(page, 1600);
  ok("All: no trail, Eilat", !(await trail(page)) && Math.abs((await target(page)).zoom - rest.zoom) < 1e-6);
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
  const g = await page.evaluate(() => ({ strip: "strip" in document.documentElement.dataset, scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
  ok("375: strip, no sideways scroll", g.strip && g.scroll === 0, JSON.stringify(g));
  await hike(page, "Golan Trail").click();
  await settle(page, 2800);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(300);
  const t = await trail(page);
  ok("375: the strip fits the trail", t?.progress === 1 && (await fitsMap(page, t.bbox)).ok, JSON.stringify(await fitsMap(page, t.bbox)));
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/hobbies-375-golan.png` });
  await page.close();
}

{
  // Reduced motion: no flight, no trace: the camera jumps and the whole line appears at once
  const page = await newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await page.goto(base + "/hobbies", { waitUntil: "load" });
  await settle(page, 1500);
  const rec = [];
  await page.exposeFunction("__rec", (z, p) => rec.push([z, p]));
  const z0 = (await target(page)).zoom;
  await page.evaluate(() => {
    let n = 0;
    const f = () => {
      const t = window.__geo.trail();
      window.__rec(window.__geo.getCamera().zoom, t ? t.progress : -1);
      if (++n < 90) requestAnimationFrame(f);
    };
    f();
  });
  await hike(page, "Golan Trail").click();
  await settle(page, 1800);
  const z1 = (await target(page)).zoom;
  ok("reduced motion: the map jumps", rec.every(([z]) => Math.abs(z - z0) < 1e-6 || Math.abs(z - z1) < 1e-6));
  ok("reduced motion: the line appears whole", rec.every(([, p]) => p === -1 || p === 0 || p === 1) && (await trail(page))?.progress === 1);
  await page.close();
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(base + "/hobbies", { waitUntil: "load" });
  ok("no-JS: every hobby and hike listed, with completions", (await page.locator("section h2").count()) === 4 && (await page.locator("section li h3").count()) === 5 && (await page.locator("ol li", { hasText: "Fastest" }).isVisible()));
  await ctx.close();
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => localStorage.setItem("theme", "light"));
  const page = await ctx.newPage();
  await page.goto(base + "/hobbies", { waitUntil: "load" });
  await settle(page, 1800);
  await hike(page, "Tel Aviv → Jerusalem").click();
  await settle(page, 2800);
  await page.screenshot({ path: `${out}/hobbies-light-trail-1440.png` });
  await ctx.close();
}

ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
