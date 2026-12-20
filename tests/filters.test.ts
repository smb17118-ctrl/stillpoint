import assert from "node:assert/strict";
import test from "node:test";
import { classical, maxCorrection, type Setting, safe, streaming } from "../packages/core/filters.ts";
import { mean, norm, pt } from "../packages/core/math.ts";
import { probe, spectrum } from "../packages/core/signal.ts";

const specs: Setting[] = [
  { method: "EMA", params: [4] },
  { method: "One Euro", params: [1, 0.002, 1] },
  { method: "Kalman", params: [0.01] },
  { method: "BMFLC", params: [0.3, 0.1] },
];
for (const spec of specs) {
  test(`${spec.method} preserves DC, attenuates oscillation and follows a straight line`, () => {
    const f = classical(spec)();
    for (let i = 0; i < 90; i++) assert.ok(norm(f(pt(5, -1)), pt(5, -1)) < 1e-8);
    const oscillation = Array.from(
      { length: 600 },
      (_, i) => f(pt(5 + 10 * Math.sin((Math.PI / 5) * i), -1)).x - 5,
    );
    assert.ok(Math.sqrt(mean(oscillation.slice(-300).map((x) => x * x))) < 7);
    const g = classical(spec)();
    let out = pt();
    for (let i = 0; i < 181; i++) out = g(pt(i, -i));
    const freq = spec.params[0] + (spec.params[1] ?? 0) * Math.hypot(60, 60);
    const lag = spec.method === "EMA" || spec.method === "One Euro" ? 60 / (2 * Math.PI * freq) : 0;
    assert.ok(norm(out, pt(180 - lag, -180 + lag)) < 0.1);
  });
}
test("identity, Hann spectrum and clean sweep lag are calibrated", () => {
  assert.equal(probe(classical({ method: "Raw", params: [] })).lag, 0);
  const s = spectrum(Array.from({ length: 180 }, (_, i) => pt(Math.cos((i * Math.PI) / 5), 0)));
  assert.equal(s.sort((a, b) => b.power - a.power)[0].hz, 6);
  assert.ok(Math.abs(s.reduce((a, b) => a + b.power, 0) - 0.5) < 0.001);
});
test("exceptions and corrupt estimates revert to raw and clamps are radial", () => {
  const p = pt(4, 8);
  assert.equal(
    safe(() => {
      throw Error();
    })(p),
    p,
  );
  assert.equal(safe(() => pt(Number.NaN, 4))(p), p);
  assert.equal(safe(() => pt(Infinity, 0))(p), p);
  assert.ok(Math.abs(norm(safe(() => pt(1000, 2000))(p), p) - maxCorrection) < 1e-6);
});
test("clock interpolation at common times across 60, 120 and 144 Hz", () => {
  const paths = [60, 120, 144].map((fps) => {
    const f = streaming(classical(specs[0]));
    const points = [];
    for (let i = 0; i <= fps * 2; i++) {
      const t = i / fps;
      const p = f(pt(24 * t, 58 * t), 1000 * t);
      if (i % (fps / 12) === 0) points.push(p);
    }
    return points;
  });
  for (const path of paths)
    path.forEach((p, i) => {
      assert.ok(norm(p, paths[0][i]) < 0.0001);
    });
});
