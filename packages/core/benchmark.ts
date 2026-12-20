import { type FilterFactory, mean } from "./math.ts";
import type { Level, Trace } from "./motion.ts";
import { form, ring, summarize, type Trial, trial } from "./simulator.ts";
export type Source = { id: string; traces: Trace[] };
export const vSeed = 20261205;
export const tSeed = 20261227;
export function generate(
  source: Source,
  seed: number,
  factory: FilterFactory,
  level: Level = "Moderate",
  layout: "ring" | "form" = "ring",
  count = layout === "ring" ? 144 : 72,
): Trial[] {
  const base = seed + (layout === "ring" ? 0 : 4000);
  return Array.from({ length: count }, (_, i) => {
    const task = layout === "ring" ? ring(Math.floor(i / 36) % 4, i % 36) : form(i, base + i);
    return trial(task, base + i, source.traces[i % source.traces.length], level, factory);
  });
}
export function score(cohort: Source[], factory: FilterFactory, seed = vSeed) {
  const per = cohort.map((file, i) => summarize(generate(file, seed + 10000 * i, factory)));
  return {
    miss: mean(per.map((x) => x.miss)),
    mt: mean(per.map((x) => x.mt)),
    tp: mean(per.map((x) => x.tp)),
  };
}
