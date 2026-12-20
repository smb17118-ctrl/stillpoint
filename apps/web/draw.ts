import { type Point, pt, type Target } from "../../packages/core/math.ts";
import { spectrum } from "../../packages/core/signal.ts";
import context from "../../results/context.json" with { type: "json" };
import { el, set } from "./ui.ts";

export const vermilion = "#D55E00",
  blue = "#0072B2";
export function surface(canvas: HTMLCanvasElement) {
  const scale = Math.min(3, window.devicePixelRatio || 1);
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
  }
  const c = canvas.getContext("2d")!;
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.clearRect(0, 0, w, h);
  return { c, w, h };
}
export function line(c: CanvasRenderingContext2D, points: Point[], raw: boolean, width = 2.5) {
  if (points.length < 2) return;
  c.save();
  c.beginPath();
  c.moveTo(points[0].x, points[0].y);
  for (const p of points.slice(1)) c.lineTo(p.x, p.y);
  c.lineJoin = "round";
  c.lineCap = "round";
  c.setLineDash(raw ? [6, 5] : []);
  c.strokeStyle = "rgba(255,255,255,.88)";
  c.lineWidth = width + 2.3;
  c.stroke();
  c.strokeStyle = raw ? vermilion : blue;
  c.lineWidth = width;
  c.stroke();
  c.restore();
}
export function cursor(c: CanvasRenderingContext2D, p: Point, color = "#102b48", scale = 1) {
  c.save();
  c.translate(p.x, p.y);
  c.scale(scale, scale);
  c.beginPath();
  c.moveTo(0, 0);
  for (const [x, y] of [
    [4, 25],
    [10, 18],
    [16, 29],
    [21, 26],
    [15, 16],
    [24, 15],
    [0, 0],
  ])
    c.lineTo(x, y);
  c.lineJoin = "round";
  c.lineWidth = 3;
  c.strokeStyle = "white";
  c.shadowColor = "#11234c44";
  c.shadowBlur = 4;
  c.shadowOffsetY = 2;
  c.stroke();
  c.fillStyle = color;
  c.fill();
  c.restore();
}
export function halo(c: CanvasRenderingContext2D, p: Point, t?: Target) {
  c.save();
  c.fillStyle = "rgba(0,105,194,.09)";
  c.strokeStyle = "#005fc1";
  c.lineWidth = 2;
  c.beginPath();
  if (t) c.roundRect(t.x - t.w / 2 - 6, t.y - t.h / 2 - 6, t.w + 12, t.h + 12, 11);
  else c.arc(p.x, p.y, 15, 0, 2 * Math.PI);
  c.fill();
  c.stroke();
  c.restore();
}
export function plot(raw: Point[], smooth: Point[]) {
  const { c, w, h } = surface(el("spectrum"));
  const full = raw.length >= 20;
  const a = full ? spectrum(raw) : [],
    b = full ? spectrum(smooth) : [];
  const start = 31,
    end = w - 14,
    top = 30,
    bottom = h - 29;
  const {
    band: [lo, hi],
    maxHz,
    hzStep,
    powerTicks,
  } = context.ui;
  const intervals = powerTicks.length - 1;
  const px = (hz: number) => start + ((end - start) * hz) / maxHz;
  const max = Math.max(0.001, ...a.map((v) => v.power), ...b.map((v) => v.power));
  const py = (power: number) =>
    bottom - (bottom - top) * Math.max(0, 1 + Math.log10(Math.max(0.0001, power / max)) / 4);
  c.fillStyle = "#eaf3ff";
  c.fillRect(px(lo), top, px(hi) - px(lo), bottom - top);
  c.font = "12px system-ui";
  c.textAlign = "center";
  c.fillStyle = "#315786";
  c.fillText(`${lo}–${hi} Hz analysis band`, px((lo + hi) / 2), 18);
  c.strokeStyle = "#dce5ef";
  c.lineWidth = 1;
  for (let i = 0; i <= intervals; i++) {
    const y = top + ((bottom - top) * i) / intervals;
    c.beginPath();
    c.moveTo(start, y);
    c.lineTo(end, y);
    c.stroke();
    c.fillStyle = "#465c76";
    c.textAlign = "right";
    c.fillText(i ? String(powerTicks[i]) : "dB", start - 6, y + 4);
  }
  c.textAlign = "center";
  for (let i = 0; i <= maxHz; i += hzStep) c.fillText(String(i), px(i), h - 8);
  for (const [i, list] of [a, b].entries())
    line(
      c,
      list.map((v) => pt(px(v.hz), py(v.power))),
      !i,
      2.6,
    );
  if (full)
    set(
      "spectrumInfo",
      "Relative power in decibels. The shaded band can also contain deliberate motion. Both paths are computed even when assistance is off.",
    );
}
