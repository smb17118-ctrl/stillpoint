import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { gzipSync } from "node:zlib";
import lighthouse from "lighthouse";
import { chromium } from "playwright";
import c from "../results/context.json" with { type: "json" };
import { serve } from "./server.mjs";

const { server, url } = await serve();
mkdirSync("work/qa", { recursive: true });
const pick = createServer();
await new Promise((ok) => pick.listen(0, "127.0.0.1", ok));
const port = pick.address().port;
await new Promise((ok) => pick.close(ok));
const chrome = await chromium.launch({
  channel: "chromium",
  args: [`--remote-debugging-port=${port}`, "--remote-debugging-address=127.0.0.1"],
});
try {
  const { lhr } = await lighthouse(url, {
    port,
    logLevel: "error",
    output: "json",
    onlyCategories: ["accessibility", "performance"],
  });
  writeFileSync("work/qa/lighthouse.json", JSON.stringify(lhr, null, 2));
  const performance = Math.round(100 * lhr.categories.performance.score),
    accessibility = Math.round(100 * lhr.categories.accessibility.score);
  const failures = lhr.categories.accessibility.auditRefs
    .map((r) => lhr.audits[r.id])
    .filter((a) => a.score !== null && a.score < 1);
  for (const a of failures) console.log(a.id, a.title, JSON.stringify(a.details?.items).slice(0, 900));
  const report = {
    source: "Local gzip HTTP sub-path, default Lighthouse mobile simulation, no external service.",
    timestamp: lhr.fetchTime,
    version: lhr.lighthouseVersion,
    browser: lhr.environment.hostUserAgent.match(/Chrom(?:e|ium)\/[\d.]+/)?.[0],
    performance,
    accessibility,
    jsBytes: readFileSync("dist/app.js").length,
    jsGzipBytes: gzipSync(readFileSync("dist/app.js")).length,
    measures: Object.fromEntries(
      [
        "first-contentful-paint",
        "largest-contentful-paint",
        "total-blocking-time",
        "cumulative-layout-shift",
        "speed-index",
      ].map((k) => [k, lhr.audits[k].numericValue]),
    ),
  };
  console.log(report);
  writeFileSync("work/qa/audit.json", JSON.stringify(report, null, 2) + "\n");
  if (process.argv.includes("--record")) {
    const tests = JSON.parse(readFileSync("work/qa/browser.json", "utf8"));
    writeFileSync("results/site.json", JSON.stringify({ ...report, axe: tests }, null, 2) + "\n");
  }
  if (
    performance < c.budgets.performance ||
    accessibility < c.budgets.accessibility ||
    report.jsGzipBytes >= c.budgets.js
  )
    process.exitCode = 1;
} finally {
  await chrome.close();
  server.close();
}
