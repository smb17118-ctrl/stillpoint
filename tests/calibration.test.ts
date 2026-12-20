import { strict as assert } from "node:assert";
import test from "node:test";
import { suggest, validated } from "../packages/core/calibration.ts";

const points = (amplitude: number, hz: number) =>
  Array.from({ length: 960 }, (_, i) => ({
    ms: (i * 1000) / 120,
    x: 314 + amplitude * Math.cos((hz * i * Math.PI) / 60),
    y: 145,
  }));
test("Settings aid finds a known in-band signal and ignores constant position", () => {
  const a = suggest(points(4, 6), [2, 3, 4])!,
    b = suggest(points(0, 6), [2, 3, 4])!;
  assert(Math.abs(a.amplitude - Math.sqrt(8)) < 0.05);
  assert(Math.abs(a.frequency - 6) < 0.15);
  assert(a.preference.strength > b.preference.strength);
  assert(a.preference.slip > b.preference.slip);
  assert(a.preference.radius > b.preference.radius);
  assert.equal(b.frequency, 0);
  assert.equal(suggest([], []), undefined);
  assert.equal(suggest(points(5, 5), []), undefined);
});
test("Saved settings exclude motion and cannot expand safety limits", () => {
  const max = suggest(points(80, 7), [950])!.preference;
  assert.deepEqual(Object.keys(max).sort(), ["radius", "repeatMs", "slip", "strength"]);
  assert(validated(max));
  assert.equal(max.radius, 12);
  assert.equal(max.strength, 100);
  for (const value of [
    null,
    {},
    true,
    { ...max, radius: 13 },
    { ...max, threshold: 0 },
    { ...max, motion: [] },
    Object.create(max),
    { ...max, repeatMs: 0 },
    { ...max, slip: NaN },
    { ...max, strength: "25" },
  ])
    assert(!validated(value));
});
