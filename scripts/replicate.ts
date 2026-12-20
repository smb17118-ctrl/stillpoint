import { type Source, vSeed } from "../packages/core/benchmark.ts";
import type { FilterFactory } from "../packages/core/math.ts";
import { ring, summarize, trial } from "../packages/core/simulator.ts";
import { filters, full, selectFull } from "./methods.ts";

export function runFixture(data: Source) {
  const run = (f: FilterFactory) =>
    Array.from({ length: 36 }, (_, i) =>
      trial(ring(Math.floor(i / 9), i % 9), vSeed + i, data.traces[0], "Moderate", f),
    );
  const shorten = (x: ReturnType<typeof summarize>) => [
    x.n,
    x.misses,
    x.rescues,
    x.falseRescues,
    ...[x.tp, x.mt, x.reentries, x.efficiency].map((n) => Number(n.toFixed(6))),
  ];
  return { raw: shorten(summarize(run(filters.Raw))), full: shorten(summarize(run(full), selectFull)) };
}
