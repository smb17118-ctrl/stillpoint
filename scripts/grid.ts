import { type Source, score } from "../packages/core/benchmark.ts";
import { classical, type Method, type Setting } from "../packages/core/filters.ts";
import type { FilterFactory } from "../packages/core/math.ts";
import { probe } from "../packages/core/signal.ts";
import { cohort, save } from "./io.ts";

export function candidate(sources: Source[], factory: FilterFactory) {
  const { lag, distortion } = probe(factory);
  return { ...score(sources, factory), lag, distortion, eligible: lag <= 40 };
}
export type Candidate = ReturnType<typeof candidate>;
export function best<T extends Candidate>(options: T[]) {
  const eligible = options.filter((t) => t.eligible);
  const sorted = eligible.length
    ? eligible.sort((a, b) => (Math.abs(a.miss - b.miss) < 1e-12 ? a.mt - b.mt : a.miss - b.miss))
    : [...options].sort((a, b) => a.lag - b.lag);
  return sorted[0];
}
export type ClassicalResult = Setting & Candidate;
export function classicalGrid() {
  const v = cohort("validation");
  const settings: Setting[] = [];
  function add(method: Method, ...params: number[]) {
    settings.push({ method, params });
  }
  add("Raw");
  for (const f of [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8]) add("EMA", f);
  for (const f of [0.6, 1.5, 2.5, 3.5, 4.25])
    for (const b of [0.002, 0.006, 0.015, 0.04]) add("One Euro", f, b, 1);
  for (const q of [0.0001, 0.0003, 0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1, 3, 10]) add("Kalman", q);
  for (const rate of [0.08, 0.2, 0.4, 0.6, 0.8])
    for (const trend of [0.1, 0.2, 0.35, 0.5]) add("BMFLC", rate, trend);
  const rows = settings.map((spec) => ({ ...spec, ...candidate(v, classical(spec)) }));
  const families = [...new Set(rows.map((r) => r.method))].map((m) =>
    best(rows.filter((r) => r.method === m)),
  );
  const winner = best(families);
  const grid = { winner, families, rows };
  save("results/classical.json", grid);
  console.table(families);
  return grid;
}
