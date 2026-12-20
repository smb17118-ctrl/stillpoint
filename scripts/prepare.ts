import { RATE } from "../packages/core/math.ts";
import { amplitudes, gain } from "../packages/core/motion.ts";
import { conditions, profile, targetCount } from "../packages/core/simulator.ts";
import { classicalGrid } from "./grid.ts";
import { cohort, prereg, save } from "./io.ts";

const grid = classicalGrid();
// First eligible by committed ID and chunk order, not by any observed outcome.
const source = cohort("test").find((x) => x.traces.some((c) => c.task === 0 && c.n >= RATE * 8))!;
const c = source.traces.find((t) => t.task === 0 && t.n >= RATE * 8)!;
const n = Math.min(c.n, RATE * 16);
const mm = Array.from(c.mm)
  .slice(0, 2 * n)
  .map((x) => Math.round(x * 100000) / 100000);
const rms = Math.sqrt(mm.reduce((s, x) => s + x * x, 0) / n);
save("results/replay.json", { id: source.id, n, rms, mm, task: c.task }, true);
save("results/protocol.json", {
  prereg,
  rate: RATE,
  amplitudes,
  gain,
  conditions,
  targetCount,
  profile,
  defaultSetting: grid.winner.method,
});
console.log("Public replay", source.id, n);
