import {c,name,url,repo,protocol,release,video,disclosure,n,raw,assisted,pct,range,p,d,s,data,sel,kb,ms,lag,f} from './numbers.ts';
import spec from '../results/protocol.json' with {type:'json'};
import site from '../results/site.json' with {type:'json'};

export const titles=[
 `${name} — on-device AI for a steadier cursor`,
 `${name} — a click you control`,
 `${name} — local cursor assistance for hand tremor`
];
export const taglines=[
 'Try the same click with and without a recorded shake. Two small neural networks run in your browser to steady the path and help near misses, with no account or upload.',
 'A private, interactive cursor aid for people with hand tremor. Try the live replay, inspect the simulated evidence and decide how much help to use.',
 'One recorded movement, two cursor paths. Explore local AI assistance, a guarded click and a public pointing benchmark.'
];
export const tags=['TypeScript','JavaScript','HTML','CSS','SVG','Canvas','Python','PyTorch','NumPy','SciPy','Node.js','esbuild','Chrome Extensions','Playwright','axe-core','Lighthouse','FFmpeg','GitHub Actions','GitHub Pages','OpenAI Codex','Claude'];
const ref={
 song:'https://pubmed.ncbi.nlm.nih.gov/33880180/',louis:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8269764/',
 wcag:'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html',
 steady:'https://research.ibm.com/publications/developing-steady-clicks-a-method-of-cursor-assistance-for-people-with-motor-impairments',
 uci:`https://doi.org/${c.data.doi}`,zero:'https://devpost.com/software/zerotremor',mack:'https://drupal.ijimai.org/journal/bibcite/reference/2693',
};
const fm=(x:number)=>x.toLocaleString('en-US');
const blob=repo+'/blob/main';
export const startHeading='## TL;DR',endHeading='## Verified references';
export function story(pilot=''){
return `${startHeading}

${name} is on-device AI designed to help people with hand tremor aim a mouse cursor.  
At Moderate, misses fell from **${pct(raw.mean)} to ${pct(assisted.mean)} in simulation, on tremor recorded from ${n} held-out participants**. The reduction was ${p(d.mean)} percentage points (${c.confidence}% paired bootstrap interval ${range(d)}).  
[Live demo](${url}) · [Captioned film](${url}director/) · [Code](${repo}) · [Pre-registration](${protocol})  
**Try it in ${c.ui.seconds} seconds.** Aim for Confirm refill, switch on ${name} and try again.

## Judge's ${c.ui.test}-second guide

1. **Try.** Move into the fictional pharmacy form. Follow the dashed raw path, then the solid blue path. Turn replay off to try your own movement. Nothing is ordered.
2. **Watch.** The halo suggests a target. Try a slight miss beside Details. Confirm and Cancel still require direct hits.
3. **Verify.** Open [Evidence](${url}#evidence). Compare filters, inspect failures and run a small paired simulation locally.

| Criterion | Where to look |
| --- | --- |
| Innovation & Creativity (${c.eventWeight.innovation}%) | The replay, visible intent halo and [open benchmark](${repo}/tree/main/packages/core) |
| Technical Implementation (${c.eventWeight.technical}%) | [Locked protocol](${protocol}), [model checks](${blob}/docs/MODEL_CARD.md) and [CI](${repo}/actions) |
| Real-World Impact | [Single-tab helper](${url}#tools), offline copy and the study still needed |
| Functionality & Execution (${c.eventWeight.functionality}%) | [Live form](${url}), keyboard controls and [timed comparison](${url}#measure) |
| Presentation & Documentation (${c.eventWeight.presentation}%) | Captioned walkthrough, [data sheet](${blob}/docs/DATA.md) and [safeguards](${blob}/docs/RESPONSIBLE_AI.md) |

The event listing repeats Innovation & Creativity for another ${c.eventWeight.duplicate}%. The rules mention impact, so the table includes it without assigning an unconfirmed weight.

## Project description

### Problem

Imagine lining up the cursor with Confirm refill. You have finished aiming. In the instant between pressing the mouse button and releasing it, the tip crosses the edge. A carefully aimed click can still fail.

A small movement matters more when targets are small or close together. The web accessibility standard WCAG ${c.accessibility.wcag} calls for targets of at least ${c.accessibility.target} by ${c.accessibility.target} CSS pixels, with exceptions including adequate spacing. Making controls larger and easier to distinguish remains essential. Someone using a site today may have no control over its design.

### Solution

${name} offers two kinds of help. A model estimates the fast movement mixed into a reach. The demo subtracts a bounded correction from the displayed cursor. Another model ranks nearby controls. The halo shows a suggestion before a click. A handwritten rule can help a confident miss next to a low-risk control. Pointing alone never fires an action.

No account, key or installation is needed to try it. The slider controls how strongly the demo corrects motion. One switch disables the assistance. The optional Chrome extension brings the halo, near-miss assistance and click guard to one chosen tab. It leaves the native pointer in place.

### Intended impact

The aim is to reduce repeated attempts on ordinary tasks while preserving a person's choice. Estimates of essential tremor vary. Song and colleagues estimated ${c.tremor.song}% globally. Louis and McCreary reported a pooled ${c.tremor.louis}% across ages and ${c.tremor.older}% among people aged ${c.tremor.age} or older. Those studies used different methods. Neither tells us how many people want cursor assistance.

Testing with people who have tremor is the next step. A useful result would include comfort, trust and the ability to decline help, alongside accurate clicks.

## Technical explanation

### What the system learns

Training started from scratch in PyTorch. The motion model sees only recent changes in pointer position. It learns from simulated reaches mixed with movement extracted from real pen recordings. The training examples vary direction, speed, sampling and amplitude, including examples with no added shake. Estimating a correction to each position keeps small errors from accumulating as drift.

A shared network scores up to ${sel.train.capacity} nearby controls from distance, direction, speed changes, timing and size. It can also choose none. The score is a ranking signal, not a guarantee that a person wants an action. A click guard can preserve a safe press during a small release slip and suppress rapid repeats. The idea draws on Steady Clicks.

Both models use ${fm(sel.parameters)} learned parameters in total. The JSON export occupies ${kb} kB. TypeScript runs them locally using typed arrays. Fixed inputs check agreement with PyTorch. In Chromium on the test laptop, the median batch average was ${ms} ms per tick for model computation, excluding drawing. The median added lag on clean movement was ${lag} ms. Computation time and how far the displayed motion trails the input are different things.

### What was actually tested

The UCI participants drew on a digitizing tablet. **They did not test this software.** We isolated motion in the ${specBand()} Hz band, which can contain both tremor and voluntary corrections. Splitting by source participant file kept each file in one group. Known repeated tasks were excluded. The Parkinson's recording split used ${data.split.train.PD} files for training, ${data.split.validation.PD} for validation and ${n} for the held-out comparison. File labels are our best available proxy for identity.

A simulated hand moves in response to the cursor it saw moments earlier. This matters because smoothing changes the next correction. We froze that controller, [registered the comparison](${protocol}), selected settings on validation and logged the [test run](${blob}/results/test_runs.json). Each method got matched random inputs and recordings. Its subsequent movements could differ.

The main task involved ${fm(s.methods.Raw.n)} attempts per method around a ring. An ordinary click needed both press and release on target. Moderate adds ${f(spec.amplitudes.Moderate*spec.gain)} CSS pixels of root-mean-square displacement, a measure of typical size. The smallest target was ${spec.conditions.at(-1)![1]} pixels across. This deliberately difficult combination helps explain the high starting error. Counting press alone lowers the unassisted miss rate to ${pct(s.pressOnly.raw.mean)}.

Without help the controller missed ${fm(s.methods.Raw.misses)} attempts. With the full system it missed ${s.methods.full.misses}. To estimate uncertainty we repeatedly resampled participant files, keeping both conditions together for each file. The interval at the top describes variation across these recordings under these assumptions. It cannot predict a person's benefit.

### Which part mattered?

The learned stabilizer alone missed ${pct(s.methods.Learned.miss.mean)}. The best classical filter within our ${c.budgets.lag} ms lag budget, ${s.classic}, missed ${pct(s.methods[s.classic].miss.mean)}. The paired difference was ${p(s.comparison.mean)} points (${c.confidence}% interval ${range(s.comparison)}). Most of the improvement came from steadying the path. The [full comparison](${blob}/docs/EVALUATION.md) also includes exponential averaging, a Kalman filter, a frequency-based canceller and tests with individual components disabled.

The highest assisted Moderate miss rate for one file was ${pct(s.highestMiss.full)}. With no added tremor, simulated throughput, a speed-and-accuracy measure, was ${pct(s.noHarm.mean)} of the unassisted value. The controller's feedback behavior may contribute to this finding. It cannot establish no harm for real users.

On unscaled, resampled spiral drawings, with no simulated hand, power in the chosen band fell by ${pct(s.direct.removed.mean)}. The slow path shifted by ${f(s.direct.slowRmse.mean,2)} tablet units root mean square. Less oscillation does not tell us what someone meant to draw.

${pilot}

## Visual demonstration

[Watch the film](${url}director/) or [download the MP4](${video}). The opening uses a scaled recording with scripted aim and click times. Its pauses make misses visible. The animated comparison is an illustration. The chart reports the separate pre-registered experiment.

Try the private ${c.ui.test}-second test with replay on or off. Assistance order is randomized. Export counts if you choose. The pictured example uses automated input. The optional settings routine saves preferences only with permission.

## Project links

[Live site](${url}) · [Public repository](${repo}) · [Extension and offline downloads](${release}) · [Participant summaries](${blob}/results/participants.json)

After setup, reproduce the study in a full clone with ${inline("npm run data && npm run train && npm run eval")}. The faster ${inline("npm run verify")} checks the archived analysis and a validation excerpt.

## Development process

### Challenges and accomplishments

Some tasks appeared in more than one file. Some nominal stability records contained contact motion. The pipeline excludes cross-file repeats and keeps ambiguous material out of the main experiment. The data audit records exactly what changed.

An early filter rang after a large pointer jump. A reset for discontinuities helped contain that failure mode. Separately, the first graphics operation delayed initial painting on the test computer. Pre-rendered HTML, packed weights and an SVG cursor layer brought the local mobile Lighthouse scores to ${site.performance} for performance and ${site.accessibility} for accessibility. Automated checks cannot certify usability.

### Lessons and future improvements

Previous work includes neural filtering tested with simulated tremor and the zeroTremor prototype's synthetic tests. Our contribution combines real recording mixtures, held-out files, a browser demonstration and an open comparison where another filter can be plugged in. The most important lesson was to measure the cost of help. A smoother line can still lag, and an extra activation can matter more than a miss.

Next, invite people with different pointing strategies to shape the controls. Compare fatigue and unintended actions on low-risk tasks before extending this to dragging or deliberate double clicks.

## Responsible AI considerations

**Limits and bias.** One pen dataset cannot capture the variety of hand movements, devices, languages or daily contexts. Across ${fm(s.rescue.attempted)} Moderate ring and form attempts there were ${s.rescue.redirects} rescues and ${s.rescue.wrong} incorrect redirects. That sample is far too small to establish a ${c.budgets.falseRate}% safety bound.

**Agency and ethics.** A direct hit keeps its destination. Risky labels are blocked from rescue. Page markup can be misleading and the guard can suppress an intended repeat. Keep the extension off for consequential tasks. Escape stops it on the active page.

**Privacy.** The host receives initial file requests. The main demo made ${site.axe[0].later} subsequent requests in browser tests. Motion stays in memory. Downloading files, opting into the offline cache and visiting external sites are separate actions. Websites can still observe input on their own pages.

## Rules and disclosure

Built during ${c.event}, starting with the [first commit on ${c.start}](${repo}/commit/${c.first}). Original code is MIT licensed. The adapted UCI motion is ${c.data.license}. [Credits](${blob}/THIRD_PARTY_NOTICES.md) include both requested citations, changes and library licenses.

${disclosure}

This is an educational assistive prototype. It is not a clinically validated medical product. It does not diagnose, measure or treat disease.

${endHeading}

- [UCI drawing data](${ref.uci}) and [license](https://creativecommons.org/licenses/by/4.0/)
- [Song et al.](${ref.song}) and [Louis & McCreary](${ref.louis}) on prevalence
- [W3C target-size guidance](${ref.wcag}) and [Steady Clicks](${ref.steady})
- [Mack's neural filter](${ref.mack}), [zeroTremor](${ref.zero}) and the [technical bibliography](${blob}/docs/REFERENCES.md)`.replace(/\n{3,}/g,'\n\n');
}
function inline(text:string){return String.fromCharCode(96)+text+String.fromCharCode(96)}
function specBand(){return data.bandHz.join('–')}
export function fields(pilot=''){
 const list=(a:string[])=>a.map((v,i)=>`- ${i?'Alternative':'**Pick**'} — ${v}`).join('\n');
 return `# Devpost submission materials

## Project name

${list(titles)}

## Tagline

${list(taglines)}

## Other fields

- **Track** — ${c.track}
- **Built with** — ${tags.join(', ')}
- **Try it out** — ${url}
- **Source code** — ${repo}
- **Demo video** — [[HUMAN: YouTube URL]]
- **Inspiration** — The first paragraph of Problem provides a factual scenario. [[HUMAN: optional true personal note]]
- **Gallery** — Use the [images in order](images/captions.md). The separate video description is [here](video/youtube.md).

## Project story

Copy from the next heading through the last reference. The fields above are separate. Leave out the optional personal note unless it is true.

${story(pilot)}`;
}
