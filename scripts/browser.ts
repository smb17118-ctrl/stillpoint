import { strict as assert } from "node:assert";
import { mkdirSync, writeFileSync } from "node:fs";
import type { AxeResults } from "axe-core";
import { chromium, type Page } from "playwright";
import { serve } from "./server.mjs";

mkdirSync("work/qa", { recursive: true });
const browser = await chromium.launch();
const { server, url } = await serve();
const reports: Record<string, unknown>[] = [];
const origin = new URL(url).origin;
async function inspect(page: Page, name: string) {
  const result = (await page.evaluate(async () => {
    const ax = (window as unknown as { axe: typeof import("axe-core") }).axe;
    return ax.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"],
      },
    });
  })) as AxeResults;
  const violations = result.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    nodes: v.nodes.map((n) => ({ t: n.target, r: n.failureSummary })),
  }));
  if (violations.length) console.log(name, JSON.stringify(violations).slice(0, 2300));
  assert.equal(violations.filter((v) => v.impact === "critical" || v.impact === "serious").length, 0);
  return { rules: result.passes.length, violations };
}
try {
  for (const [width, height] of [
    [1366, 768],
    [1920, 1080],
    [390, 844],
    [320, 720],
  ]) {
    const mobile = width < 700;
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
    });
    const page = await context.newPage();
    const errors: string[] = [],
      requests: string[] = [],
      later: string[] = [];
    let loaded = false;
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("request", (r) => {
      requests.push(r.url());
      if (loaded) later.push(r.url());
    });
    page.on("response", (r) => {
      if (!r.ok()) errors.push(`HTTP ${r.status()} ${r.url()}`);
    });
    await context.route("**/*", (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
    );
    await context.addInitScript({ path: "node_modules/axe-core/axe.min.js" });
    page.once("load", () => {
      loaded = true;
    });
    await page.goto(url);
    assert.ok(
      (await page.locator('[http-equiv="Content-Security-Policy"]').getAttribute("content"))?.includes(
        "connect-src 'none'",
      ),
    );
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    const stage = await page.locator(".lab").boundingBox();
    if (!mobile) assert.ok(stage && stage.y + stage.height <= height);
    await page.waitForTimeout(790);
    assert.ok(parseFloat(await page.locator("#elapsed").innerText()) > 0.2);
    await page.locator("#playback").click();
    const t = await page.locator("#elapsed").innerText();
    await page.waitForTimeout(200);
    assert.equal(t, await page.locator("#elapsed").innerText());
    const axe = await inspect(page, String(width));
    if (mobile) {
      const note = await page.locator("#touchNote").boundingBox();
      assert.ok(note && stage && note.y + note.height <= stage.y);
      assert.equal(await page.locator("#guide").isVisible(), false);
      await page.locator("#level [data-value=Mild]").tap();
      await page.locator("#assist [data-value=On]").tap();
      await page.locator("#playback").tap();
      await page.waitForFunction(
        () => Number.parseFloat(document.querySelector("#elapsed")!.textContent!) > 0.15,
      );
      assert.match(await page.locator("#modeText").innerText(), /Assisted/);
      await page.locator("#reset").tap();
      assert.match(await page.locator("#modeText").innerText(), /Unassisted/);
    } else {
      await page.locator("#playback").click();
      await page.waitForTimeout(250);
      assert.notEqual(t, await page.locator("#elapsed").innerText());
      await page.mouse.move(stage!.x + 120, stage!.y + 140);
      assert.equal(await page.locator("#modeText").innerText(), "Your turn");
      const option = async (id: string, value: string) => {
        const b = page.locator(`#${id} [data-value="${value}"]`);
        await b.click();
        assert.equal(await b.getAttribute("aria-pressed"), "true");
      };
      for (const v of ["Mild", "Severe", "Moderate", "Off"]) await option("level", v);
      await page.locator("#confirm").click();
      assert.match(await page.locator("#feedback").innerText(), /Confirm refill/);
      await option("assist", "On");
      for (const v of ["Raw", "Stabilized", "Both"]) await option("trails", v);
      await page.locator("#strength").focus();
      await page.keyboard.press("ArrowLeft");
      assert.equal(await page.locator("#strength").inputValue(), "99");
      await option("level", "Severe");
      const field = (await page.locator("#field").boundingBox())!;
      await page.mouse.move(field.x + 85, field.y + 65);
      await page.mouse.move(field.x + field.width * 0.8, field.y + field.height * 0.7, { steps: 16 });
      await page.mouse.down();
      await page.waitForTimeout(55);
      await page.mouse.up();
      await page.locator("#reset").click();
      assert.equal(await page.locator("#hits").innerText(), "0");
      await page.locator("#remind").focus();
      await page.keyboard.press("Space");
      assert.equal(await page.locator("#remind").getAttribute("aria-pressed"), "true");
      await page.locator("#confirm").focus();
      await page.keyboard.press("Enter");
      assert.equal(await page.locator("#hits").innerText(), "2");
      await page.locator("#playback").click();
    }
    await page.locator("#how").scrollIntoViewIfNeeded();
    await page.locator("#evidence").scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    assert.deepEqual(errors, []);
    assert.deepEqual(later, []);
    assert.ok(requests.every((r) => new URL(r).origin === origin));
    assert.equal(await page.locator("#requests").innerText(), "0");
    reports.push({ width, height, initial: requests.length, later: later.length, axe });
    console.log("Subpath, first load, privacy, interaction and accessibility passed", width);
    await context.close();
  }
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.goto(url);
  assert.equal(await page.locator("#modeText").innerText(), "Demo paused");
  const before = await page.locator("#drawing").evaluate((c) => c.outerHTML);
  await page.waitForTimeout(420);
  assert.equal(before, await page.locator("#drawing").evaluate((c) => c.outerHTML));
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement?.className), "skip");
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(() => document.activeElement?.id), "controls");
  await page.locator("#playback").focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(550);
  assert.ok(parseFloat(await page.locator("#elapsed").innerText()) > 0.15);
  await page.reload();
  assert.equal(await page.locator("#modeText").innerText(), "Demo paused");
  writeFileSync("work/qa/browser.json", JSON.stringify(reports, null, 2));
} finally {
  await browser.close();
  server.close();
}
