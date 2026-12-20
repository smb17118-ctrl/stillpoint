import { readFileSync, writeFileSync } from "node:fs";

const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
const deps = new Map();
for (const [path, entry] of Object.entries(lock.packages)) {
  if (!path) continue;
  const name = entry.name ?? path.split("node_modules/").at(-1);
  if (!entry.version || !entry.license) throw Error("Missing package credit " + name);
  deps.set(name + "@" + entry.version, entry.license);
}
const py = {
  numpy: "BSD-3-Clause AND 0BSD AND MIT AND Zlib AND CC0-1.0",
  scipy: "BSD-3-Clause",
  torch: "BSD-3-Clause",
  "imageio-ffmpeg": "BSD-2-Clause",
  pillow: "MIT-CMU",
  filelock: "MIT",
  fsspec: "BSD-3-Clause",
  Jinja2: "BSD-3-Clause",
  MarkupSafe: "BSD-3-Clause",
  mpmath: "BSD-3-Clause",
  networkx: "BSD-3-Clause",
  setuptools: "MIT",
  sympy: "BSD-3-Clause",
  typing_extensions: "PSF-2.0",
};
const packages = readFileSync("ml/requirements.txt", "utf8")
  .split(/\r?\n/)
  .filter((x) => x.includes("=="))
  .map((s) => {
    const [name, ver] = s.split("==");
    if (!py[name]) throw Error("Add the wheel license for " + name);
    return [name + "@" + ver, py[name]];
  });
const table = (rows) =>
  [
    "| Package and version | Declared license |",
    "|---|---|",
    ...rows.map(([name, lic]) => `| \`${name}\` | ${lic} |`),
  ].join("\n");
const file = "THIRD_PARTY_NOTICES.md";
const marker = "<!-- generated inventory -->";
const head = readFileSync(file, "utf8").replaceAll("\r\n", "\n").split(marker)[0].trimEnd();
const text = `${head}

${marker}

## Toolchain and libraries

The page and extension bundle first-party TypeScript, original UI, model parameters and project-generated data. No external JavaScript runtime, copied weights, font files, audio recordings, stock imagery or tracking code are distributed. The motion data above have their own terms. System fonts are rendered with the operating system's installed fonts.

Development tools run separately. The tools and their dependencies are not incorporated into the downloadable web application, extension or video. The following inventory includes optional platform variants in the dependency lock. Version-specific notices travel with each installed package. Scientific wheels include their own third-party notices, for example the numerical libraries in NumPy and SciPy.

- Node.js, MIT with its bundled component licenses. CPython, PSF License Version 2 and historic notices. pip, MIT. Git, GPL-2.0. npm CLI, Artistic-2.0.
- Chrome for Testing and Chromium headless shell, supplied by Playwright for testing and rendering. The Chromium project has a BSD-style license and component credits. Browser binaries remain external.
- FFmpeg for encoding, supplied by imageio-ffmpeg. The Windows reference executable reports GPL-3.0-or-later and includes the GPL x264 encoder. The executable and codecs are not shipped.
- GitHub Actions checkout, setup-node, upload-pages-artifact and deploy-pages, each MIT. Exact action references are in the workflow.
- Generative AI services are development assistance only. See docs/AI_DISCLOSURE.md. No AI service is called by the demo.

### Python environment

${table(packages)}

### JavaScript build, test and media environment

${table([...deps].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))}
`;
if (process.argv.includes("--check")) {
  if (readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== text)
    throw Error("Run node scripts/credits.mjs to update notices");
} else writeFileSync(file, text);
