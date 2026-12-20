import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import project from "../project.json" with { type: "json" };
export function installable(singleFile) {
  const root = "dist/install/";
  mkdirSync(root, { recursive: true });
  const icons = [192, 512].map((size) => {
    const src = `mark${size}.png`;
    copyFileSync("apps/web/" + src, root + src);
    return { src, type: "image/png", sizes: `${size}x${size}` };
  });
  const manifest = JSON.stringify({
    name: project.name,
    short_name: project.name,
    lang: "en",
    id: "./",
    start_url: "./",
    scope: "./",
    display: "standalone",
    background_color: "#f8fafd",
    theme_color: "#125bc4",
    icons,
  });
  const html = singleFile
    .replace(
      "<head>",
      `<head><link rel="manifest" href="./manifest.webmanifest"><meta name="theme-color" content="#125bc4">`,
    )
    .replace("connect-src 'none';", "worker-src 'self'; manifest-src 'self'; connect-src 'none';");
  writeFileSync(root + "manifest.webmanifest", manifest);
  writeFileSync(root + "index.html", html);
  const worker = readFileSync("apps/web/worker.js", "utf8");
  const version = createHash("sha256")
    .update(html)
    .update(manifest)
    .update(worker)
    .digest("hex")
    .slice(0, 16);
  writeFileSync(root + "sw.js", `const BUILD_VERSION="${version}";\n${worker}`);
}
