import { writeFileSync } from "node:fs";
import { identity, mean } from "../packages/core/math.ts";
import { fit } from "../packages/core/metrics.ts";
import { conditions, profile, ring, summarize, targetCount, trial } from "../packages/core/simulator.ts";

const seed = 427300;
const per = targetCount * 60;
const grid = process.argv.includes("--explore");
for (const stiffness of grid ? [65, 68, 70, 75, 80, 90, 100, 110, 120, 130, 140] : [profile.stiffness]) {
  const cfg = { ...profile, stiffness };
  const trials = conditions.flatMap((_, c) =>
    Array.from({ length: per }, (_, i) =>
      trial(ring(c, i), seed + c * per + i, undefined, "Off", identity, cfg),
    ),
  );
  const s = summarize(trials);
  const stats = fit(
    s.cells.map((c) => c.id),
    s.cells.map((c) => c.mt),
  );
  const result = { seed, per, conditions, profile: cfg, summary: s, fit: stats };
  if (grid)
    console.log(
      stiffness,
      stats.r2.toFixed(4),
      s.tp.toFixed(3),
      s.miss.toFixed(3),
      s.cells.map((c) => c.mt.toFixed(3)),
      mean(s.cells.map((c) => c.we)).toFixed(2),
    );
  else {
    console.log(result.fit, s.tp, s.miss, s.cells);
    if (stats.r2 < 0.9 || s.tp < 3.7 || s.tp > 4.9) throw Error("Unaided calibration failed");
    writeFileSync("results/calibration.json", JSON.stringify(result, null, 2) + "\n");
  }
}
