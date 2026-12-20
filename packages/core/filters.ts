import { type Filter, type FilterFactory, finite, identity, limit, type Point, pt, RATE } from "./math.ts";

export type Method = "Raw" | "EMA" | "One Euro" | "Kalman" | "BMFLC";
export type Setting = { method: Method; params: number[] };
export const maxCorrection = 64;

/** Fails open. There is no integrator in the output path. */
export function safe(input: Filter, strength = 1): Filter {
  return (p) => {
    if (!finite(p) || !Number.isFinite(strength) || strength <= 0) return p;
    try {
      const estimate = input(p);
      if (!finite(estimate)) return p;
      const dx = estimate.x - p.x,
        dy = estimate.y - p.y;
      const weight =
        limit(strength, 0, 1) * Math.min(1, maxCorrection / Math.max(0.00001, Math.hypot(dx, dy)));
      const out = pt(p.x + weight * dx, p.y + weight * dy);
      return finite(out) ? out : p;
    } catch {
      return p;
    }
  };
}

function alpha(f: number) {
  return 1 / (1 + RATE / (2 * Math.PI * f));
}
function euro(min: number, beta = 0, d = 1): Filter {
  let prior: Point | undefined,
    x = 0,
    y = 0,
    vx = 0,
    vy = 0;
  return (p) => {
    if (!prior) {
      x = p.x;
      y = p.y;
      prior = p;
      return p;
    }
    const a = alpha(d);
    vx += a * ((p.x - prior.x) * RATE - vx);
    vy += a * ((p.y - prior.y) * RATE - vy);
    prior = p;
    const w = alpha(min + beta * Math.hypot(vx, vy));
    x += w * (p.x - x);
    y += w * (p.y - y);
    return pt(x, y);
  };
}

/** Steady-state Kalman gains, position/velocity in frame units.
 * F = [[1,1],[0,1]], H = [1,0], R = 1, Q = q [1/2,1]^T [1/2,1]. */
function kalman(q: number): Filter {
  let pp = 1,
    pv = 0,
    vv = 1,
    kx = 0,
    kv = 0;
  for (let i = 0; i < 120; i++) {
    const a = pp + 2 * pv + vv + q / 4,
      b = pv + vv + q / 2;
    kx = a / (a + 1);
    kv = b / (a + 1);
    pp = a * (1 - kx);
    pv = b * (1 - kx);
    vv = vv + q - kv * b;
  }
  let x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    fresh = true;
  return (p) => {
    if (fresh) {
      x = p.x;
      y = p.y;
      fresh = false;
      return p;
    }
    const ix = p.x - x - vx,
      iy = p.y - y - vy;
    x += vx + kx * ix;
    y += vy + kx * iy;
    vx += kv * ix;
    vy += kv * iy;
    return pt(x, y);
  };
}

const bank = Array.from({ length: RATE }, (_, k) =>
  Float64Array.from({ length: 20 }, (_, j) => {
    const theta = (2 * Math.PI * (3 + Math.floor(j / 2)) * k) / RATE;
    return j % 2 ? Math.cos(theta) : Math.sin(theta);
  }),
);
/** Joint, local linear voluntary trend and a fixed frequency band with normalized LMS updates. */
function bmflc(step: number, trend: number): Filter {
  const wx = new Float64Array(20),
    wy = new Float64Array(20);
  let x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    t = 0;
  return (p) => {
    if (t === 0) {
      x = p.x;
      y = p.y;
    }
    const basis = bank[t++ % RATE];
    let rx = 0,
      ry = 0;
    for (let j = 0; j < 20; j++) {
      rx += basis[j] * wx[j];
      ry += basis[j] * wy[j];
    }
    const ex = p.x - (x + dx + rx),
      ey = p.y - (y + dy + ry);
    x += dx + trend * ex;
    y += dy + trend * ey;
    dx += 0.3 * trend * trend * ex;
    dy += 0.3 * trend * trend * ey;
    for (let j = 0; j < 20; j++) {
      const lr = basis[j] * (step / 10);
      wx[j] = 0.998 * wx[j] + lr * ex;
      wy[j] = 0.998 * wy[j] + lr * ey;
    }
    return pt(p.x - (0.998 * rx + step * ex), p.y - (0.998 * ry + step * ey));
  };
}
export function classical(spec: Setting, strength = 1): FilterFactory {
  return () => {
    const [a, b, c] = spec.params;
    switch (spec.method) {
      case "Raw":
        return identity();
      case "EMA":
        return safe(euro(a), strength);
      case "One Euro":
        return safe(euro(a, b, c), strength);
      case "Kalman":
        return safe(kalman(a), strength);
      case "BMFLC":
        return safe(bmflc(a, b), strength);
    }
  };
}

/** One causal model clock. Use interpolation of past samples, then hold the most recent
 * displacement between ticks. Fast displays keep their subframe voluntary motion. */
export function streaming(factory: FilterFactory) {
  let f = factory(),
    previous: Point | undefined,
    t0 = 0,
    next = 0,
    dx = 0,
    dy = 0;
  return (raw: Point, ms: number) => {
    if (!finite(raw) || !Number.isFinite(ms)) {
      previous = undefined;
      return raw;
    }
    try {
      if (!previous || ms < t0 || ms - t0 > 120) {
        f = factory();
        previous = raw;
        t0 = ms;
        next = ms + 1000 / RATE;
        dx = 0;
        dy = 0;
        f(raw);
        return raw;
      }
      while (next <= ms + 1e-7) {
        const frac = limit((next - t0) / (ms - t0 || 1), 0, 1);
        const tick = pt(previous.x + (raw.x - previous.x) * frac, previous.y + (raw.y - previous.y) * frac);
        const out = f(tick);
        if (!finite(out)) {
          previous = undefined;
          return raw;
        }
        dx = out.x - tick.x;
        dy = out.y - tick.y;
        next += 1000 / RATE;
      }
      t0 = ms;
      previous = raw;
      return pt(raw.x + dx, raw.y + dy);
    } catch {
      previous = undefined;
      return raw;
    }
  };
}
