import { limit, pt } from "../../../packages/core/math.ts";
import protocol from "../../../results/protocol.json" with { type: "json" };
import site from "../../../results/site.json" with { type: "json" };
import plan from "../../../results/storyboard.json" with { type: "json" };
import {
  assisted,
  c,
  d,
  kb,
  lag,
  ms,
  n,
  name,
  p,
  pct,
  prereg,
  range,
  raw,
  runtime,
  s,
  sel,
} from "../../../scripts/numbers.ts";
import { cursor } from "../draw.ts";
import {
  accent,
  arrow,
  attemptAt,
  badge,
  base,
  box,
  brand,
  type C,
  card,
  check,
  cross,
  dot,
  ease,
  eyebrow,
  frequency,
  header,
  image,
  ink,
  label,
  mark,
  muted,
  navy,
  pale,
  plotLine,
  refill,
  rule,
  sand,
  trailKey,
  warm,
} from "./art.ts";
import { archetype, chart, compare, network, realPage } from "./gallery.ts";
import { sample } from "./motion.ts";

const w = c.media.width,
  h = c.media.height;
function chapter(g: C, title: string, kicker: string) {
  header(g, title, kicker, w);
}
function strip(g: C, t: number) {
  const cue = plan.cues.find((e) => t >= e.at && t < e.until) ?? plan.cues.at(-1)!;
  box(g, 0, 892, w, h - 892, 0, navy);
  if (cue.lines.length === 2) {
    for (let i = 0; i < 2; i++)
      label(g, cue.lines[i], w / 2, 950 + 61 * i, 46, "white", 630, w - 140, "center", -0.55);
  } else label(g, cue.lines[0], w / 2, 978, 50, "white", 620, w - 140, "center", -0.6);
  rule(g, 0, h - 4, w, h - 4, "#274775", 8);
  rule(g, 0, h - 4, (w * t) / c.media.seconds, h - 4, "#79b8ff", 8);
}
function episode(g: C, t: number, on: boolean) {
  const hit = attemptAt(t, on);
  const finished = hit.count > 0;
  refill(g, 74, 61, 1080, t, on);
  const x = 1220;
  if (on) brand(g, x, 105, 57);
  else eyebrow(g, "Scripted replay", x, 105);
  label(g, "Aim for", x, 222, 66, ink, 650, 600, "left", -1.5);
  label(g, "Confirm refill.", x - 2, 314, 79, ink, 750, 646, "left", -2.6);
  const progress = sample.attempts.map((a) => {
    const outcome = a[on ? "assisted" : "raw"];
    return outcome.selected === "empty"
      ? "Miss"
      : outcome.selected === "cancel"
        ? "Cancel"
        : outcome.rescued
          ? "Rescued"
          : "Direct hit";
  });
  trailKey(g, x + 3, 434, on, 39);
  if (!finished) label(g, "Moving toward the button…", x, 552, 37, muted, 500, 620);
  for (const [j, word] of progress.entries()) {
    if (hit.count <= j) continue;
    const y = 530 + j * 83;
    if (on) dot(g, x + 29, y, 28, pale);
    else dot(g, x + 29, y, 28, sand);
    if (on) check(g, x + 29, y, 12);
    else cross(g, x + 29, y, 10);
    label(g, word, x + 81, y - 2, 44, on ? accent : warm, 680, 460);
  }
  label(g, "Scaled UCI pen recording", x, 783, 31, muted, 550);
  label(g, `Severe replay  ·  ${c.data.license}`, x, 828, 28, muted, 500);
}
function population(g: C, t: number) {
  chapter(g, "Who might use this?", "People who find small targets hard to click");
  label(g, "Two estimates of essential tremor prevalence, all ages", 80, 278, 41, ink, 600, 1710);
  for (const [i, item] of [c.tremor.song, c.tremor.louis].entries()) {
    const x = 78 + i * 893;
    card(g, x, 352, 864, 352);
    label(g, `${item.toFixed(2)}%`, x + 52, 487, 134, i === 0 ? navy : accent, 740, 726, "left", -3);
    label(g, i === 0 ? "Song and colleagues" : "Louis & McCreary", x + 55, 614, 40, muted, 550, 762);
    box(
      g,
      x + 54,
      665,
      ((740 * item) / c.tremor.louis) * ease((t - 10 - i * 0.18) / 1.15),
      9,
      4,
      i === 0 ? "#6487b0" : accent,
    );
  }
  label(
    g,
    `Different methods, different estimates · ${c.tremor.year} · Neither study measures demand for cursor assistance.`,
    82,
    800,
    32,
    muted,
    510,
    1730,
  );
}
function targetSize(g: C, t: number) {
  chapter(g, "Small controls need room.", "Web accessibility");
  const target = c.accessibility.target;
  card(g, 78, 263, 740, 551);
  const dim = 314;
  const x = 287,
    y = 381;
  box(g, x, y, dim, dim, 16, pale, accent, 4);
  box(g, x + 19, y + 19, dim - 38, dim - 38, 12, "#cee3ff");
  label(g, `${target} CSS px`, x + dim / 2, y - 50, 37, accent, 650, 380, "center");
  g.save();
  g.translate(x - 62, y + dim / 2);
  g.rotate(-Math.PI / 2);
  label(g, `${target} CSS px`, 0, 0, 37, accent, 650, 385, "center");
  g.restore();
  rule(g, x - 10, y - 9, x - 10, y + dim + 9, "#78a7d9", 2, [6, 9]);
  rule(g, x - 10, y - 9, x + dim + 9, y - 9, "#78a7d9", 2, [6, 9]);
  check(g, x + dim / 2, y + dim / 2, 44);
  const dt = ease((t - 16) / 2);
  cursor(g, pt(665 - 123 * dt, 707 - 83 * dt), ink, 3.8);
  label(g, `${target} × ${target}`, 942, 390, 132, ink, 750, 880, "left", -4);
  label(g, "CSS pixels", 945, 528, 64, accent, 680);
  label(g, `WCAG ${c.accessibility.wcag}  ·  ${c.accessibility.sc}`, 947, 651, 43, muted, 600);
  label(g, "Minimum target size, with exceptions", 947, 720, 38, muted, 500, 850);
}
function corrected(g: C, t: number) {
  if (t < 28) {
    episode(g, Math.min(2.8, (t - 22) / 1.85), true);
    return;
  }
  if (t < 34) {
    chapter(g, "The halo previews intent.", "Cursor assistance on");
    const local = (t - 28) / 6;
    const at = 1.17 + local * 1.25;
    const width = 1220;
    box(g, 75, 260, width, 566, 30, "#e7f0fd");
    g.save();
    g.beginPath();
    g.roundRect(75, 260, width, 566, 30);
    g.clip();
    refill(g, 76, 260 - 141 * (width / 424), width, at, true, true);
    g.restore();
    label(g, "Blue path", 1360, 368, 48, accent, 700, 460);
    label(g, "Corrected motion", 1360, 438, 35, muted, 500, 467);
    label(g, "Outline", 1360, 592, 48, accent, 700, 460);
    label(g, "Likely target", 1360, 658, 35, muted, 500);
    return;
  }
  const sec = Math.max(0, (t - 35.15) * 1.02);
  chapter(g, "Same input, side by side.", "Scripted illustration");
  for (const [j, on] of [false, true].entries()) compare(g, 75 + j * 898, 237, 871, 554, sec, on);
  label(
    g,
    "The assisted path stops at the first successful click. Click frames pause briefly for clarity.",
    78,
    844,
    31,
    muted,
    500,
    1754,
  );
}
function tech(g: C, t: number) {
  if (t < 50) {
    chapter(g, "The correction stays local.", "How it works");
    for (let i = 0; i < 3; i++) {
      archetype(g, i, 78 + 610 * i, 268, 544, 510, t - 45);
      if (i < 2) arrow(g, 641 + i * 610, 514, 30);
    }
    label(g, "The diagram shows the data flow. Both networks run in the browser.", 82, 836, 31, muted, 500);
  } else if (t < 55) {
    chapter(g, "Small enough for a browser.", "On-device computation");
    card(g, 75, 264, 748, 536);
    network(g, 200, 361, 501, 301, t - 50);
    label(
      g,
      `${sel.parameters.toLocaleString("en-US")} learned parameters`,
      449,
      719,
      34,
      muted,
      550,
      690,
      "center",
    );
    const stats = [
      [`${kb} kB`, "Exported JSON weights"],
      [`${ms} ms`, "Both models per tick"],
      [`${lag} ms`, "Median lag on clean paths"],
    ];
    for (const [i, [big, small]] of stats.entries()) {
      const y = 326 + i * 168;
      label(g, big, 915, y, 76, accent, 710, 410, "left", -2);
      label(g, small, 1358, y, 37, ink, 580, 481);
      if (i < 2) rule(g, 917, y + 84, 1829, y + 84);
    }
    label(
      g,
      `Chromium · ${runtime.host.split(" ").at(-1)} · Median batch average, excluding drawing`,
      916,
      780,
      28,
      muted,
      520,
      910,
    );
  } else if (t < 61) {
    chapter(g, "Compare motion by frequency.", "Signal view · Scripted replay");
    frequency(g, 75, 235, 1769, 552, ease((t - 55) / 2.4));
    label(
      g,
      "Power is relative to the shared peak. The shaded band can also include voluntary motion.",
      77,
      841,
      32,
      muted,
      500,
      1760,
    );
  } else if (t < 66) {
    chapter(g, "Which control is most likely?", "Intent model");
    card(g, 76, 268, 1025, 528);
    const n = ease((t - 61) / 3.2);
    const path = sample.output.slice(0, Math.max(2, Math.floor(115 * n)));
    const x = (v: number) => 57 + v * 2.5,
      y = (v: number) => 154 + (v - 85) * 1.88;
    if (n > 0.9) box(g, 663, 438, 348, 178, 32, pale, "#1774c3", 5);
    box(g, 689, 464, 296, 126, 22, accent);
    label(g, "Details", 837, 525, 44, "white", 680, 245, "center");
    plotLine(
      g,
      path.map((p) => pt(x(p.x), y(p.y) + 102)),
      false,
      7,
    );
    const q = path.at(-1)!;
    cursor(g, pt(x(q.x), y(q.y) + 102), navy, 2.3);
    label(g, "Schematic illustration", 130, 740, 28, muted, 500);
    for (const [i, text] of [
      "Distance and direction",
      "Closing speed",
      "Target size",
      "Or no target",
    ].entries()) {
      dot(g, 1219, 341 + i * 123, 9, i === 3 ? "#6183ab" : accent);
      label(g, text, 1250, 338 + i * 123, 42, i === 3 ? muted : ink, 620, 580);
    }
  } else {
    chapter(g, "Assist. Never override.", "Rules after prediction");
    for (const [i, text] of ["Details", "Confirm", "Delete"].entries()) {
      const x = 75 + i * 598;
      card(g, x, 262, 567, 502);
      const a = x + 112,
        y = 410;
      if (i === 0) box(g, a - 16, y - 16, 368, 137, 26, pale, accent, 4);
      box(g, a, y, 336, 105, 18, i === 0 ? accent : "#f1f5fa", i === 0 ? accent : "#adbed2", 3);
      label(g, text, a + 168, y + 51, 43, i === 0 ? "white" : ink, 650, 285, "center");
      cursor(g, pt(a - 10, y + 58), navy, 1.85);
      label(
        g,
        i === 0 ? "May rescue" : "Direct hit only",
        x + 284,
        633,
        42,
        i === 0 ? accent : ink,
        650,
        510,
        "center",
      );
      label(
        g,
        i === 0 ? "If close and confident" : "No redirection",
        x + 284,
        695,
        33,
        muted,
        500,
        490,
        "center",
      );
    }
    label(
      g,
      "The guard can suppress rapid repeats. Labels can mislead. Avoid high-stakes workflows.",
      78,
      836,
      32,
      muted,
      500,
      1766,
    );
  }
}
function evidence(g: C, t: number) {
  if (t < 76) {
    chapter(g, "Recorded motion. Simulated clicks.", "Pre-registered experiment");
    card(g, 77, 260, 823, 526);
    eyebrow(g, "Held-out participants", 126, 332);
    const lit = Math.ceil(n * ease((t - 70) / 1.5));
    for (let j = 0; j < n; j++) {
      const x = 145 + (j % 5) * 144,
        y = 445 + Math.floor(j / 5) * 99;
      box(g, x - 13, y - 27, 119, 61, 10, j < lit ? "#e9f3ff" : "#eef2f7");
      g.save();
      g.translate(x + 26, y - 28);
      g.strokeStyle = accent;
      g.lineWidth = 3.3;
      g.stroke(new Path2D("M0 5 H28 L42 19 V50 H0 Z M28 5 V19 H42 M9 28 H32 M9 37 H25"));
      g.restore();
    }
    label(g, "Each symbol represents a file", 128, 729, 29, muted, 500, 740);
    label(g, `${n} files`, 1004, 340, 94, accent, 720);
    label(g, "Pen movement added to a", 1006, 477, 47, ink, 580);
    label(g, "simulated pointing task.", 1006, 543, 47, ink, 580);
    label(g, "Nobody in the dataset tested", 1006, 670, 37, muted, 500);
    label(g, "this software.", 1006, 719, 37, muted, 500);
  } else if (t < 82) {
    chapter(g, "Missed clicks in simulation", "Moderate replay · Ring task");
    label(
      g,
      `${(protocol.amplitudes.Moderate * protocol.gain).toFixed(1)} px RMS added motion  ·  An ordinary click needs both press and release on target`,
      80,
      234,
      31,
      muted,
      540,
      1744,
    );
    for (const [i, v] of [raw, assisted].entries()) {
      const x = 77 + i * 894;
      box(g, x, 268, 862, 337, 30, i ? navy : "#e3ecfa");
      label(g, i ? "Full assistance" : "No assistance", x + 50, 346, 40, i ? "#cbdffd" : muted, 580);
      label(g, pct(v.mean), x + 43, 490, 143, i ? "white" : ink, 730, 750, "left", -4);
    }
    label(g, `${p(d.mean)} percentage points fewer misses`, 78, 715, 61, ink, 700, 1700, "left", -1.9);
    label(
      g,
      `${c.confidence}% paired bootstrap interval  ·  ${range(d)} points  ·  ${n} participant files`,
      81,
      807,
      40,
      muted,
      520,
      1744,
    );
  } else if (t < 89) {
    chapter(g, "How the filters compare.", "Moderate ring simulation");
    chart(g, 77, 235, 1766, 558, ease((t - 82) / 1.35));
    label(
      g,
      `${c.confidence}% participant bootstrap intervals  ·  Classical filters tuned under a ${c.budgets.lag} ms lag cap`,
      82,
      841,
      32,
      muted,
      500,
      1746,
    );
  } else {
    chapter(g, "Check the result yourself.", "Reproducibility");
    box(g, 76, 262, 1768, 301, 26, navy);
    label(g, "From a full clone after setup", 128, 324, 33, "#c2daf8", 550);
    label(g, "npm run data && npm run train && npm run eval", 130, 445, 63, "white", 630, 1660, "left", 0.05);
    card(g, 76, 616, 853, 189);
    card(g, 954, 616, 890, 189);
    label(g, prereg.slice(0, 7), 117, 709, 55, accent, 700);
    label(g, "Protocol before scoring", 397, 710, 37, ink, 600, 485);
    label(g, String(site.axe[0].later), 1007, 708, 81, accent, 720);
    label(g, "Demo requests after load", 1101, 690, 39, ink, 600, 687);
    label(g, "Observed in browser tests", 1103, 749, 30, muted, 500, 670);
  }
}
function tools(g: C, t: number) {
  if (t < 101) {
    chapter(g, "Try it on one tab.", "Chrome helper · Project site and popup");
    realPage(g, 191, 230, 1538, 606);
  } else if (t < 107) {
    chapter(g, "Set your own preferences.", "Optional calibration");
    image(g, "calibration", 71, 233, 770, 606);
    label(g, `${c.ui.calibration} seconds`, 932, 332, 86, accent, 720, 887, "left", -2);
    for (const [i, text] of [
      "Hold on the dot.",
      "Click the highlighted targets.",
      "Choose whether to save.",
    ].entries()) {
      check(g, 960, 475 + 83 * i, 16);
      label(g, text, 1008, 473 + 83 * i, 41, ink, 570, 820);
    }
    label(g, "Settings only. No health score.", 936, 762, 37, muted, 500);
  } else {
    chapter(g, "Try the pointing test.", "A private comparison");
    image(g, "pointing", 78, 226, 765, 566);
    image(g, "test-card", 879, 224, 963, 568);
    badge(g, "Automated example  ·  No human results", 489, 806, 942, sand, warm, 29, 55);
  }
}
function close(g: C, t: number) {
  if (t < 124) {
    chapter(g, "What we still don’t know.", "Limits");
    const cards = [
      ["A tablet is different.", "Pen traces cannot cover every", "mouse, trackpad or movement."],
      ["Clicks can be wrong.", `Just ${s.rescue.redirects} Moderate rescues`, "leave safety uncertain."],
      ["Simulation has limits.", "A controller cannot report", "comfort, fatigue or trust."],
    ];
    for (const [i, [a, b, d]] of cards.entries()) {
      const x = 76 + i * 598;
      card(g, x, 272, 567, 466);
      if (i === 0) {
        box(g, x + 46, 345, 157, 105, 11, pale, accent, 4);
        rule(g, x + 118, 418, x + 228, 315, accent, 12);
      } else if (i === 1) {
        dot(g, x + 103, 390, 54, sand);
        cross(g, x + 103, 390, 22, warm);
        cursor(g, pt(x + 148, 412), navy, 1.9);
      } else network(g, x + 57, 324, 182, 136, 0);
      label(g, a, x + 38, 534, 40, ink, 670, 495, "left", -1);
      label(g, b, x + 38, 620, 32, muted, 480, 495);
      label(g, d, x + 38, 666, 32, muted, 480, 495);
    }
    label(
      g,
      "Educational assistive prototype  ·  No diagnosis or clinical validation",
      78,
      820,
      37,
      accent,
      620,
      1725,
    );
  } else if (t < 129) {
    chapter(g, "Next, test with people.", "Before real deployment");
    for (const [j, [q, a]] of [
      ["Comfort", "Does it feel easier to aim?"],
      ["Control", "Can a person undo or stop it?"],
      ["Safety", "When does it infer the wrong target?"],
    ].entries()) {
      const y = 331 + j * 181;
      rule(g, 80, y + 87, 1840, y + 87);
      label(g, q, 83, y, 49, accent, 650, 440);
      label(g, a, 582, y, 51, ink, 600, 1258, "left", -1);
    }
  } else {
    base(g, navy);
    mark(g, 111, 90, 105);
    label(g, name, 248, 138, 77, "white", 700, 1400, "left", -2.2);
    label(g, "Steady the cursor. Keep control.", 105, 317, 96, "white", 720, 1720, "left", -3);
    label(g, c.url.replace("https://", ""), 109, 510, 66, "#91caff", 650, 1703);
    label(g, c.repo.replace("https://", ""), 110, 635, 53, "white", 550, 1700);
    label(g, `Built in ${c.month} for ${c.event}`, 111, 804, 38, "#c9ddfb", 500, 1600);
  }
}
export function film(g: C, time: number) {
  const t = limit(time, 0, c.media.seconds - 0.001);
  base(g);
  if (t < 10) episode(g, t, false);
  else if (t < 16) population(g, t);
  else if (t < 22) targetSize(g, t);
  else if (t < 45) corrected(g, t);
  else if (t < 70) tech(g, t);
  else if (t < 95) evidence(g, t);
  else if (t < 115) tools(g, t);
  else close(g, t);
  strip(g, t);
}
