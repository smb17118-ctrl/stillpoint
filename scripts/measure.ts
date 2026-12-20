import { mkdirSync, writeFileSync } from "node:fs";
import { arch, cpus, platform } from "node:os";
import { build } from "esbuild";
import { chromium } from "playwright";
import { mean, quantile } from "../packages/core/math.ts";
import s from "../results/selection.json" with { type: "json" };
import { hash, save } from "./io.ts";
import { serve } from "./server.mjs";

mkdirSync("work/probe", { recursive: true });
writeFileSync(
  "work/probe/index.html",
  '<!doctype html><title>Inference measurement</title><script src="./index.js" defer></script>',
);
await build({
  entryPoints: ["scripts/runtime.ts"],
  bundle: true,
  outfile: "work/probe/index.js",
  minify: true,
  target: "es2022",
  platform: "browser",
});
const { server, url } = await serve(0, "work/probe");
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on("pageerror", (err) => console.error(err));
  await page.goto(url);
  const data = await page.evaluate(() => window.runProbe());
  const result = {
    host: cpus()[0].model.trim(),
    os: platform(),
    arch: arch(),
    chromium: browser.version(),
    warmup: data.warmup,
    reps: data.reps,
    batches: data.timings.length,
    total: data.reps * data.timings.length,
    p50Ms: quantile(data.timings, 0.5),
    p95Ms: quantile(data.timings, 0.95),
    meanMs: mean(data.timings),
    checksum: data.checksum,
    rawBatchMsPerTick: data.timings,
    weightBytes: s.bytes,
    params: s.parameters,
    sha256: hash("ml/weights.json"),
  };
  if (result.p50Ms >= 1 || !Number.isFinite(result.checksum))
    throw Error("Inference exceeds the measured budget or is invalid");
  save("results/runtime.json", result);
  console.log(
    result.host,
    "Paired per-tick inference (median and P95 batch mean)",
    result.p50Ms,
    result.p95Ms,
  );
} finally {
  await browser.close();
  server.close();
}
