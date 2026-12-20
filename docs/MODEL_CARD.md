# Model card

## Intended use
An opt-in, on-device pointing demonstration and research benchmark. One small network estimates a cursor correction, and a separate network scores possible targets. They are trained from scratch, run without an ML runtime in the browser and cannot diagnose tremor. The extension uses target scoring and conservative click rules. It does not move the operating system pointer.

## Inputs and output
The stabilizer consumes a causal window of position increments, using the same temporal kernels independently on each axis. The first layer spans the window. Two hidden layers use rectified linear units. No biases means an all-zero window produces no correction. The selected variant estimates a slightly earlier tremor residual. Adding the intervening observed displacement as a skip yields a correction to the current raw position. A strength setting scales the bounded correction. This explicit lookback sacrifices time for stability. A large discontinuous jump clears history. Sampling is tied to a fixed model clock, not the display's refresh rate.

The target network scores nearby elements with shared weights, then normalizes jointly with a fixed “none” logit. It sees edge and centre distances, bearing error, closing speed, deceleration, dimensions, onset timing, speed, and distances from recent average and earlier positions. It gets no field contents, names, target index or answer label. Its softmax output is a score rather than a calibrated probability that a real person wants an action.

## Training
[Preprocessing](DATA.md) extracts recorded residuals. [Episode construction](../scripts/examples.ts) randomizes the controller, speed, scale, orientation, input sampling density and strength, including no added motion. [PyTorch](../ml/learn.py) optimizes smooth L1 error for the filter and cross-entropy for intent with AdamW and a cosine learning rate. Some candidates also receive additional voluntary curves or abrupt changes. The source of added tremor remains the archive. Near-target and intermediate frames plus examples with no available goal inform the intent model. The validation cohort chooses settings. No test trajectory is a training example.

## Limits and safeguards
Rapid changes can be intentional. Corrections can smooth the wrong motion, introduce visible lag and change the feedback loop. The click guard cannot infer why someone clicked twice. The inferred target can be wrong. The irreversible-action blocklist cannot interpret arbitrary sites. Direct hits cannot be changed to another target. A conflicting release is not rescued. Model errors leave the pointer unmodified. No action is taken by prediction alone. See [the safety boundary](RESPONSIBLE_AI.md) and [validation grid](../results/selection.json).

<!-- results -->
