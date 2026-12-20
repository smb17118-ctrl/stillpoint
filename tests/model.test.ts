import { strict as assert } from "node:assert";
import test from "node:test";
import vectors from "../ml/parity.json" with { type: "json" };
import split from "../ml/split.json" with { type: "json" };
import weights from "../ml/weights.json" with { type: "json" };
import { maxCorrection, streaming } from "../packages/core/filters.ts";
import { mean, norm, pt } from "../packages/core/math.ts";
import { learned, parity } from "../packages/core/network.ts";
import { interval, paired } from "../packages/core/stats.ts";
import library from "../results/library.json" with { type: "json" };
import replay from "../results/replay.json" with { type: "json" };
import selected from "../results/selection.json" with { type: "json" };
import { hash } from "../scripts/io.ts";

test("both exported networks match fixed PyTorch vectors", () => {
  for (const k of ["motion", "intent"] as const) {
    const d = parity(weights[k], vectors[k]);
    assert.ok(d < 1e-4, `${k} maximum error is ${d}`);
    assert.equal(d, selected.errors[k]);
  }
  assert.equal(hash("ml/weights.json"), selected.sha256);
  assert.ok(selected.bytes < 300000 && selected.parameters < 100000);
});
test("the split covers each retained participant once and keeps demo motion out of development", () => {
  const all = [...split.train, ...split.validation, ...split.test];
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual(all.sort(), Object.keys(library).sort());
  assert.ok(split.test.includes(replay.id));
  assert.ok(selected.train.ids.every((k) => split.train.includes(k)));
  for (const k of split.trainOnlySharedPD) assert.ok(split.train.includes(k));
  assert.equal(replay.mm.length, replay.n * 2);
});
test("displacement output has no DC drift, resets on a warp and has a hard radial bound", () => {
  const f = learned(weights.motion)();
  for (let i = 0; i < 200; i++) assert.deepEqual(f(pt(5, 4)), pt(5, 4));
  for (let i = 0; i < 99; i++) {
    const p = pt(18 * Math.sin(i * 0.69), 16 * Math.cos(i * 0.38));
    assert.ok(norm(p, f(p)) <= maxCorrection + 1e-5);
  }
  for (let i = 0; i < 80; i++) assert.deepEqual(f(pt(200, 500)), pt(200, 500));
  const off = learned(weights.motion, 0)();
  assert.deepEqual(off(pt(17, 13)), pt(17, 13));
});
test("same model samples at 60 / 120 / 144 Hz on a smooth trajectory", () => {
  const paths = [60, 120, 144].map((fps) => {
    const f = streaming(learned(weights.motion));
    const samples = [];
    for (let i = 0; i <= fps * 3; i++) {
      const t = i / fps,
        p = pt(t * 14 + 5 * Math.sin(t * 4), 30 * Math.cos(3 * t));
      const q = f(p, 1000 * t);
      if (i % (fps / 12) === 0) samples.push(q);
    }
    return samples;
  });
  for (const path of paths) assert.ok(mean(path.map((p, i) => norm(p, paths[0][i]))) < 0.06);
});
test("bootstrap samples whole pairs and does not confuse a ratio with a mean of ratios", () => {
  assert.deepEqual(paired([5, 3, 16], [3, 1, 14]), { mean: 2, lo: 2, hi: 2 });
  assert.equal(interval([3, 9], [1, 2]).mean, 4);
  assert.throws(() => paired([1, 2], [1]));
  assert.deepEqual(interval([3, 5, 1]), interval([3, 5, 1]));
});
