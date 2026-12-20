import { mean, sd } from "./math.ts";

export const difficulty = (amplitude: number, width: number) => Math.log2(1 + amplitude / width);
export const chord = (diameter: number, count: number) =>
  diameter * Math.sin((Math.PI * Math.floor(count / 2)) / count);
export function effective(amplitudes: number[], offsets: number[], times: number[]) {
  if (amplitudes.length < 2 || amplitudes.length !== offsets.length || times.length !== offsets.length)
    throw new Error("Expected paired samples");
  const we = 4.133 * sd(offsets),
    ae = mean(amplitudes),
    mt = mean(times);
  if (!(we > 0 && ae > 0 && mt > 0)) throw new Error("No endpoint variance or invalid distance/time");
  return { we, ae, mt, tp: difficulty(ae, we) / mt };
}
export function fit(x: number[], y: number[]) {
  const a = mean(x),
    b = mean(y);
  const xy = x.reduce((s, v, i) => s + (v - a) * (y[i] - b), 0);
  const slope = xy / x.reduce((s, v) => s + (v - a) ** 2, 0);
  return { slope, intercept: b - slope * a, r2: (xy * slope) / y.reduce((s, v) => s + (v - b) ** 2, 0) };
}
