import { strict as assert } from "node:assert";
import { sample, script } from "../apps/web/director/motion.ts";
import {
  assisted,
  c,
  d,
  disclosure,
  ms,
  n,
  name,
  p,
  pct,
  protocol,
  range,
  raw,
  repo,
  url,
} from "./numbers.ts";

export const segments: [number, string, string?][] = [
  [0, "This mouse cursor replays tremor-band motion", "from a real pen recording."],
  [4, "The aim is “Confirm refill.”", "Watch the two misses."],
  [8, "The next click lands on Cancel."],
  [10, "Essential tremor estimates vary", "between studies."],
  [
    16,
    `WCAG calls for a ${c.accessibility.target} by ${c.accessibility.target} CSS pixel target,`,
    "with exceptions.",
  ],
  [22, `Turn on ${name}.`, "Same recording. Same task."],
  [28, "The solid blue path follows the correction.", "The halo shows a likely target."],
  [34, "Confirm still requires a direct hit.", "This click lands inside."],
  [39, "The same scripted movement drives both sides.", "This is a replay."],
  [45, "A small neural network estimates", "the shake in recent movement."],
  [50, `Both networks took ${ms} milliseconds`, "per tick on the test laptop."],
  [55, "The shaded band loses power.", "Some intentional detail can be lost too."],
  [61, "A second network scores nearby controls.", "It can also suggest none."],
  [66, "Only a click on empty space can be rescued.", "A direct hit keeps its destination."],
  [70, `We simulated pointing with recorded motion`, `from ${n} held-out participants.`],
  [76, `At Moderate, simulated misses fell`, `from ${pct(raw.mean)} to ${pct(assisted.mean)}.`],
  [82, "The learned stabilizer alone beat the best", "classical filter within our lag budget."],
  [89, "The protocol came first. Reproduce the study", "or try the demo without sending motion data."],
  [95, "On a real page, enable the Chrome helper", "for one tab. The native pointer stays put."],
  [101, "An optional calibration suggests settings", "you can save or delete."],
  [107, "Try a minute with and without assistance."],
  [111, "These example scores use automated input."],
  [115, "This is an assistive prototype.", "It is not a medical device."],
  [120, "A simulation cannot capture lived experience."],
  [124, "Next, design and test alongside", "people who have tremor."],
  [129, "Try the demo and inspect the evidence."],
];
export const storyboard = {
  purpose:
    "Scripted illustration, never evidence or a patient trial. All click decisions computed from the same staged reach.",
  source: "results/replay.json",
  ...script,
  attempts: sample.attempts,
  cues: segments.map(([at, a, b], i) => ({
    at,
    until: segments[i + 1]?.[0] ?? c.media.seconds,
    lines: b ? [a, b] : [a],
  })),
};
assert.deepEqual(
  sample.attempts.map((x) => x.raw.selected),
  ["empty", "empty", "cancel"],
);
assert.equal(sample.attempts[0].assisted.selected, "confirm");
assert.equal(sample.attempts[0].assisted.halo, "confirm");
assert(!sample.attempts.some((x) => x.assisted.rescued || x.raw.rescued));
function stamp(t: number) {
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}
export const srt = storyboard.cues
  .map(
    ({ at, until, lines }, i) =>
      `${i + 1}\n00:${stamp(at)},000 --> 00:${stamp(until)},000\n${lines.join("\n")}`,
  )
  .join("\n\n");
export const narration = `# Read-aloud script

The film works silently. Read at a comfortable pace and leave room for the clicks. Start at the times below. Keep silent after the last sentence until the end card finishes.

${storyboard.cues.map(({ at, lines }) => `**${stamp(at)}**  \n${lines.join(" ")}`).join("\n\n")}

## Optional voice track

Save your own recording as \`voiceover.wav\` next to this file. From the repository root run \`npm run video\` after setup. The renderer mixes the local WAV from time zero, pads short audio and trims at the end. Keep the master recording private. Preview the result before uploading. No music is needed.
`;
export const youtube = `# YouTube upload

## Title

${name} | On-device AI for a steadier cursor · ${c.event}

## Description

Try the live demo without installing anything  
${url}

Code, methods and limitations  
${repo}

Pre-registered protocol  
${protocol}

The opening replays a filtered, rotated and amplified pen recording on a fictional form. The clicks and the self-test example are scripted. The Chrome helper is shown on our own live page. It leaves the native pointer in place.

In simulation, on tremor recorded from ${n} held-out participants, the Moderate ring task showed a ${p(d.mean)} percentage point reduction in missed clicks (${c.confidence}% paired bootstrap interval ${range(d)}). Participants drew spirals. They did not test this software. This is an educational assistive prototype with no medical or clinical validation.

${disclosure}

Motion credit — Isenkul and collaborators, Parkinson Disease Spiral Drawings Using Digitized Graphics Tablet. Adapted by resampling, filtering, rotating and scaling.  
https://doi.org/${c.data.doi}  
https://creativecommons.org/licenses/by/4.0/  
Full credits and both requested citations  
${repo}/blob/main/THIRD_PARTY_NOTICES.md

${stamp(c.media.chapters[0])} A missed click  
${stamp(c.media.chapters[1])} Why size matters  
${stamp(c.media.chapters[2])} The same reach with assistance  
${stamp(c.media.chapters[3])} How it works  
${stamp(c.media.chapters[4])} Simulated evidence  
${stamp(c.media.chapters[5])} Extension and private self-test  
${stamp(c.media.chapters[6])} Limits and next steps
`;
export const captions = [
  [
    "01-same-motion.png",
    "A scripted click misses the refill button, then lands inside with the same scaled pen recording and assistance.",
  ],
  [
    "02-spectrum.png",
    "The shaded band loses power on this replay. A deliberate movement can also fall in this band.",
  ],
  [
    "03-evidence.png",
    `In simulation, missed clicks on the Moderate ring task fell by ${p(d.mean)} percentage points (${c.confidence}% paired bootstrap interval ${range(d)}).`,
  ],
  [
    "04-architecture.png",
    "Local estimates guide the cursor and suggest a target. Handwritten rules decide when a click can be helped.",
  ],
  [
    "05-extension.png",
    "The opt-in toolbar helper outlines an expandable section on the actual project page, with its popup shown alongside.",
  ],
  [
    "06-self-test.png",
    "A private timed comparison with automated example input. These are interface illustrations and have no human participant data.",
  ],
];
export const gallery = `# Gallery upload order

Use thumbnail.gif as the project image where animation is supported. Use thumbnail.png as a static fallback. The separate video-thumbnail.png belongs with the film.

${captions.map(([file, caption]) => `- [${file}](${file}) — ${caption}`).join("\n")}

The opening and cursor images use resampled, filtered and scaled UCI motion under [${c.data.license}](https://creativecommons.org/licenses/by/4.0/). See [data credit and requested references](../../THIRD_PARTY_NOTICES.md). All interactions shown are demonstrations.
`;
