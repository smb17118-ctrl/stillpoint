import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync } from "node:fs";

const root = "apps/web/director/captures";
mkdirSync(root, { recursive: true });
for (const script of ["tools-test", "extension-test"]) {
  const args = [`scripts/${script}.ts`, "--capture"];
  if (script === "extension-test" && process.argv.includes("--live")) args.push("--live");
  const result = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (result.status !== 0) throw Error("Use a built site and a local Playwright Chromium installation");
}
for (const key of ["pointing", "test-card", "calibration", "extension", "popup"])
  copyFileSync(`work/qa/${key}.png`, `${root}/${key}.png`);
