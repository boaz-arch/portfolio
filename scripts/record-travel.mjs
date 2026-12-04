// Frames of the travel sequences: node scripts/record-travel.mjs <outDir>
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const out = process.argv[2] ?? "shots/travel";
mkdirSync(out, { recursive: true });
const base = process.env.BASE_URL ?? "http://localhost:3000";
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const frames = async (name, ms) => {
  const t0 = Date.now();
  for (const at of ms) {
    await p.waitForTimeout(Math.max(0, at - (Date.now() - t0)));
    await p.screenshot({ path: `${out}/${name}-${String(at).padStart(4, "0")}.png` });
  }
};
await p.goto(base + "/", { waitUntil: "networkidle" });
await p.waitForTimeout(1000);
await p.getByRole("link", { name: "Work" }).click();
await frames("home-to-work", [100, 400, 700, 1000, 1500]);
await p.waitForTimeout(800);
await p.getByRole("link", { name: "Accessibility statement" }).click();
await frames("work-to-a11y", [100, 300, 600, 900, 1200, 1700]);
await b.close();
