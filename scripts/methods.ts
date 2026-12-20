import weights from "../ml/weights.json" with { type: "json" };
import { classical, type Setting } from "../packages/core/filters.ts";
import type { FilterFactory } from "../packages/core/math.ts";
import { learned, type Network } from "../packages/core/network.ts";
import { assist, predictor } from "../packages/core/safety.ts";
import grid from "../results/classical.json" with { type: "json" };
import which from "../results/selection.json" with { type: "json" };

const nets: Record<"motion" | "intent", Network> = weights;
export const filters: Record<string, FilterFactory> = Object.fromEntries(
  grid.families.map((s) => [s.method, classical(s as Setting)]),
);
filters.Learned = learned(nets.motion);
export const full = filters[which.winner];
export const scoreIntent = predictor(nets.intent);
export const selectFull = assist(scoreIntent, which.cfg);
export const selectGuard = assist(scoreIntent, which.cfg, true, false);
export const selectRescue = assist(scoreIntent, which.cfg, false, true);
export const classic = which.classic.method;
export const primary = which.winner;
