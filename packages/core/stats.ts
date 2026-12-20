import { mean, quantile, random } from "./math.ts";

export const resamples = 10000;
export const bootstrapSeed = 824390;
export type Estimate = { mean: number; lo: number; hi: number };
export function interval(values: number[], denominators?: number[]): Estimate {
  if (values.length < 2 || (denominators && values.length !== denominators.length))
    throw Error("Unpaired data");
  const r = random(bootstrapSeed);
  const samples = new Float64Array(resamples);
  const n = values.length;
  for (let i = 0; i < samples.length; i++) {
    let x = 0,
      y = 0;
    for (let j = 0; j < n; j++) {
      const k = r.integer(n);
      x += values[k];
      y += denominators ? denominators[k] : 1;
    }
    samples[i] = x / y;
  }
  const ordered = samples.sort();
  const at = (q: number) => {
    const k = (resamples - 1) * q;
    return ordered[Math.floor(k)] + (k % 1) * (ordered[Math.ceil(k)] - ordered[Math.floor(k)]);
  };
  return { mean: mean(values) / (denominators ? mean(denominators) : 1), lo: at(0.025), hi: at(0.975) };
}
export function paired(before: number[], after: number[]) {
  if (before.length !== after.length) throw Error("Unpaired data");
  return interval(before.map((x, i) => x - after[i]));
}
export const ranges = (x: number[]) => [Math.min(...x), quantile(x, 0.5), Math.max(...x)];
