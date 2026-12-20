/** Frozen task generator and closed-loop motor model. See docs/PREREGISTRATION.md. */
import {
  type FilterFactory,
  gap,
  hit,
  identity,
  mean,
  norm,
  type Point,
  pt,
  RATE,
  random,
  rect,
  type Target,
} from "./math.ts";
import { difficulty, effective } from "./metrics.ts";
import { amplitudes, at, gain, type Level, type Trace } from "./motion.ts";

export const conditions = [
  [144, 48],
  [240, 32],
  [384, 24],
  [576, 18],
] as const;
export const targetCount = 9;
export const profile = {
  stiffness: 68,
  damping: 22.5,
  feedback: 5,
  prediction: 0.76,
  noise: 0.19,
  aim: 0.155,
  acquire: 3,
  reaction: 6,
  press: 3,
  slip: 1.28,
  deadline: 150,
  rest: 26,
};
export type Profile = typeof profile;
export type Task = { from: Point; targets: Target[]; goal: Target; condition: number; kind: "ring" | "form" };
export type Trial = {
  goal: Target;
  targets: Target[];
  from: Point;
  condition: number;
  seed: number;
  press: Point;
  release: Point;
  timeout: boolean;
  pressFrame: number;
  mt: number;
  reentries: number;
  efficiency: number;
  path: Point[];
  hand: Point[];
  raw: Point[];
};
export function ring(condition: number, index: number): Task {
  const [diameter, width] = conditions[condition];
  const step = Math.floor(targetCount / 2);
  const targets = Array.from({ length: targetCount }, (_, i) => {
    const angle = (2 * Math.PI * i) / targetCount - Math.PI / 2;
    return {
      ...rect(
        String(i),
        "Point",
        (diameter / 2) * Math.cos(angle),
        (diameter / 2) * Math.sin(angle),
        width,
        width,
      ),
      round: true,
    };
  });
  const start = (index * step) % targetCount;
  return {
    from: targets[start],
    goal: targets[(start + step) % targetCount],
    targets,
    condition,
    kind: "ring",
  };
}
export function form(index: number, seed: number): Task {
  const rng = random(seed ^ 0x517a2);
  // The first six trials of every twelve use the fixed refill geometry.
  const fixed = index % 12 < 6;
  const w = fixed ? 16 : 12 + 4 * rng.integer(5),
    sep = fixed ? 10 : 3 + rng.integer(14);
  const bw = fixed ? 122 : 86 + rng.integer(62),
    h = fixed ? 32 : 22 + rng.integer(19);
  const targets = [
    rect("remind", "Remind me", 48, 152, w, w),
    rect("hours", "Hours", 69, 201, 58, 22),
    rect("details", "Details", 162, 201, 68, 22),
    rect("close", "Close", 394, 33, 22, 22),
    rect("cancel", "Cancel", 400 - bw - sep - 38, 265, 76, h, true),
    rect("confirm", "Confirm refill", 400 - bw / 2, 265, bw, h, true),
  ];
  const goal = targets[index % targets.length];
  return {
    from: pt(10 + rng.unit() * 180, goal.y < 130 ? 270 : 20),
    goal,
    targets,
    condition: index % 6,
    kind: "form",
  };
}

/** New motor noise is generated independently of the display filter and the trace. */
export function trial(
  task: Task,
  seed: number,
  trace?: Trace,
  level: Level = "Off",
  factory: FilterFactory = identity,
  model: Profile = profile,
): Trial {
  const r = random(seed),
    u = random(seed ^ 0x45df);
  const { goal: g, from } = task;
  const a = u.unit() * 2 * Math.PI,
    cos = Math.cos(a),
    sin = Math.sin(a);
  const scale = trace ? (gain * amplitudes[level]) / trace.rms : 0;
  const offset = trace ? u.integer(trace.n) : 0;
  const stiffness = model.stiffness * (0.94 + 0.12 * r.unit());
  const aim = pt(g.x + model.aim * g.w * r.normal(), g.y + model.aim * g.h * r.normal());
  const slip = pt(model.slip * r.normal(), model.slip * r.normal());
  const reaction = model.reaction + r.integer(3) - 1;
  let x = from.x,
    y = from.y,
    vx = 0,
    vy = 0,
    inside = 0,
    entries = 0,
    pressFrame = -1,
    distance = 0;
  const path: Point[] = [],
    hand: Point[] = [],
    raw: Point[] = [];
  const filter = factory();
  for (let i = -model.rest; i <= model.deadline + model.press; i++) {
    const k = i + model.rest;
    if (i >= 0) {
      const observed = path[k - model.feedback],
        past = hand[k - model.feedback];
      // Delayed visual error plus partial forward compensation for voluntary motion only.
      const ex = aim.x - observed.x - model.prediction * (x - past.x);
      const ey = aim.y - observed.y - model.prediction * (y - past.y);
      const command = Math.hypot(ex, ey) * stiffness;
      const jitter = (command * model.noise + 25) / RATE;
      vx += (stiffness * ex - model.damping * vx) / RATE + r.normal() * jitter;
      vy += (stiffness * ey - model.damping * vy) / RATE + r.normal() * jitter;
      x += vx / RATE;
      y += vy / RATE;
      if (pressFrame >= 0 && k > pressFrame) {
        x += slip.x / model.press;
        y += slip.y / model.press;
      }
    }
    hand.push(pt(x, y));
    const d = trace && scale !== 0 ? at(trace, offset + k, scale) : pt();
    const p = pt(x + cos * d.x - sin * d.y, y + sin * d.x + cos * d.y);
    raw.push(p);
    const shown = filter(p);
    path.push(shown);
    if (i < 0) continue;
    distance += norm(shown, path[k - 1]);
    if (gap(shown, g) === 0) {
      if (!inside) entries++;
      inside++;
    } else inside = 0;
    if (pressFrame < 0 && inside >= model.acquire && i + reaction <= model.deadline)
      pressFrame = k + reaction;
    if (pressFrame >= 0 && k === pressFrame + model.press) break;
  }
  const timeout = pressFrame < 0;
  if (timeout) pressFrame = path.length - model.press - 1;
  const release = path[path.length - 1];
  return {
    ...task,
    seed,
    path,
    hand,
    raw,
    press: path[pressFrame],
    release,
    pressFrame,
    timeout,
    mt: (path.length - model.rest) / RATE,
    reentries: Math.max(0, entries - 1),
    efficiency: Math.min(1, norm(from, g) / Math.max(distance, 1)),
  };
}

export type Decision = { selected?: string; rescued: boolean; endpoint: Point };
export function plain(t: Trial): Decision {
  const d = hit(t.press, t.targets),
    u = hit(t.release, t.targets);
  const selected = !t.timeout && d && d === u ? d.id : undefined;
  return { selected, rescued: false, endpoint: t.release };
}
export function summarize(trials: Trial[], decide: (t: Trial) => Decision = plain) {
  const results = trials.map(decide);
  let misses = 0,
    rescues = 0,
    falseRescues = 0,
    expired = 0;
  const groups = new Map<number, { a: number[]; dx: number[]; mt: number[]; id: number; miss: number }>();
  trials.forEach((t, i) => {
    const d = results[i],
      miss = d.selected !== t.goal.id;
    if (miss) misses++;
    if (t.timeout) expired++;
    if (d.rescued) {
      rescues++;
      if (miss) falseRescues++;
    }
    const a = norm(t.from, t.goal);
    const dx =
      ((d.endpoint.x - t.goal.x) * (t.goal.x - t.from.x) +
        (d.endpoint.y - t.goal.y) * (t.goal.y - t.from.y)) /
      a;
    const row = groups.get(t.condition) ?? { a: [], dx: [], mt: [], id: difficulty(a, t.goal.w), miss: 0 };
    row.a.push(a + dx);
    row.dx.push(dx);
    row.mt.push(t.mt);
    row.miss += Number(miss);
    groups.set(t.condition, row);
  });
  const cells = Array.from(groups.values(), (g) => ({
    ...effective(g.a, g.dx, g.mt),
    id: g.id,
    miss: g.miss / g.a.length,
  }));
  return {
    n: trials.length,
    misses,
    miss: misses / trials.length,
    mt: mean(trials.map((t) => t.mt)),
    tp: mean(cells.map((c) => c.tp)),
    reentries: mean(trials.map((t) => t.reentries)),
    efficiency: mean(trials.map((t) => t.efficiency)),
    timeout: expired / trials.length,
    rescues,
    falseRescues,
    cells,
  };
}
export type Summary = ReturnType<typeof summarize>;
