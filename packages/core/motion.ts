import { type Point, pt, RATE } from "./math.ts";

export const gain = 16;
export const amplitudes = { Off: 0, Mild: 0.35, Moderate: 0.85, Severe: 1.65 };
export type Level = keyof typeof amplitudes;
export type Trace = { n: number; mm: ArrayLike<number>; rms: number; task: number };
export type Chunk = Trace & { original: number[] };
export type RecordFile = { id: string; chunks: Chunk[] };

/** Reflected extension keeps values continuous at the edge of a recording. */
export function at(trace: Trace, index: number, scale: number): Point {
  const n = trace.n - 1;
  const k = Math.abs(index) % (2 * n);
  const j = k > n ? 2 * n - k : k;
  const a = Math.floor(j),
    b = Math.min(n, a + 1),
    f = j - a;
  return pt(
    scale * (trace.mm[2 * a] * (1 - f) + trace.mm[2 * b] * f),
    scale * (trace.mm[2 * a + 1] * (1 - f) + trace.mm[2 * b + 1] * f),
  );
}
export function replay(trace: Trace, seconds: number, level: Level) {
  return at(trace, seconds * RATE, (amplitudes[level] * gain) / trace.rms);
}
