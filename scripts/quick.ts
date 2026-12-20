import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import split from "../ml/split.json" with { type: "json" };
import type { Source } from "../packages/core/benchmark.ts";
import { prereg, read } from "./io.ts";
import { runFixture } from "./replicate.ts";
import { report, type Study } from "./study.ts";

const q = read<{ data: Source; expected: ReturnType<typeof runFixture> }>("results/quick.json");
assert.ok(split.validation.includes(q.data.id));
assert.deepEqual(runFixture(q.data), q.expected);
const { rows, controls } = read<{ rows: Study[]; controls: Study[] }>("results/participants.json");
const stored = read<ReturnType<typeof report>>("results/study.json");
const current = report(rows, controls);
assert.deepEqual(JSON.parse(JSON.stringify(current)), stored);
const log = read<{ revision: string; status: string; start: string }[]>("results/test_runs.json");
assert.equal(log.at(-1)?.status, "complete");
assert.deepEqual([...rows, ...controls].map((r) => r.id).sort(), [...split.test].sort());
assert.ok(!rows.some((r) => r.id.startsWith("C_")));
const git = (args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
if (git(["rev-parse", "--is-shallow-repository"]) === "false") {
  git(["merge-base", "--is-ancestor", prereg, log[0].revision]);
  const stamp = git(["show", "-s", "--format=%cI", prereg]);
  assert.ok(new Date(stamp) < new Date(log[0].start));
  assert.equal(
    git([
      "diff",
      prereg,
      "HEAD",
      "--",
      "packages/core/simulator.ts",
      "packages/core/metrics.ts",
      "ml/split.json",
    ]),
    "",
  );
}
console.log("Validation replay, archived paired study arithmetic and registration order agree.");
