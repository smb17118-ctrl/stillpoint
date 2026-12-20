import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

mkdirSync("work", { recursive: true });
if (!process.env.PLAYWRIGHT_BROWSERS_PATH && existsSync("work/browsers"))
  process.env.PLAYWRIGHT_BROWSERS_PATH = resolve("work/browsers");
const win = process.platform === "win32";
const py = process.env.PYTHON || (win ? "python" : "python3");
const vpy = resolve("work/venv", win ? "Scripts/python.exe" : "bin/python");
const call = (exe, ...args) => {
  const r = spawnSync(exe, args, { stdio: "inherit", env: process.env });
  if (r.error) throw r.error;
  if (r.status !== 0) process.exit(r.status ?? 1);
};
const node = (...args) => call(process.execPath, ...args);
const script = (name, ...args) => node(`scripts/${name}`, ...args);
function publicationNumbers() {
  script("context.ts", "--check");
  script("publish.ts", "--check");
  script("media.ts", "--check");
  script("credits.mjs", "--check");
  script("audit-numbers.ts");
}
const tasks = {
  setup() {
    if (!existsSync("node_modules/esbuild")) {
      if (process.env.npm_execpath) node(process.env.npm_execpath, "ci");
      else if (existsSync("work/package/bin/npm-cli.js")) node("work/package/bin/npm-cli.js", "ci");
      else call(win ? "cmd.exe" : "npm", ...(win ? ["/c", "npm", "ci"] : ["ci"]));
    }
    node("node_modules/playwright/cli.js", "install", "chromium");
    if (!existsSync(vpy)) call(py, "-m", "venv", "work/venv");
    call(vpy, "-m", "pip", "install", "-r", "ml/requirements.txt");
  },
  data: () => {
    call(vpy, "ml/preprocess.py");
    script("prepare.ts");
  },
  train: () => script("train.ts", vpy),
  eval: () => script("evaluate.ts", ...process.argv.slice(3)),
  "eval-quick": () => script("quick.ts"),
  lint: () =>
    node(
      "node_modules/@biomejs/biome/bin/biome",
      "lint",
      "--diagnostic-level=warn",
      "apps",
      "packages",
      "scripts",
      "tests",
      "submission/pilot",
      "run.mjs",
    ),
  typecheck: () => node("node_modules/typescript/bin/tsc"),
  test: () => node("--test", "tests/*.test.ts", "tests/*.test.mjs"),
  build: () => script("build.mjs"),
  e2e: () => {
    script("browser.ts");
    script("tools-test.ts");
    script("extension-test.ts");
    script("extension-test.ts", "--demo");
  },
  start: () => script("server.mjs"),
  measure: () => script("measure.ts"),
  capture: () => {
    script("build.mjs");
    script("capture.ts", ...process.argv.slice(3));
  },
  images: () => {
    script("build.mjs");
    script("media.ts", "images");
    script("assets.ts", "--record");
  },
  video: () => {
    script("build.mjs");
    script("media.ts", "video");
    script("assets.ts", "--record", "--video");
  },
  pilot: () => {
    node("submission/pilot/aggregate.mjs");
    script("publish.ts");
  },
  docs: () => script("publish.ts"),
  "numbers-lint": () => {
    if (process.argv[2] && process.argv[2] !== "verify") script("build.mjs");
    publicationNumbers();
  },
  "submission-check": () => {
    if (process.argv[2] && process.argv[2] !== "verify") {
      script("build.mjs");
      publicationNumbers();
    }
    script("check.ts");
  },
  smoke: () => script("smoke.ts"),
  release: () => {
    script("build.mjs");
    publicationNumbers();
    script("check.ts");
    script("release.mjs");
  },
  links: () => {
    script("build.mjs");
    script("links.ts", ...process.argv.slice(3));
  },
  audit: () => script("lighthouse.mjs"),
  review: () => {
    script("build.mjs");
    script("review.ts", ...process.argv.slice(3));
  },
  verify() {
    for (const key of [
      "lint",
      "typecheck",
      "test",
      "eval-quick",
      "build",
      "e2e",
      "numbers-lint",
      "submission-check",
    ])
      run(key);
  },
};
function run(name) {
  if (!Object.hasOwn(tasks, name)) throw new Error(`Choose a command: ${Object.keys(tasks).join(", ")}`);
  console.log(`\n→ ${name}`);
  tasks[name]();
}
run(process.argv[2] || "verify");
