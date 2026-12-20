import { type Point, pt, RATE, rect, type Target } from "../../packages/core/math.ts";
import { repeatGuard } from "../../packages/core/safety.ts";
import context from "../../results/context.json" with { type: "json" };
import { cursor, halo, surface } from "./draw.ts";
import { defaults, engine, intent, resolve } from "./engine.ts";
import { shake } from "./stage.ts";
import { choose, el, icon, onChoice, percent, segmented, set, tag } from "./ui.ts";

const { block, buttons, ring, countdown, test } = context.ui;
type Mode = "Off" | "On";
type Replay = "Off" | "Moderate";
type RecordBlock = { assistance: Mode; attempts: number; hits: number; rescues: number; suppressed: number };
type Report = { version: 1; replay: Replay; secondsPerBlock: number; blocks: RecordBlock[] };
const blockTitle = (m: Mode) => (m === "Off" ? "Unassisted" : "Assisted");
export const practice = () => `<section class="section" id="measure">
<div class="two setup" id="practiceIntro">
<div>${tag("Measure it yourself")}<h2>Try a minute of pointing.</h2><p>Aim at the filled target on the ring. It moves across the circle after each hit. Compare ${block} seconds with assistance and ${block} without, in random order.</p>
<p class="hint">A private exercise for a mouse or trackpad. Time, practice and order affect the result. No health score or motion history.</p></div>
<div class="panel testIntro"><h3>Choose a replay</h3>
${segmented("testLevel", "Test replay", ["Off", "Moderate"], "Moderate")}
<p id="practiceHint">The same scaled recording repeats in both rounds. Use Off for your own motion.</p>
<button type="button" id="begin" class="primary">${icon("target")}Start ${test}-second test</button>
<p class="hint">Uses default assistance settings. Pause or press Escape to stop. Controls work by keyboard. Scoring requires a pointer.</p>
</div></div>
<div class="panel testLive" id="testBox" hidden>
<div class="bar"><h3 id="roundName" tabindex="-1"></h3><div class="timer" id="roundTime"></div></div>
<div class="ring" id="ring"><canvas aria-label="Click the filled target with your mouse or trackpad." id="testCanvas"></canvas>
<div class="ringPrompt" id="roundPrompt" role="status"></div></div>
<div class="bar roundBar"><strong id="roundScore"></strong><div class="testButtons"><button type="button" class="secondary" id="pauseTest">Pause</button><button id="endTest" type="button">Stop</button></div></div>
</div>
<div class="panel testResult" id="testCard" hidden>
<div class="bar">${tag("Your pointing test")}<span class="privateBadge">${icon("lock", 16)}On this device</span></div>
<h3 tabindex="-1" id="cardTitle">Your session</h3>
<div class="resultCols" id="testResults"></div>
<p class="hint">A short personal comparison. Practice, order and pacing can change the scores. These results cannot establish a benefit or diagnose a condition.</p>
<div class="testButtons"><button id="exportTest" class="primary" type="button">${icon("download", 17)}Export JSON</button><button id="again" class="secondary" type="button">Clear &amp; restart</button></div>
</div>
</section>`;

export function setupPractice() {
  const intro = el("practiceIntro"),
    box = el("testBox"),
    card = el("testCard"),
    canvas = el<HTMLCanvasElement>("testCanvas");
  const pause = el<HTMLButtonElement>("pauseTest"),
    prompt = el("roundPrompt");
  const begin = el<HTMLButtonElement>("begin");
  const touch = matchMedia("(hover: none) and (pointer: coarse)").matches;
  let replay: Replay = "Moderate",
    order: Mode[] = [];
  let stage: "idle" | "ready" | "playing" | "paused" | "done" = "idle";
  let index = 0,
    goal = 0,
    count = 0,
    remaining = 0,
    at = 0,
    prevAt = 0,
    raf = 0;
  let shown: Point | undefined,
    mouse: Point | undefined,
    history: Point[] = [];
  let targets: Target[] = [],
    hand = engine(1)(),
    blocked = repeatGuard();
  let down: { p: Point; path: Point[] } | undefined;
  let report: Report | undefined;
  let flash: { good: boolean; end: number } | undefined;
  const blockData = () => report!.blocks[index];
  const active = () => order[index] === "On";
  const position = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    return pt(e.clientX - b.left, e.clientY - b.top);
  };
  if (touch) {
    begin.disabled = true;
    set("practiceHint", "The timed exercise needs a mouse or trackpad. You can still watch the demo above.");
  }
  onChoice("testLevel", (v) => {
    replay = v as Replay;
    choose("testLevel", replay);
    if (!touch)
      set(
        "practiceHint",
        replay === "Off"
          ? "No recording added. Use your own mouse or trackpad movement."
          : "The same scaled recording repeats in both rounds. Use Off for your own motion.",
      );
  });
  function geometry() {
    const a = canvas.clientWidth / 2,
      b = canvas.clientHeight / 2,
      r = Math.max(0, Math.min(a, b) - buttons / 2 - 23);
    targets = Array.from({ length: ring }, (_, i) => {
      const angle = (i * 2 * Math.PI) / ring - Math.PI / 2;
      return {
        ...rect(String(i), "Target", a + r * Math.cos(angle), b + r * Math.sin(angle), buttons, buttons),
        round: true,
      };
    });
  }
  function draw() {
    const { c, w, h } = surface(canvas);
    if (!targets.length) return;
    const goalT = targets[goal];
    c.strokeStyle = "#ccdaea";
    c.lineWidth = 2;
    c.setLineDash([4, 6]);
    c.beginPath();
    c.arc(w / 2, h / 2, h / 2 - targets[0].y, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    for (const t of targets) {
      const current = t === goalT;
      c.beginPath();
      c.arc(t.x, t.y, t.w / 2, 0, Math.PI * 2);
      c.strokeStyle = current ? "#064695" : "#a6b9d0";
      c.fillStyle = current ? "#125bc4" : "#fff";
      c.lineWidth = current ? 3 : 1.8;
      c.fill();
      c.stroke();
      if (current) {
        c.fillStyle = "white";
        c.beginPath();
        c.arc(t.x, t.y, 6, 0, Math.PI * 2);
        c.fill();
      }
    }
    if (flash && performance.now() < flash.end) {
      c.fillStyle = flash.good ? "#164677" : "#9e4200";
      c.textAlign = "center";
      c.font = "600 20px system-ui";
      c.fillText(flash.good ? "Hit" : "Try again", w / 2, h / 2 + 6);
    }
    if (shown && stage === "playing") {
      if (active()) halo(c, shown, intent(history, targets));
      cursor(c, active() && down ? down.p : shown, active() ? "#064c9f" : "#18283d");
    }
  }
  function release() {
    history = [];
    mouse = undefined;
    shown = undefined;
    down = undefined;
    hand = engine(1)();
  }
  function scoreText() {
    const item = blockData();
    set("roundScore", `${item.hits} hits · ${item.attempts - item.hits} misses`);
  }
  function sample() {
    if (mouse) {
      const d = shake(count / RATE, replay),
        raw = pt(mouse.x + d.x, mouse.y + d.y);
      shown = active() ? hand(raw) : raw;
      history.push(shown);
      if (history.length > 60) history.shift();
    }
    count++;
  }
  function prepare() {
    stage = "ready";
    remaining = 0;
    at = performance.now() + countdown * 1000;
    prevAt = at;
    goal = 0;
    count = 0;
    flash = undefined;
    blocked = repeatGuard();
    down = undefined;
    history = [];
    shown = undefined;
    hand = engine(1)();
    geometry();
    scoreText();
    pause.textContent = "Pause";
    prompt.hidden = false;
    canvas.classList.remove("engaged");
    set("roundName", `Round ${index + 1} of ${order.length} · ${blockTitle(order[index])}`);
    set("roundTime", `${block} s`);
    frame(performance.now());
  }
  function returnToSetup() {
    cancelAnimationFrame(raf);
    stage = "idle";
    release();
    report = undefined;
    box.hidden = true;
    card.hidden = true;
    intro.hidden = false;
    begin.focus({ preventScroll: true });
    intro.scrollIntoView({ block: "center" });
  }
  function result() {
    stage = "done";
    release();
    box.hidden = true;
    card.hidden = false;
    set("cardTitle", `${test} seconds · Replay ${replay}`);
    el("testResults").innerHTML = report!.blocks
      .slice()
      .sort((a, b) => a.assistance.localeCompare(b.assistance))
      .map((b) => {
        const rate = b.attempts ? percent(b.hits / b.attempts) : "—";
        return `<div class="sessionScore ${b.assistance === "On" ? "on" : ""}"><b>${blockTitle(b.assistance)}</b><strong>${rate}</strong><span>${b.hits} of ${b.attempts} hits</span><span>${b.attempts - b.hits} misses · ${(b.hits / block).toFixed(2)} hits/s</span><small>Round ${order.indexOf(b.assistance) + 1} · ${block} s</small></div>`;
      })
      .join("");
    if (report!.blocks.some((b) => b.attempts === 0)) set("cardTitle", "Incomplete · No clicks in a round");
    el<HTMLButtonElement>("exportTest").disabled = report!.blocks.some((b) => b.attempts === 0);
    card.scrollIntoView({ block: "center" });
    el("cardTitle").focus({ preventScroll: true });
  }
  function frame(now: number) {
    if (stage === "ready") {
      const wait = Math.ceil((at - now) / 1000);
      if (wait > 0) {
        set("roundPrompt", `${blockTitle(order[index])} in ${wait}`);
        draw();
      } else {
        stage = "playing";
        prompt.hidden = true;
        canvas.classList.add("engaged");
        prevAt = now;
        at = now;
        sample();
      }
    }
    if (stage === "playing") {
      const elapsed = now - at;
      if (elapsed >= block * 1000) {
        if (++index === order.length) result();
        else prepare();
        return;
      }
      remaining += Math.max(0, now - prevAt);
      prevAt = now;
      while (remaining >= 1000 / RATE) {
        remaining -= 1000 / RATE;
        sample();
      }
      set("roundTime", `${Math.ceil(block - elapsed / 1000)} s`);
      draw();
    }
    if (stage === "playing" || stage === "ready") raf = requestAnimationFrame(frame);
  }
  let was: "playing" | "ready" = "playing",
    pausedAt = 0;
  function suspend() {
    if (stage !== "playing" && stage !== "ready") return;
    was = stage;
    pausedAt = performance.now();
    stage = "paused";
    cancelAnimationFrame(raf);
    release();
    prompt.hidden = false;
    set("roundPrompt", "Paused");
    pause.textContent = "Resume";
    canvas.classList.remove("engaged");
    draw();
  }
  pause.onclick = () => {
    if (stage !== "paused") {
      suspend();
      return;
    }
    const now = performance.now();
    stage = was;
    at += now - pausedAt;
    prevAt = now;
    pause.textContent = "Pause";
    prompt.hidden = stage === "playing";
    canvas.classList.toggle("engaged", stage === "playing");
    frame(now);
  };
  begin.onclick = () => {
    if (touch) return;
    order = crypto.getRandomValues(new Uint8Array(1))[0] % 2 ? ["On", "Off"] : ["Off", "On"];
    report = {
      version: 1,
      replay,
      secondsPerBlock: block,
      blocks: order.map((assistance) => ({ assistance, attempts: 0, hits: 0, rescues: 0, suppressed: 0 })),
    };
    index = 0;
    intro.hidden = true;
    box.hidden = false;
    card.hidden = true;
    box.scrollIntoView({ block: "center" });
    el("roundName").focus({ preventScroll: true });
    prepare();
  };
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "touch" && (stage === "playing" || stage === "ready")) mouse = position(e);
  });
  canvas.addEventListener("pointerleave", release);
  canvas.addEventListener("pointercancel", release);
  canvas.addEventListener("pointerdown", (e) => {
    if (stage !== "playing" || e.button !== 0 || e.pointerType === "touch") return;
    e.preventDefault();
    mouse = position(e);
    if (!shown) sample();
    down = { p: !active() && replay === "Off" ? mouse : shown!, path: history.slice() };
  });
  canvas.addEventListener("pointerup", (e) => {
    if (!down || stage !== "playing" || !shown || e.button !== 0 || performance.now() - at >= block * 1000)
      return;
    const now = performance.now(),
      b = blockData();
    const up = !active() && replay === "Off" ? position(e) : shown;
    const decision = resolve(down.p, up, targets, down.path, active(), defaults);
    down = undefined;
    if (active() && decision.selected && blocked(decision.selected, now, defaults)) {
      b.suppressed++;
      return;
    }
    const good = decision.selected === targets[goal].id;
    b.attempts++;
    if (good) {
      b.hits++;
      goal = (goal + Math.floor(ring / 2)) % ring;
    }
    if (decision.rescued) b.rescues++;
    flash = { good, end: now + 280 };
    scoreText();
    draw();
  });
  el("again").onclick = returnToSetup;
  el("endTest").onclick = returnToSetup;
  el("exportTest").onclick = () => {
    if (!report || stage !== "done") return;
    const a = document.createElement("a");
    a.download = `legato-${replay.toLowerCase()}.json`;
    a.href = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !box.hidden) returnToSetup();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) suspend();
  });
  window.addEventListener("blur", suspend);
  new ResizeObserver(() => {
    if (!box.hidden) {
      geometry();
      draw();
    }
  }).observe(canvas);
}
