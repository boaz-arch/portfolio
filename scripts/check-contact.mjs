// /contact: the handshake form and key card in the Helsinki layout (BRIEF.md: Contact; DESIGN.md: The handshake).
// node scripts/check-contact.mjs <outDir>
// Runs against a dev server without RESEND_API_KEY (the "not configured" path). It sends two real requests
// to /api/contact (the in-memory rate limit allows 5 per 10 minutes); the success panel is checked with a stubbed answer.
import { chromium } from "@playwright/test";
import { splitFits } from "./check-lib.mjs";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? ".";
const results = [];
const ok = (n, p, i = "") => results.push(`${p ? "PASS" : "FAIL"}  ${n}${i ? "  (" + i + ")" : ""}`);
const browser = await chromium.launch();
const errors = [];
const newPage = async (opts) => {
  const ctx = await browser.newContext(opts);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && !/status of (422|503|429)/.test(m.text()) && errors.push(m.text()));
  return p;
};
const visibleSteps = (page) => page.locator("fieldset.handshake-step:visible legend").allInnerTexts();
const current = (page) => page.locator('ol[aria-label="Form steps"] li[aria-current="step"]').innerText();
const focused = (page) => page.evaluate(() => document.activeElement?.getAttribute("name"));

{
  const page = await newPage({ viewport: { width: 1440, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
  await page.goto(base + "/contact", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  ok("one h1 'Contact'", (await page.locator("h1").allInnerTexts()).join() === "Contact");
  ok("location line: Helsinki", (await page.locator('[data-inspect="LocationLine"]').innerText()).includes("Helsinki"));
  ok("layout split, Helsinki loaded", await page.evaluate(() => document.documentElement.dataset.layout === "split" && performance.getEntriesByType("resource").some((r) => r.name.endsWith("/geo/cities/contact.json"))));
  ok("map attribution", (await page.getByRole("link", { name: /OpenStreetMap contributors/ }).count()) === 1);

  // Key card
  const card = page.locator('[data-inspect="KeyCard"]');
  ok("key card before the form", await page.evaluate(() => {
    const k = document.querySelector('[data-inspect="KeyCard"]');
    const f = document.querySelector('[data-inspect="HandshakeForm"]');
    return !!(k.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING);
  }));
  ok("email as plain text link", (await card.getByRole("link", { name: /@/ }).count()) === 1);
  ok("rows: email and GitHub only, each with a copy button", (await card.locator("dt").allInnerTexts()).join() === "Email,GitHub" && (await card.getByRole("button", { name: /^Copy / }).count()) === 2);
  ok("no PGP row or profiles that don't exist yet", !/PGP|LinkedIn|TryHackMe|HackTheBox/.test(await card.innerText()));
  ok("reply time from content", (await page.getByText("I'll reply within a few days.").count()) >= 1);
  await card.getByRole("button", { name: "Copy Email address" }).click();
  await page.waitForTimeout(200);
  ok("copy announces", (await card.locator("[aria-live]").innerText()) === "Email address copied");
  ok("copied to the clipboard", (await page.evaluate(() => navigator.clipboard.readText())).includes("@"));

  // Steps
  ok("step 1 current, others hidden", (await current(page)).includes("Who are you") && (await visibleSteps(page)).length === 1);
  await page.getByRole("button", { name: "Next: Negotiate" }).click();
  await page.waitForTimeout(200);
  ok("step 1 checks before moving on", (await current(page)).includes("Who are you") && (await page.locator('[aria-invalid="true"]').count()) === 2);
  ok("focus to the first error", (await focused(page)) === "name");
  const nameIn = page.locator('input[name="name"]');
  const desc = await nameIn.getAttribute("aria-describedby");
  ok("error linked by aria-describedby and says how to fix it", (await page.locator(`#${CSS_ESC(desc)}`).innerText()).includes("Enter your name"));
  await page.screenshot({ path: `${out}/contact-errors-1440.png` });
  await nameIn.fill("Test Visitor");
  await page.locator('input[name="email"]').fill("visitor@example.com");
  await page.getByRole("button", { name: "Next: Negotiate" }).click();
  await page.waitForTimeout(200);
  ok("step 2 current; step 1 completed", (await current(page)).includes("What's this about") && (await page.locator('ol[aria-label="Form steps"] li').first().innerText()).includes("completed"));
  await page.getByRole("button", { name: "Next: Key exchange" }).click();
  ok("topic required", (await page.getByText("Choose what this is about.").count()) === 1);
  await page.getByText("Freelance project").click();
  await page.getByRole("button", { name: "Next: Key exchange" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  ok("Back keeps every value", (await page.locator('input[name="topic"][value="freelance"]').isChecked()) && (await nameIn.inputValue()) === "Test Visitor");
  await page.getByRole("button", { name: "Next: Key exchange" }).click();
  await page.locator('textarea[name="message"]').fill("too short");
  await page.getByRole("button", { name: "Send message" }).click();
  await page.waitForTimeout(200);
  ok("message length checked", (await page.getByText(/at least 20 characters/).count()) === 1);
  await page.locator('textarea[name="message"]').fill("Hello, this is a test message from the check script.");
  ok("live character count", (await page.getByText(/52 of 5000 characters/).count()) === 1);
  await page.screenshot({ path: `${out}/contact-step3-1440.png` });
  await page.getByRole("button", { name: "Send message" }).click();
  await page.waitForTimeout(1200);
  const alert = page.locator('[data-inspect="HandshakeForm"]').getByRole("alert");
  ok("not configured: says so, with the email address", (await alert.innerText()).includes("isn't connected yet") && (await alert.getByRole("link").count()) === 1, await alert.innerText().catch(() => ""));
  await page.screenshot({ path: `${out}/contact-not-configured-1440.png` });

  // Success panel (stubbed answer): status region, focus on its heading
  await page.route("**/api/contact", (r) => r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' }));
  await page.getByRole("button", { name: "Send message" }).click();
  await page.waitForTimeout(800);
  ok("success: status panel, focus on its heading", (await page.getByRole("status").filter({ hasText: "Connection established" }).count()) === 1 && (await page.evaluate(() => document.activeElement?.textContent)) === "Connection established");
  await page.screenshot({ path: `${out}/contact-sent-1440.png` });
  await page.close();
}

{
  const page = await newPage({ viewport: { width: 1024, height: 768 } });
  await page.goto(base + "/contact", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const g = await splitFits(page);
  ok("1024: split, nothing overflows", g.ok, JSON.stringify(g));
  await page.screenshot({ path: `${out}/contact-1024.png` });
  await page.close();
}

{
  const page = await newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  await page.goto(base + "/contact", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const g = await page.evaluate(() => ({ strip: "strip" in document.documentElement.dataset, scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
  ok("375: strip, no sideways scroll", g.strip && g.scroll === 0, JSON.stringify(g));
  ok("375: inputs at 16px (no iOS zoom)", (await page.locator('input[name="name"]').evaluate((el) => getComputedStyle(el).fontSize)) === "16px");
  await page.screenshot({ path: `${out}/contact-375.png`, fullPage: true });
  await page.close();
}

{
  // No JavaScript: one plain form, posts and lands on a static page
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(base + "/contact", { waitUntil: "load" });
  ok("no-JS: all three fieldsets, no step indicator", (await page.locator("fieldset.handshake-step:visible").count()) === 3 && !(await page.locator('ol[aria-label="Form steps"]').isVisible()));
  await page.locator('input[name="name"]').fill("Test Visitor");
  await page.locator('input[name="email"]').fill("visitor@example.com");
  await page.locator('input[name="topic"][value="hi"]').check({ force: true });
  await page.locator('textarea[name="message"]').fill("Hello, this is a no-JavaScript test message.");
  await page.screenshot({ path: `${out}/contact-nojs-1440.png`, fullPage: true });
  await Promise.all([page.waitForURL("**/contact/error"), page.getByRole("button", { name: "Send message" }).click()]);
  ok("no-JS: not configured lands on /contact/error with the email", (await page.locator("h1").innerText()) === "Message not sent" && (await page.getByRole("link", { name: /@/ }).count()) === 1);
  await page.screenshot({ path: `${out}/contact-error-page-1440.png` });
  await ctx.close();
}

{
  const page = await newPage({ viewport: { width: 1440, height: 900 } });
  for (const p of ["/contact/sent", "/contact/error"]) {
    const res = await page.goto(base + p, { waitUntil: "load" });
    await page.waitForTimeout(1200);
    const robots = await page.locator('meta[name="robots"]').getAttribute("content");
    ok(`${p}: 200, noindex, Helsinki layout`, res.status() === 200 && /noindex/.test(robots ?? "") && (await page.evaluate(() => document.documentElement.dataset.layout)) === "split", `${res.status()} ${robots}`);
  }
  await page.goto(base + "/contact/sent", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/contact-sent-page-1440.png` });
  await page.close();
}

ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);

function CSS_ESC(id) {
  return id.replace(/([:«»])/g, "\\$1");
}
