import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
import project from "../project.json" with { type: "json" };
import { extension } from "./extension.mjs";

mkdirSync("dist", { recursive: true });
const source = readFileSync("apps/web/index.html", "utf8").replaceAll("@NAME@", project.name);
writeFileSync("dist/index.html", source);
writeFileSync(
  "dist/styles.css",
  ["apps/web/styles.css", "apps/web/tools.css", "apps/shared/calibration.css"]
    .map((f) => readFileSync(f, "utf8"))
    .join("\n"),
);
await extension();
writeFileSync("dist/.nojekyll", "");
await build({
  entryPoints: ["apps/web/main.ts"],
  bundle: true,
  format: "iife",
  target: "es2022",
  minify: true,
  outfile: "dist/app.js",
  legalComments: "none",
  charset: "utf8",
});

copyFileSync("submission/downloads/legato-pointer-extension.zip", "dist/legato-pointer-extension.zip");
const js = readFileSync("dist/app.js", "utf8").replaceAll("\r\n", "\n");
const css = readFileSync("dist/styles.css", "utf8").replaceAll("\r\n", "\n");
if (/<\/script/i.test(js) || /<\/style/i.test(css)) throw Error("Unescaped HTML end tag in bundle");
const hash = (data) => `'sha256-${createHash("sha256").update(data).digest("base64")}'`;
const offline = source
  .replace("script-src 'self'", "script-src " + hash(js))
  .replace("style-src 'self'", "style-src " + hash(css))
  .replace('<link rel="stylesheet" href="./styles.css">', () => `<style>${css}</style>`)
  .replace('<script defer src="./app.js"></script>', "")
  .replace("</body>", () => `<script>${js}</script></body>`);
writeFileSync("dist/legato-pointer-offline.html", offline);
