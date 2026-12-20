import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
import { zipSync } from "fflate";
import c from "../project.json" with { type: "json" };
import context from "../results/context.json" with { type: "json" };
import { networkPlugin } from "./packed.mjs";

export function archive(entries) {
  const zip = {};
  for (const [name, data] of Object.entries(entries))
    zip[name] = [data, { mtime: new Date(2026, 11, 19, 12, 0, 0) }];
  return zipSync(zip, { level: 9 });
}
export async function extension() {
  const root = "apps/extension/",
    out = "work/extension/";
  mkdirSync(out, { recursive: true });
  mkdirSync("submission/downloads", { recursive: true });
  const entries = {};
  function emit(path, data) {
    entries[path] = data;
    writeFileSync(out + path, data);
  }
  for (const f of ["popup.html", "popup.css", "manifest.json"]) {
    const data = readFileSync(root + f, "utf8")
      .replaceAll("@NAME@", c.name)
      .replaceAll("@HIGH@", String(context.ui.high))
      .replaceAll("@LOW@", String(context.ui.low));
    emit(
      f,
      Buffer.from(data + (f.endsWith("css") ? readFileSync("apps/shared/calibration.css", "utf8") : "")),
    );
  }
  for (const n of [16, 32, 48, 128]) emit(`mark${n}.png`, readFileSync(`${root}mark${n}.png`));
  for (const entry of ["content", "popup"]) {
    const bundle = await build({
      entryPoints: [root + entry + ".ts"],
      minify: true,
      target: "chrome120",
      format: "iife",
      bundle: true,
      plugins: [networkPlugin(true)],
      write: false,
      legalComments: "none",
    });
    emit(entry + ".js", bundle.outputFiles[0].contents);
  }
  emit("LICENSE.txt", readFileSync("LICENSE"));
  emit(
    "NOTICE.txt",
    Buffer.from(
      "The included target scoring model is trained on simulated pointing episodes incorporating adapted UCI motion. No source recordings are included in the extension.\n\n" +
        readFileSync("THIRD_PARTY_NOTICES.md", "utf8"),
    ),
  );
  const zipped = archive(entries);
  writeFileSync("submission/downloads/legato-pointer-extension.zip", zipped);
}
