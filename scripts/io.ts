import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import split from "../ml/split.json" with { type: "json" };
import type { RecordFile } from "../packages/core/motion.ts";
export const prereg = "d57fb5d5df43f33a3632337a0c73f7cfdf990562";
export function read<T>(file: string): T {
  return JSON.parse(readFileSync(file, "utf8"));
}
export function save(file: string, value: unknown, compact = false) {
  const data = JSON.stringify(
    value,
    (_k, x) => {
      if (typeof x === "number" && !Number.isFinite(x)) throw Error(`Unexpected nonfinite value for ${_k}`);
      return x;
    },
    compact ? undefined : 2,
  );
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${data}\n`);
}
export function hash(file: string) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}
export function record(id: string) {
  const file = `work/library/${id}.json`;
  if (!existsSync(file)) throw new Error("Run npm run data first.");
  return read<RecordFile>(file);
}
export function cohort(part: "validation" | "test" | "train", control = false) {
  return split[part]
    .filter((k) => k.startsWith("C_") === control)
    .map((id) => ({ id, traces: record(id).chunks.filter((c) => c.task !== 2) }));
}
