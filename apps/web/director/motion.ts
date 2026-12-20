import { type Point, pt, RATE, rect } from "../../../packages/core/math.ts";
import { replay } from "../../../packages/core/motion.ts";
import { spectrum } from "../../../packages/core/signal.ts";
import trace from "../../../results/replay.json" with { type: "json" };
import { engine, intent, resolve } from "../engine.ts";
import { tween } from "../stage.ts";

// Scripted for legibility, never sampled as statistical evidence.
// Keep both presentations on the exact same input, including orientation and scale.
export const script = {
  level: "Severe" as const,
  orientation: 0.3,
  press: [149, 332, 400],
  hold: 2,
  seconds: 10,
  rate: RATE,
};
export const controls = [
  rect("cancel", "Cancel", 229, 264, 76, 32, true),
  rect("confirm", "Confirm refill", 338, 264, 122, 32, true),
];
export function reach() {
  const input: Point[] = [],
    output: Point[] = [],
    hand = engine(1)(),
    angle = script.orientation;
  const cos = Math.cos(angle),
    sin = Math.sin(angle);
  for (let i = 0; i < script.seconds * RATE; i++) {
    const p =
      i < 342
        ? tween(pt(110, 136), pt(308, 254), (i / RATE - 0.15) / 1.65)
        : tween(pt(308, 254), pt(298, 272), (i - 342) / 52);
    const d = replay(trace, i / RATE, script.level);
    const a = pt(p.x + cos * d.x - sin * d.y, p.y + sin * d.x + cos * d.y);
    input.push(a);
    output.push(hand(a));
  }
  const attempts = script.press.map((i) => {
    const decide = (path: Point[], on: boolean) => {
      const d = resolve(path[i], path[i + script.hold], controls, path.slice(i - 59, i + 1), on);
      return {
        press: path[i],
        release: path[i + script.hold],
        selected: d.selected ?? "empty",
        rescued: d.rescued,
        halo: intent(path.slice(i - 59, i + 1), controls)?.id ?? "none",
      };
    };
    return { i, raw: decide(input, false), assisted: decide(output, true) };
  });
  const [r, s] = [input, output].map((a) => spectrum(a.slice(0, 240)));
  const max = Math.max(...r.map((x) => x.power), ...s.map((x) => x.power));
  return { input, output, attempts, rawSpectrum: r, stableSpectrum: s, peak: max };
}
export const sample = reach();
export function mediaTime(seconds: number) {
  // Short editorial holds keep the click feedback legible at playback speed.
  let frame = seconds * RATE;
  for (const [i, t] of script.press.entries()) {
    if (frame < t + script.hold) break;
    const hold = i === 2 ? 999 : 0.73 * RATE;
    if (frame < t + script.hold + hold) return { frame: t, attempt: i };
    frame -= hold;
  }
  return { frame: Math.floor(frame), attempt: -1 };
}
