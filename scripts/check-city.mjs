// Section city maps: every section's city, layouts, strip, travel; Work pins, list link, case studies
// (DESIGN.md: Section city maps, Work city map).
// node scripts/check-city.mjs <outDir>
import { chromium } from "@playwright/test";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? ".";
const results = [];
const ok = (n, p, i = "") => results.push(`${p ? "PASS" : "FAIL"}  ${n}${i ? "  (" + i + ")" : ""}`);
const browser = await chromium.launch();
const errors = [];
const newPage = async (opts) => {
  const p = await (await browser.newContext(opts)).newPage();
  p.setDefaultTimeout(15000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && !m.text().includes("404 (Not Found)") && errors.push(m.text()));
  return p;
};
// Water-coloured pixels on the map canvas: proof the city layer is drawn.
const water = (page) =>
  page.evaluate(() => {
    const cv = document.querySelector(".geo-map canvas");
    const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
    let n = 0;
    for (let p = 0; p < d.length; p += 16) if (d[p] === 0x0b && d[p + 1] === 0x10 && d[p + 2] === 0x14) n++;
    return n;
  });

// Desktop: direct load
{
  const page = await newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(base + "/work", { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  ok("1440: city data fetched", await page.evaluate(() => performance.getEntriesByType("resource").some((r) => r.name.endsWith("/geo/cities/work.json"))));
  ok("1440: sea drawn", (await water(page)) > 1000, String(await water(page)));
  ok("1440: full strength", (await page.evaluate(() => getComputedStyle(document.querySelector(".geo-map")).opacity)) === "1");
  ok("1440: attribution", (await page.getByRole("link", { name: /OpenStreetMap contributors/ }).count()) === 1);
  ok("1440: no strip", !(await page.evaluate(() => "strip" in document.documentElement.dataset)));
  const split = await page.evaluate(() => {
    const panel = document.querySelector(".page-panel").getBoundingClientRect();
    const map = document.querySelector(".geo-map").getBoundingClientRect();
    return { panelRight: Math.round(panel.right), mapLeft: Math.round(map.left), mapTop: Math.round(map.top), bg: getComputedStyle(document.querySelector(".page-panel")).backgroundColor };
  });
  ok("1440: split — map starts where the panel ends", Math.abs(split.panelRight - split.mapLeft) <= 1 && split.mapTop === 64, JSON.stringify(split));
  ok("1440: panel is solid", split.bg !== "rgba(0, 0, 0, 0)", split.bg);
  await page.screenshot({ path: `${out}/work-1440.png` });
  await page.close();
}

// Mobile: Home → Work dives into the strip; the strip scrolls away
{
  const page = await newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: "Work" }).tap();
  await page.waitForTimeout(600);
  await page.getByRole("link", { name: "Enter Work" }).tap();
  await page.waitForURL("**/work", { timeout: 8000 });
  await page.waitForTimeout(3000);
  const strip = await page.evaluate(() => {
    const s = document.querySelector(".map-strip").getBoundingClientRect();
    const m = document.querySelector(".geo-map").getBoundingClientRect();
    return { s: [s.top, s.height].map(Math.round), m: [m.top, m.height].map(Math.round), on: "strip" in document.documentElement.dataset };
  });
  ok("375: strip mode on", strip.on);
  ok("375: map sits in the strip", Math.abs(strip.s[0] - strip.m[0]) <= 1 && Math.abs(strip.s[1] - strip.m[1]) <= 1, JSON.stringify(strip));
  ok("375: sea drawn in strip (dive landed)", (await water(page)) > 200, String(await water(page)));
  await page.screenshot({ path: `${out}/work-375.png` });
  await page.evaluate(() => window.scrollTo(0, 300));
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => {
    const s = document.querySelector(".map-strip").getBoundingClientRect();
    const m = document.querySelector(".geo-map").getBoundingClientRect();
    return [Math.round(s.top), Math.round(m.top)];
  });
  ok("375: strip scrolls with the page", Math.abs(after[0] - after[1]) <= 1, after.join(" vs "));
  await page.screenshot({ path: `${out}/work-375-scrolled.png` });
  await page.close();
}

// Pins: a row highlights its pin (white fill); a filter dims non-matching pins; a case study highlights its own.
{
  const page = await newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(base + "/work", { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  // Pixel inside the pin, off its number: bright when highlighted.
  const pinFill = (lat, lon) =>
    page.evaluate(
      ([lat, lon]) => {
        // Viewport space (DESIGN.md: Section city maps → Camera), shifted by the canvas's own offset.
        const cv = document.querySelector(".geo-map canvas");
        const wrap = cv.parentElement;
        const c = window.__geo.getCamera();
        const vw = document.documentElement.clientWidth, vh = innerHeight;
        const ky = (c.zoom * Math.max(vw, vh)) / 360, kx = ky * Math.cos((c.lat * Math.PI) / 180);
        const x = c.ax * vw - wrap.offsetLeft + (lon - c.lon) * kx, y = c.ay * vh - wrap.offsetTop - (lat - c.lat) * ky;
        const s = cv.width / cv.clientWidth;
        const d = cv.getContext("2d").getImageData(Math.round((x + 7) * s), Math.round((y - 4) * s), 1, 1).data;
        return { sum: d[0] + d[1] + d[2], x: Math.round(x), y: Math.round(y) };
      },
      [lat, lon],
    );
  const one = [11.1829, -60.803]; // project 01, Buccoo
  const before = await pinFill(...one);
  ok("pin 01 drawn, not highlighted", before.sum > 0 && before.sum < 200, JSON.stringify(before));
  await page.locator("main ul li").filter({ has: page.getByRole("heading", { level: 2, name: /Project one/ }) }).hover();
  await page.waitForTimeout(700);
  const hi = await pinFill(...one);
  ok("row hover highlights its pin", hi.sum > 500, JSON.stringify(hi));
  await page.screenshot({ path: `${out}/work-pin-hover-1440.png` });
  await page.mouse.move(700, 120);
  await page.waitForTimeout(700);
  ok("leaving the row clears the highlight", (await pinFill(...one)).sum < 200);
  // Pin → list (DESIGN.md: Work city map → Pin → list)
  const drawn = await page.evaluate(() => window.__geo.pins());
  const p3 = drawn.find((p) => p.id.startsWith("p:") && !p.id.endsWith("one")) ?? drawn[0];
  const rowSel = `[data-pin="${p3.id}"]`;
  await page.evaluate(() => scrollTo(0, 0));
  await page.mouse.move(p3.x, p3.y);
  await page.waitForTimeout(900);
  const hov = await page.evaluate((sel) => {
    const row = document.querySelector(sel);
    const r = row.getBoundingClientRect();
    const link = row.querySelector(".link-draw");
    return { hot: row.hasAttribute("data-pin-hot"), cursor: document.documentElement.style.cursor, inView: r.top < innerHeight && r.bottom > 64, underline: getComputedStyle(link).backgroundSize };
  }, rowSel);
  ok("pin hover marks its row, pointer cursor", hov.hot && hov.cursor === "pointer" && hov.underline.startsWith("100%"), JSON.stringify(hov));
  ok("pin hover brings its row into view", hov.inView, JSON.stringify(hov));
  await page.screenshot({ path: `${out}/work-pin-to-row-1440.png` });
  await page.mouse.move(600, 120);
  await page.waitForTimeout(300);
  ok("leaving the pin clears the row", !(await page.evaluate((sel) => document.querySelector(sel).hasAttribute("data-pin-hot"), rowSel)));
  await page.waitForTimeout(700); // crossing rows pans the map; let it settle back
  const exp = (await page.evaluate(() => window.__geo.pins())).find((p) => p.id.startsWith("e:"));
  await page.mouse.click(exp.x, exp.y);
  await page.waitForTimeout(800);
  ok("experience pin opens its details", await page.evaluate((id) => document.querySelector(`[data-pin="${id}"] details`).open, exp.id));
  await page.evaluate((id) => (document.querySelector(`[data-pin="${id}"] details`).open = false), exp.id);
  await page.mouse.move(600, 120);
  await page.waitForTimeout(700);
  const p3now = (await page.evaluate(() => window.__geo.pins())).find((p) => p.id === p3.id);
  await page.mouse.click(p3now.x, p3now.y);
  await page.waitForURL(`**/work/${p3.id.slice(2)}`, { timeout: 8000 }).catch(() => {});
  ok("project pin opens its case study", page.url().endsWith(`/work/${p3.id.slice(2)}`), page.url());
  await page.goto(base + "/work", { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  ok("location line section word is neutral", await page.evaluate(() => {
    const s = document.querySelector('[data-inspect="LocationLine"] span');
    return getComputedStyle(s).color === getComputedStyle(document.querySelector("h1")).color;
  }));
  // Experiences: listed, square pins, open pans
  ok("experience section", (await page.getByRole("heading", { level: 2, name: "Experience" }).count()) === 1);
  await page.locator("details summary").first().click();
  ok("experience expands", await page.locator("details").first().evaluate((d) => d.open));
  // Case study: its own pin highlighted at the margin anchor, no world crosshair
  await page.goto(base + "/work/placeholder-project-one", { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  const t = await page.evaluate(() => window.__geo.getTarget());
  ok("case study camera on its pin", Math.abs(t.lat - one[0]) < 1e-6 && Math.abs(t.lon - one[1]) < 1e-6, `${t.lat},${t.lon} zoom ${Math.round(t.zoom)}`);
  ok("case study pin highlighted", (await pinFill(...one)).sum > 400);
  await page.screenshot({ path: `${out}/case-study-pin-1440.png` });
  await page.close();
}

// Every section: its own city, the right layout, attribution (DESIGN.md: Section city maps)
{
  const page = await newPage({ viewport: { width: 1440, height: 900 } });
  const fetched = () => page.evaluate(() => performance.getEntriesByType("resource").filter((r) => r.name.includes("/geo/cities/")).map((r) => r.name.split("/").pop()));
  for (const [path, id, kind] of [
    ["/security", "security", "split"],
    ["/systems", "systems", "split"],
    ["/about", "about", "split"],
    ["/systems/host", "systems", "full"],
    ["/accessibility", null, "world"],
  ]) {
    await page.goto(base + path, { waitUntil: "load" });
    await page.waitForTimeout(2000);
    const files = await fetched();
    const layout = await page.evaluate(() => document.documentElement.dataset.layout);
    ok(`${path}: layout ${kind}`, layout === kind, layout);
    ok(`${path}: loads ${id ?? "no city"} only`, id ? files.length === 1 && files[0] === `${id}.json` : files.length === 0, files.join(","));
    if (kind === "split") {
      const g = await page.evaluate(() => ({
        panel: Math.round(document.querySelector(".page-panel").getBoundingClientRect().right),
        map: Math.round(document.querySelector(".geo-map").getBoundingClientRect().left),
        scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));
      ok(`${path}: split, no sideways scroll`, Math.abs(g.panel - g.map) <= 1 && g.scroll === 0, JSON.stringify(g));
    }
    if (id) ok(`${path}: attribution`, (await page.getByRole("link", { name: /OpenStreetMap contributors/ }).count()) === 1);
    await page.screenshot({ path: `${out}/${path.slice(1).replace("/", "-")}-1440.png` });
  }
  // Travel: Jerusalem → Eilat pulls out to the region, not the world; Eilat → Toronto shows the world.
  await page.goto(base + "/about", { waitUntil: "load" });
  await page.waitForTimeout(2000);
  // Recorded on the test side, so a full page load mid-trip cannot lose it.
  let zs = [];
  await page.exposeFunction("__rec", (z) => zs.push(z));
  const trip = async (name) => {
    zs = [];
    await page.evaluate(() => {
      let n = 0;
      const f = () => {
        window.__rec(window.__geo.getCamera().zoom);
        if (++n < 120) requestAnimationFrame(f);
      };
      f();
    });
    await page.locator("header nav").getByRole("link", { name }).click();
    await page.waitForTimeout(2600);
    return Math.min(...zs);
  };
  const regional = await trip("Hobbies");
  ok("Jerusalem → Eilat: regional pull-out", regional > 40 && regional < 200, regional.toFixed(1));
  const far = await trip("Systems");
  ok("Eilat → Toronto: world pull-out", far < 6, far.toFixed(2));
  await page.close();
}

// Mobile: strip on another section
{
  const page = await newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  await page.goto(base + "/security", { waitUntil: "load" });
  await page.waitForTimeout(2000);
  const g = await page.evaluate(() => ({
    strip: "strip" in document.documentElement.dataset,
    h: Math.round(document.querySelector(".geo-map").getBoundingClientRect().height),
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  ok("375 /security: strip 30svh, no sideways scroll", g.strip && Math.abs(g.h - Math.round(812 * 0.3)) <= 2 && g.scroll === 0, JSON.stringify(g));
  await page.screenshot({ path: `${out}/security-375.png` });
  await page.close();
}

// 1024: the narrowest split panel; nothing in it overflows (DESIGN.md: Section city maps → Layout)
{
  const page = await newPage({ viewport: { width: 1024, height: 768 } });
  for (const path of ["/work", "/security", "/systems", "/about"]) {
    await page.goto(base + path, { waitUntil: "load" });
    await page.waitForTimeout(1800);
    const g = await page.evaluate(() => {
      const panel = document.querySelector(".page-panel");
      const pr = panel.getBoundingClientRect();
      const over = [...panel.querySelectorAll("*")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          if (!r.width || s.position === "fixed") return false;
          // Inside a container that scrolls sideways on purpose (the ATT&CK table): allowed.
          for (let a = el.parentElement; a && a !== panel; a = a.parentElement) if (/(auto|scroll)/.test(getComputedStyle(a).overflowX)) return false;
          const scrolls = /(auto|scroll)/.test(s.overflowX);
          return r.right > pr.right + 1 || (!scrolls && el.scrollWidth > el.clientWidth + 1 && s.overflowX !== "hidden" && el.clientWidth > 0 && s.display !== "inline");
        })
        .slice(0, 3)
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]}`);
      return {
        panel: Math.round(pr.right),
        map: Math.round(document.querySelector(".geo-map").getBoundingClientRect().left),
        scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        over,
      };
    });
    ok(`1024 ${path}: split, nothing overflows`, Math.abs(g.panel - g.map) <= 1 && g.scroll === 0 && !g.over.length, JSON.stringify(g));
    await page.screenshot({ path: `${out}/${path.slice(1)}-1024.png` });
  }
  await page.close();
}

// Light theme: sea and land apart, streets and labels visible
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => localStorage.setItem("theme", "light"));
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of ["/work", "/contact", "/about"]) {
    await page.goto(base + path, { waitUntil: "load" });
    await page.waitForTimeout(2200);
    const c = await page.evaluate(() => {
      const cs = getComputedStyle(document.documentElement);
      const hex = (v) => cs.getPropertyValue(v).trim();
      const cv = document.querySelector(".geo-map canvas");
      const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
      const counts = new Map();
      for (let p = 0; p < d.length; p += 16) {
        const k = (d[p] << 16) | (d[p + 1] << 8) | d[p + 2];
        counts.set(k, (counts.get(k) ?? 0) + 1);
      }
      const n = (h) => counts.get(parseInt(h.slice(1), 16)) ?? 0;
      return { theme: document.documentElement.dataset.theme, water: n(hex("--c-map-water")), distinct: counts.size };
    });
    const sea = path !== "/about";
    ok(`light ${path}: ${sea ? "sea drawn, " : ""}streets drawn`, c.theme === "light" && (!sea || c.water > 1000) && c.distinct > 20, JSON.stringify(c));
    await page.screenshot({ path: `${out}/${path.slice(1)}-light-1440.png` });
  }
  await ctx.close();
}

// Reduced motion: section → section is an instant swap, no pull-out
{
  const page = await newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await page.goto(base + "/about", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const zs = [];
  await page.exposeFunction("__recR", (z) => zs.push(z));
  const z0 = await page.evaluate(() => window.__geo.getCamera().zoom);
  await page.evaluate(() => {
    let n = 0;
    const f = () => {
      window.__recR(window.__geo.getCamera().zoom);
      if (++n < 90) requestAnimationFrame(f);
    };
    f();
  });
  await page.locator("header nav").getByRole("link", { name: "Systems" }).click();
  await page.waitForTimeout(2000);
  const z1 = await page.evaluate(() => window.__geo.getCamera().zoom);
  const between = zs.filter((z) => Math.abs(z - z0) > 1e-6 && Math.abs(z - z1) > 1e-6);
  ok("reduced motion: instant swap", between.length === 0 && Math.min(...zs) >= Math.min(z0, z1) - 1e-6, `${between.length} in-between frames`);
  await page.close();
}

// 375: the Systems depth bar never sits on the strip
{
  const page = await newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  await page.goto(base + "/systems/host", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const bar = page.getByText("Level 4 of 6 · Host");
  const clash = async () => {
    const b = await bar.boundingBox();
    const m = await page.evaluate(() => {
      const r = document.querySelector(".geo-map").getBoundingClientRect();
      return { top: r.top, bottom: r.bottom };
    });
    return b && b.y < m.bottom - 1 && b.y + b.height > m.top + 1 ? `bar ${Math.round(b.y)}–${Math.round(b.y + b.height)}, strip ${Math.round(m.top)}–${Math.round(m.bottom)}` : "";
  };
  const atTop = await clash();
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(600);
  const scrolled = await clash();
  ok("375 systems: depth bar clear of the strip", !atTop && !scrolled, atTop || scrolled);
  const globe = await page.evaluate(() => Math.round(document.querySelector(".geo-globe").getBoundingClientRect().bottom));
  ok("375 systems: the globe scrolls away with the strip", globe <= 64, `globe bottom ${globe}`);
  await page.screenshot({ path: `${out}/systems-host-375.png` });
  await page.close();
}

ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
