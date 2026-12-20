import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import selected from "../results/selection.json" with { type: "json" };
import { cohort, hash, prereg, read, save } from "./io.ts";
import { participant, report } from "./study.ts";

const file = "results/test_runs.json";
const first = !existsSync(file);
const rerun = process.argv.find((a) => a.startsWith("--bug="))?.slice(6);
const official = first || !!rerun;
const out = official ? "results" : "work/reproduction";
const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
const revision = git("rev-parse", "HEAD");
if (official) {
  git("merge-base", "--is-ancestor", prereg, "HEAD");
  assert.equal(
    git("diff", prereg, "--", "packages/core/simulator.ts", "ml/split.json", "packages/core/metrics.ts"),
    "",
  );
  assert.equal(
    git("status", "--porcelain", "--", "ml", "packages", "scripts", "results/selection.json"),
    "",
    "Commit the locked methods and models first",
  );
}
assert.equal(hash("ml/weights.json"), selected.sha256);
const log: Record<string, string>[] = first ? [] : read(file);
const run = {
  revision,
  start: new Date().toISOString(),
  end: "",
  reason: rerun || (first ? "Initial preregistered analysis" : "Independent reproduction"),
  status: "running",
  weights: selected.sha256,
  prereg,
};
log.push(run);
const logPath = official ? file : out + "/test_runs.json";
save(logPath, log);
try {
  const compute = (control: boolean) =>
    cohort("test", control).map((s, i) => {
      console.log("Processing", control ? "control" : "PD", i + 1);
      return participant(s, i, control);
    });
  const rows = compute(false),
    controls = compute(true);
  const summary = report(rows, controls);
  save(out + "/participants.json", { rows, controls }, true);
  save(out + "/study.json", summary);
  console.log(
    "Paired difference",
    summary.gaps.full.miss,
    "No-harm ratio",
    summary.noHarm,
    "Model comparison",
    summary.comparison,
    "Rescue",
    summary.rescue,
  );
  if (!official) {
    const expected = read<typeof summary>("results/study.json");
    const delta = Math.abs(expected.gaps.full.miss.mean - summary.gaps.full.miss.mean);
    console.log("Reproduction absolute primary deviation:", delta);
    const check = {
      delta,
      sameStudy: hash(out + "/study.json") === hash("results/study.json"),
      sameRows: hash(out + "/participants.json") === hash("results/participants.json"),
    };
    save(out + "/comparison.json", check);
    if (delta > 0.001) throw Error("Investigate discrepancy with archived result.");
  }
  run.status = "complete";
} catch (e) {
  run.status = "failed";
  throw e;
} finally {
  run.end = new Date().toISOString();
  save(logPath, log);
}
