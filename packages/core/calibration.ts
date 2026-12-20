import { limit, type Point, pt, quantile, RATE } from "./math.ts";
import type { Policy } from "./safety.ts";
import { spectrum } from "./signal.ts";

export type Preference = Pick<Policy, "radius" | "repeatMs" | "slip"> & { strength: number };
export type Sample = Point & { ms: number };
export function validated(value: unknown): value is Preference {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  // The preference store cannot supply a model threshold or arbitrary properties.
  const allowed = ["radius", "repeatMs", "slip", "strength"];
  if (Object.keys(value).length !== allowed.length || !allowed.every((k) => Object.hasOwn(value, k)))
    return false;
  const obj = value as Preference;
  return [
    [obj.strength, 0, 100],
    [obj.radius, 2, 12],
    [obj.slip, 2, 12],
    [obj.repeatMs, 90, 350],
  ].every(([v, min, max]) => Number.isFinite(v) && v >= min && v <= max);
}
export function uniform(samples: Sample[], end: number) {
  const fixed: Point[] = [];
  let i = 0;
  if (!samples.length) return fixed;
  for (let t = 1000; t < end; t += 1000 / RATE) {
    while (i + 1 < samples.length && samples[i + 1].ms <= t) i++;
    const a = samples[i],
      b = samples[i + 1] ?? a;
    const ratio = limit((t - a.ms) / (b.ms - a.ms || 1), 0, 1);
    fixed.push(pt(a.x + (b.x - a.x) * ratio, a.y + (b.y - a.y) * ratio));
  }
  return fixed;
}
export function suggest(samples: Sample[], errors: number[], holdMs = 8000) {
  const points = uniform(samples, holdMs);
  if (!points.length || errors.length < 1) return;
  const band = spectrum(points).filter((row) => row.hz >= 3 && row.hz <= 12);
  if (!band.length) return;
  const peak = band.reduce((a, b) => (a.power > b.power ? a : b));
  const amplitude = Math.sqrt(band.reduce((s, b) => s + b.power, 0));
  const error = quantile(errors, 0.5);
  const frequency = amplitude > 0.3 ? peak.hz : 0;
  const strength = Math.round(limit(28 + amplitude * 7 + error * 0.48, 20, 100));
  const radius = Math.round(limit(3 + amplitude * 0.7 + error * 0.34, 3, 12));
  const slip = Math.round(limit(3 + amplitude * 0.95 + error * 0.21, 3, 12));
  const repeatMs = Math.round(frequency ? limit(960 / frequency + 60, 140, 320) : 175);
  return { preference: { strength, radius, slip, repeatMs }, amplitude, frequency };
}
