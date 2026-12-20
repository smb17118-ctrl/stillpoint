import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
import project from "../project.json" with { type: "json" };
import { extension } from "./extension.mjs";

mkdirSync("dist", { recursive: true });
const source = readFileSync("apps/web/index.html", "utf8").replaceAll("@NAME@", project.name);
writeFileSync("dist/index.html", source);
writeFileSync(
  "dist/styles.css",
  ["apps/web/styles.css", "apps/shared/calibration.css"].map((f) => readFileSync(f, "utf8")).join("\n"),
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
