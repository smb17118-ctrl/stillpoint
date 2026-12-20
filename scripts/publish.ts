import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import review from "../results/review.json" with { type: "json" };
import {fields} from "./submission.ts";
import site from "../results/site.json" with {type:"json"};
import conf from "../results/protocol.json" with { type: "json" };
import run from "../results/test_runs.json" with { type: "json" };
import {
  c,
  calibration,
  d,
  data,
  disclosure,
  est,
  f,
  headline,
  kb,
  lag,
  ms,
  name,
  p,
  pct,
  protocol,
  range,
  rate,
  release,
  repo,
  runtime,
  s,
  sel,
  table,
  url,
  video,
} from "./numbers.ts";

export const finalMode = existsSync("submission/images/thumbnail.gif");
const compare = process.argv.includes("--check");
export function put(path: string, body: string) {
  const text = body.trim() + "\n";
  if (compare) {
    if (readFileSync(path, "utf8").replaceAll("\r\n", "\n") !== text)
      throw Error(`Generated text drifted: ${path}. Run npm run docs.`);
  } else writeFileSync(path, text);
}
function fill(doc: string, marker: string, body: string) {
  const path = `docs/${doc}.md`;
  const a = readFileSync(path, "utf8").replaceAll("\r\n", "\n").split(`<!-- ${marker} -->`)[0];
  put(path, a.trimEnd() + `\n\n<!-- ${marker} -->\n\n${body}`);
}
const invite = `[Try the live demo](${url}) · [Read the pre-registration](${protocol}) · [Inspect participant results](results/participants.json)`;
const dev = finalMode
  ? ""
  : `\nDevelopment build. The interactive demo and pre-registered benchmark are available now.\n`;
const links = finalMode
  ? `[Watch the film](${url}director/) · [MP4](${video}) · [Downloads](${release}) · [Extension guide](apps/extension/README.md) · [Benchmark](packages/core/README.md)`
  : "";
const gif = finalMode
  ? "[![Animated comparison of the same pen motion with and without assistance](submission/images/thumbnail.gif)](" +
    url +
    ")"
  : "";
const block = conf.conditions,
  segments = conf.profile;
const speed = `${ms} ms per tick in Chromium on a ${runtime.host}, median of batch means for both networks and up to ${sel.train.capacity} candidates. This excludes rendering. The filter's median lag on clean sweeps is ${lag} ms.`;
export const pilot =
  readdirSync("submission/pilot/data").some((f) => f.endsWith(".json")) && existsSync("work/pilot.md")
    ? readFileSync("work/pilot.md", "utf8").trim()
    : "";
const readme = `# ${name}

On-device AI designed to steady a shaking cursor while keeping the click in your hands.

${invite}

${gif}

${links}${dev}

## A ${c.ui.test}-second guide

1. **Try it.** Move into the fictional refill form. Choose Moderate and aim for **Confirm refill**. Turn assistance on and try again. The dashed orange path is raw motion. The solid blue path previews the correction.
2. **Inspect it.** Watch the halo. A nearby safe control can receive a confident empty-space click. Confirm and Cancel require a direct hit. Turn replay off to try your own motion. No account, install or key is needed for the demo.
3. **Check it.** Open [Evidence](${url}#evidence), compare the baselines, then inspect [the protocol commit ${c.prereg.slice(0, 7)}](${protocol}) and [the locked code](${repo}/commit/${run[0].revision}).

## What was measured

**${headline}** The source participants drew on a tablet. They did not test the software.

The controller missed ${s.methods.Raw.misses.toLocaleString("en-US")} of ${s.methods.Raw.n.toLocaleString("en-US")} ring attempts without help and ${s.methods.full.misses} of the same number with it. Moderate means a deliberately strong ${f(conf.amplitudes.Moderate * conf.gain)} CSS px radial RMS displacement. The smallest target is ${block.at(-1)![1]} px wide. Ordinary success requires both press and release on the intended target. Counting press alone gives ${pct(s.pressOnly.raw.mean)} unassisted misses. These choices help explain the large difference.

${table}

Participant means with ${c.confidence}% bootstrap intervals. Lag is a separate clean-signal measurement. [Study JSON](results/study.json) · [Analysis](docs/EVALUATION.md) · [Validation grid](results/classical.json) · [Run history](results/test_runs.json)

- On the original spirals, without added motion, band power fell by ${rate(s.direct.removed)}. Slow-path deviation was ${est(s.direct.slowRmse)} coordinate units RMS. A reduction need not mean better intent preservation.
- Without added tremor, the simulated throughput ratio was ${rate(s.noHarm)}. The assistance can still distort fast gestures, lag or suppress a deliberate second click.
- Under Severe replay, ${pct(s.conditions.Severe.full.miss.mean)} of attempts still missed. The smallest Moderate improvement across files was ${p(s.leastBenefit.benefit)} points.
- Only ${s.rescue.redirects} of ${s.rescue.attempted.toLocaleString("en-US")} Moderate ring and form attempts were redirected. ${s.rescue.wrong} were wrong. Such a small count cannot establish a ${c.budgets.falseRate}% real-world bound.

${pilot}

## Run locally

Use ${c.example[0]} with npm. A full Git clone is needed to verify chronology. These commands use the checked-in model and results. They do not need Python.

~~~sh
git clone ${repo}.git
cd ${c.slug}
npm ci
npx playwright install chromium
npm run verify
npm start
~~~

Open the local subpath printed by the server. To rebuild the scientific results, install Python ${sel.python.split(".").slice(0, 2).join(".")} as well. The reference environment used Windows and CPU PyTorch. Run the commands in order.

~~~sh
npm run setup
npm run data
npm run train
npm run eval
~~~

The final command writes an independent comparison to work/reproduction/. A fast check with npm run eval-quick replays a validation fixture and recomputes the reported statistics. See [how the protocol works](docs/EVALUATION.md). The training run requires the UCI archive. The shipped demo needs only the initial static assets. For the submission audit, see [media and verification](docs/MEDIA.md) and the [pre-submission review](docs/REVIEW.md).

## How it works

A causal temporal network uses recent pointer increments to estimate a displacement. A shared scoring network ranks nearby controls and includes a “none” outcome. Handwritten rules protect direct hits, limit slip and block risky destinations. All computation uses typed arrays in the browser. The serialized weights occupy ${kb} kB. ${speed}

## Use and inspect

- Try the [private timed comparison](${url}#measure) with or without replay. Its JSON export contains only the schema version, replay, timing, order and counts. A separate [optional pilot protocol](submission/pilot/README.md) explains consent and paired collection.
- The [Chrome extension](apps/extension/README.md) offers hints and conservative click help on tabs you enable. It leaves the native pointer in place. [Try a near miss beside Details](${url}#try-extension) after installation. Avoid sensitive actions. The demo and the popup each have their own optional local calibration.
- [Open an offline HTML file](${url}legato-pointer-offline.html) or [open the separate install page](${url}install/#offline) to cache the app. The main page never registers a worker. A host site can still observe its own clicks.
- [Build and audit the film](docs/MEDIA.md). It uses a deliberately staged reach. The timed-test image has automated input. Neither is human evidence.

The [recorded local Lighthouse run](results/site.json) used the default mobile simulation on a gzip-served build. Performance scored ${site.performance}, accessibility ${site.accessibility} and the initial script was ${f(site.jsGzipBytes/1000)} kB gzipped. Browser tests report ${site.axe[0].later} subsequent requests during the demo. Automated results do not certify accessibility. Run npm run audit to check your own machine.

## Data, limits and authorship

This is an educational assistive software prototype. It is not a medical device, has no clinical validation and does not diagnose or measure disease. Simulation is not lived experience. A small tablet dataset, amplified replay, synthetic clicks and a simplified controller limit generalization. Next is participatory testing with people who have tremor. No personal motion is uploaded by the demo. The static host receives the initial request.

[UCI motion recordings](https://archive.ics.uci.edu/dataset/${c.data.uci}) are adapted under [${c.data.license}](https://creativecommons.org/licenses/by/4.0/). See [credit and both requested citations](THIRD_PARTY_NOTICES.md), [data audit](docs/DATA.md), [model card](docs/MODEL_CARD.md), [safeguards](docs/RESPONSIBLE_AI.md), [prior work](docs/REFERENCES.md) and [MIT code license](LICENSE).

${disclosure} [Contribution checklist](docs/AI_DISCLOSURE.md) · [Development log](docs/DEVLOG.md)
`;
put("README.md", readme.replace(/\n{3,}/g, "\n\n"));
put("submission/devpost.md",fields(pilot));

fill(
  "DATA",
  "audit",
  `## Machine-generated audit

| Observation | Value |
|---|---|
| Raw files / rows | ${data.files} / ${data.rows.toLocaleString("en-US")} |
| Static / dynamic / last-task files | ${data.task0Files} / ${data.task1Files} / ${data.task2Files} |
| Cross-file repeated rows | ${data.acrossFileRepeatRows.toLocaleString("en-US")} |
| Repeated task copies excluded | ${data.excludedSharedTasks} |
| Ambiguous last tasks excluded for pressure | ${data.excludedAmbiguousTask2} |
| Files with possible hover segments | ${data.hoverFiles} |
| Usable files / spiral seconds | ${data.retained} / ${data.seconds} |
| PD train / validation / test | ${data.split.train.PD} / ${data.split.validation.PD} / ${data.split.test.PD} |
| Control train / validation / test | ${data.split.train.control} / ${data.split.validation.control} / ${data.split.test.control} |
| Coordinate minima and maxima | (${data.xyMin.join(", ")}) to (${data.xyMax.join(", ")}) |
| Assumed mm per unit | ${data.assumedMmPerUnit} |
| Most common intervals | ${data.intervalModes
    .slice(0, 2)
    .map((a) => `${a[0]} ms (about ${f(1000 / a[0], 0)} Hz)`)
    .join(" and ")} |
| Interval extremes | ${data.intervalMsQuantiles.min} to ${data.intervalMsQuantiles.max} ms |
| Large gaps / nonpositive steps | ${data.gapsOver50ms} / ${data.nonPositiveIntervals} |
| Segment breaks | ${data.breaks} |
| Resampled rate / analysis band | ${data.rateHz} Hz / ${data.bandHz.join("–")} Hz |
| Trim per edge / retained minimum | ${data.trimSamples} samples / ${3} s |
| Spectral spacing | ${data.spectrumSpacingHz} Hz |

Interval and coordinate statistics follow task exclusions and precede continuity cuts. Files without a usable spiral are ${Object.keys(data.excludedFiles).join(", ")}. The split seed is recorded in [the split](../ml/split.json). Training, validation and testing use no overlapping files.

Replay uses a pointer gain of ${conf.gain} CSS px per assumed mm. ${Object.entries(conf.amplitudes)
    .map(([k, v]) => `${k} = ${v} mm (${f(v * conf.gain)} px)`)
    .join(
      ", ",
    )} radial RMS per segment. The demo chooses the first sufficiently long static segment in committed test order, rotates it and reflects it at the ends. No displayed demo click is a benchmark trial.`,
);

fill(
  "MODEL_CARD",
  "results",
  `## Locked model and audit

| Property | Value |
|---|---|
| Primary method / deployed method | ${s.primary} / ${s.product} |
| Filter configuration | ${sel.motion.name}, ${sel.motion.config.slice(0, 3).join(" → ")} → scalar |
| Filter parameters / ticks of explicit lookback | ${sel.motion.parameters} / ${sel.motion.delay ?? 0} |
| Intent configuration | ${sel.intent.name}, ${sel.train.featureCount} → ${sel.intent.config.slice(0, 2).join(" → ")} → scalar |
| Intent parameters / maximum candidates | ${sel.intent.parameters} / ${sel.train.capacity} |
| Candidates fitted, filter / intent | ${sel.stabilizers.length} / ${sel.intents.length} |
| Training episodes / seed | ${sel.train.count} / ${sel.seed} |
| Maximum absolute parity error, filter / intent | ${sel.errors.motion.toExponential(3)} / ${sel.errors.intent.toExponential(3)} |
| Total parameters / binary float bytes / serialized JSON bytes | ${sel.parameters} / ${sel.floatBytes} / ${sel.bytes} |
| Default rescue radius / slip cap / repeat window | ${sel.cfg.radius} px / ${sel.cfg.slip} px / ${sel.cfg.repeatMs} ms |
| Validation confidence threshold / accepted / wrong | ${sel.cfg.threshold} / ${sel.validation.selected.rescues} / ${sel.validation.selected.wrong} |
| Python / PyTorch / CPU threads | ${sel.python} / ${sel.torch} / ${sel.threads} |
| Weight SHA-256 | ${sel.sha256} |

${speed} Browser version ${runtime.chromium}. After ${runtime.warmup} warmup ticks, ${runtime.batches} batches of ${runtime.reps} ticks gave a ${f(runtime.p95Ms, 3)} ms upper 95th percentile of batch means. This is a specific machine measurement. [Timing samples](../results/runtime.json) and [study outcomes](EVALUATION.md).`,
);

fill(
  "EVALUATION",
  "results",
  `## Locked study

${headline}

In the separate unaided calibration with no added tremor, ${calibration.summary.n} attempts gave R² ${f(calibration.fit.r2, 4)} and ${f(calibration.summary.tp, 3)} bit/s. This checks aggregate plausibility only. The input clock was ${conf.rate} Hz. Ring sizes (diameter × width in CSS px) were ${conf.conditions.map((x) => x.join(" × ")).join(", ")}. The controller used ${segments.feedback} ticks of visual delay, ${segments.acquire} consecutive ticks of verification, nominal ${segments.reaction} ticks of reaction delay and ${segments.press} ticks of pressing. This amplified, narrowband challenge is particularly favorable to a model trained on that same mixing process.

${table}

Each cell reports its participant mean and paired-source percentile interval where applicable. Filter lag is in milliseconds on clean sweeps. The paired reduction in misses for the learned filter alone, computed as classical minus learned, was ${p(s.comparison.mean)} points (${range(s.comparison)}). The alternate full system used ${s.classic} and missed ${rate(s.methods.alternateFull.miss)}.

| Setting | Unassisted misses | Full misses | Difference in points |
|---|---:|---:|---:|
${["Off", "Mild", "Moderate", "Severe"]
  .map((level) => {
    const e =
      level === "Moderate"
        ? { raw: s.methods.Raw, full: s.methods.full, difference: d }
        : s.conditions[level];
    return `| ${level} | ${rate(e.raw.miss)} | ${rate(e.full.miss)} | ${p(e.difference.mean)} (${range(e.difference)}) |`;
  })
  .join("\n")}
| Moderate, form | ${rate(s.forms.raw.miss)} | ${rate(s.forms.full.miss)} | ${p(s.forms.difference.mean)} (${range(s.forms.difference)}) |

No-tremor throughput was ${est(s.conditions.Off.raw.tp)} unassisted and ${est(s.conditions.Off.full.tp)} assisted. The ratio of means was ${rate(s.noHarm)} against a ${c.budgets.noHarm}% target. The simulated hand reacts to delayed visual feedback and can approach more rapidly. The guard also changes which endpoint is scored. Do not infer human performance.

At Moderate, unassisted versus full mean re-entries were ${est(s.methods.Raw.reentries)} versus ${est(s.methods.full.reentries)}. Path efficiency was ${rate(s.methods.Raw.efficiency)} versus ${rate(s.methods.full.efficiency)}. Timeouts were ${rate(s.methods.Raw.timeout)} versus ${rate(s.methods.full.timeout)}. Mean seconds saved were ${est(s.gaps.full.mt, 3)}. The throughput gain was ${est(s.gaps.full.tp)} bit/s.

**Rescue.** At Moderate across ring and form, ${s.rescue.redirects} of ${s.rescue.attempted} attempts were rescued (${pct(s.rescue.rate, 2)}). ${s.rescue.wrong} were wrong (${s.rescue.falseRate === null ? "undefined" : pct(s.rescue.falseRate)} conditionally and ${pct(s.rescue.falseAll, 3)} of all attempts). The observed fraction cannot establish the true false redirect rate. Validation used both layouts and every severity with the support floor retained.

**Real drawings.** Analysis of ${s.direct.windows} overlapping windows gave a participant-average band reduction of ${rate(s.direct.removed)} and low-band deviation ${est(s.direct.slowRmse)} logged units RMS. In the separate mixture task, band removal was ${rate(s.mixed.removed)} and same-time RMS error was ${est(s.mixed.rmse)} px against known voluntary positions. That error includes lag.

**Failures.** ${s.highestMiss.id} had the highest full-system ring error at ${pct(s.highestMiss.full)}, compared with ${pct(s.highestMiss.raw)} unaided. ${s.leastBenefit.id} had the smallest improvement (${p(s.leastBenefit.benefit)} points). The smallest ring targets gave ${rate(s.methods.full.cells.at(-1)!)}, versus ${rate(s.methods.full.cells[0])} on the largest. Drags and deliberate rapid re-clicks have no outcome model here.

**Sensitivity.** Counting press alone gave ${rate(s.pressOnly.raw)} raw misses and ${rate(s.pressOnly.stable)} learned-only misses. The exploratory control-file stratum (${s.controlCount} IDs) gave ${rate(s.controls.raw)} versus ${rate(s.controls.full)} after normalization to the same preset. This is not a natural physiological severity comparison.

| One perturbation at a time | Raw | Full | Paired improvement in points |
|---|---:|---:|---:|
${s.sensitivity.map((v) => `| ${v.label} | ${rate(v.raw)} | ${rate(v.full)} | ${p(v.difference.mean)} (${range(v.difference)}) |`).join("\n")}

Source files are the independent units. All intervals use ${s.resamples.toLocaleString("en-US")} draws and seed ${s.bootstrapSeed}. See [the complete study](../results/study.json) for the remaining paired contrasts. [Protocol commit](${protocol}) · [Locked code](${repo}/commit/${run[0].revision}) · [Participant rows](../results/participants.json)`,
);

const rounds = review.rounds.map((round, i) => {
  const { deployment, startUTC, endUTC, notes, scores, rationale, action } = round;
  if (notes.length !== review.checkpoints.length || rationale.length !== review.criteria.length ||
    scores.length !== rationale.length || scores.some(v => !Number.isInteger(v) || v < 1 || v > review.scale))
    throw Error("Incomplete editorial review");
  return `### Reading ${i + 1}

[Public site revision ${deployment.slice(0,7)}](${repo}/commit/${deployment}) · ${review.dateUTC} · approximately ${startUTC}–${endUTC} UTC

${notes.map((line, j) => `- **${review.checkpoints[j]}** — ${line}`).join("\n")}

| Criterion | Self-score out of ${review.scale} | Reason |
|---|---:|---|
${review.criteria.map((name, j) => `| ${name} | ${scores[j]} | ${rationale[j]} |`).join("\n")}

${action}`;
});
fill("REVIEW", "rubric", rounds.join("\n\n"));
