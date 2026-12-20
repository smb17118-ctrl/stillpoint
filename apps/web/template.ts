import { calibrationMarkup } from "../shared/calibrate.ts";
import { methodText, policyText } from "./engine.ts";
import { disclosure, evidence } from "./evidence.ts";
import { practice } from "./practice.ts";
import { shell } from "./shell.ts";
import { icon, repo, tag } from "./ui.ts";
export function template(variant: "file" | "web" | "install") {
  const offline = variant === "file",
    installPage = variant === "install";
  const downloads = offline ? repo + "/releases/latest/download/" : installPage ? "../" : "./";
  const toolkit = `<section id="tools" class="section two">
<div>${tag("Use it on real sites")}<h2>Choose where to use it.</h2>
<p>Our optional Chrome extension highlights likely targets, guards slips and can rescue a near miss on a small set of controls. It leaves the native pointer in place.</p>
<ol class="instructions"><li>Download the ZIP and extract it.</li>
<li>In <code>chrome://extensions</code>, turn on <strong>Developer mode</strong>. Choose <strong>Load unpacked</strong> and select the extracted folder.</li>
<li>Open the extension on this page. Choose <strong>Enable on this tab</strong>. Press Escape on the page to stop.</li></ol>
<div class="links"><a class="button" href="${downloads}legato-pointer-extension.zip" download>${icon("download", 17)}Extension ZIP</a>
<a href="${repo}/tree/main/apps/extension">Install guide</a></div>
<p class="hint">Avoid sensitive tasks. Labels can be misleading, and websites can react to a click or collect input independently.</p>
<div class="trial" id="try-extension">
<h3>Try a near miss here</h3>
<p id="edgeHint">Move toward Details and click just outside its left edge. If the helper is confident, the panel may open. You can also click directly.</p>
<details><summary aria-describedby="edgeHint">Details</summary>
<p>The helper can assist a page’s expandable sections, some in-page links, tabs and simple buttons. It skips forms and checks for risky labels. A blue outline shows a suggestion. A stricter check decides whether to help a click.</p></details></div>
</div>
<div class="panel settings"><h3>Adjust the demo to your motion</h3>
<p>Try it with replay off. Saved preferences stay in this browser. The extension has a separate setup in its popup.</p>
<div id="custom">${calibrationMarkup}</div>
</div></section>
<aside id="offline" class="offline" aria-label="Offline copy"><div>${icon("screen", 24)}
<strong>${offline ? "Running from a local file" : "Keep an offline copy"}</strong></div>
<p id="offlineStatus" role="status">${offline ? "The demo works offline. Links to outside resources need a connection." : installPage ? "Preparing an offline copy on this device…" : "Save a file, or open a separate page to install and cache the demo."}</p>
${offline ? "" : `<div>${installPage ? "" : '<a href="./install/#offline">Install app</a>'}<a href="${downloads}legato-pointer-offline.html" download>Download HTML ${icon("download", 16)}</a></div>`}</aside>`;
  return shell(
    evidence() + practice() + toolkit + disclosure(),
    "Try on-device AI designed to steady mouse movement for people with hand tremor.",
    '<a href="#measure">Self-test</a><a href="#tools">Extension</a>',
  )
    .replace('<li id="method"></li>', `<li id="method">${methodText}</li>`)
    .replace('<li id="policy"></li>', `<li id="policy">${policyText}</li>`);
}
