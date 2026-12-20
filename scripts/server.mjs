import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import project from "../project.json" with { type: "json" };
export async function serve(port = 0, base = "dist") {
  const root = resolve(base);
  const prefix = `/${project.slug}/`;
  const types = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript",
    ".css": "text/css",
    ".svg": "image/svg+xml",
    ".json": "application/json",
    ".webmanifest": "application/manifest+json",
    ".png": "image/png",
    ".gif": "image/gif",
    ".zip": "application/zip",
  };
  const server = createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, "http://localhost").pathname;
      if (pathname === "/") {
        res.writeHead(302, { Location: prefix });
        res.end();
        return;
      }
      const file = resolve(
        root,
        decodeURIComponent(pathname.slice(prefix.length)) + (pathname.endsWith("/") ? "index.html" : ""),
      );
      if (!pathname.startsWith(prefix) || !file.startsWith(root + sep)) throw Error("Outside build");
      const data = await readFile(file);
      const compress =
        /\bgzip\b/.test(req.headers["accept-encoding"] ?? "") &&
        /\.(css|html|js|json|webmanifest)$/.test(file);
      const body = compress ? gzipSync(data) : data;
      res.writeHead(200, {
        ...(compress ? { "Content-Encoding": "gzip", Vary: "Accept-Encoding" } : {}),
        "Content-Length": body.length,
        "Content-Type": types[extname(file)] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("Missing resource");
    }
  });
  await new Promise((ok, fail) => server.once("error", fail).listen(port, "127.0.0.1", ok));
  return { server, url: `http://127.0.0.1:${server.address().port}${prefix}` };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log((await serve(4173)).url);
