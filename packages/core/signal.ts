import { type FilterFactory, mean, type Point, pt, quantile, RATE } from "./math.ts";

const sweep = (hz: number, t: number) =>
  pt(240 + 48 * Math.sin(2 * Math.PI * hz * t), 160 + 33 * Math.cos(2 * Math.PI * hz * 0.82 * t));
export function probe(factory: FilterFactory) {
  const rows = [0.35, 0.55, 0.8, 1.05, 1.3, 1.55, 1.8].map((hz) => {
    const f = factory();
    const output = Array.from({ length: 6 * RATE }, (_, i) => f(sweep(hz, i / RATE)));
    let err = Infinity,
      lag = 0,
      rmse = 0;
    for (let j = 0; j <= 250; j++) {
      let sum = 0;
      for (let i = RATE; i < output.length; i++) {
        const p = sweep(hz, i / RATE - j / 1000),
          q = output[i];
        sum += (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
      }
      if (j === 0) rmse = Math.sqrt(sum / (output.length - RATE));
      if (sum < err) {
        err = sum;
        lag = j;
      }
    }
    return { hz, lag, rmse };
  });
  return {
    lag: quantile(
      rows.map((r) => r.lag),
      0.5,
    ),
    distortion: mean(rows.map((r) => r.rmse)),
    rows,
  };
}

/** Hann-windowed, two-axis one-sided mean square per frequency bin. */
export function spectrum(points: Point[], maxHz = 15, center = true) {
  const n = points.length;
  if (n < 4) return [];
  const mx = center ? mean(points.map((p) => p.x)) : 0;
  const my = center ? mean(points.map((p) => p.y)) : 0;
  const weights = Float64Array.from(
    { length: n },
    (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)),
  );
  const mag = n * weights.reduce((s, w) => s + w * w, 0);
  return Array.from({ length: Math.floor((n * maxHz) / RATE) + 1 }, (_, k) => {
    let xc = 0,
      xs = 0,
      yc = 0,
      ys = 0;
    const w = (2 * Math.PI * k) / n;
    for (let i = 0; i < n; i++) {
      const a = weights[i] * Math.cos(w * i),
        b = weights[i] * Math.sin(w * i);
      const x = points[i].x - mx,
        y = points[i].y - my;
      xc += a * x;
      xs += b * x;
      yc += a * y;
      ys += b * y;
    }
    return { hz: (k * RATE) / n, power: ((k ? 2 : 1) * (xc * xc + xs * xs + yc * yc + ys * ys)) / mag };
  });
}
export const power = (p: Point[], low = 3, high = 12, center = true) =>
  spectrum(p, high, center)
    .filter((b) => b.hz >= low)
    .reduce((a, b) => a + b.power, 0);

export const delta = (a: Point[], b: Point[]) => a.map((p, i) => pt(p.x - b[i].x, p.y - b[i].y));
