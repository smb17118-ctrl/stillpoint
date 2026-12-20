import q from "../../results/interactive.json" with { type: "json" };
import r from "../../results/replay.json" with { type: "json" };
import { runFixture } from "../../scripts/replicate.ts";
import { el, repo, set } from "./ui.ts";
export function setupBenchmark() {
  const panel = el("benchmark");
  panel.innerHTML = `<div class="stack"><h3>Run the benchmark in your browser</h3>
 <p>Replay ${q.expected.raw[0]} paired reaches with the same excerpt as the demo. This small simulation checks the code. The headline above uses a separate protocol and the full held-out group.</p>
 <div class="links"><button type="button" class="primary" id="rerun">Run local simulation</button><a href="${repo}/tree/main/packages/core">Add a filter</a></div>
 <output id="checkReport" for="rerun"></output></div>`;
  const button = el<HTMLButtonElement>("rerun");
  button.onclick = async () => {
    button.disabled = true;
    set("checkReport", "Simulating paired reaches…");
    await new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done, 0)));
    try {
      const run = runFixture({ id: r.id, traces: [r] });
      const matched = run.raw[1] === q.expected.raw[1] && run.full[1] === q.expected.full[1];
      set(
        "checkReport",
        `Misses · ${run.raw[1]} of ${run.raw[0]} unassisted, ${run.full[1]} of ${run.full[0]} assisted. ${matched ? "Both counts match the saved check." : "Counts differ from the saved check. Please compare the code and browser."}`,
      );
      button.textContent = "Run again";
    } catch {
      set("checkReport", "The local run did not complete. Try the command in the reproduction guide.");
    } finally {
      button.disabled = false;
    }
  };
}
