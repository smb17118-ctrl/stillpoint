import { gap, limit, norm, type Point, pt, RATE, type Target } from "./math.ts";
export const featureCount = 13;
export const capacity = 8;

/** All features use past positions and target geometry. No target index or goal label. */
export function layoutFeatures(path: Point[], targets: Target[]) {
  const n = path.length;
  if (!n) return [];
  const p = path[n - 1],
    ago = (k: number) => path[Math.max(n - 1 - k, 0)];
  const v = ago(6),
    u = ago(12),
    start = ago(22);
  const dx = p.x - v.x,
    dy = p.y - v.y,
    dist = Math.hypot(dx, dy);
  const speed = (dist * RATE) / 6;
  const decel = ((norm(u, v) - dist) * RATE) / 6;
  let onset = n - 1;
  // Search back to the most recent sustained movement onset.
  for (let j = n - 1; j >= Math.max(0, n - RATE); j--) {
    if (j > 2 && norm(path[j], path[j - 3]) > 2) onset = j - 3;
    else if (onset - j > 6) break;
  }
  let center = pt();
  const window = path.slice(-8);
  for (const q of window) center = pt(center.x + q.x / window.length, center.y + q.y / window.length);
  return [...targets]
    .filter((t) => t.w > 0 && t.h > 0 && gap(p, t) <= 260)
    .sort((a, b) => gap(p, a) - gap(p, b))
    .slice(0, capacity)
    .map((t) => {
      const distance = Math.max(0.1, norm(t, p)),
        edge = gap(p, t);
      const cosine = (dx * (t.x - p.x) + dy * (t.y - p.y)) / (Math.max(0.1, dist) * distance);
      const closing = ((norm(v, t) - distance) * RATE) / 6;
      const z = [
        edge / 32,
        distance / 48,
        Math.acos(limit(cosine, -1, 1)) / Math.PI,
        closing / 450,
        decel / 450,
        t.w / 80,
        t.h / 48,
        (n - 1 - onset) / RATE,
        speed / 450,
        gap(center, t) / 32,
        norm(center, t) / 48,
        (norm(start, t) - distance) / 160,
        norm(center, t) / Math.max(6, Math.sqrt(t.w * t.h)),
      ].map((x) => limit(x, -5, 5));
      return { t, z };
    });
}
