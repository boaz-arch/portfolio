// Home: nothing hides the map point during a preview: card, menu text, name, tools row, globe (DESIGN.md: World map canvas → Zoom).
// Finds the crosshair as the centroid of the bright ring pixels on the map canvas.
// node scripts/check-menu-card.mjs <outDir>
import { chromium } from "@playwright/test";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? ".";
const results = [];
const ok = (n, p, i = "") => results.push(`${p ? "PASS" : "FAIL"}  ${n}${i ? "  (" + i + ")" : ""}`);
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [1024, 768], [800, 700], [375, 812]]) {
  const mobile = w < 768;
  const page = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: mobile, isMobile: mobile })).newPage();
  page.setDefaultTimeout(15000);
  await page.goto(base + "/", { waitUntil: "load" });
  await page.waitForTimeout(2500);
  const items = page.getByRole("navigation", { name: "Sections" }).locator("li");
  const n = await items.count();
  for (let i = 0; i < n; i++) {
    const it = items.nth(i);
    if (mobile) await it.getByRole("button").click();
    else await it.hover();
    await page.waitForTimeout(1800);
    const r = await page.evaluate(() => {
      const card = [...document.querySelectorAll(".menu-card")].find((e) => e.getBoundingClientRect().width > 1);
      const cr = card?.getBoundingClientRect();
      const cv = [...document.querySelectorAll("canvas")].find((c) => c.clientWidth >= innerWidth - 1);
      if (!cv || !cr) return null;
      const ctx = cv.getContext("2d");
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      const s = cv.width / cv.clientWidth;
      let sx = 0, sy = 0, k = 0;
      for (let p = 0; p < d.length; p += 4) {
        if (d[p] + d[p + 1] + d[p + 2] > 480 && d[p + 3] > 200) {
          const q = p / 4;
          sx += q % cv.width; sy += Math.floor(q / cv.width); k++;
        }
      }
      const box = (r) => [r.left, r.top, r.right, r.bottom].map(Math.round);
      const others = [
        ...[...document.querySelectorAll(".menu-item")].map((it) => {
          const l = it.querySelector(".menu-bracket-l").getBoundingClientRect();
          const r = it.querySelector(".menu-bracket-r").getBoundingClientRect();
          const b = it.getBoundingClientRect();
          return { name: "menu " + it.textContent.trim(), box: [l.left, b.top, r.right, b.bottom].map(Math.round) };
        }),
        { name: "name block", el: document.querySelector('[data-inspect="HomeName"]') },
        { name: "tools row", el: document.querySelector(".home-tools") },
        { name: "globe", el: document.querySelector(".geo-globe") },
      ].map((o) => (o.el ? { name: o.name, box: box(o.el.getBoundingClientRect()) } : o));
      if (!k) return { card: box(cr), others, point: null };
      return { card: box(cr), others, point: [Math.round(sx / k / s), Math.round(sy / k / s)], k };
    });
    const label = `${w} item ${i + 1}`;
    if (!r?.point) ok(label + ": crosshair found", false, JSON.stringify(r));
    else {
      const [x, y] = r.point;
      // The ring (13px) and arms (26px) must stay clear of every box.
      const hit = (b) => !(x < b[0] - 26 || x > b[2] + 26 || y < b[1] - 26 || y > b[3] + 26);
      const blockers = [{ name: "card", box: r.card }, ...r.others].filter((o) => o.box && o.box[2] > o.box[0] && hit(o.box));
      ok(label + ": nothing hides the point", blockers.length === 0, `point ${x},${y}` + (blockers.length ? " under " + blockers.map((o) => o.name).join(", ") : ""));
    }
    await page.screenshot({ path: `${out}/home-${w}-item${i + 1}.png` });
    if (mobile) await it.getByRole("button").click();
    else await page.mouse.move(w - 5, 5);
    await page.waitForTimeout(400);
  }
  await page.close();
}
await b.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
