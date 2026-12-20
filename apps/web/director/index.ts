import info from "../../../results/context.json" with { type: "json" };
import plan from "../../../results/storyboard.json" with { type: "json" };
import { alerts, loaded } from "./art.ts";
import { film } from "./film.ts";
import { gallery, thumbnail } from "./gallery.ts";

const canvas = document.querySelector("canvas")!;
const control = document.querySelector<HTMLButtonElement>("#play")!;
const slider = document.querySelector<HTMLInputElement>("#time")!;
const clock = document.querySelector("#clock")!;
const g = canvas.getContext("2d", { alpha: false, willReadFrequently: true })!;
const duration = info.media.seconds;
slider.max = String(duration);
const clockText = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
let start = 0,
  time = 0,
  playing = false;
const size = (w: number, h: number) => {
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
};
function draw(t: number) {
  size(info.media.width, info.media.height);
  time = t;
  film(g, t);
  slider.value = String(t);
  clock.textContent = clockText(t) + " / " + clockText(duration);
}
function flip() {
  if (!playing && time >= duration) time = 0;
  playing = !playing;
  control.textContent = playing ? "Pause" : "Play";
  if (playing) {
    start = performance.now() - time * 1000;
    requestAnimationFrame(loop);
  }
}
function loop(now: number) {
  if (!playing) return;
  const s = Math.min(duration, (now - start) / 1000);
  draw(s);
  if (s >= duration) flip();
  else requestAnimationFrame(loop);
}
function frame(kind: string, value: number) {
  if (playing) flip();
  if (kind === "film") draw(value);
  else if (kind === "gallery") {
    size(info.media.gallery[0], info.media.gallery[1]);
    gallery(g, value);
  } else if (kind === "cover") {
    size(info.media.thumbnail[0], info.media.thumbnail[1]);
    thumbnail(g, 2.9, true);
  } else if (kind === "gif") {
    size(info.media.gif.width, info.media.gif.height);
    thumbnail(g, value);
  } else {
    size(info.media.gallery[0], info.media.gallery[1]);
    thumbnail(g, 2.9);
  }
  const data = kind === "film" ? canvas.toDataURL("image/jpeg", 0.973) : canvas.toDataURL("image/png");
  return data.slice(data.indexOf(",") + 1);
}
declare global {
  interface Window {
    director?: { frame: typeof frame; warnings: () => string[] };
  }
}
async function load() {
  for (const key of ["pointing", "test-card", "calibration", "extension", "popup"]) {
    const img = new Image();
    img.src = key + ".png";
    await img.decode();
    loaded[key] = img;
  }
  document.getElementById("transcript")!.innerHTML =
    plan.cues.map((s) => `<p><b>${clockText(s.at)}</b> · ${s.lines.join(" ")}</p>`).join("") +
    `<p>Scaled and filtered UCI drawing by a study participant, Isenkul and colleagues, ${info.data.license}. The interaction is scripted. No patient testing.</p><a href="${info.repo}/blob/main/THIRD_PARTY_NOTICES.md">Attribution and both citations</a>`;
  control.disabled = false;
  control.onclick = flip;
  slider.oninput = () => {
    if (playing) flip();
    draw(Number(slider.value));
  };
  draw(0);
  window.director = { frame, warnings: () => [...alerts] };
}
void load();
