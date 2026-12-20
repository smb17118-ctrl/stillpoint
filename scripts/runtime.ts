import { engine, intent } from "../apps/web/engine.ts";
import { type Point, pt, rect } from "../packages/core/math.ts";

declare global {
  interface Window {
    runProbe: () => { warmup: number; reps: number; timings: number[]; checksum: number };
  }
}
window.runProbe = () => {
  const g = engine(1)();
  const targets = Array.from({ length: 8 }, (_, i) =>
    rect(String(i), "Info", 50 + (i % 4) * 49, 70 + Math.floor(i / 4) * 52, 30, 20),
  );
  const input = Array.from({ length: 240 }, (_, i) =>
    pt(130 + 0.3 * i + 7 * Math.cos(i * 0.63), 100 + 12 * Math.sin(i * 0.58)),
  );
  const recent: Point[] = [];
  let index = 0,
    checksum = 0;
  const next = () => {
    const p = g(input[index++ % input.length]);
    recent.push(p);
    if (recent.length > 60) recent.shift();
    const t = intent(recent, targets);
    checksum += p.y + (t?.x ?? 0);
  };
  const warmup = 720,
    reps = 160;
  for (let j = 0; j < warmup; j++) next();
  const timings = Array.from({ length: 36 }, () => {
    const t = performance.now();
    for (let i = 0; i < reps; i++) next();
    return (performance.now() - t) / reps;
  });
  return { timings, reps, warmup, checksum };
};
