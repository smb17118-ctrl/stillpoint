import context from "../../results/context.json" with { type: "json" };
import { brand, icon, legend, project, repo, segmented, tag } from "./ui.ts";

export function shell(below: string, intro: string, nav: string) {
  const { guide, low, high } = context.ui;
  return `<a class="skip" href="#controls">Skip to demo controls</a>
 <header><div class="wrap nav"><a href="#top" class="brand">${brand()}${project.name}</a>
 <nav aria-label="Main"><a href="#how">How it works</a><a href="#evidence">Evidence</a>${nav}<a class="source" href="${repo}">Source ${icon("external", 17)}</a></nav></div></header>
 <main class="wrap" id="top">
 <div class="intro"><div><h1>Steady the cursor<span>.</span> Keep control<span>.</span></h1>
 <p>${intro}</p></div>
 <span class="local">${icon("shield")}Runs on your device</span></div>
 <p id="touchNote" hidden>Watch the replay or adjust the controls below. The interactive form needs a mouse or trackpad.</p>
 <div class="guide" id="guide" aria-label="Try the demo">
 <span><b>${guide[0]}</b>Choose a tremor level</span><span><b>${guide[1]}</b>Try “Confirm refill”</span><span><b>${guide[2]}</b>Turn on ${project.name}</span></div>
 <section class="lab" aria-label="Interactive cursor demonstration">
 <div class="desk">
 <div class="player"><span id="mode"><i></i><span id="modeText">Playing demo</span></span>
 <span id="feedback" role="status"></span><button id="playback">${icon("pause", 15)} Pause</button></div>
 <div class="field" id="field">
 <div class="form" id="form">
 <div class="pharmacy"><span>${icon("plus", 16)}</span> Elm &amp; Kite <span class="sub">Pharmacy</span></div>
 <button id="close" type="button" class="tiny" aria-label="Close fictional form"><span>${icon("close", 18)}</span></button>
 <h2>Refill request</h2>
 <p id="detail">Your next pickup is ready to schedule.</p>
 <button type="button" id="remind" aria-pressed="false"><span>${icon("check", 14)}</span>Remind me when it’s ready</button>
 <button type="button" id="hours"><span>Hours</span></button>
 <button type="button" id="details"><span>Details</span></button>
 <div class="form-line"></div>
 <button id="cancel" type="button"><span>Cancel</span></button><button id="confirm" type="button"><span>Confirm refill</span></button>
 </div>
 <svg id="drawing" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">
 <rect stroke="#005fc1" stroke-width="2" fill="#0069c2" fill-opacity=".09" visibility="hidden"/>
 <g stroke-dasharray="6 5"><g stroke="white" stroke-width="4.8"><polyline id="rawPath"/></g><use href="#rawPath" stroke="#D55E00" stroke-width="2.5"/></g>
 <g stroke="white" stroke-width="4.8"><polyline id="stablePath"/></g><use href="#stablePath" stroke="#0072B2" stroke-width="2.5"/>
 <circle stroke-width="3" opacity="0"/>
 <path id="tip" stroke="white" stroke-width="3" d="M0 0 4 25 10 18 16 29 21 26 15 16 24 15Z"/>
 </svg>
 </div>
 <div class="stage-foot"><span id="handoff">Move into the form to take over</span>${legend()}</div>
 </div>
 <div class="controls" id="controls" tabindex="-1">
 <div class="controlTitle"><h2>Demo controls</h2><button id="reset" aria-label="Reset demo">${icon("reset", 17)}Reset</button></div>
 <div class="control"><h3>Tremor replay</h3>${segmented("level", "Tremor replay", ["Off", "Mild", "Moderate", "Severe"], "Moderate")}</div>
 <div class="control"><h3>${project.name}</h3>${segmented("assist", "Cursor assistance", ["Off", "On"], "Off")}</div>
 <div class="control slider"><label for="strength">Strength</label><output for="strength" id="strengthLabel">${high}%</output><input type="range" min="${low}" max="${high}" value="${high}" id="strength"></div>
 <div class="control"><h3>Trails</h3>${segmented("trails", "Trails", ["Raw", "Stabilized", "Both"], "Both")}</div>
 </div>
 <div class="readouts" aria-label="Live counters">
 <span>${icon("target")}Targets hit <b id="hits">${low}</b></span>
 <span>${icon("miss")}Clicks missed <b id="misses">${low}</b></span>
 <span>${icon("time")}Task time <b id="elapsed">${low.toFixed(1)} s</b></span>
 <span>${icon("lock")}Network requests since load <b id="requests">${low}</b></span>
 </div></section>
 <p class="caption">${icon("info", 17)}<span>Fictional form. Tremor replays a UCI pen recording from a participant with Parkinson’s disease, filtered, rotated and scaled by level (${context.data.license}). Simulation is not lived experience.</span></p>
 <section id="how" class="section two"><div>${tag("How it works")}<h2>Separate the shake<br>from the reach.</h2>
 <ol class="plainSteps"><li><strong>Read motion.</strong> Only the recent path is needed. Turn replay off to use your own movement.</li>
 <li id="method"></li><li id="policy"></li></ol></div>
 <div class="plot panel"><div class="bar"><h3>Live motion spectrum</h3>${legend()}</div>
 <canvas id="spectrum" aria-label="Live chart of raw and filtered motion power from zero to fifteen hertz"></canvas>
 <p id="spectrumInfo">Move in the demo or play the recording to see the frequency mix.</p></div>
 </section>
 ${below}
 </main>
 <footer><div class="wrap bar"><span>${project.name} · ${project.author}</span><a href="#top">Back to demo ↑</a></div></footer>`;
}
