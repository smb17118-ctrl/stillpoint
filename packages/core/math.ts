export type Point = { x: number; y: number };
export const pt = (x = 0, y = 0): Point => ({ x, y });
export const norm = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y);
export const limit = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v));
export const finite = (p: Point) => Number.isFinite(p.x) && Number.isFinite(p.y);
export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
export const sd = (xs: number[]) => {
  const mu = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - mu) ** 2, 0) / (xs.length - 1));
};
export const quantile = (xs: number[], p: number) => {
  const a = [...xs].sort((x, y) => x - y);
  const j = limit(p, 0, 1) * (a.length - 1),
    i = Math.floor(j);
  return a[i] + (a[Math.ceil(j)] - a[i]) * (j - i);
};
export function random(seed: number) {
  let s = seed | 0;
  function unit() {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const normal = () => Math.sqrt(-2 * Math.log(1 - unit())) * Math.cos(2 * Math.PI * unit());
  return { unit, normal, integer: (n: number) => Math.floor(unit() * n) };
}
export const RATE = 60;
export type Filter = (p: Point) => Point;
export type FilterFactory = () => Filter;
export const identity: FilterFactory = () => (p) => p;
export type Target = Point & {
  id: string;
  w: number;
  h: number;
  label: string;
  round?: boolean;
  unsafe?: boolean;
};
export function gap(p: Point, t: Target) {
  const x = Math.abs(p.x - t.x),
    y = Math.abs(p.y - t.y);
  return t.round
    ? Math.max(0, Math.hypot(x, y) - t.w / 2)
    : Math.hypot(Math.max(0, x - t.w / 2), Math.max(0, y - t.h / 2));
}
export const hit = (p: Point, targets: Target[]) => targets.find((t) => gap(p, t) === 0);
export const rect = (
  id: string,
  label: string,
  x: number,
  y: number,
  w: number,
  h: number,
  unsafe = false,
): Target => ({ id, label, x, y, w, h, unsafe });
