import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { unzipSync } from "fflate";
import { marked } from "marked";
import site from "../results/site.json" with { type: "json" };
import runs from "../results/test_runs.json" with { type: "json" };
import { hash, save } from "./io.ts";
import { documents, tracked } from "./links.ts";
import { c, disclosure, lag, name, protocol, runtime, sel } from "./numbers.ts";
import { storyboard } from "./story.ts";
import { startHeading, taglines, tags, titles } from "./submission.ts";
import "./assets.ts";

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
const text = (file: string) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
const draft = "submission/devpost.md",
  personal = "HUMAN_TODO.ko.md";
const required = [
  "AGENTS.md",
  "README.md",
  "LICENSE",
  "THIRD_PARTY_NOTICES.md",
  "CITATION.cff",
  personal,
  draft,
  ...[
    "STATUS",
    "DECISIONS",
    "DEVLOG",
    "CLAIMS",
    "REFERENCES",
    "PREREGISTRATION",
    "DATA",
    "EVALUATION",
    "MODEL_CARD",
    "RESPONSIBLE_AI",
    "AI_DISCLOSURE",
    "MEDIA",
    "REVIEW",
  ].map((n) => `docs/${n}.md`),
  "submission/images/captions.md",
  "submission/video/narration.md",
  "submission/video/youtube.md",
  "submission/pilot/README.md",
  "submission/pilot/feedback.md",
  "submission/pilot/aggregate.mjs",
  "packages/core/README.md",
  "apps/extension/README.md",
  "apps/extension/manifest.json",
  "ml/requirements.txt",
  "ml/split.json",
  "ml/weights.json",
  "ml/parity.json",
  "results/media.json",
  "results/review.json",
  "scripts/release.mjs",
  "results/participants.json",
  "results/test_runs.json",
  "results/study.json",
  "submission/downloads/legato-pointer-extension.zip",
  "submission/video/legato-pointer.mp4",
  "submission/video/captions.srt",
];
for (const path of required) {
  assert(tracked.includes(path), "Untracked file " + path);
  assert(statSync(path).size > 0, "Empty " + path);
}
const story = text(draft).slice(text(draft).indexOf(startHeading));
const visible = marked
  .parse(story, { async: false })
  .replace(/<[^>]+>/g, " ")
  .replace(/&\w+;/g, " ");
const words = visible
  .trim()
  .split(/\s+/)
  .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const rawWords = story.trim().split(/\s+/).length;
assert(words >= 1200 && words <= 1800 && rawWords <= 1800, `Devpost length ${words} / ${rawWords}`);
assert.equal(story.split("\n\n")[1].trim().split("\n").length, 4);
for (const [fields, limit] of [
  [titles, 60],
  [taglines, 200],
] as const) {
  assert.equal(new Set(fields).size, 3);
  assert(text(draft).includes("**Pick** — " + fields[0]));
  for (const field of fields) assert(text(draft).includes(field) && [...field].length <= limit, field);
}
for (const heading of [
  startHeading,
  `## Judge's ${c.ui.test}-second guide`,
  "## Project description",
  "### Problem",
  "### Solution",
  "### Intended impact",
  "## Technical explanation",
  "## Visual demonstration",
  "## Project links",
  "## Development process",
  "## Responsible AI considerations",
  "## Rules and disclosure",
  "## Verified references",
])
  assert(story.includes(heading + "\n"), "Missing " + heading);
for (const line of [
  c.track,
  tags.join(", "),
  disclosure,
  c.start,
  protocol,
  name,
  "in simulation, on tremor recorded from",
  "not a clinically validated medical product",
  "did not test this software",
])
  assert(text(draft).includes(line), line);
for (const file of ["README.md", "submission/video/youtube.md"]) assert(text(file).includes(disclosure));
assert.equal(text("AGENTS.md").trim().split("\n").length < 30, true);
assert.equal(story.includes("[[HUMAN:"), false);
const pilotFiles = readdirSync("submission/pilot/data").filter((f) => f.endsWith(".json"));
for (const file of ["README.md", draft])
  assert.equal(
    text(file).includes("## Pilot\n"),
    pilotFiles.length > 0,
    "Run npm run pilot to refresh consented pairs",
  );
const pending = (src: string) => [...src.matchAll(/\[\[HUMAN: [^\]\r\n]+\]\]/g)].map((v) => v[0]).sort();
const todo = pending(text(draft));
assert.deepEqual(pending(text(personal)), todo);
for (const file of [
  ...documents,
  "submission/video/captions.srt",
  "dist/index.html",
  "dist/director/index.html",
  "work/extension/popup.html",
]) {
  const body = text(file);
  if (![personal, draft].includes(file)) assert.equal(pending(body).length, 0, file);
  const clean = body.replaceAll(/\[\[HUMAN: [^\]\r\n]+\]\]/g, "");
  assert(
    !/\[\[|\]\]|\b(TODO|FIXME|TBD|PLACEHOLDER|LOREM IPSUM|INSERT HERE|YOUR_USERNAME)\b|@[A-Z][A-Z_]+@|\{\{.+?\}\}|\$\{[^}]+\}/.test(
      clean,
    ),
    "Unresolved text in " + file,
  );
  if (file !== personal)
    assert(!/\p{Script=Hangul}/u.test(body), "Unexpected non-English content in " + file);
}
for (const file of tracked) {
  assert(
    !/(^|\/)(\.env[^/]*|work|node_modules|MASTER_BRIEF\.md|voiceover\.wav|id_rsa|credentials?\.json|\.npmrc)(\/|$)|\.(key|pem|pfx|p12|zip\.tmp)$|^submission\/pilot\/data\/(?!\.gitkeep)/i.test(
      file,
    ),
    "Private file staged " + file,
  );
  if (/\.(png|mp4|zip|gif)$/.test(file)) continue;
  const body = text(file);
  assert(
    !/(?:gh[pousr]_[A-Za-z0-9]{32,}|github_pat_[A-Za-z0-9_]{40,}|sk-[A-Za-z0-9_-]{30,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|[A-Z]:[\\/]Users[\\/])/i.test(
      body,
    ),
    "Review secret or machine path in " + file,
  );
}

assert.equal(git("rev-parse", "--is-shallow-repository"), "false", "Full history needed");
assert.equal(git("rev-list", "--max-parents=0", "HEAD"), c.first);
assert(new Date(git("show", "-s", "--format=%cI", c.prereg)) < new Date(runs[0].start));
git("merge-base", "--is-ancestor", c.prereg, runs[0].revision);
git("merge-base", "--is-ancestor", runs[0].revision, "HEAD");
assert.equal(
  git(
    "diff",
    runs[0].revision,
    "--",
    "ml/weights.json",
    "ml/parity.json",
    "ml/split.json",
    "packages/core/simulator.ts",
    "packages/core/metrics.ts",
    "scripts/study.ts",
    "results/selection.json",
  ),
  "",
  "Frozen scientific inputs changed",
);
assert.equal(hash("ml/weights.json"), sel.sha256);
assert.equal(runtime.sha256, sel.sha256);
assert.equal(statSync("ml/weights.json").size, sel.bytes);
assert(sel.bytes < c.budgets.weights && runtime.p50Ms < c.budgets.latency && lag <= c.budgets.lag);
assert(sel.stabilizers.length <= 10 && sel.intents.length <= 6 && sel.motion.parameters <= 100000);
assert(Math.max(sel.errors.intent, sel.errors.motion) < 1e-4);
const validation = sel.validation.selected;
assert.equal(validation.threshold, sel.cfg.threshold);
assert(validation.rescues >= 20 && validation.wrong / validation.rescues <= c.budgets.falseRate / 100);
const script = readFileSync("dist/app.js");
assert.equal(script.length, site.jsBytes, "Re-audit the current build");
assert(gzipSync(script).length < c.budgets.js && site.jsGzipBytes < c.budgets.js);
assert(site.performance >= c.budgets.performance && site.accessibility === c.budgets.accessibility);
for (const row of site.axe) {
  assert.equal(row.later, 0);
  assert.equal(row.axe.violations.length, 0);
}
const file = "legato-pointer-extension.zip";
const zip = readFileSync("submission/downloads/" + file);
assert(zip.equals(readFileSync("dist/" + file)));
const entries = unzipSync(zip);
for (const key of [
  "manifest.json",
  "popup.js",
  "popup.css",
  "popup.html",
  "content.js",
  "LICENSE.txt",
  "NOTICE.txt",
  "mark128.png",
]) {
  assert(entries[key]?.length, "Extension file " + key);
  assert(Buffer.from(entries[key]).equals(readFileSync("work/extension/" + key)));
}
const manifest = JSON.parse(Buffer.from(entries["manifest.json"]).toString("utf8"));
assert.equal(manifest.name, c.name);
assert.equal(manifest.manifest_version, 3);
assert.deepEqual(manifest.permissions, ["activeTab", "scripting"]);
for (const field of [
  "host_permissions",
  "content_scripts",
  "optional_permissions",
  "background",
  "externally_connectable",
])
  assert(!(field in manifest), field);
assert(manifest.content_security_policy.extension_pages.includes("connect-src 'none'"));
for (const file of ["dist/index.html", "dist/legato-pointer-offline.html", "dist/director/index.html"])
  assert(text(file).includes("connect-src 'none'"), file);
let end = 0;
for (const cue of storyboard.cues) {
  assert.equal(cue.at, end);
  assert(cue.at < cue.until && cue.lines.length <= 2 && cue.lines.every((x) => x.length <= 55));
  end = cue.until;
}
assert.equal(end, c.media.seconds);
const report = {
  words,
  rawWords,
  titles: titles.map((t) => t.length),
  taglines: taglines.map((t) => t.length),
  todo,
  cues: storyboard.cues.length,
  required: required.length,
};
save("work/qa/submission.json", report);
console.log("Submission files, text, labels, permissions, budgets, history and human fields passed", report);
