import { strict as assert } from "node:assert";

// Read container data rather than trusting filenames, MIME types or a separate tool on CI.
export function png(b: Buffer) {
  assert.equal(b.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(b.toString("ascii", 12, 16), "IHDR");
  assert.equal(b.toString("ascii", b.length - 8, b.length - 4), "IEND");
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}
export function gif(b: Buffer) {
  assert.match(b.toString("ascii", 0, 6), /^GIF8[79]a$/);
  const palette = (packed: number) => (packed & 128 ? 3 * (2 << (packed & 7)) : 0);
  let i = 13 + palette(b[10]),
    frames = 0,
    centiseconds = 0;
  function subblocks() {
    for (;;) {
      assert(i < b.length, "Truncated GIF");
      const n = b[i++];
      if (!n) break;
      i += n;
    }
  }
  while (i < b.length) {
    const block = b[i++];
    if (block === 0x3b) {
      assert.equal(i, b.length);
      return { width: b.readUInt16LE(6), height: b.readUInt16LE(8), frames, centiseconds };
    }
    if (block === 0x21) {
      const label = b[i++];
      if (label === 0xf9) {
        assert.equal(b[i], 4);
        centiseconds += b.readUInt16LE(i + 2);
      }
    } else {
      assert.equal(block, 0x2c, "GIF image descriptor");
      i += 9 + palette(b[i + 8]) + 1;
      frames++;
    }
    subblocks();
  }
  throw Error("Missing GIF trailer");
}
type Box = { type: string; body: number; end: number };
export function movie(b: Buffer) {
  const ascii = (i: number) => b.toString("ascii", i, i + 4);
  const u32 = (i: number) => b.readUInt32BE(i);
  const u64 = (i: number) => Number(b.readBigUInt64BE(i));
  function list(parent: Box) {
    const boxes: Box[] = [];
    let at = parent.body;
    while (at < parent.end) {
      assert(at + 8 <= parent.end, "Invalid MP4 atom header");
      const code = u32(at),
        header = code === 1 ? 16 : 8;
      const len = code === 1 ? u64(at + 8) : code || parent.end - at;
      assert(Number.isSafeInteger(len) && len >= header && at + len <= parent.end, "Invalid MP4 atom size");
      boxes.push({ type: ascii(at + 4), body: at + header, end: at + len });
      at += len;
    }
    return boxes;
  }
  function get(parent: Box, type: string) {
    const box = list(parent).find((v) => v.type === type);
    assert(box, `Missing ${type} inside ${parent.type}`);
    return box;
  }
  const root = { type: "file", body: 0, end: b.length };
  get(root, "ftyp");
  const data = get(root, "mdat");
  const header = get(root, "moov");
  const streams = list(header)
    .filter((a) => a.type === "trak")
    .map((a) => get(a, "mdia"));
  const handler = (stream: Box) => ascii(get(stream, "hdlr").body + 8);
  const tracks = streams.filter((a) => handler(a) === "vide");
  assert.equal(tracks.length, 1);
  const video = tracks[0];
  const tm = get(video, "mdhd").body;
  assert(b[tm] === 0 || b[tm] === 1);
  const scale = u32(tm + (b[tm] ? 20 : 12)),
    duration = b[tm] ? u64(tm + 24) : u32(tm + 16);
  const table = get(get(video, "minf"), "stbl");
  const desc = get(table, "stsd").body;
  assert.equal(u32(desc + 4), 1);
  const sample = desc + 8,
    codec = ascii(sample + 4);
  const width = b.readUInt16BE(sample + 32),
    height = b.readUInt16BE(sample + 34);
  const sz = get(table, "stsz").body,
    frames = u32(sz + 8);
  let bytes = frames * u32(sz + 4);
  if (!bytes) for (let j = 0; j < frames; j++) bytes += u32(sz + 12 + j * 4);
  assert(bytes > 0 && bytes <= data.end - data.body, "Video samples exceed media data");
  const timing = get(table, "stts").body;
  let count = 0,
    ticks = 0;
  for (let i = 0; i < u32(timing + 4); i++) {
    const n = u32(timing + 8 + 8 * i),
      step = u32(timing + 12 + 8 * i);
    assert(step > 0);
    assert.equal(step * frames, duration, "Frame interval must be constant");
    count += n;
    ticks += n * step;
  }
  assert.equal(count, frames);
  assert.equal(ticks, duration);
  const seconds = duration / scale;
  return {
    codec,
    width,
    height,
    frames,
    seconds,
    fps: frames / seconds,
    audio: streams.some((a) => handler(a) === "soun"),
    fastStart: header.body < data.body,
  };
}
