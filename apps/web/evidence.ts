import type { Estimate } from "../../packages/core/stats.ts";
import context from "../../results/context.json" with { type: "json" };
import protocol from "../../results/protocol.json" with { type: "json" };
import runtime from "../../results/runtime.json" with { type: "json" };
import computed from "../../results/study.json" with { type: "json" };
import type { report } from "../../scripts/study.ts";
import { icon, percent, project, repo, tag } from "./ui.ts";

const s: ReturnType<typeof report> = computed;
export const pp = (x: number) => `${(x * 100).toFixed(1)}`;
export const range = (x: Estimate) => `${pp(x.lo)}–${pp(x.hi)}`;
export const ci = (x: Estimate) => `${percent(x.mean)} (${range(x)}%)`;
export function methodName(id: string) {
  const map: Record<string, string> = {
    Raw: "No assistance",
    EMA: "Exponential average",
    Learned: "Learned stabilizer",
    guard: "Stabilizer + guard",
    rescue: "Stabilizer + rescue",
    full: "Full system",
  };
  return map[id] ?? id;
}
function display(x: Estimate, places = 2) {
  return `${x.mean.toFixed(places)} (${x.lo.toFixed(places)}–${x.hi.toFixed(places)})`;
}
function bars(ids: string[]) {
  return ids
    .map((id) => {
      const x = s.methods[id].miss;
      return `<div class="band ${id === "full" ? "final" : ""}"><div>${methodName(id)}</div><svg viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="6" rx="1.5" fill="#edf2f7"/><rect width="${x.mean * 100}" height="6" rx="1.25" fill="${id === "full" ? "#125bc4" : id === "Learned" ? "#2472c6" : "#7b94b3"}"/><path d="M${x.lo * 100} 1v4m0-2H${x.hi * 100}m0-2v4" stroke="#172e49" stroke-width=".45" fill="none"/></svg><strong>${percent(x.mean)}</strong></div>`;
    })
    .join("");
}
export function evidence() {
  const d = s.gaps.full.miss,
    x = s.methods,
    raw = x.Raw.miss,
    assisted = x.full.miss;
  const ids = ["Raw", "EMA", "One Euro", "Kalman", "BMFLC", "Learned", "full"];
  const all = [...ids.slice(0, -1), "guard", "rescue", "full"];
  const command = "npm run data && npm run train && npm run eval";
  const row = (id: string) => {
    const f = x[id],
      latency = s.signals[id] ?? s.signals[s.primary];
    return `<tr><th scope="row">${methodName(id)}</th><td>${ci(f.miss)}</td><td>${display(f.mt)}</td><td>${display(f.tp)}</td><td>${latency.lag} ms</td></tr>`;
  };
  return `<section id="evidence" class="section">
 ${tag("Evidence · Simulation")}
 <h2>How often did the cursor miss?</h2>
 <div class="evidenceGrid">
 <article class="resultPanel">
 <div class="smallCap">Moderate replay · Ring task</div>
 <div class="headline">${percent(raw.mean)} <span>→</span> ${percent(assisted.mean)}</div>
 <p>Misses without and with assistance. A simulated hand used pen motion from <strong>${s.count} held-out participants</strong> with Parkinson’s disease.</p>
 <p><strong>${pp(d.mean)} percentage points fewer misses</strong><br>Paired ${context.confidence}% interval · ${range(d)} points.</p>
 <p>No participant used this software. The task amplified pen motion to ${(protocol.amplitudes.Moderate * protocol.gain).toFixed(1)} px RMS. On targets as small as ${protocol.conditions.at(-1)![1]} px, an ordinary click needed both press and release inside.</p>
 </article>
 <figure class="panel chart" id="chart"><figcaption><strong>Missed clicks</strong> · lower is better</figcaption>
 ${bars(ids)}
 <p>Whiskers show ${context.confidence}% bootstrap intervals across source participants. Baseline filters and the learned stabilizer act alone.</p>
 </figure>
 </div>
 <div class="factsRow"><div><b>${(runtime.weightBytes / 1000).toFixed(1)} kB</b><span>Both networks, JSON weights</span></div><div><b>${runtime.p50Ms.toFixed(3)} ms</b><span>Model computation per tick</span></div><div><b>${s.signals[s.primary].lag} ms</b><span>Median added lag on clean sweeps</span></div></div>
 <p class="note">Inference is the median batch average on ${runtime.host} in Chromium, excluding rendering. Algorithmic lag measures how far the filtered path trails the input.</p>
 <details><summary>Compare filters and individual components</summary><div>
 <p>Participant means with ${context.confidence}% intervals. Movement time includes errors and timeouts. Throughput combines speed and endpoint precision. Lag belongs to the filter alone.</p>
 <div class="tablewrap" role="region" tabindex="0" aria-label="Filter comparison, scroll horizontally"><table><thead><tr><th>Method</th><th>Miss rate</th><th>Time (s)</th><th>Throughput (bit/s)</th><th>Lag</th></tr></thead><tbody>${all.map(row).join("")}</tbody></table></div>
 <p>Against ${s.classic}, the validation-selected classical baseline, the learned filter alone reduced misses by ${pp(s.comparison.mean)} points (${range(s.comparison)}). In the fictional and procedurally varied forms, misses changed from ${ci(s.forms.raw.miss)} to ${ci(s.forms.full.miss)}.</p></div></details>
 <details><summary>Where it struggles and what the safety checks found</summary><div class="stack">
 <p><strong>Severity.</strong> Mild replay went from ${ci(s.conditions.Mild.raw.miss)} to ${ci(s.conditions.Mild.full.miss)}. Severe went from ${ci(s.conditions.Severe.raw.miss)} to ${ci(s.conditions.Severe.full.miss)}. The presets scale replay amplitude. They have no clinical meaning.</p>
 <p><strong>Hardest cases.</strong> The highest assisted error for a held-out participant was ${percent(s.highestMiss.full)} (file ${s.highestMiss.id}). The smallest paired improvement was ${pp(s.leastBenefit.benefit)} points. On the narrowest ring targets the assisted miss rate was ${percent(x.full.cells.at(-1)!.mean)}. Drags and intentional double clicks were not evaluated.</p>
 <p><strong>No added tremor.</strong> Assisted throughput was ${percent(s.noHarm.mean)} of unassisted throughput (${range(s.noHarm)}%). The ${context.budgets.noHarm}% simulation target ${s.noHarm.mean >= 0.97 ? "was met" : "was missed"}. This cannot establish no harm for real users.</p>
 <p><strong>Near misses.</strong> Across ${s.rescue.attempted.toLocaleString("en-US")} Moderate ring and form attempts, ${s.rescue.redirects} clicks were rescued. ${s.rescue.wrong} went to an incorrect target. ${s.rescue.redirects ? "That sample cannot establish a real-world error bound." : "The conditional error rate is undefined."} The model can be wrong about intent.</p>
 <p><strong>Changing the scoring rule.</strong> Counting press alone changes the unassisted rate to ${percent(s.pressOnly.raw.mean)}. In the main task both press and release must succeed without help. That rule and amplified replay make this an intentionally hard simulation.</p></div></details>
 <details><summary>Check real drawings and reproduce the experiment</summary><div class="stack">
 <p><strong>Recorded spirals, without simulation.</strong> On the original resampled drawings the filter ${s.direct.removed.mean >= 0 ? "reduced" : "increased"} band power by ${percent(Math.abs(s.direct.removed.mean))} on average. Slow-path RMS deviation was ${s.direct.slowRmse.mean.toFixed(2)} tablet coordinate units. A smoother path need not be a more intentional one.</p>
 <p>After <code>npm run setup</code>, run the following from a full clone. The fast verification checks a validation excerpt and recomputes the stored summaries.</p>
 <pre><code>${command.replaceAll("&", "&amp;")}</code></pre>
 <div class="links"><a href="${repo}/commit/${s.prereg}">Pre-registration ${s.prereg.slice(0, 7)} ${icon("external", 16)}</a><a href="${repo}/blob/main/docs/EVALUATION.md">Methods</a><a href="${repo}/blob/main/results/study.json">Study JSON</a><a href="${repo}/blob/main/results/participants.json">Participant results</a></div></div></details>
 <div id="benchmark"></div>
 </section>`;
}
export function disclosure() {
  return `<section class="section two" id="responsibility"><div>${tag("Responsible AI")}<h2>Assistance has limits.</h2><p>${project.name} is an educational assistive software prototype. It is not a medical device. It has no clinical validation and does not diagnose or measure disease.</p></div>
 <div class="stack"><p><strong>People come first.</strong> Pen movements from one cohort do not represent everyone who uses a mouse. The next step is to co-design and test with people who have tremor, with consent and an easy way to stop.</p>
 <p><strong>A click is always required.</strong> The displayed cursor determines direct hits. A near miss may be wrong. Keep assistance off for consequential tasks.</p>
 <p><strong>Local by design.</strong> The main demo makes no requests after the initial files load. Motion stays in memory. Only saved settings persist. Downloads, external links and the optional install page are separate actions. Installation caches app files and may check for updates.</p>
 <div class="links"><a href="${repo}/blob/main/docs/RESPONSIBLE_AI.md">Safety and privacy</a><a href="${repo}/blob/main/docs/MODEL_CARD.md">Model card</a></div></div></section>
 <section class="section two" id="credits"><div>${tag("Credits and disclosure")}<h2>Open to inspection.</h2>
 <p>Substantial generative AI assistance was used. The brief credits Claude with strategy and specification drafting. Under ${project.author}’s direction, OpenAI Codex produced implementation, tests, draft documentation and the video pipeline. No language model runs in the product.</p></div><div class="stack">
 <p>Recordings from Isenkul and collaborators, <em>Parkinson Disease Spiral Drawings Using Digitized Graphics Tablet</em>. Adapted by filtering, rotating, scaling and resampling under ${context.data.license}.</p>
 <p>Requested citations include Isenkul et al., <em>Improved spiral test using digitized graphics tablet</em>, and Erdogdu Sakar et al., <em>Collection and Analysis of a Parkinson Speech Dataset</em>. The latter is a requested citation only.</p>
 <div class="links"><a href="https://archive.ics.uci.edu/dataset/${context.data.uci}">UCI dataset</a><a href="https://creativecommons.org/licenses/by/4.0/">Data license</a><a href="${repo}/blob/main/THIRD_PARTY_NOTICES.md">Full credits</a><a href="${repo}/blob/main/docs/AI_DISCLOSURE.md">AI disclosure</a><a href="${repo}/blob/main/LICENSE">MIT code</a></div></div></section>`;
}
