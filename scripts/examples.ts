import { mkdirSync, writeFileSync } from "node:fs";
import split from "../ml/split.json" with { type: "json" };
import { capacity, featureCount, layoutFeatures } from "../packages/core/features.ts";
import { gap, identity, limit, pt, RATE, random } from "../packages/core/math.ts";
import { at, type Chunk, gain } from "../packages/core/motion.ts";
import { form, profile, ring, trial } from "../packages/core/simulator.ts";
import { record, save } from "./io.ts";

const length = 142;
const row = capacity * featureCount + 2;
export function examples(part: "train" | "validation", count: number, seed: number) {
  const rng = random(seed);
  const sources = split[part].map((k) => record(k).chunks);
  const intent = new Float32Array(count * 3 * row);
  const motion = part === "train" ? new Float32Array(count * length * 4) : null;
  const scales = [0, 0, 0.16, 0.3, 0.48, 0.65, 0.85, 1.08, 1.37, 1.65, 2.1];
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  for (let i = 0; i < count; i++) {
    const chunks = sources[rng.integer(sources.length)];
    const c: Chunk = chunks[rng.integer(chunks.length)];
    const j = rng.integer(10000000);
    const task = rng.unit() < 0.47 ? ring(rng.integer(4), rng.integer(9)) : form(rng.integer(36), j);
    const cfg = {
      ...profile,
      stiffness: 46 + 86 * rng.unit(),
      noise: 0.06 + 0.3 * rng.unit(),
      feedback: 3 + rng.integer(5),
      prediction: 0.62 + 0.32 * rng.unit(),
      damping: 18 + 9 * rng.unit(),
      aim: 0.07 + 0.16 * rng.unit(),
      rest: 18 + rng.integer(30),
      reaction: 3 + rng.integer(8),
      slip: 0.25 + 2 * rng.unit(),
    };
    const tr = trial(
      task,
      j,
      c,
      (["Off", "Mild", "Moderate", "Severe"] as const)[rng.integer(4)],
      identity,
      cfg,
    );
    if (motion) {
      const angle = 2 * Math.PI * rng.unit(),
        ct = Math.cos(angle),
        st = Math.sin(angle);
      const scale = (gain * scales[rng.integer(scales.length)] * (0.75 + 0.5 * rng.unit())) / c.rms;
      const pace = 0.75 + 0.55 * rng.unit(),
        tempo = 0.76 + 0.46 * rng.unit(),
        t0 = rng.integer(c.n);
      const hz = [45, 50, 60, 75, 90, 100, 120, 144, 165][rng.integer(9)];
      const moveScale = 0.48 + 1.16 * rng.unit();
      const sample = (k: number) => {
        const time = (k * RATE) / hz;
        const d = at(c, t0 + time * tempo, scale);
        const q = limit(time * pace, 0, tr.hand.length - 1);
        const a = tr.hand[Math.floor(q)],
          b = tr.hand[Math.ceil(q)];
        const x = (lerp(a.x, b.x, q % 1) - tr.from.x) * moveScale;
        const y = (lerp(a.y, b.y, q % 1) - tr.from.y) * moveScale;
        return [x + ct * d.x - st * d.y, y + st * d.x + ct * d.y, ct * d.x - st * d.y, st * d.x + ct * d.y];
      };
      for (let frame = 0; frame < length; frame++) {
        const t = (frame * hz) / RATE;
        const a = sample(Math.floor(t)),
          b = sample(Math.ceil(t));
        for (let k = 0; k < 4; k++) motion[(i * length + frame) * 4 + k] = lerp(a[k], b[k], t % 1);
      }
    }
    for (let m = 0; m < 3; m++) {
      const end =
        m === 0
          ? tr.pressFrame
          : m === 1
            ? rng.integer(tr.pressFrame + 1)
            : Math.max(1, tr.pressFrame - rng.integer(14));
      const raw = tr.path.slice(Math.max(0, end + 1 - RATE), end + 1);
      const path =
        rng.unit() < 0.48
          ? raw
          : raw.map((p, k) => {
              const w = 0.08 + 0.55 * rng.unit();
              const hand = tr.hand[end + 1 - raw.length + k];
              return pt(hand.x + w * (p.x - hand.x), hand.y + w * (p.y - hand.y));
            });
      // Some examples intentionally have no available goal, including near a distractor.
      const drop = rng.unit() < 0.13;
      const all = drop ? tr.targets.filter((t) => t !== tr.goal) : tr.targets;
      const rows = layoutFeatures(path, all);
      const label = gap(path.at(-1)!, tr.goal) <= 58 ? rows.findIndex(({ t }) => t === tr.goal) : -1;
      const base = (i * 3 + m) * row;
      for (let k = 0; k < rows.length; k++) intent.set(rows[k].z, base + k * featureCount);
      intent[base + row - 2] = rows.length;
      intent[base + row - 1] = label < 0 ? capacity : label;
    }
  }
  mkdirSync("work/training", { recursive: true });
  if (motion) writeFileSync("work/training/motion.bin", new Uint8Array(motion.buffer));
  writeFileSync(`work/training/${part}.bin`, new Uint8Array(intent.buffer));
  const info = { part, count, seed, ids: split[part], length, row, capacity, featureCount };
  save(`work/training/${part}.json`, info);
  console.log("Generated", part, count, "motion episodes");
}
export function prepareTraining() {
  examples("train", 14000, 310479);
  examples("validation", 3200, 150391);
}
