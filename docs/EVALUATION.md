# How to audit the experiment

Read the [pre-registration](PREREGISTRATION.md), [frozen controller](../packages/core/simulator.ts), [analysis](../scripts/study.ts) and [execution log](../results/test_runs.json). The word “participant” refers to a file of pen recordings used as an independent source of motion. These people did not use this application. No pilot data enter this benchmark.

## Reproduction

Use a full clone, Node with native TypeScript stripping, and the Python version in [the model card](MODEL_CARD.md). Run `npm run setup` and then `npm run data && npm run train && npm run eval`. Setup downloads dependencies and the browser. Data downloads the archive and verifies its digest. Training uses CPU PyTorch. Small floating-point differences across processors or libraries may change a close validation ranking. The checked-in weights remove the need to train to run the product.

Independent evaluations write into `work/reproduction` when the archived study exists. The live paper trail is preserved. To compare the saved model directly, skip training after data preparation. The one official test invocation is distinct from reproducing it without any new choices. A new official run requires an explicit bug description. The quick check replays a committed validation excerpt and recomputes the published statistics from archived participant rows. It never rescores held-out paths.

## Mechanics

A simulated hand accelerates toward the target, reduces speed through damping and partially predicts its own movement during a visual delay. Noise grows with the motor command. It cannot see the future of the replay. The controller checks the visible cursor for several consecutive samples, waits through a reaction interval and then presses. A small motor slip can occur before release. The simulated feedback loop responds to the filter's output. Different conditions consequently have different hand paths even under the same noise draws.

A click counts only if it selects the intended target. Ordinary clicks need the same control at press and release. This is deliberately difficult under amplified movement. Timeouts count as misses and remain in latency and throughput. Report press-only scoring as a sensitivity check. A guarded endpoint is the unrescued press, an ordinary endpoint the release. A blocked unsafe action does not get credit. The simulator cannot assess whether a second intentional click would have been suppressed.

The ring places targets at equal angles, visits near-opposites and restarts each reach at the previous centre. This is a discrete, ISO-style task, not a claim of strict compliance. Throughput uses the actual chord, signed axial error and effective width. Count re-entries after a departure and cap distance divided by total path length at one. In the web task, button size and gaps vary, with alternating blocks using the same virtual target geometry as the desktop demo. We do not interpret pooled form throughput.

## Selection and interpretation

The history and grids are in [calibration](../results/calibration.json), [classical settings](../results/classical.json), [early validation](../results/development.json) and [selection](../results/selection.json). All active methods use the same clock and displacement bound. Classical candidates include a fixed exponential filter, speed-adaptive One Euro, steady-state constant-velocity Kalman filter and a band-limited Fourier linear combiner with normalized LMS updates, a local level and a slope. Different tuning grids reflect the number of controls. Selection uses absolute latency as a constraint, then validation misses, then time.

The no-harm ratio compares aggregate throughput across independent simulated motor-noise blocks with no added oscillation. It cannot demonstrate safety in a person. The interval describes variation between seed blocks in that condition. For the primary endpoint, paired bootstrap draws resample whole source files, so a long recording receives no extra vote. No p-value search, clinical interpretation or population extrapolation is appropriate. Secondary intervals are descriptive without multiplicity correction.

## Signal checks

The sweep probe compares output against clean two-axis low-frequency paths over nonnegative shifts. A zero estimate can include phase lead. This is algorithmic lag, not end-to-end device latency. Mixed-path distortion is RMS error against the simulated hand. Mixed power compares band energy of the displayed error with that of raw error after warmup. For the no-simulation check, feed the original resampled coordinate stream without scale normalization to the selected filter. Ignore initial warmup, analyze overlapping Hann windows, subtract each endpoint chord for the band comparison, and compute low-frequency error including DC from the difference spectrum. Integrate both axes, aggregate windows within a file, then average files. A reduction is not proof that only unintended motion disappeared.

<!-- results -->

## Locked study

In simulation, on tremor recorded from 15 held-out participants, missed clicks fell from 73.1% to 1.3% at Moderate, a 71.8 percentage point reduction (95% paired bootstrap interval 68.2–75.4 points).

In the separate unaided calibration with no added tremor, 2160 attempts gave R² 0.9962 and 4.307 bit/s. This checks aggregate plausibility only. The input clock was 60 Hz. Ring sizes (diameter × width in CSS px) were 144 × 48, 240 × 32, 384 × 24, 576 × 18. The controller used 5 ticks of visual delay, 3 consecutive ticks of verification, nominal 6 ticks of reaction delay and 3 ticks of pressing. This amplified, narrowband challenge is particularly favorable to a model trained on that same mixing process.

| Method | Miss rate | Time, s | Throughput, bit/s | Lag, ms |
|---|---:|---:|---:|---:|
| No assistance | 73.1% (69.6–76.6%) | 1.13 (1.11–1.15) | 2.59 (2.51–2.67) | 0 |
| Exponential moving average | 43.1% (39.0–47.0%) | 0.94 (0.93–0.94) | 3.66 (3.57–3.75) | 39 |
| One Euro | 40.5% (36.9–44.0%) | 1.02 (1.01–1.02) | 3.43 (3.34–3.54) | 38 |
| Kalman | 55.3% (51.3–59.0%) | 1.08 (1.08–1.09) | 3.26 (3.15–3.39) | 30 |
| BMFLC | 56.5% (53.4–59.6%) | 0.97 (0.96–0.98) | 3.62 (3.54–3.71) | 39 |
| Learned stabilizer | 2.0% (1.4–2.7%) | 0.97 (0.96–0.97) | 4.59 (4.55–4.63) | 33 |
| Stabilizer + guard | 1.7% (1.1–2.3%) | 0.97 (0.96–0.97) | 4.69 (4.63–4.76) | 33 |
| Stabilizer + rescue | 1.7% (1.2–2.3%) | 0.97 (0.96–0.97) | 4.59 (4.55–4.63) | 33 |
| Full system | 1.3% (0.8–1.9%) | 0.97 (0.96–0.97) | 4.69 (4.63–4.76) | 33 |

Each cell reports its participant mean and paired-source percentile interval where applicable. Filter lag is in milliseconds on clean sweeps. The paired reduction in misses for the learned filter alone, computed as classical minus learned, was 38.5 points (35.0–41.9). The alternate full system used One Euro and missed 25.1% (22.3–27.9%).

| Setting | Unassisted misses | Full misses | Difference in points |
|---|---:|---:|---:|
| Off | 1.1% (0.7–1.4%) | 0.3% (0.1–0.5%) | 0.8 (0.6–1.0) |
| Mild | 40.4% (37.5–43.0%) | 0.6% (0.3–0.9%) | 39.9 (37.1–42.4) |
| Moderate | 73.1% (69.6–76.6%) | 1.3% (0.8–1.9%) | 71.8 (68.2–75.4) |
| Severe | 88.3% (85.2–91.4%) | 4.0% (2.8–5.2%) | 84.4 (81.2–87.5) |
| Moderate, form | 73.1% (68.4–77.5%) | 1.2% (0.6–2.0%) | 71.9 (67.2–76.4) |

No-tremor throughput was 4.36 (4.32–4.39) unassisted and 5.02 (4.97–5.08) assisted. The ratio of means was 115.3% (114.3–116.2%) against a 97% target. The simulated hand reacts to delayed visual feedback and can approach more rapidly. The guard also changes which endpoint is scored. Do not infer human performance.

At Moderate, unassisted versus full mean re-entries were 1.58 (1.37–1.89) versus 0.12 (0.10–0.14). Path efficiency was 57.2% (55.1–59.4%) versus 95.3% (94.8–95.8%). Timeouts were 1.2% (0.4–2.3%) versus 0.1% (0.0–0.3%). Mean seconds saved were 0.163 (0.143–0.187). The throughput gain was 2.10 (2.02–2.18) bit/s.

**Rescue.** At Moderate across ring and form, 8 of 3240 attempts were rescued (0.25%). 0 were wrong (0.0% conditionally and 0.000% of all attempts). The observed fraction cannot establish the true false redirect rate. Validation used both layouts and every severity with the support floor retained.

**Real drawings.** Analysis of 394 overlapping windows gave a participant-average band reduction of 71.5% (66.3–77.0%) and low-band deviation 7.45 (4.91–10.51) logged units RMS. In the separate mixture task, band removal was 94.4% (94.2–94.7%) and same-time RMS error was 17.08 (17.02–17.13) px against known voluntary positions. That error includes lag.

**Failures.** H_P000-0039 had the highest full-system ring error at 3.5%, compared with 74.3% unaided. H_P000-0019 had the smallest improvement (61.1 points). The smallest ring targets gave 3.0% (1.9–4.3%), versus 0.0% (0.0–0.0%) on the largest. Drags and deliberate rapid re-clicks have no outcome model here.

**Sensitivity.** Counting press alone gave 56.4% (53.0–59.7%) raw misses and 1.7% (1.1–2.3%) learned-only misses. The exploratory control-file stratum (4 IDs) gave 76.7% (74.3–79.7%) versus 1.0% (0.3–1.7%) after normalization to the same preset. This is not a natural physiological severity comparison.

| One perturbation at a time | Raw | Full | Paired improvement in points |
|---|---:|---:|---:|
| Shorter visual delay | 75.0% (71.4–78.7%) | 1.3% (0.8–1.7%) | 73.8 (70.1–77.6) |
| Longer visual delay | 71.3% (68.1–74.4%) | 2.2% (1.7–2.7%) | 69.1 (66.0–72.2) |
| Earlier press | 74.6% (71.7–77.5%) | 1.7% (1.1–2.3%) | 72.9 (69.9–75.8) |
| Later press | 68.8% (64.8–72.8%) | 0.8% (0.4–1.3%) | 68.1 (64.1–72.0) |
| Higher motor noise | 73.1% (69.8–76.3%) | 1.5% (1.0–1.9%) | 71.6 (68.3–74.8) |
| Longer verification | 64.0% (59.6–68.3%) | 0.9% (0.4–1.4%) | 63.1 (58.9–67.3) |

Source files are the independent units. All intervals use 10,000 draws and seed 824390. See [the complete study](../results/study.json) for the remaining paired contrasts. [Protocol commit](https://github.com/smb17118-ctrl/stillpoint/commit/d57fb5d5df43f33a3632337a0c73f7cfdf990562) · [Locked code](https://github.com/smb17118-ctrl/stillpoint/commit/dcffecd32a9191af074891895c6c651aee3dbb7a) · [Participant rows](../results/participants.json)
