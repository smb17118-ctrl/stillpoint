import { strict as assert } from "node:assert";
import { readFileSync, statSync } from "node:fs";
import { generate, vSeed } from "../packages/core/benchmark.ts";
import { classical } from "../packages/core/filters.ts";
import { type FilterFactory, hit } from "../packages/core/math.ts";
import { learned, type Network, type Parity, parity } from "../packages/core/network.ts";
import { decide, policy, predictor } from "../packages/core/safety.ts";
import { best, type ClassicalResult, candidate } from "./grid.ts";
import { cohort, hash, read, save } from "./io.ts";

type Fit = { delay?: number; name: string; parameters: number; config: number[]; loss: number };
type Fits = {
  seed: number;
  stabilizers: Fit[];
  intents: Fit[];
  torch: string;
  python: string;
  threads: number;
};
const path = "work/training/";
function getNet(name: string) {
  return read<Network>(`${path}${name}.json`);
}
function vectors(name: string) {
  return read<Parity>(`${path}${name}-parity.json`);
}
export function threshold(factory: FilterFactory, model: Network) {
  const pred = predictor(model);
  const data = cohort("validation");
  const eligible: { prob: number; wrong: boolean }[] = [];
  let attempts = 0,
    empty = 0;
  const levels = ["Off", "Mild", "Moderate", "Severe"] as const;
  for (const level of levels)
    for (const [i, source] of data.entries())
      for (const layout of ["ring", "form"] as const) {
        const set = generate(source, vSeed + i * 10000, factory, level, layout);
        for (const t of set) {
          attempts++;
          if (t.timeout || hit(t.press, t.targets) || hit(t.release, t.targets)) continue;
          empty++;
          const p = pred(t.path.slice(Math.max(0, t.pressFrame - 59), t.pressFrame + 1), t.targets);
          const d = decide(t.press, t.release, t.targets, p, policy);
          if (d.rescued) eligible.push({ prob: p.probability, wrong: d.selected !== t.goal.id });
        }
      }
  const grid = Array.from({ length: 31 }, (_, i) => {
    const bound = (70 + i) / 100;
    const accepted = eligible.filter((t) => t.prob >= bound);
    const wrong = accepted.filter((t) => t.wrong).length;
    return { threshold: bound, rescues: accepted.length, wrong };
  });
  const good = grid
    .filter((g) => g.rescues >= 20 && g.wrong / g.rescues <= 0.01)
    .sort((a, b) => b.rescues - a.rescues || b.threshold - a.threshold);
  const selected = good[0] ?? { threshold: 1.01, rescues: 0, wrong: 0 };
  return { levels, attempts, empty, selected, grid };
}
export function select() {
  const fits = read<Fits>(path + "candidates.json");
  const classic = read<{ winner: ClassicalResult }>("results/classical.json").winner;
  const sources = cohort("validation");
  const rows = fits.stabilizers.map((m) => ({ ...m, ...candidate(sources, learned(getNet(m.name))) }));
  assert.equal(rows.length, fits.stabilizers.length);
  console.table(rows);
  const motion = best(rows),
    intent = [...fits.intents].sort((a, b) => a.loss - b.loss)[0];
  const model = getNet(motion.name);
  const scorer = getNet(intent.name);
  const winner = best([classic, motion]) === motion ? "Learned" : classic.method;
  const factory = winner === "Learned" ? learned(model) : classical(classic);
  const validation = threshold(factory, scorer);
  const cfg = { ...policy, threshold: validation.selected.threshold };
  const examples = { motion: vectors(motion.name), intent: vectors(intent.name) };
  const errors = { motion: parity(model, examples.motion), intent: parity(scorer, examples.intent) };
  assert.ok(Math.max(errors.motion, errors.intent) < 1e-4);
  save("ml/weights.json", { motion: model, intent: scorer }, true);
  save("ml/parity.json", examples, true);
  const file = "ml/weights.json";
  const bytes = statSync(file).size;
  assert.ok(bytes < 300000);
  const result = {
    ...fits,
    stabilizers: rows,
    winner,
    classic,
    motion,
    intent,
    errors,
    validation,
    cfg,
    bytes,
    sha256: hash(file),
    parameters: motion.parameters + intent.parameters,
    floatBytes: 4 * (motion.parameters + intent.parameters),
    train: JSON.parse(readFileSync(path + "train.json", "utf8")),
    holdout: "validation only",
  };
  save("results/selection.json", result);
  console.log({ winner, errors, bytes, threshold: validation.selected });
}
