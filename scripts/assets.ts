import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { gif, movie, png } from "./formats.ts";
import { hash, read, save } from "./io.ts";
import { c } from "./numbers.ts";
import { captions } from "./story.ts";

const stamp = "results/media.json";
const spec = c.media;
const images = "submission/images/";
const video = "submission/video/";
const path = video + "legato-pointer.mp4";
const details = movie(readFileSync(path));
assert.equal(details.codec, "avc1");
assert.equal(details.width, spec.width);
assert.equal(details.height, spec.height);
assert(details.fps >= 30 && details.fps === spec.fps);
assert(details.seconds >= 110 && details.seconds <= 140);
assert.equal(details.seconds, spec.seconds);
assert(details.fastStart);
const animation = gif(readFileSync(images + "thumbnail.gif"));
assert.equal(animation.width * 2, animation.height * 3);
assert.equal(animation.width, spec.gif.width);
assert.equal(animation.height, spec.gif.height);
assert.equal(animation.frames, spec.gif.fps * spec.gif.seconds);
assert(Math.abs(animation.centiseconds / 100 - spec.gif.seconds) < 0.05);
assert(readFileSync(images + "thumbnail.gif").length < spec.maxGif);
assert(captions.length >= 5 && captions.length <= 6);
const gallery = captions.map(([file, line]) => {
  assert(line.trim().length > 0 && !line.includes("\n"));
  return file;
});
gallery.push("thumbnail.png", "video-thumbnail.png");
const dimensions = Object.fromEntries(
  gallery.map((f) => {
    const size = png(readFileSync(images + f));
    assert.deepEqual(size, f === "video-thumbnail.png" ? spec.thumbnail : spec.gallery, f);
    return [f, size];
  }),
);
const shared = [
  "results/context.json",
  "results/protocol.json",
  "results/site.json",
  ...["extension", "popup", "calibration", "pointing", "test-card"].map(
    (asset) => "apps/web/director/captures/" + asset + ".png",
  ),
  "results/replay.json",
  "results/selection.json",
  "results/study.json",
  "results/runtime.json",
  "results/storyboard.json",
  "results/illustration.json",
  "ml/weights.json",
];
const files = [
  ...shared,
  ...gallery.map((f) => images + f),
  images + "thumbnail.gif",
  path,
  video + "captions.srt",
];
const digest = Object.fromEntries(files.map((file) => [file, hash(file)]));
const record = { details, animation, dimensions, sha256: digest };
if (process.argv.includes("--record")) {
  // A local voiceover can change the encoded film. The recording itself stays ignored by Git.
  if (existsSync(video + "voiceover.wav") && process.argv.includes("--video")) assert(details.audio);
  save(stamp, record);
} else
  assert.deepEqual(
    record,
    read(stamp),
    "Published media or their source results changed. Rebuild the affected files and check them visually.",
  );
console.log(
  "Decoded metadata",
  details,
  animation,
  `${captions.length} gallery images plus both static covers`,
);
