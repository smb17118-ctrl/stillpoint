import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { marked } from "marked";
import { save } from "./io.ts";
import { c, repo, url } from "./numbers.ts";

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
const utf = (file: string) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
export const tracked = git("ls-files", "-z").split("\0").filter(Boolean);
export const documents = tracked.filter((path) => path.endsWith(".md"));
const outputs = [
  "dist/index.html",
  "dist/install/index.html",
  "dist/legato-pointer-offline.html",
  "dist/director/index.html",
];
const scope = new Set([
  "README.md",
  "submission/devpost.md",
  "submission/video/youtube.md",
  "submission/images/captions.md",
  ...outputs,
]);
const hosts = new Set([new URL(repo).host, new URL(url).host]);
const releases: Record<string, string> = {
  "legato-pointer.mp4": "submission/video/legato-pointer.mp4",
  "legato-pointer-extension.zip": "submission/downloads/legato-pointer-extension.zip",
  "legato-pointer-offline.html": "dist/legato-pointer-offline.html",
  "captions.srt": "submission/video/captions.srt",
};
const ledger = utf("docs/CLAIMS.md");
const paths = new Set(tracked);
const links = new Set<string>(),
  external = new Set<string>(),
  published = new Set<string>();
const refs = new Set<string>();
const stripped = (text: string) => text.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
const local = (file: string, base: string, fragment = "") => {
  const normalized = relative(process.cwd(), resolve(base, decodeURIComponent(file)))
    .split(sep)
    .join("/");
  assert(
    normalized && !normalized.startsWith("..") && existsSync(normalized),
    "Broken local path " + normalized,
  );
  if (statSync(normalized).isDirectory()) {
    if (normalized === "dist" || normalized.startsWith("dist/"))
      return anchor(normalized + "/index.html", fragment);
    assert(
      tracked.some((name) => name.startsWith(normalized + "/")),
      "Untracked directory " + normalized,
    );
  } else {
    assert(normalized.startsWith("dist/") || paths.has(normalized), "Unpublished path " + normalized);
    anchor(normalized, fragment);
  }
};
function anchor(file: string, fragment: string) {
  assert(statSync(file).size > 0, "Empty target " + file);
  if (fragment) {
    const target = utf(file);
    assert(
      target.includes('id="' + decodeURIComponent(fragment) + '"'),
      "Missing anchor in " + file + "#" + fragment,
    );
  }
}
function validate(file: string, href: string) {
  if (href.startsWith("data:")) {
    assert(href === "data:," || href.startsWith("data:image/"));
    return;
  }
  const [path, fragment] = href.split("#");
  links.add(href);
  if (!/^\w+:/.test(href)) {
    assert(!href.startsWith("//") && !href.startsWith("/"), "Must work under a subpath " + href);
    if (!path) {
      anchor(file, fragment);
      return;
    }
    local(path, dirname(file), fragment);
    if (file.startsWith("dist/")) published.add(new URL(path, url + file.slice(5)).href);
    return;
  }
  const u = new URL(path);
  assert.equal(u.protocol, "https:");
  assert(!u.username && !u.password);
  if (path.startsWith(url)) {
    const asset = path.slice(url.length);
    local(asset || "index.html", "dist", fragment);
    published.add(path);
  } else if (path === repo || path.startsWith(repo + "/")) {
    const tail = path.slice(repo.length);
    if (["", "/", "/actions", "/releases/latest"].includes(tail)) {
      if (tail === "/actions") assert(tracked.some((file) => file.startsWith(".github/workflows/")));
    } else if (/^\/commit\/[a-f0-9]{7,40}$/.test(tail)) {
      const revision = tail.slice(8);
      if (!refs.has(revision)) git("cat-file", "-e", revision + "^{commit}");
      refs.add(revision);
    } else if (/^\/(?:tree|blob)\/main\//.test(tail)) {
      local(tail.split("/").slice(3).join("/"), ".", fragment);
    } else if (tail.startsWith("/releases/latest/download/")) {
      const name = tail.split("/").at(-1)!;
      assert(Object.hasOwn(releases, name), "Unknown release asset " + name);
      local(releases[name], ".");
    } else throw Error("Unrecognized repository link " + path);
    if (scope.has(file)) published.add(path);
  } else {
    assert(
      ledger.includes("(" + href + ")"),
      "External link absent from the source ledger " + file + " " + href,
    );
    if (scope.has(file)) external.add(path);
  }
}
for (const file of [...documents, ...outputs]) {
  const text = utf(file);
  const html = file.endsWith(".md") ? marked.parse(text, { async: false }) : stripped(text);
  for (const match of html.matchAll(/<(a|img|script|link|use)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    validate(file, match[2].replaceAll("&amp;", "&"));
  }
}
for (const [base, assets] of Object.entries({
  "dist/index.html": ["app.js", "styles.css"],
  "dist/install/index.html": ["sw.js", "manifest.webmanifest", "mark192.png", "mark512.png"],
  "dist/director/index.html": [
    "director.js",
    "review.css",
    "extension.png",
    "calibration.png",
    "pointing.png",
    "test-card.png",
    "popup.png",
  ],
})) {
  for (const asset of assets) validate(base, asset);
}
assert(refs.has(c.prereg));
save("work/qa/links.json", {
  checked: links.size,
  public: [...published].sort(),
  cited: [...external].sort(),
});
console.log(
  "Checked",
  links.size,
  "distinct links against the checkout, build, Git history, release file list and source ledger.",
);
if (process.argv.includes("--online") || process.argv.includes("--references")) {
  // Network activity belongs to this opt-in reviewer command only. No keys or logged-in profile.
  const checkReferences = process.argv.includes("--references");
  const urls = [...(checkReferences ? external : published)].sort();
  const out: Record<string, { status: number; size: number }> = {};
  for (const address of urls) {
    const link = new URL(address);
    if (checkReferences)
      assert(
        [
          "archive.ics.uci.edu",
          "doi.org",
          "creativecommons.org",
          "www.w3.org",
          "devpost.com",
          "research.ibm.com",
          "drupal.ijimai.org",
          "pubmed.ncbi.nlm.nih.gov",
          "pmc.ncbi.nlm.nih.gov",
        ].includes(link.host),
      );
    else assert(hosts.has(link.host));
    let status = 0,
      size = 0;
    try {
      const r = await fetch(address, { redirect: "follow", signal: AbortSignal.timeout(24000) });
      status = r.status;
      const body = Buffer.from(await r.arrayBuffer());
      size = body.length;
      if (address.startsWith(repo + "/releases/latest/download/") && r.ok)
        assert(body.equals(readFileSync(releases[address.split("/").at(-1)!])), "Different release bytes");
      if (address.startsWith(url) && r.ok) {
        const relativePath = address.slice(url.length);
        const path = relativePath + (relativePath === "" || relativePath.endsWith("/") ? "index.html" : "");
        if (path.endsWith(".zip") || path.endsWith(".html") || path.endsWith(".js") || path.endsWith(".css"))
          assert(body.equals(readFileSync("dist/" + path)), "Published bytes differ from local build");
      }
    } catch (e) {
      console.warn(address, (e as Error).message);
      status = 0;
    }
    out[address] = { status, size };
    console.log(status, size, address);
    if (status < 200 || status >= 400 || !size) process.exitCode = 1;
  }
  save("work/qa/" + (checkReferences ? "references" : "public") + ".json", {
    at: new Date().toISOString(),
    out,
  });
}
