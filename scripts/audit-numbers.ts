import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { marked } from "marked";
import { template } from "../apps/web/template.ts";
import type { Estimate } from "../packages/core/stats.ts";
import interactive from "../results/interactive.json" with { type: "json" };
import spec from "../results/protocol.json" with { type: "json" };
import site from "../results/site.json" with { type: "json" };
import plan from "../results/storyboard.json" with { type: "json" };
import runs from "../results/test_runs.json" with { type: "json" };
import { hash, read, save } from "./io.ts";
import {
  assisted,
  c,
  d,
  data,
  est,
  f,
  headline,
  kb,
  lag,
  ms,
  p,
  pct,
  protocol,
  range,
  rate,
  raw,
  rows,
  runtime,
  s,
  sel,
  table,
} from "./numbers.ts";
import { captions } from "./story.ts";

// Exact regeneration runs before this second, independent check on rendered figures.
// Identifiers, hardware names and URLs are verified as strings, not parsed as experimental numbers.
const src = new Map<string, Set<string>>();
function add(value: string | number, source: string) {
  const token = String(value);
  const paths = src.get(token) ?? new Set<string>();
  paths.add(source);
  src.set(token, paths);
}
function numbers(v: unknown, key: string) {
  if (typeof v === "number") {
    add(v, key);
    if (Number.isInteger(v)) add(v.toLocaleString("en-US"), key);
  } else if (v !== null && typeof v === "object") {
    for (const [name, value] of Object.entries(v)) numbers(value, key + "." + name);
  }
}
function estimate(x: Estimate, path: string, relative = true) {
  for (const id of ["mean", "lo", "hi"] as const)
    add(relative ? p(x[id]) : f(x[id], 2), `study.${path}.${id}${relative ? " × 100" : ""}`);
}
for (const method of rows) {
  const m = s.methods[method];
  estimate(m.miss, "methods." + method + ".miss");
  for (const id of ["mt", "tp"] as const) estimate(m[id], `methods.${method}.${id}`, false);
  add(
    (s.signals[method] ?? s.signals[s.primary]).lag,
    `study.signals.${s.signals[method] ? method : s.primary}.lag`,
  );
}
for (const [k, v] of Object.entries({
  "gaps.full.miss": d,
  comparison: s.comparison,
  noHarm: s.noHarm,
  "pressOnly.raw": s.pressOnly.raw,
  "direct.removed": s.direct.removed,
  "forms.raw.miss": s.forms.raw.miss,
  "forms.full.miss": s.forms.full.miss,
  "conditions.Mild.raw.miss": s.conditions.Mild.raw.miss,
  "conditions.Mild.full.miss": s.conditions.Mild.full.miss,
  "conditions.Severe.raw.miss": s.conditions.Severe.raw.miss,
  "conditions.Severe.full.miss": s.conditions.Severe.full.miss,
}))
  estimate(v, k);
estimate(s.direct.slowRmse, "direct.slowRmse", false);
add(p(s.highestMiss.full), "study.highestMiss.full × 100");
add(p(s.leastBenefit.benefit), "study.leastBenefit.benefit × 100");
add(p(s.methods.full.cells.at(-1)!.mean), "study.methods.full.cells[last].mean × 100");
for (const key of ["Raw", "full"]) {
  for (const id of ["n", "misses"] as const) numbers(s.methods[key][id], `study.methods.${key}.${id}`);
}
numbers(s.rescue, "study.rescue");
numbers(s.count, "study.count");
numbers(sel.parameters, "selection.parameters");
numbers(sel.train.capacity, "selection.train.capacity");
numbers(spec.conditions, "protocol.conditions");
add(f(spec.amplitudes.Moderate * spec.gain), "protocol.amplitudes.Moderate × protocol.gain");
numbers(data.split, "data.split");
numbers(c.ui, "context.ui");
add(c.ui.low.toFixed(1), "context.ui.low");
numbers(c.eventWeight, "context.eventWeight");
numbers(c.confidence, "context.confidence");
numbers(c.budgets, "context.budgets");
numbers(c.tremor, "context.tremor");
numbers(c.accessibility.target, "context.accessibility.target");
add(c.accessibility.wcag, "context.accessibility.wcag");
add(c.data.license.split(" ").at(-1)!, "context.data.license");
for (const token of c.start.match(/\d+/g)!) add(token, "context.start");
for (const value of c.example.slice(0, 2)) add(value.split(" ")[1], "context.example");
add(site.accessibility, "site.accessibility");
add(site.performance, "site.performance");
add(site.axe[0].later, "site.axe[0].later");
add(f(site.jsGzipBytes / 1000), "site.jsGzipBytes ÷ 1000");
add(kb, "selection.bytes ÷ 1000");
add(ms, "runtime.p50Ms");
numbers(interactive.expected, "interactive.expected");
if (existsSync("results/pilot.json")) {
  const pilot = read<{
    n: number;
    off: Record<string, { miss: number; rate: number }>;
    moderate: Record<string, { miss: number; rate: number }>;
  }>("results/pilot.json");
  add(pilot.n, "pilot.n");
  for (const group of ["moderate", "off"] as const)
    for (const key of ["on", "off"]) {
      const v = pilot[group][key];
      add(p(v.miss), `pilot.${group}.${key}.miss × 100`);
      add(f(v.rate, 2), `pilot.${group}.${key}.rate`);
    }
}
const files = [
  "README.md",
  "submission/devpost.md",
  "submission/video/youtube.md",
  "submission/video/narration.md",
  "submission/images/captions.md",
  "dist/index.html",
  "dist/install/index.html",
  "dist/legato-pointer-offline.html",
];
const utf = (path: string) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const visible = (html: string) =>
  html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(?:x\w+|\d+);/gi, " ")
    .replace(/\s+/g, " ");
const result: Record<string, Record<string, string[]>> = {};
for (const file of files) {
  const source = utf(file);
  const doc = file.endsWith(".md") ? marked.parse(source, { async: false }) : source;
  let body = visible(doc).replace(/https?:\/\/[^\s]+/g, "");
  for (const id of [runtime.host, s.highestMiss.id, s.prereg.slice(0, 7), ...captions.map(([file]) => file)])
    body = body.replaceAll(id, "");
  const used: Record<string, string[]> = {};
  for (const at of body.matchAll(/\b(\d\d):(\d\d)\b/g)) {
    const second = Number(at[1]) * 60 + Number(at[2]);
    const index = plan.cues.findIndex((cue) => cue.at === second);
    assert(index >= 0, file + " unknown cue " + at[0]);
    used[at[0]] = [`storyboard.cues[${index}].at`];
  }
  body = body.replaceAll(/\b\d\d:\d\d\b/g, "");
  for (const match of body.matchAll(
    /(?<![\p{L}\p{N}_])(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?![\p{L}\p{N}_])/gu,
  )) {
    const key = match[0],
      paths = src.get(key);
    assert(
      paths,
      `${file} has an untraced figure near “${body.slice(Math.max(0, match.index - 24), match.index + key.length + 28)}”`,
    );
    used[key] = [...paths];
  }
  result[file] = used;
  if (file.endsWith(".html")) {
    const variant = file.includes("offline") ? "file" : file.includes("/install") ? "install" : "web";
    assert(source.includes(template(variant)), file + " differs from generated web content");
    for (const id of rows) {
      const m = s.methods[id];
      const fragment = `<td>${rate(m.miss)}</td><td>${est(m.mt)}</td><td>${est(m.tp)}</td><td>${s.signals[id]?.lag ?? lag} ms</td>`;
      assert(source.includes(fragment), file + " values for " + id);
    }
  }
  if (file === "README.md" || file === "submission/devpost.md" || file.endsWith(".html")) {
    for (const claim of [
      protocol,
      pct(raw.mean),
      pct(assisted.mean),
      p(d.mean) + " percentage point",
      range(d),
      ms + " ms",
      kb + " kB",
      lag + " ms",
    ])
      assert(source.includes(claim), file + " missing " + claim);
  }
}
assert(utf("README.md").includes(headline) && utf("README.md").includes(table));
assert.equal(hash("ml/weights.json"), runs.at(-1)?.weights);
assert.equal(sel.bytes, runtime.weightBytes);
assert.equal(s.count, data.split.test.PD);
assert.equal(s.prereg, c.prereg);
assert.equal(s.prereg, spec.prereg);
assert.equal(s.prereg, runs[0].prereg);
assert.equal(s.methods.Raw.n, s.methods.full.n);
assert.equal(f(((s.methods.Raw.misses - s.methods.full.misses) * 100) / s.methods.Raw.n), p(d.mean));
assert.deepEqual(c.ui.band, data.bandHz);
assert.equal(c.ui.hz, spec.rate);
assert(c.media.chapters.every((time) => plan.cues.some((cue) => cue.at === time)));
save("work/qa/figures.json", result);
console.log(
  `Source check passed on ${files.length} rendered documents. Per-figure results paths in work/qa/figures.json.`,
);
