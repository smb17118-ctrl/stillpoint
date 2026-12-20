import weights from "../../ml/weights.json" with { type: "json" };
import { classical, type Setting } from "../../packages/core/filters.ts";
import type { Point, Target } from "../../packages/core/math.ts";
import { learned } from "../../packages/core/network.ts";
import { decide, type Policy, predictor } from "../../packages/core/safety.ts";
import selected from "../../results/selection.json" with { type: "json" };

const scored = predictor(weights.intent);
export const defaults: Readonly<Policy> = Object.freeze({ ...selected.cfg });
export const cfg: Policy = { ...defaults };
export const engine = (strength: number) =>
  selected.winner === "Learned"
    ? learned(weights.motion, strength)
    : classical(selected.classic as Setting, strength);
export const methodText =
  "<strong>Steady the path.</strong> A small neural network estimates the shake in each direction. Strength sets how much to subtract. The blue line previews the result.";
export const policyText =
  "<strong>Keep the click yours.</strong> A second model suggests a target with a halo. A confident near miss can reach a safe control. Confirm and Cancel need direct hits.";
export function intent(path: Point[], targets: Target[]) {
  const p = scored(path.slice(-60), targets);
  return p.probability >= 0.5 ? p.target : undefined;
}
export function resolve(
  press: Point,
  release: Point,
  targets: Target[],
  path: Point[],
  on: boolean,
  settings: Policy = cfg,
) {
  const p = on ? scored(path, targets) : { none: 1, probability: 0 };
  return decide(press, release, targets, p, settings, on, on);
}
