import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { unzipSync } from "fflate";
import { archive } from "./extension.mjs";
import { hash } from "./io.ts";
import { c, disclosure, headline, name, protocol, repo, url } from "./numbers.ts";
import { startHeading, taglines, tags, titles } from "./submission.ts";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const read = (path) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const ref = git("rev-parse", "HEAD");
assert.equal(
  git("status", "--porcelain", "--untracked-files=no"),
  "",
  "Commit tracked changes before packaging.",
);
const files = git("ls-files", "-z").split("\0").filter(Boolean);
// Package the committed blobs. Never walk the work tree, which may contain private local data.
const source = unzipSync(
  execFileSync("git", ["archive", "--format=zip", ref], { maxBuffer: 64 * 1024 * 1024 }),
);
const kit = {};
for (const file of files) {
  assert(
    !file
      .split("/")
      .some(
        (part) =>
          part.startsWith("..") ||
          part.startsWith(".env") ||
          [".git", "node_modules", "work", "release", "dist"].includes(part),
      ),
  );
  assert(!file.includes("MASTER_BRIEF") && !file.endsWith(".wav") && !file.endsWith("pilot.json"));
  if (file.startsWith("submission/pilot/data/")) assert(file.endsWith("/.gitkeep"));
  assert(Object.hasOwn(source, file), file);
  kit[file] = source[file];
}
function zip(entries) {
  const bytes = archive(entries);
  const unpacked = unzipSync(bytes);
  assert.deepEqual(Object.keys(unpacked).sort(), Object.keys(entries).sort());
  for (const [file, payload] of Object.entries(entries)) {
    assert(Buffer.from(unpacked[file]).equals(payload), "Archive mismatch: " + file);
  }
  return bytes;
}

const root = "release/";
mkdirSync(root + "copy", { recursive: true });
const draft = read("submission/devpost.md");
const youtube = read("submission/video/youtube.md");
const at = draft.indexOf(startHeading);
assert(at > 0 && youtube.includes("## Description\n"));
const fields = {
  "devpost-title.txt": titles[0],
  "devpost-tagline.txt": taglines[0],
  "devpost-story.txt": draft.slice(at),
  "devpost-tags.txt": tags.join(", "),
  "youtube-title.txt": youtube.split("## Title\n")[1].split("## Description\n")[0],
  "youtube-description.txt": youtube.split("## Description\n")[1].replace(/ +$/gm, ""),
};
for (const [file, body] of Object.entries(fields)) {
  const data = Buffer.from(body.trim() + "\n");
  assert(data.length > 1 && !body.includes("[[HUMAN") && !body.includes("## Other fields"));
  if (file === "devpost-story.txt" || file === "youtube-description.txt") assert(body.includes(disclosure));
  kit["copy/" + file] = data;
  writeFileSync(root + "copy/" + file, data);
}
kit["SOURCE.txt"] = Buffer.from(
  `${name}\n${repo}/tree/${ref}\n\nStart with README.md. The copy/ folder holds plain-text submission fields. Use a full Git clone for history-dependent verification.\n`,
);
const offline = "legato-pointer-offline.html";
const extension = "legato-pointer-extension.zip";
const film = "legato-pointer.mp4";
const srt = "captions.srt";
kit[offline] = readFileSync("dist/" + offline);
const assets = {
  "legato-pointer-submission.zip": zip(kit),
  [extension]: kit["submission/downloads/" + extension],
  [offline]: kit[offline],
  [film]: kit["submission/video/" + film],
  [srt]: kit["submission/video/" + srt],
};
const names = Object.keys(assets).sort();
for (const file of names) {
  assert(assets[file].length > 0);
  writeFileSync(root + file, assets[file]);
}
const sums = names.map((file) => hash(root + file) + "  " + file).join("\n") + "\n";
writeFileSync(root + "SHA256SUMS.txt", sums);
writeFileSync(
  root + "notes.md",
  `[Try ${name}](${url}) · [Watch the captioned film](${url}director/) · [Read the pre-registration](${protocol})

Move a mouse or trackpad into the fictional refill form. Try **Confirm refill** with the same replay before and after turning assistance on.

### What was measured

${headline} This ring task combines small targets and amplified pen motion. The participants drew on a tablet. They did not use this software. This educational prototype has no clinical validation. [Results and limitations](${repo}/blob/${ref}/docs/EVALUATION.md).

### Downloads

- **legato-pointer-submission.zip** contains the public source, reports, images, pilot materials, film, captions, standalone demo and ready-to-copy fields. A full Git clone is needed to check study chronology.
- **${offline}** opens locally in a browser. No installation or account is needed.
- **${extension}** is an optional desktop Chrome extension. Extract it, then follow the [installation guide](${repo}/blob/${ref}/apps/extension/README.md). Try the [practice disclosure](${url}#try-extension) on a low-risk tab. The helper leaves the native pointer in place. Avoid consequential tasks.
- **${film}** is the silent ${c.media.seconds}-second demonstration with embedded captions. **${srt}** contains the timed text. The example clicks were scripted.
- **SHA256SUMS.txt** lists checksums for the files above.

### Credits

Adapted UCI pen recordings are licensed under CC BY 4.0. See [both requested citations, changes and third-party notices](${repo}/blob/${ref}/THIRD_PARTY_NOTICES.md). Original code is MIT licensed.

${disclosure}
`,
);
console.log(
  "Read back",
  Object.keys(kit).length,
  "unchanged entries. Local files prepared in",
  root,
  "for",
  ref,
);
console.log(sums);
