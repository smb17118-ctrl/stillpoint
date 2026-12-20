import { cohort, save } from "./io.ts";
import { runFixture } from "./replicate.ts";

const f = cohort("validation")[0],
  trace = f.traces[0];
const n = Math.min(trace.n, 420);
const mm = Array.from(trace.mm).slice(0, n * 2);
const data = {
  id: f.id,
  traces: [{ mm, n, rms: Math.sqrt(mm.reduce((s, x) => s + x * x, 0) / n), task: trace.task }],
};
save("results/quick.json", { data, expected: runFixture(data) }, true);
