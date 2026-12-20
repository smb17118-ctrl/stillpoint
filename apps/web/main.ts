import grid from "../../results/classical.json" with { type: "json" };
import { shell } from "./shell.ts";
import { stage } from "./stage.ts";
import { el, percent, protocol, repo, tag } from "./ui.ts";

el("app").innerHTML = shell(
  `<section class="section two" id="evidence"><div>${tag("Validation preview")}<h2>Test the method.</h2>
<p>The controller responds to the cursor it sees. These are simulation results on validation files at Moderate, before adding a click guard or learned intent. Final held-out testing is pending.</p>
<a href="${repo}/commit/${protocol.prereg}">Read the pre-registered protocol</a></div>
<div class="panel"><h3>Missed clicks · validation</h3>${grid.families.map((row) => `<p>${row.method} · ${percent(row.miss)} · ${row.lag} ms lag</p>`).join("")}</div></section>
<section class="section two"><div><h2>Limits and privacy</h2><p>An educational assistive software prototype. This is not a medical device. It does not measure or diagnose disease. A simulated pointer cannot predict an individual’s experience. This page processes motion locally.</p></div><div><h3>Credits</h3><p>Motion from <a href="https://archive.ics.uci.edu/dataset/395">UCI</a>, filtered and scaled under CC BY 4.0. See <a href="${repo}/blob/main/THIRD_PARTY_NOTICES.md">attribution and both papers</a>. Claude assisted with planning. OpenAI Codex built this preview under the author’s direction. No LLM runs here.</p></div></section>`,
  "Try on-device AI designed to steady mouse movement for people with hand tremor.",
  "",
);
stage();
