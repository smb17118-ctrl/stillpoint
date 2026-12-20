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
