import type { Policy } from "../../packages/core/safety.ts";
import settings from "../../results/selection.json" with { type: "json" };
import { calibration, calibrationMarkup, loadPreference } from "../shared/calibrate.ts";

const toggle = document.querySelector<HTMLButtonElement>("#toggle")!;
const slider = document.querySelector<HTMLInputElement>("#strength")!;
const value = document.querySelector<HTMLOutputElement>("#value")!;
const state = document.querySelector<HTMLElement>("#state")!;
const panel = document.getElementById("cal")!;
let tab = 0,
  on = false;
const key = "legato.strength";
let pref = loadPreference();
let initial = 100;
try {
  initial = Number(localStorage.getItem(key) ?? pref?.strength ?? 100);
} catch {
  initial = pref?.strength ?? 100;
}
slider.value = String(Number.isFinite(initial) ? initial : 100);
function config(): Policy {
  const basis = pref ?? settings.cfg;
  const amount = Number(slider.value) / 100;
  return {
    threshold: settings.cfg.threshold,
    repeatMs: basis.repeatMs,
    radius: basis.radius * amount,
    slip: basis.slip * amount,
  };
}
function display(status: boolean) {
  on = status;
  toggle.setAttribute("aria-pressed", String(status));
  toggle.textContent = status ? "Turn off on this tab" : "Enable on this tab";
  state.textContent = status
    ? "Active here until disabled or reloaded."
    : "Off. Only the current page can be enabled.";
  toggle.disabled = false;
}
async function send(type: string) {
  return chrome.tabs.sendMessage(tab, { channel: "legato-v1", type, policy: config() });
}
async function apply(enabled: boolean) {
  if (!tab) return;
  try {
    if (enabled) await chrome.scripting.executeScript({ target: { tabId: tab }, files: ["content.js"] });
    const result = await send(enabled ? "start" : "stop");
    display(!!result?.active);
  } catch {
    display(false);
    state.textContent = "Cannot attach here. Open a normal website and try again.";
  }
}
function update() {
  value.textContent = `${slider.value}%`;
  try {
    localStorage.setItem(key, slider.value);
  } catch {
    /* Use popup lifetime. */
  }
  if (on)
    void send(slider.value === "0" ? "stop" : "adjust")
      .then((r) => display(!!r.active))
      .catch(() => display(false));
}
slider.oninput = update;
toggle.onclick = async () => {
  toggle.disabled = true;
  if (!on && slider.value === "0") {
    slider.value = "100";
    update();
  }
  await apply(!on);
};
panel.innerHTML = calibrationMarkup;
calibration(panel, (p) => {
  pref = p;
  slider.value = String(p?.strength ?? 100);
  update();
  if (!p) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* No persistence. */
    }
  }
});
async function check() {
  value.textContent = `${slider.value}%`;
  const [current] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!current?.id) {
    state.textContent = "Choose a normal browser tab first.";
    return;
  }
  tab = current.id;
  try {
    display(!!(await send("status"))?.active);
  } catch {
    display(false);
  }
}
void check();
