import { generate, type Source, tSeed } from "../packages/core/benchmark.ts";
import { hit, mean, type Point, pt, RATE } from "../packages/core/math.ts";
import type { Chunk, Level } from "../packages/core/motion.ts";
import { delta, power, probe } from "../packages/core/signal.ts";
import { profile, ring, type Summary, summarize, type Trial, trial } from "../packages/core/simulator.ts";
import { bootstrapSeed, interval, paired, resamples } from "../packages/core/stats.ts";
import { prereg } from "./io.ts";
import { classic, filters, full, primary, selectFull, selectGuard, selectRescue } from "./methods.ts";

const settings = [
  { label: "Shorter visual delay", feedback: 3 },
  { label: "Longer visual delay", feedback: 7 },
  { label: "Earlier press", reaction: 4 },
  { label: "Later press", reaction: 8 },
  { label: "Higher motor noise", noise: profile.noise * 1.5 },
  { label: "Longer verification", acquire: 5 },
];
export function sensitivity(source: Source, seed: number) {
  return settings.map(({ label, ...patch }) => {
    const one = (withHelp: boolean) => {
      const series = Array.from({ length: 144 }, (_, i) =>
        trial(
          ring(Math.floor(i / 36), i % 36),
          seed + i,
          source.traces[i % source.traces.length],
          "Moderate",
          withHelp ? full : filters.Raw,
          { ...profile, ...patch },
        ),
      );
      return summarize(series, withHelp ? selectFull : undefined).miss;
    };
    return { label, raw: one(false), full: one(true) };
  });
}

/** Energy accounting on matched paths. Windows fit continuous chunks only. */
function motionCheck(trials: Trial[]) {
  let a = 0,
    b = 0,
    dist = 0,
    n = 0;
  for (const t of trials) {
    const original = delta(t.raw, t.hand).slice(profile.rest),
      residual = delta(t.path, t.hand).slice(profile.rest);
    n += original.length;
    a += power(original) * original.length;
    b += power(residual) * original.length;
    dist += residual.reduce((s, p) => s + p.x ** 2 + p.y ** 2, 0);
  }
  return { powerRemoved: 1 - b / a, error: Math.sqrt(dist / n) };
}
export function spiralCheck(source: { traces: Chunk[] }, factory = full) {
  let low = 0,
    input = 0,
    output = 0,
    n = 0,
    seconds = 0;
  for (const c of source.traces) {
    const f = factory();
    const original: Point[] = Array.from({ length: c.n }, (_, i) =>
      pt(c.original[2 * i], c.original[2 * i + 1]),
    );
    const filtered = original.map((p) => f(p));
    const size = RATE * 2;
    for (let i = RATE; i + size <= c.n; i += RATE) {
      const a = original.slice(i, i + size),
        b = filtered.slice(i, i + size);
      // Subtract each endpoint chord to suppress leakage from slow drawing trajectories.
      const detrend = (w: Point[]) =>
        w.map((p, j) =>
          pt(
            p.x - w[0].x - ((w[size - 1].x - w[0].x) * j) / (size - 1),
            p.y - w[0].y - ((w[size - 1].y - w[0].y) * j) / (size - 1),
          ),
        );
      input += power(detrend(a));
      output += power(detrend(b));
      low += power(delta(a, b), 0, 2.5, false);
      n++;
    }
    seconds += c.n / RATE;
  }
  if (n === 0 || input <= 0) throw Error("No continuous drawing available");
  return { windows: n, seconds, removed: 1 - output / input, slowRmse: Math.sqrt(low / n) };
}
function directRate(trials: Trial[]) {
  return mean(trials.map((t) => Number(t.timeout || hit(t.press, t.targets)?.id !== t.goal.id)));
}
export function participant(source: { id: string; traces: Chunk[] }, i: number, control = false) {
  const seed = tSeed + i * 10000;
  const run = (method: string, level: Level = "Moderate", task: "ring" | "form" = "ring") =>
    generate(source, seed, filters[method], level, task);
  const methods: Record<string, Summary> = {};
  for (const method of Object.keys(filters)) {
    if (method === primary || method === classic || method === "Learned" || method === "Raw") continue;
    methods[method] = summarize(run(method));
  }
  const base = run("Raw");
  const learned = run("Learned"),
    reference = run(classic);
  const selected = primary === "Learned" ? learned : reference;
  const other = primary === "Learned" ? reference : learned;
  methods.Raw = summarize(base);
  methods.Learned = summarize(learned);
  methods[classic] = summarize(reference);
  methods.guard = summarize(selected, selectGuard);
  methods.rescue = summarize(selected, selectRescue);
  methods.full = summarize(selected, selectFull);
  methods.alternateFull = summarize(other, selectFull);
  const conditions: Record<string, { raw: Summary; full: Summary }> = {};
  for (const level of ["Off", "Mild", "Severe"] as const) {
    conditions[level] = {
      raw: summarize(run("Raw", level)),
      full: summarize(run(primary, level), selectFull),
    };
  }
  const formRaw = run("Raw", "Moderate", "form"),
    formSelected = run(primary, "Moderate", "form");
  const forms = {
    raw: summarize(formRaw),
    stable: summarize(formSelected),
    full: summarize(formSelected, selectFull),
  };
  const pressOnly = { raw: directRate(base), selected: directRate(selected) };
  const actions = selected.map((t) => selectFull(t)).concat(formSelected.map((t) => selectFull(t)));
  const redirected = actions.filter((a) => a.rescued);
  const wrong = methods.full.falseRescues + forms.full.falseRescues;
  return {
    id: source.id,
    seed,
    methods,
    conditions,
    forms,
    pressOnly,
    redirected: redirected.length,
    wrong,
    rawSpirals: spiralCheck(source),
    mixture: motionCheck(selected),
    sensitivity: control ? [] : sensitivity(source, seed),
  };
}
export type Study = ReturnType<typeof participant>;
export function report(rows: Study[], controls: Study[]) {
  const per = (fn: (r: Study) => number) => rows.map(fn);
  const estimates = (fn: (r: Study) => number) => interval(per(fn));
  function aggregate(fn: (r: Study) => Summary) {
    const list = rows.map(fn);
    const metric = (key: "miss" | "mt" | "tp" | "reentries" | "efficiency" | "timeout") =>
      interval(list.map((r) => r[key]));
    const sum = (key: "n" | "rescues" | "falseRescues" | "misses") => list.reduce((s, r) => s + r[key], 0);
    return {
      miss: metric("miss"),
      mt: metric("mt"),
      tp: metric("tp"),
      reentries: metric("reentries"),
      efficiency: metric("efficiency"),
      timeout: metric("timeout"),
      n: sum("n"),
      rescues: sum("rescues"),
      wrong: sum("falseRescues"),
      misses: sum("misses"),
      cells: list[0].cells.map((_, i) => interval(list.map((r) => r.cells[i].miss))),
    };
  }
  const methods = Object.fromEntries(
    Object.keys(rows[0].methods).map((id) => [id, aggregate((r) => r.methods[id])]),
  );
  const gaps = Object.fromEntries(
    Object.keys(methods).map((id) => [
      id,
      {
        miss: estimates((r) => r.methods.Raw.miss - r.methods[id].miss),
        mt: estimates((r) => r.methods.Raw.mt - r.methods[id].mt),
        tp: estimates((r) => r.methods[id].tp - r.methods.Raw.tp),
      },
    ]),
  );
  const conditions = Object.fromEntries(
    Object.keys(rows[0].conditions).map((key) => [
      key,
      {
        raw: aggregate((r) => r.conditions[key].raw),
        full: aggregate((r) => r.conditions[key].full),
        difference: estimates((r) => r.conditions[key].raw.miss - r.conditions[key].full.miss),
      },
    ]),
  );
  const forms = {
    raw: aggregate((r) => r.forms.raw),
    stable: aggregate((r) => r.forms.stable),
    full: aggregate((r) => r.forms.full),
    difference: estimates((r) => r.forms.raw.miss - r.forms.full.miss),
  };
  const worst = rows
    .map((r) => ({
      id: r.id,
      raw: r.methods.Raw.miss,
      full: r.methods.full.miss,
      benefit: r.methods.Raw.miss - r.methods.full.miss,
    }))
    .sort((a, b) => a.benefit - b.benefit);
  const redirects = per((r) => r.redirected).reduce((s, x) => s + x, 0),
    wrong = per((r) => r.wrong).reduce((s, x) => s + x, 0);
  const attempted = methods.full.n + forms.full.n;
  const rescue = {
    redirects,
    wrong,
    attempted,
    rate: redirects / attempted,
    falseRate: redirects ? wrong / redirects : null,
    falseAll: wrong / attempted,
    byParticipant: estimates((r) => r.redirected / (r.methods.full.n + r.forms.full.n)),
  };
  const noHarm = interval(
    per((r) => r.conditions.Off.full.tp),
    per((r) => r.conditions.Off.raw.tp),
  );
  const comparison = estimates((r) => r.methods[classic].miss - r.methods.Learned.miss);
  const product = comparison.mean > 0 ? "Learned" : classic;
  const signals = Object.fromEntries(Object.entries(filters).map(([k, f]) => [k, probe(f)]));
  const direct = {
    removed: estimates((r) => r.rawSpirals.removed),
    slowRmse: estimates((r) => r.rawSpirals.slowRmse),
    windows: per((r) => r.rawSpirals.windows).reduce((s, x) => s + x, 0),
  };
  const mixed = {
    removed: estimates((r) => r.mixture.powerRemoved),
    rmse: estimates((r) => r.mixture.error),
  };
  return {
    prereg,
    unit: "source participant file",
    primary,
    product,
    classic,
    count: rows.length,
    controlCount: controls.length,
    bootstrapSeed,
    resamples,
    methods,
    gaps,
    conditions,
    forms,
    comparison,
    noHarm,
    rescue,
    signals,
    direct,
    mixed,
    leastBenefit: worst[0],
    highestMiss: [...worst].sort((a, b) => b.full - a.full)[0],
    sensitivity: rows[0].sensitivity.map(({ label }, i) => ({
      label,
      raw: estimates((r) => r.sensitivity[i].raw),
      full: estimates((r) => r.sensitivity[i].full),
      difference: estimates((r) => r.sensitivity[i].raw - r.sensitivity[i].full),
    })),
    pressOnly: { raw: estimates((r) => r.pressOnly.raw), stable: estimates((r) => r.pressOnly.selected) },
    controls: {
      raw: interval(controls.map((r) => r.methods.Raw.miss)),
      full: interval(controls.map((r) => r.methods.full.miss)),
      difference: paired(
        controls.map((r) => r.methods.Raw.miss),
        controls.map((r) => r.methods.full.miss),
      ),
    },
  };
}
