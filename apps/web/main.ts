import { calibration, loadPreference } from "../shared/calibrate.ts";
import { cfg, defaults } from "./engine.ts";
import { setupPractice } from "./practice.ts";
import { setupBenchmark } from "./rerun.ts";
import { stage } from "./stage.ts";
import { el } from "./ui.ts";

const installPage = !!document.querySelector('link[rel="manifest"]');
const saved = loadPreference();
if (saved) Object.assign(cfg, saved);
const demo = stage((saved?.strength ?? 100) / 100);
calibration(el("custom"), (p) => {
  Object.assign(cfg, defaults, p ?? {});
  demo.apply((p?.strength ?? 100) / 100);
});
setupPractice();
setupBenchmark();
if (installPage) {
  const info = el("offlineStatus");
  const fallback = "Offline installation is unavailable. Save the HTML file instead.";
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .register("./sw.js", { scope: "./" })
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        info.textContent =
          "Offline copy ready. In desktop Chrome choose More → Cast, save, and share → Install page as app. Availability varies by device.";
      })
      .catch(() => {
        info.textContent = fallback;
      });
  } else info.textContent = fallback;
  if (location.hash === "#offline") info.scrollIntoView({ block: "center" });
}
