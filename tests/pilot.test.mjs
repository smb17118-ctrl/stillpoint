import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import test from "node:test";
import { aggregate, describe } from "../submission/pilot/aggregate.mjs";

test("Pilot keeps paired conditions and participant weights, rejects extra data or missing rounds", () => {
  mkdirSync("work/qa", { recursive: true });
  const folder = mkdtempSync("work/qa/aggregate-");
  assert.equal(aggregate(folder), null);
  assert.equal(describe(null), "");
  function entry(i, replay, hits) {
    const block = (assistance) => ({
      assistance,
      hits: assistance === "On" ? hits : 2,
      attempts: i === 1 ? 4 : 8,
      rescues: 0,
      suppressed: 0,
    });
    const row = { version: 1, replay, secondsPerBlock: 30, blocks: [block("On"), block("Off")] };
    writeFileSync(`${folder}/p${i}-${replay.toLowerCase()}.json`, JSON.stringify(row));
  }
  entry(1, "Off", 3);
  assert.throws(() => aggregate(folder));
  entry(1, "Moderate", 2);
  entry(2, "Moderate", 5);
  entry(2, "Off", 7);
  const r = aggregate(folder);
  assert.equal(r.n, 2);
  assert.equal(r.off.off.miss, 0.625);
  assert.equal(r.off.on.miss, 0.1875);
  assert.equal(r.moderate.on.miss, 0.4375);
  assert.match(describe(r), /N = 2/);
  writeFileSync(folder + "/p1-off.json", '{"identity":true}');
  assert.throws(() => aggregate(folder));
});
