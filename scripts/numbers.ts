import type { Estimate } from "../packages/core/stats.ts";
import calibration from "../results/calibration.json" with { type: "json" };
import context from "../results/context.json" with { type: "json" };
import data from "../results/data.json" with { type: "json" };
import runtime from "../results/runtime.json" with { type: "json" };
import sel from "../results/selection.json" with { type: "json" };
import study from "../results/study.json" with { type: "json" };
import type { report } from "./study.ts";
export const s: ReturnType<typeof report> = study;
export { calibration, data, runtime, sel };
export const c = context;
export const { name, url, repo, prereg } = c;
export const f = (x: number, d = 1) => x.toFixed(d);
export const p = (x: number, d = 1) => f(x * 100, d);
export const pct = (x: number, d = 1) => p(x, d) + "%";
export const range = (x: Estimate) => `${p(x.lo)}–${p(x.hi)}`;
export const rate = (x: Estimate) => `${pct(x.mean)} (${range(x)}%)`;
export const points = (x: Estimate) => `${p(x.mean)} pp (${range(x)})`;
export const est = (x: Estimate, d = 2) => `${f(x.mean, d)} (${f(x.lo, d)}–${f(x.hi, d)})`;
export const d = s.gaps.full.miss;
export const raw = s.methods.Raw.miss,
  assisted = s.methods.full.miss;
export const lag = s.signals[s.primary].lag;
export const n = s.count;
export const video = `${repo}/releases/latest/download/legato-pointer.mp4`;
export const release = `${repo}/releases/latest`;
export const protocol = `${repo}/commit/${prereg}`;
export const kb = f(sel.bytes / 1000);
export const ms = f(runtime.p50Ms, 3);
export const headline = `In simulation, on tremor recorded from ${n} held-out participants, missed clicks fell from ${pct(raw.mean)} to ${pct(assisted.mean)} at Moderate, a ${p(d.mean)} percentage point reduction (${c.confidence}% paired bootstrap interval ${range(d)} points).`;
export const label = (id: string) =>
  (
    ({
      Raw: "No assistance",
      EMA: "Exponential moving average",
      Learned: "Learned stabilizer",
      guard: "Stabilizer + guard",
      rescue: "Stabilizer + rescue",
      full: "Full system",
    }) as Record<string, string>
  )[id] ?? id;
export const rows = ["Raw", "EMA", "One Euro", "Kalman", "BMFLC", "Learned", "guard", "rescue", "full"];
export const table = `| Method | Miss rate | Time, s | Throughput, bit/s | Lag, ms |
|---|---:|---:|---:|---:|
${rows
  .map((id) => {
    const m = s.methods[id];
    return `| ${label(id)} | ${rate(m.miss)} | ${est(m.mt)} | ${est(m.tp)} | ${s.signals[id]?.lag ?? lag} |`;
  })
  .join("\n")}`;
export const disclosure = `This project was planned and built with substantial generative AI assistance. The supplied brief credits Claude (Anthropic) with strategy and specification drafting. Under ${c.author}’s direction, OpenAI Codex acted as the coding agent for implementation, data processing, model training, evaluation, testing, documentation drafts and the scripted video pipeline. No large language model runs inside the product.`;
