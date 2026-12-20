import { spawnSync } from "node:child_process";
import { prepareTraining } from "./examples.ts";

export function fit(py: string) {
  prepareTraining();
  const res = spawnSync(py, ["ml/learn.py"], { stdio: "inherit", timeout: 6 * 3600 * 1000 });
  if (res.error) throw res.error;
  if (res.status !== 0) throw Error("Training failed");
}
