import { strict as assert } from "node:assert";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import context from "../../results/context.json" with { type: "json" };

const keys = (value, fields) =>
  assert.deepEqual(Object.keys(value).sort(), fields.sort(), "Unexpected export fields");
export function aggregate(folder) {
  const files = readdirSync(folder).filter((name) => name !== ".gitkeep");
  if (!files.length) return null;
  const groups = new Map();
  for (const file of files) {
    const parts = /^(p[1-9]\d*)-(off|moderate)\.json$/.exec(file);
    assert(parts, "Use only anonymous p1-off.json / p1-moderate.json pairs");
    const [, code, level] = parts;
    const value = JSON.parse(readFileSync(join(folder, file), "utf8"));
    keys(value, ["version", "replay", "secondsPerBlock", "blocks"]);
    assert.equal(value.version, 1);
    assert.equal(value.secondsPerBlock, context.ui.block);
    assert.equal(value.replay, level === "off" ? "Off" : "Moderate");
    assert(Array.isArray(value.blocks));
    assert.deepEqual(value.blocks.map((x) => x.assistance).sort(), ["Off", "On"]);
    const record = {};
    for (const b of value.blocks) {
      keys(b, ["assistance", "attempts", "hits", "rescues", "suppressed"]);
      for (const x of [b.hits, b.attempts, b.rescues, b.suppressed])
        assert(Number.isSafeInteger(x) && x >= 0);
      assert(b.attempts > 0 && b.hits <= b.attempts && b.rescues <= b.attempts);
      if (b.assistance === "Off") assert(!b.suppressed && !b.rescues);
      record[b.assistance] = { miss: 1 - b.hits / b.attempts, rate: b.hits / value.secondsPerBlock };
    }
    const pair = groups.get(code) ?? {};
    assert(!pair[level]);
    pair[level] = record;
    groups.set(code, pair);
  }
  const pairs = [...groups.values()];
  assert(
    pairs.every((p) => p.off && p.moderate),
    "One or more pairs are missing a replay condition",
  );
  const mean = (f) => pairs.reduce((sum, pair) => sum + f(pair), 0) / pairs.length;
  const summary = (level) => {
    const group = (mode) => ({
      miss: mean((p) => p[level][mode].miss),
      rate: mean((p) => p[level][mode].rate),
    });
    const off = group("Off"),
      on = group("On");
    return { off, on, missDifference: off.miss - on.miss, hitsPerSecondDifference: on.rate - off.rate };
  };
  return { n: pairs.length, off: summary("off"), moderate: summary("moderate") };
}
export function describe(data) {
  if (!data) return "";
  const format = (b) => `${(100 * b.miss).toFixed(1)}% misses and ${b.rate.toFixed(2)} hits/s`;
  const compare = (level) => `${format(level.off)} without assistance, ${format(level.on)} with it`;
  return `## Pilot\n\nIn a voluntary convenience sample (N = ${data.n} complete paired sessions), averages gave ${compare(data.moderate)} under Moderate replay. Without added motion the corresponding figures were ${compare(data.off)}. Each session has equal weight. Order, practice and pace can matter. These descriptive observations cannot establish safety, clinical benefit or an effect in people with tremor.`;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const data = aggregate("submission/pilot/data");
  mkdirSync("work", { recursive: true });
  if (data) {
    writeFileSync("results/pilot.json", JSON.stringify(data, null, 2) + "\n");
    writeFileSync("work/pilot.md", describe(data) + "\n");
    console.log(describe(data));
  } else {
    writeFileSync("work/pilot.md", "");
    console.log("No files. No pilot paragraph will be generated.");
  }
}
