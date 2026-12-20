import { limit, norm, type Point, pt, RATE, rect, type Target } from "../../packages/core/math.ts";
import { type Level, replay } from "../../packages/core/motion.ts";
import { repeatGuard } from "../../packages/core/safety.ts";
import recording from "../../results/replay.json" with { type: "json" };
import { plot } from "./draw.ts";
import { cfg, engine, intent, resolve } from "./engine.ts";
import { choose, el, icon, onChoice, set } from "./ui.ts";

export const keys = ["remind", "hours", "details", "close", "cancel", "confirm"];
export function targets(field: HTMLElement) {
  const r = field.getBoundingClientRect();
  return keys.map((id) => {
    const b = el(id).querySelector("span")!.getBoundingClientRect();
    return rect(
      id,
      el(id).textContent || "Close",
      b.left + b.width / 2 - r.left,
      b.top + b.height / 2 - r.top,
      b.width,
      b.height,
      ["cancel", "confirm", "close"].includes(id),
    );
  });
}
export function shake(time: number, level: Level) {
  const d = replay(recording, time, level);
  const rad = Math.PI * 0.36;
  return pt(Math.cos(rad) * d.x - Math.sin(rad) * d.y, Math.sin(rad) * d.x + Math.cos(rad) * d.y);
}
export function tween(a: Point, b: Point, t: number) {
  const s = limit(t, 0, 1),
    u = s * s * s * (10 + s * (-15 + 6 * s));
  return pt(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u);
}
export function stage(initialStrength = 1) {
  const field = el("field"),
    form = el("form"),
    drawing = document.querySelector<SVGSVGElement>("#drawing")!,
    links = {
      raw: drawing.querySelector("#rawPath")!,
      stable: drawing.querySelector("#stablePath")!,
      tip: drawing.querySelector("#tip")!,
      halo: drawing.querySelector("rect")!,
      flash: drawing.querySelector("circle")!,
    },
    slider = el<HTMLInputElement>("strength");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const touch = matchMedia("(hover: none) and (pointer: coarse)").matches;
  el("touchNote").hidden = !touch;
  el("guide").hidden = touch;
  let holdAssistance = false;
  let mode: "auto" | "paused" | "manual" = reduced.matches ? "paused" : "auto";
  let on = false,
    level: Level = "Moderate",
    trails = "Both",
    strength = initialStrength;
  let tick = 0,
    last = 0,
    remaining = 0,
    start = 0,
    hits = 0,
    misses = 0,
    confirmed = false,
    inside = false;
  let user = pt(),
    raw: Point[] = [],
    steady: Point[] = [],
    buttons: Target[] = [];
  let flash: { p: Point; frame: number; good: boolean } | undefined;
  let press: { p: Point; path: Point[] } | undefined;
  let hand = engine(strength)(),
    active = false,
    spectrumVisible = false,
    visible = true;
  let blocked = repeatGuard();
  const play = el("playback");
  const detail = "Your next pickup is ready to schedule.";
  const current = () => (on ? steady : raw);
  const point = () => current().at(-1) ?? user;
  let initialized = false;
  function resize() {
    form.style.setProperty("--formScale", String(Math.min(1, (field.clientWidth - 20) / 424)));
    buttons = targets(field);
    if (!initialized) {
      initialized = true;
      sample();
      requestAnimationFrame(frame);
    }
    render();
    if (spectrumVisible) plot(raw, steady);
  }
  function counters() {
    set("hits", hits);
    set("misses", misses);
    set("elapsed", `${((tick - start) / RATE).toFixed(1)} s`);
  }
  function labels() {
    const autoplay = mode === "auto";
    play.innerHTML = autoplay
      ? `${icon("pause", 15)} Pause`
      : `${icon("play", 15)} ${mode === "paused" ? "Play" : "Replay"}`;
    el("mode").classList.toggle("manual", mode === "manual");
    set(
      "modeText",
      mode === "manual" ? "Your turn" : autoplay ? `Demo · ${on ? "Assisted" : "Unassisted"}` : "Demo paused",
    );
    set(
      "handoff",
      touch
        ? "Recorded motion replay"
        : mode === "manual"
          ? "Click with the cursor shown"
          : "Move into the form to take over",
    );
    choose("assist", on ? "On" : "Off");
    choose("level", level);
    choose("trails", trails);
    slider.value = String(Math.round(strength * 100));
    set("strengthLabel", `${slider.value}%`);
  }
  function clearMotion() {
    press = undefined;
    raw = [];
    steady = [];
    hand = engine(strength)();
    flash = undefined;
  }
  function fresh(keepScore = false) {
    blocked = repeatGuard();
    clearMotion();
    tick = 0;
    start = 0;
    remaining = 0;
    confirmed = false;
    if (!keepScore) {
      hits = 0;
      misses = 0;
    }
    el("remind").setAttribute("aria-pressed", "false");
    set("detail", detail);
    set("feedback", "");
    counters();
    labels();
  }
  function manual() {
    if (mode !== "manual") {
      mode = "manual";
      on = false;
      fresh();
    }
  }
  function activate(id?: string, redirected = false) {
    const good = !!id;
    if (id) hits++;
    else misses++;
    const label = id === "remind" ? "Reminder" : buttons.find((t) => t.id === id)?.label.trim();
    set("feedback", good ? `${redirected ? "Rescued" : "Hit"} · ${label}` : "Miss · Try again");
    if (id === "remind")
      el("remind").setAttribute("aria-pressed", String(el("remind").getAttribute("aria-pressed") !== "true"));
    if (id === "hours") set("detail", "Demo pickup desk · Weekdays only");
    if (id === "details") set("detail", "A practice form. No information is submitted.");
    if (id === "cancel" || id === "close") {
      set("detail", "Demo reset. Try the blue button.");
      el("remind").setAttribute("aria-pressed", "false");
    }
    if (id === "confirm") {
      confirmed = true;
      set("detail", "Practice complete. No refill was ordered.");
    }
    flash = { p: point(), frame: tick, good };
    counters();
    render();
  }
  function down() {
    if (confirmed) {
      confirmed = false;
      start = tick;
      set("detail", detail);
    }
    press = { p: point(), path: current().slice(-60) };
  }
  function up() {
    if (!press) return;
    const d = resolve(press.p, point(), buttons, press.path, on);
    press = undefined;
    if (on && d.selected && blocked(d.selected, (1000 * tick) / RATE, cfg)) {
      set("feedback", "Repeat ignored");
      return;
    }
    activate(d.selected, d.rescued);
  }
  function render() {
    if (!raw.length || (!inside && mode === "manual" && !press)) {
      drawing.style.display = "none";
      return;
    }
    drawing.style.display = "block";
    const p = point(),
      tip = on && press ? press.p : p;
    const t = on ? intent(steady, buttons) : undefined;
    const setPath = (el: Element, path: Point[], show: boolean) => {
      const points = show
        ? path
            .slice(-86)
            .map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`)
            .join(" ")
        : "";
      el.setAttribute("points", points);
    };
    setPath(links.raw, raw, trails !== "Stabilized");
    setPath(links.stable, steady, trails !== "Raw");
    links.tip.setAttribute("transform", `translate(${tip.x} ${tip.y}) scale(.91)`);
    links.tip.setAttribute("fill", on ? "#064c9f" : "#18283d");
    links.halo.setAttribute("visibility", on ? "visible" : "hidden");
    if (on) {
      const w = t ? t.w + 12 : 30,
        h = t ? t.h + 12 : 30;
      links.halo.setAttribute("x", String((t ?? p).x - w / 2));
      links.halo.setAttribute("y", String((t ?? p).y - h / 2));
      links.halo.setAttribute("width", String(w));
      links.halo.setAttribute("height", String(h));
      links.halo.setAttribute("rx", t ? "11" : "15");
    }
    const phase = flash ? (tick - flash.frame) / 24 : 1;
    links.flash.setAttribute("opacity", String(Math.max(0, 1 - phase)));
    if (flash && phase < 1) {
      links.flash.setAttribute("cx", String(flash.p.x));
      links.flash.setAttribute("cy", String(flash.p.y));
      links.flash.setAttribute("r", String(9 + 24 * phase));
      links.flash.setAttribute("stroke", flash.good ? "#145bc7" : "#b04000");
    }
  }
  function sample() {
    const auto = mode !== "manual";
    const check = buttons[0],
      submit = buttons[5];
    const time = tick / RATE;
    if (auto) {
      const origin = pt(check.x - 85, check.y - 82);
      const aim = pt(submit.x - 21, submit.y - 7);
      user =
        time < 1.65 ? tween(origin, check, (time - 0.05) / 0.96) : tween(check, aim, (time - 1.65) / 1.14);
    }
    const d = shake(time, level);
    const p = pt(user.x + d.x, user.y + d.y);
    raw.push(p);
    steady.push(hand(p));
    if (raw.length > 180) {
      raw.shift();
      steady.shift();
    }
    if (auto) {
      if (tick === 70 || tick === 190) down();
      if (tick === 73 || tick === 193) up();
    }
    tick++;
    if (tick % 6 === 0 && !confirmed) counters();
    if (spectrumVisible && tick % 12 === 0) plot(raw, steady);
    if (auto && tick >= 250) {
      if (!holdAssistance) on = !on;
      fresh();
    }
  }
  function frame(ms: number) {
    if (!last) last = ms;
    if (visible && (mode === "auto" || (mode === "manual" && inside))) {
      remaining += Math.min(100, ms - last);
      let changed = false;
      while (remaining >= 1000 / RATE) {
        remaining -= 1000 / RATE;
        sample();
        changed = true;
      }
      if (changed) render();
    }
    last = ms;
    requestAnimationFrame(frame);
  }
  function pointer(e: PointerEvent) {
    const b = field.getBoundingClientRect();
    user = pt(e.clientX - b.left, e.clientY - b.top);
  }
  function take(e: PointerEvent) {
    if (e.pointerType === "touch") return;
    if (!initialized) resize();
    const lastUser = user;
    pointer(e);
    const moving = norm(lastUser, user) > 0;
    if (!moving && mode !== "manual" && e.type !== "pointerdown") return;
    manual();
    if (!inside) {
      inside = true;
      field.classList.add("active");
      clearMotion();
      sample();
      render();
    }
  }
  function leave() {
    inside = false;
    press = undefined;
    active = false;
    field.classList.remove("active");
    render();
  }
  field.addEventListener("pointermove", take);
  field.addEventListener("pointerleave", leave);
  field.addEventListener("pointercancel", leave);
  field.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.pointerType === "touch") return;
    take(e);
    e.preventDefault();
    if (!on && level === "Off") raw[raw.length - 1] = user;
    down();
    active = true;
  });
  field.addEventListener("pointerup", (e) => {
    if (e.button !== 0 || !active || e.pointerType === "touch") return;
    pointer(e);
    if (!on && level === "Off") raw[raw.length - 1] = user;
    up();
    active = false;
  });
  for (const id of keys)
    el(id).addEventListener("click", (e) => {
      e.preventDefault();
      if (e.detail !== 0) return;
      manual();
      activate(id);
    });
  // A touch-only viewer can change the replay without switching into mouse mode.
  function updateSetting() {
    if (touch) {
      if (mode === "manual") mode = "paused";
      fresh();
      sample();
    } else {
      clearMotion();
      labels();
    }
    render();
  }
  onChoice("level", (v) => {
    if (!touch) manual();
    level = v as Level;
    updateSetting();
    if (!touch) set("feedback", level === "Off" ? "Using your motion" : "Replay ready");
  });
  onChoice("assist", (v) => {
    if (!touch) manual();
    holdAssistance = touch;
    on = v === "On";
    if (on && strength === 0) strength = 1;
    updateSetting();
    if (!touch) set("feedback", on ? "Assistance on" : "Assistance off");
  });
  onChoice("trails", (v) => {
    trails = v;
    labels();
    render();
  });
  slider.oninput = () => {
    const value = Number(slider.value);
    if (!touch) manual();
    holdAssistance = touch;
    strength = value / 100;
    on = strength > 0;
    updateSetting();
  };
  el("reset").onclick = () => {
    holdAssistance = false;
    mode = touch ? (mode === "auto" ? "auto" : "paused") : "manual";
    on = false;
    level = "Moderate";
    trails = "Both";
    strength = initialStrength;
    fresh();
    if (touch) sample();
    render();
    if (spectrumVisible) plot(raw, steady);
  };
  play.onclick = () => {
    if (mode === "auto") mode = "paused";
    else if (mode === "paused") mode = "auto";
    else {
      mode = "auto";
      holdAssistance = false;
      level = "Moderate";
      trails = "Both";
      on = false;
      strength = initialStrength;
      fresh();
    }
    labels();
    render();
  };
  reduced.onchange = () => {
    if (reduced.matches && mode === "auto") {
      mode = "paused";
      labels();
    }
  };
  const watch = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
  });
  watch.observe(field);
  new ResizeObserver(resize).observe(field);
  const visualization = el("spectrum");
  new IntersectionObserver(
    ([e]) => {
      spectrumVisible = e.isIntersecting;
      if (spectrumVisible) plot(raw, steady);
    },
    { rootMargin: "120px" },
  ).observe(visualization);
  new ResizeObserver(() => {
    if (spectrumVisible) plot(raw, steady);
  }).observe(visualization);
  fresh();
  let count = 0;
  const loadComplete = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries())
      if (
        loadComplete.loadEventEnd &&
        entry.startTime >= loadComplete.loadEventEnd &&
        /^https?:/.test(entry.name)
      )
        count++;
    set("requests", count);
  }).observe({ type: "resource" });
  return {
    get level() {
      return level;
    },
    get strength() {
      return strength;
    },
    apply(v: number) {
      manual();
      strength = v;
      initialStrength = v;
      on = v > 0;
      fresh();
      render();
    },
  };
}
