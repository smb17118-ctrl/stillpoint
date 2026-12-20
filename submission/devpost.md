# Devpost submission materials

## Project name

- **Pick** — Legato Pointer — on-device AI for a steadier cursor
- Alternative — Legato Pointer — a click you control
- Alternative — Legato Pointer — local cursor assistance for hand tremor

## Tagline

- **Pick** — Try the same click with and without a recorded shake. Two small neural networks run in your browser to steady the path and help near misses, with no account or upload.
- Alternative — A private, interactive cursor aid for people with hand tremor. Try the live replay, inspect the simulated evidence and decide how much help to use.
- Alternative — One recorded movement, two cursor paths. Explore local AI assistance, a guarded click and a public pointing benchmark.

## Other fields

- **Track** — AI for Accessibility
- **Built with** — TypeScript, JavaScript, HTML, CSS, SVG, Canvas, Python, PyTorch, NumPy, SciPy, Node.js, esbuild, Chrome Extensions, Playwright, axe-core, Lighthouse, FFmpeg, GitHub Actions, GitHub Pages, OpenAI Codex, Claude
- **Try it out** — https://smb17118-ctrl.github.io/stillpoint/
- **Source code** — https://github.com/smb17118-ctrl/stillpoint
- **Demo video** — [[HUMAN: YouTube URL]]
- **Inspiration** — The first paragraph of Problem provides a factual scenario. [[HUMAN: optional true personal note]]
- **Gallery** — Use the [images in order](images/captions.md). The separate video description is [here](video/youtube.md).

## Project story

Copy from the next heading through the last reference. The fields above are separate. Leave out the optional personal note unless it is true.

## TL;DR

Legato Pointer is on-device AI designed to help people with hand tremor aim a mouse cursor.  
At Moderate, misses fell from **73.1% to 1.3% in simulation, on tremor recorded from 15 held-out participants**. The reduction was 71.8 percentage points (95% paired bootstrap interval 68.2–75.4).  
[Live demo](https://smb17118-ctrl.github.io/stillpoint/) · [Captioned film](https://smb17118-ctrl.github.io/stillpoint/director/) · [Code](https://github.com/smb17118-ctrl/stillpoint) · [Pre-registration](https://github.com/smb17118-ctrl/stillpoint/commit/d57fb5d5df43f33a3632337a0c73f7cfdf990562)  
**Try it in 10 seconds.** Aim for Confirm refill, switch on Legato Pointer and try again.

## Judge's 60-second guide

1. **Try.** Move into the fictional pharmacy form. Follow the dashed raw path, then the solid blue path. Turn replay off to try your own movement. Nothing is ordered.
2. **Watch.** The halo suggests a target. Try a slight miss beside Details. Confirm and Cancel still require direct hits.
3. **Verify.** Open [Evidence](https://smb17118-ctrl.github.io/stillpoint/#evidence). Compare filters, inspect failures and run a small paired simulation locally.

| Criterion | Where to look |
| --- | --- |
| Innovation & Creativity (25%) | The replay, visible intent halo and [open benchmark](https://github.com/smb17118-ctrl/stillpoint/tree/main/packages/core) |
| Technical Implementation (25%) | [Locked protocol](https://github.com/smb17118-ctrl/stillpoint/commit/d57fb5d5df43f33a3632337a0c73f7cfdf990562), [model checks](https://github.com/smb17118-ctrl/stillpoint/blob/main/docs/MODEL_CARD.md) and [CI](https://github.com/smb17118-ctrl/stillpoint/actions) |
| Real-World Impact | [Single-tab helper](https://smb17118-ctrl.github.io/stillpoint/#tools), offline copy and the study still needed |
| Functionality & Execution (20%) | [Live form](https://smb17118-ctrl.github.io/stillpoint/), keyboard controls and [timed comparison](https://smb17118-ctrl.github.io/stillpoint/#measure) |
| Presentation & Documentation (10%) | Captioned walkthrough, [data sheet](https://github.com/smb17118-ctrl/stillpoint/blob/main/docs/DATA.md) and [safeguards](https://github.com/smb17118-ctrl/stillpoint/blob/main/docs/RESPONSIBLE_AI.md) |

The event listing repeats Innovation & Creativity for another 20%. The rules mention impact, so the table includes it without assigning an unconfirmed weight.

## Project description

### Problem

Imagine lining up the cursor with Confirm refill. You have finished aiming. In the instant between pressing the mouse button and releasing it, the tip crosses the edge. A carefully aimed click can still fail.

A small movement matters more when targets are small or close together. The web accessibility standard WCAG 2.2 calls for targets of at least 24 by 24 CSS pixels, with exceptions including adequate spacing. Making controls larger and easier to distinguish remains essential. Someone using a site today may have no control over its design.

### Solution

Legato Pointer offers two kinds of help. A model estimates the fast movement mixed into a reach. The demo subtracts a bounded correction from the displayed cursor. Another model ranks nearby controls. The halo shows a suggestion before a click. A handwritten rule can help a confident miss next to a low-risk control. Pointing alone never fires an action.

No account, key or installation is needed to try it. The slider controls how strongly the demo corrects motion. One switch disables the assistance. The optional Chrome extension brings the halo, near-miss assistance and click guard to one chosen tab. It leaves the native pointer in place.

### Intended impact

The aim is to reduce repeated attempts on ordinary tasks while preserving a person's choice. Estimates of essential tremor vary. Song and colleagues estimated 0.32% globally. Louis and McCreary reported a pooled 1.33% across ages and 5.79% among people aged 65 or older. Those studies used different methods. Neither tells us how many people want cursor assistance.

Testing with people who have tremor is the next step. A useful result would include comfort, trust and the ability to decline help, alongside accurate clicks.

## Technical explanation

### What the system learns

Training started from scratch in PyTorch. The motion model sees only recent changes in pointer position. It learns from simulated reaches mixed with movement extracted from real pen recordings. The training examples vary direction, speed, sampling and amplitude, including examples with no added shake. Estimating a correction to each position keeps small errors from accumulating as drift.

A shared network scores up to 8 nearby controls from distance, direction, speed changes, timing and size. It can also choose none. The score is a ranking signal, not a guarantee that a person wants an action. A click guard can preserve a safe press during a small release slip and suppress rapid repeats. The idea draws on Steady Clicks.

Both models use 12,951 learned parameters in total. The JSON export occupies 266.8 kB. TypeScript runs them locally using typed arrays. Fixed inputs check agreement with PyTorch. In Chromium on the test laptop, the median batch average was 0.205 ms per tick for model computation, excluding drawing. The median added lag on clean movement was 33 ms. Computation time and how far the displayed motion trails the input are different things.

### What was actually tested

The UCI participants drew on a digitizing tablet. **They did not test this software.** We isolated motion in the 3–12 Hz band, which can contain both tremor and voluntary corrections. Splitting by source participant file kept each file in one group. Known repeated tasks were excluded. The Parkinson's recording split used 36 files for training, 9 for validation and 15 for the held-out comparison. File labels are our best available proxy for identity.

A simulated hand moves in response to the cursor it saw moments earlier. This matters because smoothing changes the next correction. We froze that controller, [registered the comparison](https://github.com/smb17118-ctrl/stillpoint/commit/d57fb5d5df43f33a3632337a0c73f7cfdf990562), selected settings on validation and logged the [test run](https://github.com/smb17118-ctrl/stillpoint/blob/main/results/test_runs.json). Each method got matched random inputs and recordings. Its subsequent movements could differ.

The main task involved 2,160 attempts per method around a ring. An ordinary click needed both press and release on target. Moderate adds 13.6 CSS pixels of root-mean-square displacement, a measure of typical size. The smallest target was 18 pixels across. This deliberately difficult combination helps explain the high starting error. Counting press alone lowers the unassisted miss rate to 56.4%.

Without help the controller missed 1,579 attempts. With the full system it missed 29. To estimate uncertainty we repeatedly resampled participant files, keeping both conditions together for each file. The interval at the top describes variation across these recordings under these assumptions. It cannot predict a person's benefit.

### Which part mattered?

The learned stabilizer alone missed 2.0%. The best classical filter within our 40 ms lag budget, One Euro, missed 40.5%. The paired difference was 38.5 points (95% interval 35.0–41.9). Most of the improvement came from steadying the path. The [full comparison](https://github.com/smb17118-ctrl/stillpoint/blob/main/docs/EVALUATION.md) also includes exponential averaging, a Kalman filter, a frequency-based canceller and tests with individual components disabled.

The highest assisted Moderate miss rate for one file was 3.5%. With no added tremor, simulated throughput, a speed-and-accuracy measure, was 115.3% of the unassisted value. The controller's feedback behavior may contribute to this finding. It cannot establish no harm for real users.

On unscaled, resampled spiral drawings, with no simulated hand, power in the chosen band fell by 71.5%. The slow path shifted by 7.45 tablet units root mean square. Less oscillation does not tell us what someone meant to draw.

## Visual demonstration

[Watch the film](https://smb17118-ctrl.github.io/stillpoint/director/) or [download the MP4](https://github.com/smb17118-ctrl/stillpoint/releases/latest/download/legato-pointer.mp4). The opening uses a scaled recording with scripted aim and click times. Its pauses make misses visible. The animated comparison is an illustration. The chart reports the separate pre-registered experiment.

Try the private 60-second test with replay on or off. Assistance order is randomized. Export counts if you choose. The pictured example uses automated input. The optional settings routine saves preferences only with permission.

## Project links

[Live site](https://smb17118-ctrl.github.io/stillpoint/) · [Public repository](https://github.com/smb17118-ctrl/stillpoint) · [Extension and offline downloads](https://github.com/smb17118-ctrl/stillpoint/releases/latest) · [Participant summaries](https://github.com/smb17118-ctrl/stillpoint/blob/main/results/participants.json)

After setup, reproduce the study in a full clone with `npm run data && npm run train && npm run eval`. The faster `npm run verify` checks the archived analysis and a validation excerpt.

## Development process

### Challenges and accomplishments

Some tasks appeared in more than one file. Some nominal stability records contained contact motion. The pipeline excludes cross-file repeats and keeps ambiguous material out of the main experiment. The data audit records exactly what changed.

An early filter rang after a large pointer jump. A reset for discontinuities helped contain that failure mode. Separately, the first graphics operation delayed initial painting on the test computer. Pre-rendered HTML, packed weights and an SVG cursor layer brought the local mobile Lighthouse scores to 100 for performance and 100 for accessibility. Automated checks cannot certify usability.

### Lessons and future improvements

Previous work includes neural filtering tested with simulated tremor and the zeroTremor prototype's synthetic tests. Our contribution combines real recording mixtures, held-out files, a browser demonstration and an open comparison where another filter can be plugged in. The most important lesson was to measure the cost of help. A smoother line can still lag, and an extra activation can matter more than a miss.

Next, invite people with different pointing strategies to shape the controls. Compare fatigue and unintended actions on low-risk tasks before extending this to dragging or deliberate double clicks.

## Responsible AI considerations

**Limits and bias.** One pen dataset cannot capture the variety of hand movements, devices, languages or daily contexts. Across 3,240 Moderate ring and form attempts there were 8 rescues and 0 incorrect redirects. That sample is far too small to establish a 1% safety bound.

**Agency and ethics.** A direct hit keeps its destination. Risky labels are blocked from rescue. Page markup can be misleading and the guard can suppress an intended repeat. Keep the extension off for consequential tasks. Escape stops it on the active page.

**Privacy.** The host receives initial file requests. The main demo made 0 subsequent requests in browser tests. Motion stays in memory. Downloading files, opting into the offline cache and visiting external sites are separate actions. Websites can still observe input on their own pages.

## Rules and disclosure

Built during AI for Humanity, starting with the [first commit on December 19, 2026](https://github.com/smb17118-ctrl/stillpoint/commit/0b40f0bb503cb953551be261d3359ed422ae3162). Original code is MIT licensed. The adapted UCI motion is CC BY 4.0. [Credits](https://github.com/smb17118-ctrl/stillpoint/blob/main/THIRD_PARTY_NOTICES.md) include both requested citations, changes and library licenses.

This project was planned and built with substantial generative AI assistance. The supplied brief credits Claude (Anthropic) with strategy and specification drafting. Under Eunseong Lee’s direction, OpenAI Codex acted as the coding agent for implementation, data processing, model training, evaluation, testing, documentation drafts and the scripted video pipeline. No large language model runs inside the product.

This is an educational assistive prototype. It is not a clinically validated medical product. It does not diagnose, measure or treat disease.

## Verified references

- [UCI drawing data](https://doi.org/10.24432/C5Q01S) and [license](https://creativecommons.org/licenses/by/4.0/)
- [Song et al.](https://pubmed.ncbi.nlm.nih.gov/33880180/) and [Louis & McCreary](https://pmc.ncbi.nlm.nih.gov/articles/PMC8269764/) on prevalence
- [W3C target-size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) and [Steady Clicks](https://research.ibm.com/publications/developing-steady-clicks-a-method-of-cursor-assistance-for-people-with-motor-impairments)
- [Mack's neural filter](https://drupal.ijimai.org/journal/bibcite/reference/2693), [zeroTremor](https://devpost.com/software/zerotremor) and the [technical bibliography](https://github.com/smb17118-ctrl/stillpoint/blob/main/docs/REFERENCES.md)
