import { strict as assert } from "node:assert";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, type Page } from "playwright";
import context from "../results/context.json" with { type: "json" };
import quick from "../results/interactive.json" with { type: "json" };
import { serve } from "./server.mjs";

const shots = process.argv.includes("--capture");
const { server, url } = await serve();
const browser = await chromium.launch();
const errors: string[] = [],
  later: string[] = [];
mkdirSync("work/qa", { recursive: true });
function log(page: Page) {
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.once("load", () => page.on("request", (r) => later.push(r.url())));
}
try {
  const offline = await browser.newPage({ offline: true, reducedMotion: "reduce" });
  log(offline);
  await offline.goto(pathToFileURL(resolve("dist/legato-pointer-offline.html")).href);
  assert.equal(await offline.locator("#modeText").innerText({ timeout: 3000 }), "Demo paused");
  await offline.locator('#assist [data-value="On"]').click();
  await offline.locator("#rerun").click();
  await offline.getByText("Both counts match", { exact: false }).waitFor({ timeout: 4500 });
  assert(
    (await offline.locator("#checkReport").innerText()).includes(
      `${quick.expected.raw[1]} of ${quick.expected.raw[0]}`,
    ),
  );
  assert.equal(errors.length, 0, errors.join("\n"));
  assert.deepEqual(later, []);
  await offline.close();
  const pwa = await browser.newPage({ reducedMotion: "reduce" });
  pwa.on("pageerror", (e) => errors.push(e.message));
  pwa.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const installURL = url + "install/";
  await pwa.goto(installURL + "#offline");
  await pwa.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 8000 });
  assert.match(await pwa.locator("#offlineStatus").innerText(), /Offline copy ready/);
  const scope = await pwa.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  assert.equal(scope, installURL);
  assert.equal(await pwa.evaluate(async () => (await caches.keys()).length), 1);
  await pwa.context().setOffline(true);
  const reload = await pwa.reload();
  assert(reload?.fromServiceWorker());
  assert.equal(await pwa.locator("#modeText").innerText(), "Demo paused");
  await pwa.locator("#playback").click();
  await pwa.waitForTimeout(370);
  assert(parseFloat(await pwa.locator("#elapsed").innerText()) > 0);
  await pwa.close();
  assert.equal(errors.length, 0, errors.join("\n"));
  console.log("PASS isolated install scope and offline restart");
  const page = await browser.newPage({
    viewport: { width: 1366, height: 850 },
    deviceScaleFactor: shots ? 1.5 : 1,
    reducedMotion: "reduce",
  });
  log(page);
  page.setDefaultTimeout(6500);
  await page.clock.install({ time: new Date("2026-12-19T14:00:00Z") });
  await page.clock.pauseAt(new Date("2026-12-19T14:00:03Z"));
  if (shots) {
    // Keep the gallery order fixed in this isolated automated illustration only.
    await page.addInitScript(() => {
      Object.defineProperty(crypto, "getRandomValues", { value: (a: Uint8Array) => a.fill(0) });
    });
  }
  await page.goto(url);
  const press = (s: string) => page.locator(s).evaluate((el: HTMLElement) => el.click());
  const advance = async (ms: number) => {
    await page.clock.fastForward(ms);
  };
  await press("[data-start]");
  await advance(1100);
  const b = (await page.locator("[data-dot]").boundingBox())!;
  for (let i = 0; i < 12; i++) {
    await page.mouse.move(b.x + b.width / 2 + 3 * Math.sin(i), b.y + b.height / 2);
    await advance(60);
  }
  if (shots) await page.locator(".settings").screenshot({ path: "work/qa/calibration.png" });
  await advance(6450);
  for (let i = 0; i < 4; i++) {
    const r = (await page.locator("[data-dot]").boundingBox())!;
    await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
    await advance(2500);
  }
  assert(await page.locator("[data-save]").isVisible(), await page.locator("[data-msg]").innerText());
  await press("[data-save]");
  const stored = await page.evaluate(() => localStorage.getItem("legato.settings.v1"));
  assert(stored);
  assert.deepEqual(Object.keys(JSON.parse(stored)).sort(), ["radius", "repeatMs", "slip", "strength"]);
  assert.equal(await page.locator("#strength").inputValue(), String(JSON.parse(stored).strength));
  await press("[data-clear]");
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await press('#testLevel [data-value="Off"]');
  await press("#begin");
  await page.keyboard.press("Escape");
  assert(await page.locator("#begin").isVisible());
  if (shots) await press('#testLevel [data-value="Moderate"]');
  await press("#begin");
  await advance(1000);
  await press("#pauseTest");
  assert.equal(await page.locator("#roundPrompt").innerText(), "Paused");
  await advance(4000);
  assert.equal(await page.locator("#roundPrompt").innerText(), "Paused");
  await press("#pauseTest");
  const { ring, buttons, block } = context.ui;
  for (let run = 0; run < 2; run++) {
    await advance(3100);
    if (shots) await page.locator("#roundName").evaluate((e: HTMLElement) => e.blur());
    const r = (await page.locator("#testCanvas").boundingBox())!;
    const radius = Math.min(r.width, r.height) / 2 - buttons / 2 - 23;
    const clicks = shots ? 20 : 4;
    for (let i = 0; i < clicks; i++) {
      const hits = Number.parseInt(await page.locator("#roundScore").innerText(), 10);
      const angle = (((hits * Math.floor(ring / 2)) % ring) * Math.PI * 2) / ring - Math.PI / 2;
      const x = r.x + r.width / 2 + radius * Math.cos(angle),
        y = r.y + r.height / 2 + radius * Math.sin(angle);
      await page.mouse.move(x, y);
      await advance(830);
      if (shots && run === 0 && i === 3)
        await page.locator("#testBox").screenshot({ path: "work/qa/pointing.png" });
      await page.mouse.down();
      await advance(70);
      await page.mouse.up();
      await advance(480);
    }
    await advance(block * 1000 - clicks * 1380 + 150);
  }
  assert(await page.locator("#testCard").isVisible());
  const downloadEvent = page.waitForEvent("download");
  await press("#exportTest");
  const file = await downloadEvent;
  const data = JSON.parse(readFileSync(await file.path(), "utf8"));
  assert.deepEqual(Object.keys(data).sort(), ["blocks", "replay", "secondsPerBlock", "version"]);
  assert.equal(data.replay, shots ? "Moderate" : "Off");
  assert.equal(data.secondsPerBlock, block);
  assert.deepEqual(data.blocks.map((b: { assistance: string }) => b.assistance).sort(), ["Off", "On"]);
  for (const b of data.blocks) {
    assert.deepEqual(Object.keys(b).sort(), ["assistance", "attempts", "hits", "rescues", "suppressed"]);
    assert.equal(b.attempts, shots ? 20 : 4);
    if (!shots) assert.equal(b.hits, b.attempts);
  }
  if (shots) {
    await page.locator("#cardTitle").evaluate((e: HTMLElement) => e.blur());
    await page.locator("#testCard").screenshot({ path: "work/qa/test-card.png" });
    writeFileSync(
      "results/illustration.json",
      JSON.stringify(
        { purpose: "Automated interface example only. No human input or pilot data.", example: data },
        null,
        2,
      ) + "\n",
    );
  }
  await press("#again");
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  assert.equal(errors.length, 0, errors.join("\n"));
  assert.deepEqual(later, []);
  console.log(
    "PASS offline HTML, on-device simulation, calibration save/delete, pause, Escape and timed JSON",
    data,
  );
} finally {
  await browser.close();
  server.close();
}
