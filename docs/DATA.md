# Motion library

The primary source and both requested citations appear in [the notices](../THIRD_PARTY_NOTICES.md). [Data audit](../results/data.json), [participant spectra](../results/library.json), [split](../ml/split.json) and [preprocessing](../ml/preprocess.py) are machine readable. The archive is downloaded from UCI, pinned by digest and read in memory without extracting arbitrary paths.

Each file has semicolon-separated integer x, y, z, pressure, grip angle, timestamp and task ID. Static and dynamic spiral IDs are unambiguous. UCI describes a hover stability task. Both bundled readmes instead describe circular movement for the last ID. We discard all copies of identical tasks across files, then retain only unique, entirely zero-pressure versions of that last task as possible hover recordings. They are never used in the primary endpoint. A no-overlap assertion covers the remaining raw rows. Cases sharing an entire task are quarantined in training among PD files. Control files share a copied task which is discarded throughout.

The archive has no physical time or distance calibration. We infer milliseconds from timestamp increments and drawing durations. The pitch from the [Wacom specifications](https://101.wacom.com/productsupport/cintiq_manual/Cintiq12WX_UserManual_Final.pdf#page=58) provides a conditional conversion assuming native resolution, one stored coordinate unit per pixel. Varying x extents at similar y spans suggest this assumption need not hold. Scaling to preset RMS cancels the common factor. These are illustrative settings and should never be read as diagnoses or participant severity.

The pipeline breaks non-increasing timestamps, large gaps and large jumps before interpolation. It interpolates on a dense grid, anti-aliases with polyphase resampling, filters both axes with a zero-phase Butterworth band-pass and trims both edges. Spectra use Welch density summed across axes and weighted by usable duration. A band-limited residual includes quantization, drawing corrections and noise. It cannot establish the source of an oscillation. The eligibility table is descriptive and was generated before applying any assistance.

A rank-stratified draw within each cohort assigns complete files, with both holdouts inaccessible to training. The dataset offers no independent identity verification. We treat its file identifiers as participant proxies. Neither the small control stratum nor the PD stratum establishes generalization to other conditions, pointing devices or real users. There are no mouse click labels. Our simulator supplies synthetic targets and voluntary motion.

<!-- audit -->

## Machine-generated audit

| Observation | Value |
|---|---|
| Raw files / rows | 77 / 524,743 |
| Static / dynamic / last-task files | 76 / 72 / 54 |
| Cross-file repeated rows | 11,888 |
| Repeated task copies excluded | 11 |
| Ambiguous last tasks excluded for pressure | 36 |
| Files with possible hover segments | 9 |
| Usable files / spiral seconds | 75 / 3065.45 |
| PD train / validation / test | 36 / 9 / 15 |
| Control train / validation / test | 9 / 2 / 4 |
| Coordinate minima and maxima | (16, -3) to (774, 445) |
| Assumed mm per unit | 0.204 |
| Most common intervals | 7 ms (about 143 Hz) and 9 ms (about 111 Hz) |
| Interval extremes | -5633 to 6215 ms |
| Large gaps / nonpositive steps | 101 / 2 |
| Segment breaks | 107 |
| Resampled rate / analysis band | 60 Hz / 3–12 Hz |
| Trim per edge / retained minimum | 24 samples / 3 s |
| Spectral spacing | 0.25 Hz |

Interval and coordinate statistics follow task exclusions and precede continuity cuts. Files without a usable spiral are H_P000-0034, H_p000-0017. The split seed is recorded in [the split](../ml/split.json). Training, validation and testing use no overlapping files.

Replay uses a pointer gain of 16 CSS px per assumed mm. Off = 0 mm (0.0 px), Mild = 0.35 mm (5.6 px), Moderate = 0.85 mm (13.6 px), Severe = 1.65 mm (26.4 px) radial RMS per segment. The demo chooses the first sufficiently long static segment in committed test order, rotates it and reflects it at the ends. No displayed demo click is a benchmark trial.
