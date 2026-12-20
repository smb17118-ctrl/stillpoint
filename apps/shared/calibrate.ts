import { type Preference, type Sample, suggest, validated } from "../../packages/core/calibration.ts";
import { norm, pt } from "../../packages/core/math.ts";
import c from "../../results/context.json" with { type: "json" };

export const preferenceKey = "legato.settings.v1";
export function loadPreference(): Preference | undefined {
  try {
    const v = JSON.parse(localStorage.getItem(preferenceKey) ?? "null");
    if (validated(v)) return v;
  } catch {
    /* Private browsing may deny persistent storage. */
  }
}
export function forget() {
  try {
    localStorage.removeItem(preferenceKey);
    return true;
  } catch {
    return false;
  }
}
export const calibrationMarkup = `<div class="cal-box">
<p data-help>Hold the pointer over a dot, then click the highlighted targets. This ${c.ui.calibration}-second setup adjusts the controls only. It is not a health measurement.</p>
<div class="cal-field" data-pad hidden><button type="button" data-dot aria-label="Calibration target"></button></div>
<div class="cal-actions"><button type="button" class="primary" data-start>Start calibration</button><button type="button" class="secondary" data-save hidden>Save settings</button><button type="button" data-clear>Delete settings</button></div>
<p class="cal-message" data-msg role="status"></p></div>`;

export function calibration(root: HTMLElement, onChange: (p?: Preference) => void) {
  const find = <T extends HTMLElement = HTMLElement>(key: string) => root.querySelector<T>(`[data-${key}]`)!;
  const help = find("help"),
    pad = find("pad"),
    dot = find("dot"),
    start = find("start"),
    clear = find("clear"),
    save = find("save"),
    msg = find("msg");
  const original = help.textContent;
  const total = c.ui.calibration * 1000,
    hold = 8000;
  const stops = [
    [50, 50],
    [22, 30],
    [73, 67],
    [76, 28],
    [28, 68],
  ];
  let found: Preference | undefined,
    active = false,
    started = 0,
    frame = 0,
    phase = -1;
  const samples: Sample[] = [],
    errors: number[] = [];
  let saved = loadPreference();
  function initial() {
    msg.textContent = saved
      ? `Saved on this device · ${saved.strength}% strength · ${saved.radius} px rescue limit.`
      : "No saved calibration.";
    clear.hidden = !saved;
  }
  function end() {
    active = false;
    cancelAnimationFrame(frame);
    pad.hidden = true;
    help.textContent = original;
    start.textContent = "Start calibration";
    clear.hidden = !saved;
    phase = -1;
  }
  function advance() {
    const ms = performance.now() - started;
    if (ms >= total) {
      const result = suggest(samples, errors, hold);
      end();
      samples.length = 0;
      errors.length = 0;
      if (!result) {
        msg.textContent =
          "No setting calculated. Move onto the first dot and click at least one target to retry.";
        return;
      }
      found = result.preference;
      save.hidden = false;
      msg.textContent = `Suggestion · ${found.strength}% strength, ${found.radius} px rescue limit, ${found.slip} px slip tolerance and ${found.repeatMs} ms repeat guard. Save to apply.`;
      return;
    }
    const index = ms < hold ? 0 : 1 + Math.min(3, Math.floor(((ms - hold) * 4) / (total - hold)));
    if (index !== phase) {
      phase = index;
      dot.style.left = `${stops[phase][0]}%`;
      dot.style.top = `${stops[phase][1]}%`;
      dot.textContent = index === 0 ? "Hold" : String(index);
      msg.textContent =
        index === 0 ? "Move to the centre dot and hold still." : "Click each blue dot as it appears.";
    }
    const label = `${Math.ceil((total - ms) / 1000)} seconds left · ${index === 0 ? "Hold still" : "Aim for the next dot"}`;
    if (help.textContent !== label) help.textContent = label;
    frame = requestAnimationFrame(advance);
  }
  pad.addEventListener("pointermove", (e) => {
    const ms = performance.now() - started;
    if (active && ms < hold) samples.push({ ms, x: e.clientX, y: e.clientY });
  });
  pad.addEventListener("pointerdown", (e) => {
    if (!active || e.button !== 0) return;
    const ms = performance.now() - started;
    if (ms < hold) {
      samples.push({ ms, x: e.clientX, y: e.clientY });
      return;
    }
    const r = dot.getBoundingClientRect();
    errors.push(norm(pt(e.clientX, e.clientY), pt(r.x + r.width / 2, r.y + r.height / 2)));
    dot.textContent = "✓";
  });
  start.onclick = () => {
    save.hidden = true;
    found = undefined;
    if (active) {
      end();
      samples.length = errors.length = 0;
      initial();
      return;
    }
    active = true;
    samples.length = errors.length = 0;
    pad.hidden = false;
    clear.hidden = true;
    start.textContent = "Stop calibration";
    started = performance.now();
    advance();
    pad.scrollIntoView({ block: "center" });
  };
  save.onclick = () => {
    if (!found) return;
    onChange(found);
    save.hidden = true;
    try {
      localStorage.setItem(preferenceKey, JSON.stringify(found));
      saved = found;
      initial();
    } catch {
      msg.textContent = "Applied for this session. Storage is unavailable.";
    }
  };
  clear.onclick = () => {
    saved = undefined;
    found = undefined;
    save.hidden = true;
    onChange(undefined);
    if (forget()) initial();
    else msg.textContent = "Storage is unavailable. Reset for this session.";
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && active) {
      end();
      samples.length = errors.length = 0;
      initial();
    }
  });
  initial();
  return {
    stop: () => {
      end();
      samples.length = errors.length = 0;
      initial();
    },
  };
}
