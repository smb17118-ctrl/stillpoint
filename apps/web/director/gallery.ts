import { pt } from "../../../packages/core/math.ts";
import { assisted, c, d, kb, lag, ms, n, p, pct, range, raw, s, sel } from "../../../scripts/numbers.ts";
import { cursor } from "../draw.ts";
import {
  accent,
  arrow,
  attemptAt,
  badge,
  base,
  box,
  brand,
  type C,
  card,
  check,
  cross,
  dot,
  foot,
  frequency,
  header,
  image,
  ink,
  label,
  muted,
  navy,
  pale,
  paper,
  plotLine,
  refill,
  rule,
  sand,
  trailKey,
  warm,
} from "./art.ts";
import { sample } from "./motion.ts";

const methods = ["Raw", "EMA", "Kalman", "BMFLC", "One Euro", "Learned", "full"];
const names = [
  "No assistance",
  "Exponential avg.",
  "Kalman",
  "BMFLC",
  "One Euro",
  "Learned only",
  "Full system",
];
export function chart(g: C, x: number, y: number, width: number, height: number, amount = 1) {
  card(g, x, y, width, height);
  g.save();
  g.translate(x, y);
  const big = width > 1100;
  const font = big ? 34 : 24;
  const first = big ? 116 : 108,
    last = height - 62;
  label(g, "Miss rate", 38, 47, font, ink, 700);
  label(g, "Lower is better", width - 38, 47, font - 2, muted, 500, 400, "right");
  const start = big ? 368 : 247,
    end = width - (big ? 200 : 128);
  for (const [j, key] of methods.entries()) {
    const row = s.methods[key].miss,
      y = first + ((last - first) * j) / (methods.length - 1),
      isFull = key === "full";
    const color = isFull ? accent : key === "Learned" ? "#387fbe" : key === "Raw" ? "#c75a16" : "#7d98b5";
    const xx = (v: number) => start + ((end - start) * v) / 0.85;
    label(g, names[j], 38, y, font, isFull ? accent : ink, isFull ? 700 : 500, start - 50);
    const h = big ? 27 : 20;
    box(g, start, y - h / 2, end - start, h, 6, "#edf3fa");
    box(g, start, y - h / 2, (xx(row.mean) - start) * amount, h, 3, color);
    if (amount >= 0.999) {
      rule(g, xx(row.lo), y, xx(row.hi), y, navy, 2.2);
      for (const u of [row.lo, row.hi]) rule(g, xx(u), y - h * 0.32, xx(u), y + h * 0.32, navy, 2.5);
    }
    label(g, pct(row.mean), width - 36, y, font, isFull ? accent : ink, 700, big ? 160 : 100, "right");
  }
  g.restore();
}
export function compare(g: C, x: number, y: number, w: number, h: number, seconds: number, on: boolean) {
  card(g, x, y, w, h);
  const total = attemptAt(seconds, on).count;
  const done = total > 0;
  const outcomes = sample.attempts.slice(0, total).map((a) => a[on ? "assisted" : "raw"].selected);
  const hits = outcomes.filter((target) => target === "confirm").length;
  const good = hits > 0;
  const text = good
    ? "Direct hit"
    : !done
      ? "Aiming"
      : total === 3
        ? "Cancel"
        : total === 2
          ? "Miss again"
          : "Miss";
  const scale = Math.min((w - 62) / 424, (h - 205) / 220);
  trailKey(g, x + 34, y + 50, on, w > 710 ? 32 : 26);
  badge(
    g,
    text,
    x + w - (w > 710 ? 219 : 189),
    y + 24,
    w > 710 ? 188 : 160,
    on ? pale : sand,
    on ? accent : warm,
    w > 710 ? 26 : 22,
    51,
  );
  const top = y + 100;
  g.save();
  g.beginPath();
  g.roundRect(x + 22, top, w - 44, h - 205, 18);
  g.clip();
  g.fillStyle = "#f1f6fd";
  g.fillRect(x + 22, top, w - 44, h - 205);
  const start = top + (h - 205 - 220 * scale) / 2 - 100 * scale;
  refill(g, x + (w - 424 * scale) / 2, start, 424 * scale, seconds, on, true);
  g.restore();
  const count = `${hits} hit${hits === 1 ? "" : "s"}   /   ${total - hits} off target`;
  label(g, count, x + 35, y + h - 56, w > 710 ? 32 : 27, ink, 620, w - 70);
}
function hero(g: C) {
  header(g, "Same reach. Different click.", "Scripted cursor replay");
  label(
    g,
    "The same recorded movement drives both paths. Confirm requires a direct hit.",
    76,
    247,
    31,
    muted,
    450,
    1346,
  );
  for (const [j, on] of [false, true].entries()) compare(g, 76 + j * 686, 314, 662, 540, 2.7, on);
  foot(
    g,
    `Illustration using scaled UCI pen motion · Severe replay · ${c.data.license} · No patient interaction`,
  );
}
function spectra(g: C) {
  header(g, "Where does the shake go?", "Signal view");
  label(
    g,
    "Compare the slow reach at the left with the faster motion in the shaded band.",
    76,
    247,
    31,
    muted,
    450,
    1346,
  );
  frequency(g, 76, 312, 1348, 556);
  foot(
    g,
    "Scripted replay · Power relative to the shared peak · The band can also contain intentional movement.",
  );
}
function evidence(g: C) {
  header(g, "Fewer misses in simulation.", "Held-out experiment");
  label(
    g,
    `Moderate ring task · Motion from ${n} held-out participant files · ${s.methods.full.n.toLocaleString("en-US")} attempts per method`,
    76,
    246,
    30,
    muted,
    500,
    1348,
  );
  box(g, 76, 307, 488, 553, 30, navy);
  label(g, "Missed clicks", 112, 371, 31, "#c3dbff", 600);
  label(g, `${pct(raw.mean)} → ${pct(assisted.mean)}`, 110, 458, 61, "white", 700, 420, "left", -1.3);
  rule(g, 112, 521, 524, 521, "#3c618b");
  label(g, `${p(d.mean)} points fewer`, 112, 586, 41, "white", 650, 413);
  label(g, `${c.confidence}% paired interval`, 112, 658, 29, "#c3dbff", 500);
  label(g, `${range(d)} points`, 112, 707, 36, "white", 650);
  label(g, "Simulation only", 112, 804, 28, "#c3dbff", 550);
  chart(g, 590, 307, 834, 553);
  foot(
    g,
    `Bars show participant means with ${c.confidence}% bootstrap intervals. Recorded participants did not try the software.`,
  );
}
export function network(g: C, x: number, y: number, w: number, h: number, f: number) {
  g.save();
  g.translate(x, y);
  const sizes = [3, 5, 4, 2];
  const node = (i: number, j: number) =>
    pt((i * w) / (sizes.length - 1), h * (0.5 + (j - (sizes[i] - 1) / 2) / 5));
  for (let i = 0; i < sizes.length; i++) {
    if (!i) continue;
    for (let j = 0; j < sizes[i - 1]; j++)
      for (let k = 0; k < sizes[i]; k++) {
        const a = node(i - 1, j),
          b = node(i, k);
        rule(g, a.x, a.y, b.x, b.y, "#c3d7f1", 2);
        if ((k + j) % 3 === 0) {
          const a1 = (f * 1.2 + (i * 0.53 + k * 0.27 + j * 0.41)) % 1;
          dot(g, a.x + a1 * (b.x - a.x), a.y + a1 * (b.y - a.y), Math.max(3, h * 0.022), accent);
        }
      }
  }
  for (const [i, total] of sizes.entries())
    for (let j = 0; j < total; j++) {
      const q = node(i, j);
      dot(g, q.x, q.y, h * 0.048, i === sizes.length - 1 ? accent : "white", accent, 3.2);
    }
  g.restore();
}
export function archetype(g: C, index: number, x: number, y: number, w: number, h: number, t = 0) {
  card(g, x, y, w, h, 26);
  const head = ["Recent motion", "Two small networks", "Click rules"][index];
  const sub = [
    ["Estimate the shake", "from movement history."],
    ["Correct the path.", "Score targets or none."],
    ["Respect direct hits.", "Check risky labels."],
  ][index];
  badge(g, String(c.ui.guide[index]), x + 30, y + 28, 56, pale, accent, 28, 56);
  label(g, head, x + 31, y + 135, 36, ink, 700, w - 58, "left", -1);
  const bx = x + 48,
    by = y + 200,
    bw = w - 96;
  if (index === 0) {
    const l = sample.input.slice(130, 189);
    const lo = Math.min(...l.map((p) => p.y)),
      hi = Math.max(...l.map((p) => p.y));
    const ref = (p: (typeof l)[number], i: number) =>
      pt(bx + (i * bw) / l.length, by + 18 + (108 * (p.y - lo)) / (hi - lo));
    plotLine(g, l.map(ref), true, 4.8, [9, 7]);
    plotLine(g, sample.output.slice(130, 189).map(ref), false, 5);
  } else if (index === 1) network(g, bx + 12, by - 8, bw - 24, 160, t);
  else {
    const a = bx + 8,
      b = by + 18;
    box(g, a - 10, b - 10, bw - 2, 77, 18, "#e5f2ff", "#1076c1", 3);
    box(g, a, b, bw - 22, 57, 12, accent);
    label(g, "Details", a + (bw - 22) / 2, b + 26, 26, "white", 650, 200, "center");
    cursor(g, pt(a + bw * 0.79, b + 62), navy, 1.3);
    check(g, a + 15, b + 113, 12);
    label(g, "Eligible near miss", a + 43, b + 113, 24, muted, 550, bw - 47);
  }
  for (const [i, text] of sub.entries()) label(g, text, x + 31, y + h - 114 + i * 43, 30, muted, 500, w - 60);
}
function architecture(g: C) {
  header(g, "How the browser helps.", "On-device architecture");
  for (let i = 0; i < 3; i++) {
    archetype(g, i, 76 + i * 461, 254, 426, 518);
    if (i < 2) arrow(g, 510 + i * 461, 507, 18);
  }
  label(
    g,
    `${sel.parameters.toLocaleString("en-US")} parameters  ·  ${kb} kB JSON  ·  ${ms} ms per tick  ·  ${lag} ms median path lag`,
    76,
    841,
    31,
    accent,
    620,
    1348,
  );
  foot(g, "Diagram is schematic. Chromium laptop timing excludes drawing. Lag was measured on clean motion.");
}
export function realPage(g: C, x: number, y: number, w: number, h: number) {
  const f = w / 1360;
  g.save();
  g.translate(x, y);
  g.scale(f, f);
  const height = h / f;
  card(g, 0, 0, 940, height, 28);
  box(g, 0, 0, 940, 65, 22, "#e2ecfa");
  dot(g, 30, 32, 7, "#597aa2");
  dot(g, 55, 32, 7, "#8da7c5");
  dot(g, 80, 32, 7, "#b6c8de");
  label(g, c.url, 118, 31, 23, ink, 550, 760);
  image(g, "extension", 14, 81, 912, height - 96, [0.058, 0.251, 0.407, 0.341]);
  card(g, 972, 0, 388, height, 26);
  image(g, "popup", 983, 12, 366, height - 24);
  g.restore();
}
function extension(g: C) {
  header(g, "One tab. One switch.", "Chrome extension");
  label(
    g,
    "The halo highlights Details on the live project page. The popup is shown alongside.",
    76,
    247,
    30,
    muted,
    450,
    1346,
  );
  realPage(g, 76, 305, 1348, 548);
  foot(g, "This helper leaves the pointer in place. Use on low-risk pages only. Escape turns it off.");
}
function testCard(g: C) {
  header(g, "A private minute of pointing.", "Measure it yourself");
  label(
    g,
    "Each round uses the same replay setting. The order of assistance is randomized.",
    76,
    247,
    31,
    muted,
    450,
    1346,
  );
  image(g, "pointing", 76, 302, 587, 490);
  image(g, "test-card", 690, 300, 738, 495);
  badge(g, "Automated example only  ·  No human test data", 76, 821, 750, sand, warm, 27, 56);
  foot(g, "Compare misses and hits per second. Export counts and settings only if you choose to.");
}
export function gallery(g: C, i: number) {
  base(g);
  [hero, spectra, evidence, architecture, extension, testCard][i](g);
}
export function thumbnail(g: C, sec: number, wide = false) {
  const [w, h] = wide ? c.media.thumbnail : c.media.gallery;
  g.save();
  g.scale(g.canvas.width / w, g.canvas.height / h);
  g.fillStyle = navy;
  g.fillRect(0, 0, w, h);
  brand(g, wide ? 60 : 78, wide ? 66 : 82, wide ? 55 : 65, "white");
  const left = wide ? 54 : 73;
  label(
    g,
    "Same motion. Different click.",
    left,
    wide ? 163 : 219,
    wide ? 79 : 103,
    "white",
    700,
    w - left * 2,
    "left",
    -3,
  );
  const gap = wide ? 26 : 33,
    top = wide ? 240 : 334;
  const boxW = (w - gap - 2 * left) / 2,
    boxH = wide ? 407 : 530;
  for (const [j, on] of [false, true].entries()) {
    const x = left + j * (boxW + gap);
    box(g, x, top, boxW, boxH, 29, paper);
    const done = sec >= scriptEnd;
    label(
      g,
      done ? (on ? "Hit" : "Miss") : on ? "Assisted" : "Raw",
      x + 33,
      top + (wide ? 52 : 64),
      wide ? 43 : 51,
      on ? accent : warm,
      700,
      boxW - 60,
      "left",
      -1.3,
    );
    rule(
      g,
      x + boxW - 125,
      top + 61,
      x + boxW - 37,
      top + 61,
      on ? "#0072b2" : "#d55e00",
      7,
      on ? [] : [13, 11],
    );
    g.save();
    g.beginPath();
    g.roundRect(x + 13, top + 90, boxW - 26, boxH - 104, 18);
    g.clip();
    const k = wide ? 1.41 : 1.6;
    // A close view of both trails. Preserve their shared start and endpoint.
    g.translate(x + boxW - 30 - 402 * k, top + boxH - (wide ? 53 : 68) - 280 * k);
    g.scale(k, k);
    const n = Math.min(sample.attempts[0].i, Math.floor(sec * 60));
    const path = (on ? sample.output : sample.input).slice(0, n + 1);
    const point = path.at(-1)!;
    if (on && sec > 1.22) box(g, 271, 242, 134, 44, 11, "#e0edff", "#0a71bf", 2.5);
    box(g, 277, 248, 122, 32, 7, accent);
    plotLine(g, path, !on, 3.4, [7, 5]);
    g.save();
    g.globalAlpha = 0.62;
    box(g, 277, 248, 122, 32, 7, accent);
    g.restore();
    label(g, "Confirm", 358, 263.4, 15.4, "white", 700, 72, "center");
    if (done) {
      dot(g, point.x, point.y, 12, "white", on ? accent : warm, 2.9);
      if (on) check(g, point.x, point.y, 5.7);
      else cross(g, point.x, point.y, 5.3);
    }
    g.save();
    if (done) {
      g.translate(point.x + 8, point.y - 8);
      g.rotate(-Math.PI / 2);
      cursor(g, pt(), ink, 1.33);
    } else cursor(g, point, ink, 1.28);
    g.restore();
    g.restore();
  }
  label(
    g,
    wide
      ? "Scaled pen replay   /   On-device AI"
      : "Recorded pen motion  ·  Scripted clicks  ·  On-device AI",
    left,
    wide ? 683 : 931,
    wide ? 28 : 38,
    "#cbdef7",
    550,
    w - left * 2,
  );
  g.restore();
}
const scriptEnd = sample.attempts[0].i / c.ui.hz;
