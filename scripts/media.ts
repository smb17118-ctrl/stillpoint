import { strict as assert } from "node:assert";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { c } from "./numbers.ts";
import { serve } from "./server.mjs";
import { captions, gallery, narration, srt, storyboard, youtube } from "./story.ts";

const action = process.argv[2] ?? "images";
const out = "submission/images",
  video = "submission/video",
  work = "work/media";
for (const dir of [out, video, work]) mkdirSync(dir, { recursive: true });
for (const [file, body] of [
  [video + "/captions.srt", srt],
  [video + "/narration.md", narration],
  [video + "/youtube.md", youtube],
  [out + "/captions.md", gallery],
  ["results/storyboard.json", JSON.stringify(storyboard, null, 2)],
]) {
  const content = body.trim() + "\n";
  if (action === "--check")
    assert.equal(readFileSync(file, "utf8").replaceAll("\r\n", "\n"), content, "Regenerate " + file);
  else writeFileSync(file, content);
}
if (action === "--check" || action === "text") process.exit(0);
function encoder() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  for (const path of [
    "work/venv/Lib/site-packages/imageio_ffmpeg/binaries",
    ...["3.14", "3.13", "3.12"].map((v) => `work/venv/lib/python${v}/site-packages/imageio_ffmpeg/binaries`),
  ]) {
    if (!existsSync(path)) continue;
    const binary = readdirSync(path).find((f) => /^ffmpeg[-.]/i.test(f));
    if (binary) return resolve(join(path, binary));
  }
  return "ffmpeg";
}
const ffmpeg = encoder();
const { server, url } = await serve();
const browser = await chromium.launch();
const { fps, seconds, gif } = c.media;
const errors: string[] = [];
try {
  const page = await browser.newPage({ viewport: { width: c.media.width, height: c.media.height } });
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(url + "director/");
  await page.waitForFunction(() => !!window.director, null, { timeout: 14000 });
  async function draw(kind: string, at: number) {
    const encoded = await page.evaluate(({ kind, at }) => window.director!.frame(kind, at), { kind, at });
    return Buffer.from(encoded, "base64");
  }
  async function encode(kind: "gif" | "film", rate: number, count: number, options: string[]) {
    const proc = spawn(
      ffmpeg,
      [
        "-nostdin",
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        String(rate),
        "-vcodec",
        kind === "gif" ? "png" : "mjpeg",
        "-i",
        "pipe:0",
        ...options,
      ],
      { stdio: ["pipe", "inherit", "inherit"], windowsHide: true },
    );
    let fatal: unknown;
    proc.stdin.on("error", (e) => {
      fatal = e;
    });
    proc.on("error", (e) => {
      fatal = e;
    });
    const completion = new Promise<number | null>((done) => proc.on("close", done));
    let encoded: Buffer<ArrayBufferLike> = Buffer.alloc(0);
    try {
      for (let i = 0; i < count; i++) {
        if (fatal) throw fatal;
        const t = i / rate;
        // Draw at the exact storyboard timestamp. Identical static frames reuse their encoded bytes.
        if (kind === "gif" && t > 2.6 && encoded.length) {
          /* End hold. */
        } else encoded = await draw(kind, t);
        if (!proc.stdin.write(encoded)) await once(proc.stdin, "drain");
        if (i % (rate * 15) === 0) console.log(`${kind} · ${i}/${count} frames`);
      }
    } finally {
      proc.stdin.end();
    }
    assert.equal(await completion, 0, `Encoder error. Install ffmpeg or run setup. ${fatal ?? ""}`);
  }
  if (action === "images" || action === "preview") {
    for (const [i, [file]] of captions.entries()) writeFileSync(out + "/" + file, await draw("gallery", i));
    writeFileSync(out + "/thumbnail.png", await draw("static", 0));
    writeFileSync(out + "/video-thumbnail.png", await draw("cover", 0));
    if (action === "images") {
      await encode("gif", gif.fps, gif.seconds * gif.fps, [
        "-filter_complex",
        "[0:v]split[a][b];[a]palettegen=max_colors=192:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle",
        "-loop",
        "0",
        work + "/thumbnail.gif",
      ]);
      copyFileSync(work + "/thumbnail.gif", out + "/thumbnail.gif");
    }
    for (let i = 0; i < storyboard.cues.length; i++) {
      const cue = storyboard.cues[i];
      writeFileSync(
        `${work}/scene-${String(i).padStart(2, "0")}.jpg`,
        await draw("film", (cue.at + cue.until) / 2),
      );
    }
    for (let i = 0; i < 3; i++) {
      const res = spawnSync(
        ffmpeg,
        [
          "-hide_banner",
          "-loglevel",
          "error",
          "-y",
          "-start_number",
          String(i * 9),
          "-i",
          work + "/scene-%02d.jpg",
          "-vf",
          "scale=600:338,tile=3x3:padding=4:margin=4:color=gray",
          "-frames:v",
          "1",
          `${work}/grid-${i}.png`,
        ],
        { windowsHide: true },
      );
      if (res.status !== 0) throw res.error ?? Error(res.stderr.toString());
    }
  } else if (action === "video" || action === "short") {
    const wav = video + "/voiceover.wav";
    const duration = action === "short" ? 5 : seconds;
    const audio = existsSync(wav)
      ? [
          "-i",
          wav,
          "-map",
          "0:v",
          "-map",
          "1:a:0",
          "-af",
          `apad,atrim=end=${duration}`,
          "-c:a",
          "aac",
          "-b:a",
          "192k",
          "-ar",
          "48000",
        ]
      : ["-an"];
    const file = work + "/render.mp4";
    await encode("film", fps, duration * fps, [
      ...audio,
      "-t",
      String(duration),
      "-map_metadata",
      "-1",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "16",
      "-threads",
      "4",
      "-pix_fmt",
      "yuv420p",
      "-color_primaries",
      "bt709",
      "-color_trc",
      "bt709",
      "-colorspace",
      "bt709",
      "-vf",
      "scale=in_range=full:out_range=limited:out_color_matrix=bt709",
      "-movflags",
      "+faststart",
      file,
    ]);
    if (action === "video") copyFileSync(file, video + "/legato-pointer.mp4");
  }
  console.log("Layout diagnostics", await page.evaluate(() => window.director!.warnings()));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.close();
}
