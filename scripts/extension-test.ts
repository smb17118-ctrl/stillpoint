import { strict as assert } from "node:assert";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";
import config from "../results/context.json" with { type: "json" };
import { serve } from "./server.mjs";

const capture = process.argv.includes("--capture");
const trialPage = process.argv.includes("--demo") || capture;
const live = process.argv.includes("--live");
const root = "work/fixture";
mkdirSync(root, { recursive: true });
mkdirSync("work/qa", { recursive: true });
writeFileSync(
  root + "/index.html",
  `<!doctype html><html lang="en"><title>Extension fixture</title>
<style>body{height:800px;margin:0}button,summary{position:absolute;left:380px;top:150px;width:100px;height:48px;font-size:17px}#purchase{top:250px}#neighbor{left:482px}#other{top:340px}#obscured{top:450px}#external{top:530px}</style>
<main><button id="details" type="button">Details</button>
<button id="neighbor" type="button">Submit</button>
<button type="button" id="purchase">Pay</button>
<form><button type="button" id="other">Details</button></form>
<button type="button" id="obscured" title="Delete">Details</button>
<button type="button" id="external">Send</button>
</main><output></output>
<script>document.querySelectorAll("button").forEach(el=>el.addEventListener("click",()=>{document.querySelector("output").textContent+=el.id+" "}))</script></html>`,
);
const { server, url } = await serve(0, trialPage ? "dist" : root);
const manifest = JSON.parse(readFileSync("work/extension/manifest.json", "utf8"));
assert.deepEqual(manifest.permissions, ["activeTab", "scripting"]);
assert(!manifest.host_permissions && !manifest.content_scripts && !manifest.background);
assert.match(manifest.content_security_policy.extension_pages, /connect-src 'none'/);
// The debugging pipe and temporary Chromium profile exist only for this test.
const context = await chromium.launchPersistentContext("", {
  channel: "chromium",
  headless: true,
  ignoreDefaultArgs: ["--disable-extensions"],
  args: ["--enable-unsafe-extension-debugging"],
  viewport: { width: 1366, height: 820 },
  reducedMotion: "reduce",
  deviceScaleFactor: capture ? 1.5 : 1,
});
try {
  const page = context.pages()[0];
  const ctl = await context.browser()!.newBrowserCDPSession();
  const { id } = await ctl.send("Extensions.loadUnpacked", { path: resolve("work/extension") });
  const errors: string[] = [],
    requests: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(live ? config.url : url, { waitUntil: "load" });
  page.on("request", (r) => requests.push(r.url()));
  if (trialPage)
    await page
      .locator("#try-extension summary")
      .first()
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
  assert.equal(await page.locator("[data-legato-halo]").count(), 0);
  const tabs = (await ctl.send("Target.getTargets", { filter: [{ type: "tab" }] })).targetInfos;
  const target = tabs.find((t) => t.url === page.url())!;
  assert(target);
  await ctl.send("Extensions.triggerAction", { id, targetId: target.targetId });
  const findPopup = async () =>
    (await ctl.send("Target.getTargets")).targetInfos.find(
      (t) => t.url === `chrome-extension://${id}/popup.html`,
    );
  let popup = await findPopup();
  for (let i = 0; i < 100 && !popup; i++) {
    await delay(80);
    popup = await findPopup();
  }
  assert(popup, "Chromium did not open the toolbar popup");
  const { sessionId } = await ctl.send("Target.attachToTarget", { targetId: popup.targetId, flatten: false });
  let seq = 0;
  function command<T>(method: string, params: object = {}): Promise<T> {
    const id = ++seq;
    return new Promise((accept, reject) => {
      const timer = setTimeout(() => reject(Error("Timeout " + method)), 5000);
      function reply(msg: { sessionId: string; message: string }) {
        if (msg.sessionId !== sessionId) return;
        const result = JSON.parse(msg.message);
        if (result.id !== id) return;
        ctl.off("Target.receivedMessageFromTarget", reply);
        clearTimeout(timer);
        if (result.error || result.result.exceptionDetails)
          reject(result.error ?? result.result.exceptionDetails);
        else accept(result.result);
      }
      ctl.on("Target.receivedMessageFromTarget", reply);
      ctl
        .send("Target.sendMessageToTarget", { sessionId, message: JSON.stringify({ id, method, params }) })
        .catch(reject);
    });
  }
  async function evaluate(expression: string) {
    return (
      await command<{ result: { value: unknown } }>("Runtime.evaluate", { expression, returnByValue: true })
    ).result.value;
  }
  async function ready(expression: string) {
    for (let i = 0; i < 120; i++) {
      if (await evaluate(expression)) return;
      await delay(75);
    }
    throw Error("Popup never ready: " + String(await evaluate("document.body?.innerText")));
  }
  const halo = page.locator("[data-legato-halo]");
  await ready("document.querySelector('#toggle')?.disabled===false");
  await evaluate("document.querySelector('#toggle').click()");
  await ready("document.querySelector('#toggle')?.getAttribute('aria-pressed')==='true'");
  await halo.waitFor({ state: "attached", timeout: 4000 });
  if (capture) {
    await delay(300);
    const screenshot = await command<{ data: string }>("Page.captureScreenshot");
    writeFileSync("work/qa/popup.png", Buffer.from(screenshot.data, "base64"));
    await evaluate(
      "document.querySelector('details').open=true;document.querySelector('[data-start]').click()",
    );
    await delay(500);
    writeFileSync(
      "work/qa/cal-popup.png",
      Buffer.from((await command<{ data: string }>("Page.captureScreenshot")).data, "base64"),
    );
  }
  await ctl.send("Target.detachFromTarget", { sessionId });
  await page.bringToFront();
  async function approach(x: number, y: number) {
    await page.mouse.move(x - 110, y - 24);
    await page.mouse.move(x - 19, y - 4, { steps: 12 });
    await page.mouse.move(x, y, { steps: 8 });
    await page.waitForTimeout(75);
  }
  if (trialPage) {
    const first = page.locator("#try-extension summary").first();
    const r = await first.boundingBox();
    assert(r);
    await approach(r.x - 2, r.y + r.height / 2);
    await halo.waitFor({ state: "visible", timeout: 3000 });
    if (capture) await page.screenshot({ path: "work/qa/extension.png" });
    const panel = page.locator("#try-extension details");
    assert.equal(await panel.getAttribute("open"), null);
    await page.mouse.click(r.x - 2, r.y + r.height / 2);
    assert.notEqual(await panel.getAttribute("open"), null, "Near miss at the project disclosure");
    await page.keyboard.press("Escape");
    assert.equal(await halo.count(), 0);
    console.log("PASS native extension opened a disclosure on", page.url());
  } else {
    const history = async () => (await page.locator("output").textContent())?.trim();
    await approach(377, 174);
    assert(await halo.isVisible(), "Missing intent hint");
    await page.mouse.click(377, 174);
    assert.equal(await history(), "details", "Blank near miss did not reach the safe button");
    await page.mouse.click(377, 174);
    assert.equal(await history(), "details", "Rapid repeated rescue");
    await page.mouse.click(485, 174);
    assert.equal(await history(), "details neighbor", "Direct hit lost");
    for (const top of [250, 340, 450, 530]) {
      await approach(378, top + 24);
      await page.mouse.click(378, top + 24);
    }
    await approach(354, 174);
    await page.mouse.click(354, 174);
    await approach(378, 174);
    await page.keyboard.down("Shift");
    await page.mouse.click(378, 174);
    await page.keyboard.up("Shift");
    assert.equal(await history(), "details neighbor", "Unsafe, distant or modified click was handled");
    await approach(382, 174);
    await page.mouse.down();
    await page.mouse.move(379, 174);
    await page.mouse.up();
    assert.equal(await history(), "details neighbor details", "Small release slip lost");
    await page.mouse.click(391, 174);
    assert.equal(await history(), "details neighbor details", "Repeated direct action fired");
    await page.keyboard.press("Escape");
    assert.equal(await halo.count(), 0);
    await approach(377, 174);
    await page.mouse.click(377, 174);
    assert.equal(await history(), "details neighbor details", "Assistance remained active");
    await page.mouse.click(405, 174);
    await page.mouse.click(405, 174);
    assert.equal(await history(), "details neighbor details details details");
    console.log("PASS native MV3 toolbar, blank rescue, exclusions, direct hits, guard, Escape");
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
} finally {
  await context.close();
  server.close();
}
