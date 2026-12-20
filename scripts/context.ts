import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import project from "../project.json" with { type: "json" };
import { prereg, read, save } from "./io.ts";

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
const first = git("rev-list", "--max-parents=0", "HEAD").split("\n")[0];
const stamp = git("show", "-s", "--format=%cI", first);
const d = new Date(stamp);
const deadline = new Date("2026-12-27T00:00:00-08:00");
const local = (timeZone: string) =>
  deadline.toLocaleString("en-US", { timeZone, dateStyle: "medium", timeStyle: "short" });
// Transcribed source inputs. See docs/CLAIMS.md for links, interpretation and access dates.
const projection = 25.2,
  increase = 112;
const context = {
  ...project,
  repo: `https://github.com/${project.user}/${project.slug}`,
  url: `https://${project.user}.github.io/${project.slug}/`,
  first,
  prereg,
  firstCommit: stamp,
  year: stamp.slice(0, 4),
  start: d.toLocaleDateString("en-US", {
    timeZone: "America/Los_Angeles",
    month: "long",
    day: "numeric",
    year: "numeric",
  }),
  month: d.toLocaleDateString("en-US", { timeZone: "America/Los_Angeles", month: "long", year: "numeric" }),
  deadline: { pst: local("America/Los_Angeles"), utc: deadline.toISOString(), kst: local("Asia/Seoul") },
  accessed: "2026-12-20",
  tremor: { year: 2021, song: 0.32, louis: 1.33, older: 5.79, age: 65 },
  parkinson: {
    from: 2021,
    to: 2050,
    projection,
    increase,
    approx: Number((projection / (1 + increase / 100)).toFixed(1)),
    lo: 21.7,
    hi: 30.1,
  },
  accessibility: { target: 24, wcag: "2.2", sc: "2.5.8", webAIM: 95.9, pages: 1000000, year: 2026 },
  data: { uci: 395, doi: "10.24432/C5Q01S", license: "CC BY 4.0", pd: 62, controls: 15 },
  standard: "ISO 9241-411",
  effectiveFactor: 4.133,
  literature: [3.7, 4.9],
  confidence: 95,
  budgets: {
    lag: 40,
    falseRate: 1,
    noHarm: 97,
    weights: 300000,
    js: 300000,
    latency: 1,
    accessibility: 100,
    performance: 90,
  },
  ui: {
    guide: [1, 2, 3],
    seconds: 10,
    test: 60,
    block: 30,
    calibration: 18,
    countdown: 3,
    ring: 9,
    practiceTrials: 36,
    pilotMinutes: 10,
    pilotRange: [3, 5],
    low: 0,
    high: 100,
    checkbox: 16,
    band: [3, 12],
    maxHz: 15,
    hzStep: 3,
    powerTicks: [0, -10, -20, -30, -40],
    hz: 60,
    buttons: 48,
  },
  media: {
    width: 1920,
    height: 1080,
    fps: 30,
    seconds: 135,
    thumbnail: [1280, 720],
    gallery: [1500, 1000],
    chapters: [0, 10, 22, 45, 70, 95, 115],
    gif: { width: 810, height: 540, fps: 15, seconds: 4 },
    maxGif: 5000000,
  },
  eventWeight: { innovation: 25, technical: 25, functionality: 20, presentation: 10, duplicate: 20 },
  example: ["Node 24", "Python 3.14", "Manifest V3", "MV3", "OpenAI", "MIT", "19 December 2026"],
};
if (process.argv.includes("--check"))
  assert.deepEqual(read("results/context.json"), context, "Regenerate the source record");
else save("results/context.json", context);
