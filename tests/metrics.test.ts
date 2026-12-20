import assert from "node:assert/strict";
import test from "node:test";
import { chord, difficulty, effective } from "../packages/core/metrics.ts";
import { ring, trial } from "../packages/core/simulator.ts";

test("Roig-Maimó et al., Design of 2D Fitts' Law Experiments, Table 2, nine targets", () => {
  const a = chord(300, 9);
  assert.equal(a.toFixed(1), "295.4");
  assert.equal(difficulty(a, 50).toFixed(4), "2.7884");
  const spread = 50 / 4.133;
  const data = effective([a - spread, a, a + spread], [-spread, 0, spread], [1, 1, 1]);
  assert.equal(data.tp.toFixed(4), "2.7884");
});
test("ring endpoints, same noise under repeat runs, changed seed diverges", () => {
  const a = trial(ring(2, 3), 981);
  assert.deepEqual(a, trial(ring(2, 3), 981));
  assert.notDeepEqual(a.hand, trial(ring(2, 3), 982).hand);
  assert.ok(a.mt > 0.3 && a.mt < 2.6);
});
