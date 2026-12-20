# Legato Pointer

On-device AI designed to steady a shaking cursor while keeping the click in your hands.

[Try the live demo](https://smb17118-ctrl.github.io/stillpoint/) · [Read the pre-registration](https://github.com/smb17118-ctrl/stillpoint/commit/d57fb5d5df43f33a3632337a0c73f7cfdf990562) · [Inspect participant results](results/participants.json)

[![Animated comparison of the same pen motion with and without assistance](submission/images/thumbnail.gif)](https://smb17118-ctrl.github.io/stillpoint/)

[Watch the film](https://smb17118-ctrl.github.io/stillpoint/director/) · [MP4](https://github.com/smb17118-ctrl/stillpoint/releases/latest/download/legato-pointer.mp4) · [Downloads](https://github.com/smb17118-ctrl/stillpoint/releases/latest) · [Extension guide](apps/extension/README.md) · [Benchmark](packages/core/README.md)

## A 60-second guide

1. **Try it.** Move into the fictional refill form. Choose Moderate and aim for **Confirm refill**. Turn assistance on and try again. The dashed orange path is raw motion. The solid blue path previews the correction.
2. **Inspect it.** Watch the halo. A nearby safe control can receive a confident empty-space click. Confirm and Cancel require a direct hit. Turn replay off to try your own motion. No account, install or key is needed for the demo.
3. **Check it.** Open [Evidence](https://smb17118-ctrl.github.io/stillpoint/#evidence), compare the baselines, then inspect [the protocol commit d57fb5d](https://github.com/smb17118-ctrl/stillpoint/commit/d57fb5d5df43f33a3632337a0c73f7cfdf990562) and [the locked code](https://github.com/smb17118-ctrl/stillpoint/commit/dcffecd32a9191af074891895c6c651aee3dbb7a).

## What was measured

**In simulation, on tremor recorded from 15 held-out participants, missed clicks fell from 73.1% to 1.3% at Moderate, a 71.8 percentage point reduction (95% paired bootstrap interval 68.2–75.4 points).** The source participants drew on a tablet. They did not test the software.

The controller missed 1,579 of 2,160 ring attempts without help and 29 of the same number with it. Moderate means a deliberately strong 13.6 CSS px radial RMS displacement. The smallest target is 18 px wide. Ordinary success requires both press and release on the intended target. Counting press alone gives 56.4% unassisted misses. These choices help explain the large difference.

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

Participant means with 95% bootstrap intervals. Lag is a separate clean-signal measurement. [Study JSON](results/study.json) · [Analysis](docs/EVALUATION.md) · [Validation grid](results/classical.json) · [Run history](results/test_runs.json)

- On the original spirals, without added motion, band power fell by 71.5% (66.3–77.0%). Slow-path deviation was 7.45 (4.91–10.51) coordinate units RMS. A reduction need not mean better intent preservation.
- Without added tremor, the simulated throughput ratio was 115.3% (114.3–116.2%). The assistance can still distort fast gestures, lag or suppress a deliberate second click.
- Under Severe replay, 4.0% of attempts still missed. The smallest Moderate improvement across files was 61.1 points.
- Only 8 of 3,240 Moderate ring and form attempts were redirected. 0 were wrong. Such a small count cannot establish a 1% real-world bound.

## Run locally

Use Node 24 with npm. A full Git clone is needed to verify chronology. These commands use the checked-in model and results. They do not need Python.

~~~sh
git clone https://github.com/smb17118-ctrl/stillpoint.git
cd stillpoint
npm ci
npx playwright install chromium
npm run verify
npm start
~~~

Open the local subpath printed by the server. To rebuild the scientific results, install Python 3.14 as well. The reference environment used Windows and CPU PyTorch. Run the commands in order.

~~~sh
npm run setup
npm run data
npm run train
npm run eval
~~~

The final command writes an independent comparison to work/reproduction/. A fast check with npm run eval-quick replays a validation fixture and recomputes the reported statistics. See [how the protocol works](docs/EVALUATION.md). The training run requires the UCI archive. The shipped demo needs only the initial static assets. For the submission audit, see [media and verification](docs/MEDIA.md) and the [pre-submission review](docs/REVIEW.md).

## How it works

A causal temporal network uses recent pointer increments to estimate a displacement. A shared scoring network ranks nearby controls and includes a “none” outcome. Handwritten rules protect direct hits, limit slip and block risky destinations. All computation uses typed arrays in the browser. The serialized weights occupy 266.8 kB. 0.205 ms per tick in Chromium on a 13th Gen Intel(R) Core(TM) i5-1334U, median of batch means for both networks and up to 8 candidates. This excludes rendering. The filter's median lag on clean sweeps is 33 ms.

## Use and inspect

- Try the [private timed comparison](https://smb17118-ctrl.github.io/stillpoint/#measure) with or without replay. Its JSON export contains only the schema version, replay, timing, order and counts. A separate [optional pilot protocol](submission/pilot/README.md) explains consent and paired collection.
- The [Chrome extension](apps/extension/README.md) offers hints and conservative click help on tabs you enable. It leaves the native pointer in place. [Try a near miss beside Details](https://smb17118-ctrl.github.io/stillpoint/#try-extension) after installation. Avoid sensitive actions. The demo and the popup each have their own optional local calibration.
- [Open an offline HTML file](https://smb17118-ctrl.github.io/stillpoint/legato-pointer-offline.html) or [open the separate install page](https://smb17118-ctrl.github.io/stillpoint/install/#offline) to cache the app. The main page never registers a worker. A host site can still observe its own clicks.
- [Build and audit the film](docs/MEDIA.md). It uses a deliberately staged reach. The timed-test image has automated input. Neither is human evidence.

The [recorded local Lighthouse run](results/site.json) used the default mobile simulation on a gzip-served build. Performance scored 100, accessibility 100 and the initial script was 78.8 kB gzipped. Browser tests report 0 subsequent requests during the demo. Automated results do not certify accessibility. Run npm run audit to check your own machine.

## Data, limits and authorship

This is an educational assistive software prototype. It is not a medical device, has no clinical validation and does not diagnose or measure disease. Simulation is not lived experience. A small tablet dataset, amplified replay, synthetic clicks and a simplified controller limit generalization. Next is participatory testing with people who have tremor. No personal motion is uploaded by the demo. The static host receives the initial request.

[UCI motion recordings](https://archive.ics.uci.edu/dataset/395) are adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [credit and both requested citations](THIRD_PARTY_NOTICES.md), [data audit](docs/DATA.md), [model card](docs/MODEL_CARD.md), [safeguards](docs/RESPONSIBLE_AI.md), [prior work](docs/REFERENCES.md) and [MIT code license](LICENSE).

This project was planned and built with substantial generative AI assistance. The supplied brief credits Claude (Anthropic) with strategy and specification drafting. Under Eunseong Lee’s direction, OpenAI Codex acted as the coding agent for implementation, data processing, model training, evaluation, testing, documentation drafts and the scripted video pipeline. No large language model runs inside the product. [Contribution checklist](docs/AI_DISCLOSURE.md) · [Development log](docs/DEVLOG.md)
