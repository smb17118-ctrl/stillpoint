import { limit, type Point, pt } from "../../../packages/core/math.ts";
import { c as info, name } from "../../../scripts/numbers.ts";
import { blue, cursor, vermilion } from "../draw.ts";
import { intent } from "../engine.ts";
import { controls, mediaTime, sample, script } from "./motion.ts";

export const ink = "#112947",
  navy = "#0c2a51",
  paper = "#f5f8fd",
  muted = "#415c7c",
  faint = "#d5e2f1",
  accent = "#125bc4",
  pale = "#e4efff",
  warm = "#a33c02",
  sand = "#fff0e4";
export type C = CanvasRenderingContext2D;
export const loaded: Record<string, HTMLImageElement> = {};
export const alerts = new Set<string>();
export const ease = (f: number) => 1 - (1 - limit(f, 0, 1)) ** 3;
export function label(
  g: C,
  t: string,
  x: number,
  y: number,
  size: number,
  color = ink,
  weight = 600,
  max = 4000,
  align: CanvasTextAlign = "left",
  spacing = 0,
) {
  g.save();
  g.textBaseline = "middle";
  g.textAlign = align;
  const set = (n: number) => {
    g.font = `${weight} ${n}px "Segoe UI",Arial,sans-serif`;
    g.letterSpacing = `${spacing}px`;
  };
  set(size);
  const w = g.measureText(t).width;
  if (w > max) {
    if (max / w < 0.8) alerts.add(t + " text reduction " + Math.round((max / w) * 100) + "%");
    set((size * max) / w);
  }
  g.fillStyle = color;
  g.fillText(t, x, y);
  g.restore();
}
export function box(
  g: C,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  edge?: string,
  lw = 2,
) {
  if (w <= 0 || h <= 0) return;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
  if (edge) {
    g.strokeStyle = edge;
    g.lineWidth = lw;
    g.stroke();
  }
}
export function rule(
  g: C,
  x: number,
  y: number,
  r: number,
  b: number,
  color = faint,
  width = 2,
  pattern: number[] = [],
) {
  g.save();
  g.lineWidth = width;
  g.strokeStyle = color;
  g.lineCap = "round";
  g.setLineDash(pattern);
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(r, b);
  g.stroke();
  g.restore();
}
export function dot(g: C, x: number, y: number, r: number, fill: string, edge?: string, width = 2) {
  g.beginPath();
  g.arc(x, y, r, 0, 2 * Math.PI);
  g.fillStyle = fill;
  g.fill();
  if (edge) {
    g.lineWidth = width;
    g.strokeStyle = edge;
    g.stroke();
  }
}
export function badge(
  g: C,
  t: string,
  x: number,
  y: number,
  width: number,
  bg = pale,
  fg = accent,
  size = 25,
  h = 54,
) {
  box(g, x, y, width, h, h / 2, bg);
  label(g, t, x + width / 2, y + h / 2 - 1, size, fg, 650, width - 20, "center");
}
export function card(g: C, x: number, y: number, w: number, h: number, r = 30) {
  g.save();
  g.shadowBlur = 20;
  g.shadowColor = "#244a7a0c";
  g.shadowOffsetY = 8;
  box(g, x, y, w, h, r, "white", faint, 1.8);
  g.restore();
}
export function arrow(g: C, x: number, y: number, width: number, color = accent) {
  rule(g, x, y, x + width, y, color, 4);
  rule(g, x + width - 14, y - 13, x + width, y, color, 4);
  rule(g, x + width - 14, y + 13, x + width, y, color, 4);
}
export function mark(g: C, x: number, y: number, side = 54) {
  g.save();
  g.translate(x, y);
  g.scale(side / 44, side / 44);
  box(g, 0, 0, 44, 44, 14, accent);
  g.strokeStyle = "white";
  g.lineWidth = 2.35;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.stroke(new Path2D("M6 25h4l2-7 3 14 3-23 3 16 2.5-5 1.5 3"));
  g.fillStyle = "white";
  g.fill(new Path2D("m26 17 12 9-5.6 1-3 5.7Z"));
  g.restore();
}
export function brand(g: C, x: number, y: number, side = 52, fg = ink) {
  mark(g, x, y - side / 2, side);
  label(g, name, x + side + side * 0.27, y - 1, side * 0.68, fg, 700, side * 5.5, "left", -1.25);
}
export function eyebrow(g: C, t: string, x: number, y: number, color = accent) {
  label(g, t.toUpperCase(), x, y, 24, color, 700, 1060, "left", 2);
}
export function base(g: C, bg = paper) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.fillStyle = bg;
  g.fillRect(0, 0, g.canvas.width, g.canvas.height);
}
export function plotLine(g: C, list: Point[], raw: boolean, width = 5, dash = [12, 9]) {
  if (list.length < 2) return;
  g.save();
  g.beginPath();
  g.moveTo(list[0].x, list[0].y);
  for (const p of list.slice(1)) g.lineTo(p.x, p.y);
  if (raw) g.setLineDash(dash);
  g.lineJoin = "round";
  g.lineCap = "round";
  g.strokeStyle = "rgba(255,255,255,.95)";
  g.lineWidth = width * 1.8;
  g.stroke();
  g.strokeStyle = raw ? vermilion : blue;
  g.lineWidth = width;
  g.stroke();
  g.restore();
}
export function check(g: C, x: number, y: number, a: number, color = accent) {
  rule(g, x - a, y, x - a * 0.23, y + a * 0.72, color, a * 0.29);
  rule(g, x - a * 0.23, y + a * 0.72, x + a * 1.12, y - a * 0.72, color, a * 0.29);
}
export function cross(g: C, x: number, y: number, r: number, color = warm) {
  rule(g, x - r, y - r, x + r, y + r, color, r * 0.32);
  rule(g, x + r, y - r, x - r, y + r, color, r * 0.32);
}
export function image(g: C, key: string, x: number, y: number, w: number, h: number, cut = [0, 0, 1, 1]) {
  const s = loaded[key];
  if (!s) throw Error(`Missing capture ${key}`);
  const [a, b, c, d] = cut,
    k = s.naturalWidth,
    n = s.naturalHeight;
  const f = Math.min(w / (k * c), h / (n * d)),
    pw = k * c * f,
    ph = n * d * f;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.drawImage(s, k * a, n * b, k * c, n * d, x + (w - pw) / 2, y + (h - ph) / 2, pw, ph);
}
export function header(g: C, title: string, kicker: string, w = 1500) {
  eyebrow(g, kicker, 76, 76);
  brand(g, w - 396, 74, 47);
  label(g, title, 72, 172, 69, ink, 700, w - 146, "left", -2.1);
}
export function foot(g: C, t: string) {
  rule(g, 76, 910, 1424, 910);
  label(g, t, 76, 948, 25, muted, 500, 1346);
}
export function trailKey(g: C, x: number, y: number, on: boolean, size = 29) {
  rule(g, x, y, x + 52, y, on ? blue : vermilion, 5, on ? [] : [9, 7]);
  label(g, on ? "Stabilized" : "Raw motion", x + 70, y, size, on ? blue : warm, 650);
}
export function attemptAt(sec: number, on: boolean) {
  const q = mediaTime(sec);
  const recent = sample.attempts.filter((a) => a.i <= q.frame);
  const attempt = on && recent.length ? 0 : q.attempt;
  const f = attempt >= 0 ? script.press[attempt] : q.frame;
  const k = limit(f, 0, sample.output.length - 1);
  return {
    frame: k,
    attempt,
    count: on ? Math.min(1, recent.length) : recent.length,
    point: (on ? sample.output : sample.input)[k],
  };
}
// The form and hit boxes share the main page's 424 by 301 CSS geometry.
export function refill(g: C, x: number, y: number, w: number, sec: number, on: boolean, compact = false) {
  const { frame, attempt, point } = attemptAt(sec, on);
  const k = w / 424;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  const path = (on ? sample.output : sample.input).slice(0, frame + 1);
  const focused = on ? intent(path, controls) : undefined;
  const selected = attempt >= 0 ? sample.attempts[attempt][on ? "assisted" : "raw"].selected : "";
  if (!compact) {
    card(g, 0, 0, 424, 301, 18);
    box(g, 27, 18, 20, 20, 5, pale);
    rule(g, 33, 28, 41, 28, accent, 2.6);
    rule(g, 37, 24, 37, 32, accent, 2.6);
    label(g, "Elm & Kite", 55, 27, 14, ink, 700);
    label(g, "Pharmacy", 133, 27, 13, muted, 500);
    cross(g, 393, 30, 5.8, muted);
    rule(g, 26, 52, 398, 52, faint, 1);
    label(g, "Refill request", 27, 81, 25, ink, 700, 322, "left", -0.65);
    label(g, "Your next pickup is ready to schedule.", 27, 110, 13.6, muted, 400);
    box(g, 39, 143, 16, 16, 3.5, "#fff", "#506480", 1.4);
    label(g, "Remind me when it’s ready", 65, 150, 14, ink, 500);
    for (const [text, a] of [
      ["Hours", 39],
      ["Details", 126],
    ] as const) {
      label(g, text, a, 196, 14, accent, 550);
      rule(g, a, 205, a + (text === "Hours" ? 38 : 43), 205, accent, 0.9);
    }
    rule(g, 26, 229, 398, 229, faint, 1);
  }
  const cancel = selected === "cancel",
    confirmed = selected === "confirm";
  if (focused)
    box(
      g,
      focused.x - focused.w / 2 - 6,
      focused.y - focused.h / 2 - 6,
      focused.w + 12,
      focused.h + 12,
      12,
      "#d9ecff",
      "#0577c1",
      2.1,
    );
  else if (on) dot(g, point.x, point.y, 15, "#125bc414", accent, 1.7);
  box(g, 191, 248, 76, 32, 7, cancel ? sand : "#fff", cancel ? vermilion : "#adc1da", cancel ? 2.3 : 1.2);
  label(g, "Cancel", 229, 263.7, 14, cancel ? warm : ink, 600, 61, "center");
  box(g, 277, 248, 122, 32, 7, confirmed ? "#0a4d9e" : accent);
  label(g, "Confirm refill", 338, 263.6, 14, "white", 650, 106, "center");
  const activeFrom = Math.max(0, path.length - 68);
  if (activeFrom) {
    g.save();
    g.globalAlpha = compact ? 0.82 : 0.5;
    plotLine(g, path.slice(0, activeFrom + 1), !on, compact ? 3.2 : 2.1, compact ? [7, 5] : [5, 4]);
    g.restore();
  }
  plotLine(g, path.slice(activeFrom), !on, compact ? 3.1 : 2.15, compact ? [7.5, 5.5] : [5, 4]);
  if (frame >= 70) {
    g.save();
    g.globalAlpha = on ? 0.16 : 0.62;
    box(g, 277, 248, 122, 32, 7, confirmed ? "#0a4d9e" : accent);
    g.restore();
    label(g, "Confirm refill", 338, 263.6, 14, "white", 650, 106, "center");
  }
  if (attempt >= 0) {
    const color = on ? accent : vermilion;
    dot(g, point.x, point.y, 10, "white", color, 2.45);
    if (on) check(g, point.x, point.y, 4.8, accent);
    else cross(g, point.x, point.y, 4.6, warm);
    g.save();
    g.translate(point.x + 6, point.y - 6);
    g.rotate(-Math.PI / 2);
    cursor(g, pt(), on ? "#094599" : ink, compact ? 1.12 : 0.95);
    g.restore();
  } else cursor(g, point, on ? "#094599" : ink, compact ? 1.16 : 0.94);
  g.restore();
}
export function frequency(g: C, x: number, y: number, w: number, h: number, fraction = 1) {
  card(g, x, y, w, h);
  g.save();
  g.translate(x, y);
  label(g, "Relative power · dB", 38, 49, 27, ink, 650);
  trailKey(g, w - 550, 49, false, 24);
  trailKey(g, w - 272, 49, true, 24);
  const x0 = 99,
    y0 = 128,
    x1 = w - 45,
    y1 = h - 82;
  const px = (v: number) => x0 + ((x1 - x0) * v) / info.ui.maxHz;
  const [a, b] = info.ui.band;
  box(g, px(a), y0, px(b) - px(a), y1 - y0, 0, "#e9f2ff");
  label(g, `${a}–${b} Hz analysis band`, px((a + b) / 2), 95, 25, accent, 650, 500, "center");
  for (const [j, tick] of info.ui.powerTicks.entries()) {
    const v = y0 + ((y1 - y0) * j) / (info.ui.powerTicks.length - 1);
    rule(g, x0, v, x1, v, "#d4e0ee", 1.75);
    label(g, String(tick), x0 - 16, v, 24, muted, 500, 60, "right");
  }
  for (let j = 0; j <= info.ui.maxHz; j += info.ui.hzStep)
    label(g, `${j}`, px(j), y1 + 32, 24, muted, 500, 62, "center");
  label(g, "Frequency · Hz", (x0 + x1) / 2, y1 + 59, 22, muted, 550, 500, "center");
  const py = (v: number) =>
    y1 - (y1 - y0) * Math.max(0, 1 + Math.log10(Math.max(0.0001, v / sample.peak)) / 4);
  for (const [j, path] of [sample.rawSpectrum, sample.stableSpectrum].entries()) {
    const l = path.map((v) => pt(px(v.hz), py(v.power)));
    plotLine(
      g,
      l.slice(0, j === 0 ? l.length : Math.max(2, Math.round(l.length * fraction))),
      j === 0,
      5.6,
      [11, 9],
    );
  }
  g.restore();
}
