import { strict as assert } from "node:assert";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import config from "../project.json" with { type: "json" };

const url = `https://${config.user}.github.io/${config.slug}/`;
const browser = await chromium.launch();
mkdirSync("work/deployed", { recursive: true });
try {
  for (const [width, height] of [
    [1366, 768],
    [1920, 1080],
  ]) {
    const p = await browser.newPage({ viewport: { width, height } });
    const errors: string[] = [],
      after: string[] = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.on("response", (r) => {
      if (!r.ok()) errors.push(`${r.status()} ${r.url()}`);
    });
    await p.goto(url, { waitUntil: "load" });
    p.on("request", (r) => after.push(r.url()));
    await p.locator("#playback").waitFor({ timeout: 12000 });
    const box = await p.locator(".lab").boundingBox();
    assert.ok(box && box.y + box.height <= height);
    await p.waitForTimeout(1800);
    await p.screenshot({ path: `work/deployed/${width}.png` });
    assert.ok(Number.parseFloat(await p.locator("#elapsed").innerText()) > 0.15);
    await p.locator("#playback").click();
    const was = await p.locator("#elapsed").innerText();
    await p.waitForTimeout(450);
    assert.equal(was, await p.locator("#elapsed").innerText());
    await p.locator("#level [data-value=Off]").click();
    await p.locator("#confirm").click();
    assert.equal(await p.locator("#hits").innerText(), "1");
    await p.locator("#level [data-value=Severe]").click();
    await p.locator("#assist [data-value=On]").click();
    assert.equal(await p.locator("#assist [data-value=On]").getAttribute("aria-pressed"), "true");
    await p.mouse.move(425, 400, { steps: 10 });
    await p.mouse.move(510, 500, { steps: 12 });
    await p.mouse.click(510, 500);
    await p.waitForTimeout(350);
    assert.deepEqual(errors, []);
    assert.deepEqual(after, []);
    console.log("PASS", url, width, height, await p.title(), await p.locator(".intro").innerText());
    await p.close();
  }
} finally {
  await browser.close();
}
