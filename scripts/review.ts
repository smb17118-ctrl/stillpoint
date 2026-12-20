import { strict as assert } from "node:assert";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { marked } from "marked";
import { chromium } from "playwright";
import { c } from "./numbers.ts";
import { serve } from "./server.mjs";
import { startHeading, taglines, titles } from "./submission.ts";

const live = process.argv.includes("--live");
const dir = "work/review/" + (live ? "published" : "local");
mkdirSync(dir, { recursive: true });
const story = readFileSync("submission/devpost.md", "utf8");
const text = story.slice(story.indexOf(startHeading));
const thumb = pathToFileURL(resolve("submission/images/thumbnail.png")).href;
const pageFile = dir + "/render.html";
// Read the submission locally. This is a plain Markdown preview, not a copy of a hosted Devpost page.
writeFileSync(
  pageFile,
  `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src file:">
<title>Project story preview</title><style>
*{box-sizing:border-box} body{margin:0 auto;max-width:980px;padding:24px;background:#fff;color:#203040;font:17px/1.55 system-ui}
header{display:flex;align-items:center;gap:22px;border-bottom:1px solid #adc4da;padding-bottom:20px}
h1,h2,h3{line-height:1.15;color:#102b44;margin:1.1em 0 .5em}h1{font-size:32px;margin-top:0}h2{font-size:26px}
p,ul,ol{margin:.6em 0 1.1em} a{color:#005f99}td,th{border:1px solid #b6c5d3;text-align:left;padding:8px 12px;vertical-align:top}
th{background:#f1f6fa}table{border-collapse:collapse;font-size:.95em}code{white-space:normal}img{max-width:100%;width:260px}
@media(max-width:680px){header{flex-wrap:wrap}h1{font-size:26px}body{font-size:16px;padding:16px}td,th{padding:6px;overflow-wrap:anywhere}}
</style><header><img alt="Recorded reach before and after" src="${thumb}"><div><h1>${titles[0]}</h1>${taglines[0]}</div></header>
<main>${marked.parse(text, { async: false })}</main></html>`,
);
const local = live ? undefined : await serve();
const url = local?.url ?? c.url;
const browser = await chromium.launch();
try {
  const preview = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await preview.goto(pathToFileURL(resolve(pageFile)).href);
  const words = (await preview.locator("main").innerText())
    .trim()
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w));
  console.log("Rendered story words", words.length);
  await preview.screenshot({ path: dir + "/story.png" });
  await preview.screenshot({ path: dir + "/complete.png", fullPage: true });
  const headings = preview.locator("main h2");
  for (let i = 1; i < (await headings.count()); i++) {
    await headings.nth(i).evaluate((el) => el.scrollIntoView({ block: "start" }));
    await preview.screenshot({ path: dir + `/story-${i}.png` });
  }
  await preview.close();
  for (const [width, height] of [
    [1366, 768],
    [1920, 1080],
    [390, 844],
    [320, 720],
  ]) {
    const mobile = width < 700;
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(String(r.status()) + " " + r.url());
    });
    await page.goto(url);
    const stage = await page.locator(".lab").boundingBox();
    const events = await page.evaluate(() => {
      const values: string[] = [];
      const feedback = document.getElementById("feedback")!;
      new MutationObserver(() => {
        if (feedback.textContent)
          values.push([document.getElementById("modeText")?.textContent, feedback.textContent].join(" / "));
      }).observe(feedback, { childList: true, subtree: true, characterData: true });
      (window as unknown as { log: string[] }).log = values;
      return document.documentElement.scrollWidth;
    });
    assert(events <= width);
    await page.waitForFunction(() => parseFloat(document.getElementById("elapsed")!.textContent!) >= 1.3);
    await page.screenshot({ path: dir + `/home-${width}.png` });
    if (width === 1366 || width === 390) {
      await page.waitForFunction(
        () =>
          document.getElementById("modeText")?.textContent?.includes("Assisted") &&
          document.getElementById("feedback")?.textContent?.includes("Confirm"),
        null,
        { timeout: 18000 },
      );
      await page.screenshot({ path: dir + `/assisted-${width}.png` });
    }
    console.log(
      width,
      "bottom",
      stage && Math.round(stage.y + stage.height),
      "demo",
      await page.evaluate(() => (window as unknown as { log: string[] }).log),
    );
    await page.locator("#playback").click();
    for (const id of ["how", "evidence", "measure", "tools", "responsibility"]) {
      await page.locator("#" + id).evaluate((e) => e.scrollIntoView({ block: "start" }));
      await page.waitForTimeout(120);
      await page.screenshot({ path: dir + `/${id}-${width}.png` });
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
  const film = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await film.goto(url + "director/");
  await film.waitForFunction(() => !!window.director);
  await film.locator("#play").click();
  await film.waitForFunction(() => Number((document.getElementById("time") as HTMLInputElement).value) > 0.6);
  await film.locator("#play").click();
  await film.screenshot({ path: dir + "/director.png" });
  assert.deepEqual(await film.evaluate(() => window.director!.warnings()), []);
  assert.match((await film.locator("#transcript").textContent()) || "", /held-out participants/);
  console.log("Review files", dir);
} finally {
  await browser.close();
  local?.server.close();
}
