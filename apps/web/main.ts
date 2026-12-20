import { calibration, calibrationMarkup, loadPreference } from "../shared/calibrate.ts";
import { cfg, defaults } from "./engine.ts";
import { disclosure, evidence } from "./evidence.ts";
import { practice, setupPractice } from "./practice.ts";
import { setupBenchmark } from "./rerun.ts";
import { shell } from "./shell.ts";
import { stage } from "./stage.ts";
import { el, icon, repo, tag } from "./ui.ts";

const offline = location.protocol === "file:";
const downloads = offline ? repo + "/releases/latest/download/" : "./";
const toolkit = `<section id="tools" class="section two">
<div>${tag("Use it on real sites")}<h2>On one tab at a time.</h2>
<p>Our optional Chrome extension highlights likely targets, guards slips and can rescue a near miss on a small set of controls. It leaves the native pointer in place.</p>
<ol class="instructions"><li>Download the ZIP and extract it.</li>
<li>In <code>chrome://extensions</code>, turn on <strong>Developer mode</strong>. Choose <strong>Load unpacked</strong> and select the extracted folder.</li>
<li>On a low-risk page, open the extension and choose <strong>Enable on this tab</strong>. Press Escape on the page to stop.</li></ol>
<div class="links"><a class="button" href="${downloads}legato-pointer-extension.zip" download>${icon("download", 17)}Extension ZIP</a>
<a href="${repo}/tree/main/apps/extension">Install guide</a></div>
<p class="hint">Avoid sensitive tasks. Labels can be misleading, and websites can react to a click or collect input independently.</p>
</div>
<div class="panel settings"><h3>Adjust the demo to your motion</h3>
<p>Try it with replay off. Saved preferences stay in this browser. The extension has a separate setup in its popup.</p>
<div id="custom">${calibrationMarkup}</div>
</div></section>
<aside class="offline" aria-label="Offline copy"><div>${icon("screen", 24)}
<strong>${offline ? "Running from a local file" : "Keep an offline copy"}</strong></div>
<p>${offline ? "The demo works offline. Links to outside resources need a connection." : "Save the complete demo and open it locally in your browser."}</p>
${offline ? "" : `<a href="./legato-pointer-offline.html" download>Download HTML ${icon("download", 16)}</a>`}</aside>`;
el("app").innerHTML = shell(
  evidence() + practice() + toolkit + disclosure(),
  "Try on-device AI designed to steady mouse movement for people with hand tremor.",
  '<a href="#measure">Self-test</a><a href="#tools">Extension</a>',
);
const saved = loadPreference();
if (saved) Object.assign(cfg, saved);
const demo = stage((saved?.strength ?? 100) / 100);
calibration(el("custom"), (p) => {
  Object.assign(cfg, defaults, p ?? {});
  demo.apply((p?.strength ?? 100) / 100);
});
setupPractice();
setupBenchmark();
