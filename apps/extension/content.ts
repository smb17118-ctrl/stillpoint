import weights from "../../ml/weights.json" with { type: "json" };
import { gap, hit, norm, type Point, pt, rect, type Target } from "../../packages/core/math.ts";
import { decide, type Policy, policy, predictor, repeatGuard, unsafe } from "../../packages/core/safety.ts";
import selected from "../../results/selection.json" with { type: "json" };

interface PageWorld {
  legatoHelper?: true;
}
const world = globalThis as PageWorld;
const actionable =
  'a,button,input,select,textarea,video,audio,canvas,label,summary,iframe,object,embed,[contenteditable],[draggable="true"],[role],[tabindex],[onclick],[data-action],[data-testid*="button"],[aria-haspopup]';
const candidates = 'summary,button,[role="tab"],a[href^="#"]';
const simple =
  /^(?:(?:view|show|hide|more|open|toggle) )?(?:details|hours|information|instructions|contents|help|description|examples|overview|comments|options|filters|menu|more|less|navigation|transcript|captions|answer|sidebar|chapters|hint|history|next|previous|zoom in|zoom out|play|pause)(?:\s*[+−-])?$/i;
type Control = Target & { node: HTMLElement };
type Press = {
  p: Point;
  at: number;
  path: Point[];
  targets: Control[];
  direct: Control | undefined;
  blank: boolean;
  url: string;
};
type Gesture = Press & { up: Point; emptyRelease: boolean; upAt: number };
function safeControl(node: HTMLElement, id: string): Control | undefined {
  if (
    node.closest(
      "form,dialog,[role=dialog],[role=alertdialog],[aria-disabled=true],[inert],[hidden],[aria-hidden=true],[contenteditable],fieldset[disabled]",
    )
  )
    return;
  if (node.matches(":disabled,[disabled],[download],[form],[formaction],[aria-busy=true],[data-danger]"))
    return;
  const style = getComputedStyle(node);
  if (style.pointerEvents === "none" || style.visibility !== "visible" || Number(style.opacity) < 0.85)
    return;
  const r = node.getBoundingClientRect();
  if (
    r.width < 8 ||
    r.height < 8 ||
    r.width > innerWidth * 0.97 ||
    r.height > 140 ||
    r.right < 0 ||
    r.bottom < 0 ||
    r.top > innerHeight ||
    r.left > innerWidth
  )
    return;
  const label = (node.getAttribute("aria-label") || node.innerText || node.title || "")
    .trim()
    .replace(/\s+/g, " ");
  const target = { ...rect(id, label, r.left + r.width / 2, r.top + r.height / 2, r.width, r.height), node };
  if (
    unsafe(target) ||
    label.length > 96 ||
    unsafe({
      ...target,
      label: [
        node.innerText,
        node.title,
        node.id,
        node.getAttribute("name"),
        node.getAttribute("aria-label"),
        node.getAttribute("href"),
      ].join(" "),
    })
  )
    return;
  if (node instanceof HTMLAnchorElement) {
    const href = node.getAttribute("href");
    if (
      !simple.test(label) ||
      !href?.startsWith("#") ||
      href.length === 1 ||
      node.target ||
      !document.getElementById(href.slice(1))
    )
      return;
  } else if (node.tagName === "SUMMARY") {
    if (node.parentElement?.tagName !== "DETAILS" || node.querySelector(actionable)) return;
  } else if (node.getAttribute("role") === "tab") {
    if (!simple.test(label) || !node.getAttribute("aria-controls") || !node.closest('[role="tablist"]'))
      return;
  } else if (!(node instanceof HTMLButtonElement) || node.type !== "button" || !simple.test(label)) return;
  const top = document.elementFromPoint(target.x, target.y);
  if (!top || !node.contains(top)) return;
  return target;
}
function direct(e: Event) {
  return e
    .composedPath()
    .find(
      (n) =>
        n instanceof Element &&
        (n.matches(actionable) || (n instanceof HTMLElement && typeof n.onclick === "function")),
    ) as HTMLElement | undefined;
}
function background(e: Event) {
  if (
    direct(e) ||
    e.composedPath().some((n) => n instanceof Element && (n.shadowRoot || n.localName.includes("-")))
  )
    return false;
  const el = e.target;
  if (!(el instanceof HTMLElement) || el.shadowRoot || el.localName.includes("-")) return false;
  if (!/^(DIV|MAIN|BODY|SECTION|P|ASIDE|ARTICLE|SPAN|NAV|HEADER|FOOTER|UL|LI|DETAILS|HTML)$/.test(el.tagName))
    return false;
  return ["default", "auto", "text"].includes(getComputedStyle(el).cursor);
}
function install() {
  const score = predictor(weights.intent);
  let active = false,
    cfg: Policy = policy;
  let overlay: HTMLDivElement | undefined;
  let controller: AbortController | undefined;
  let path: Point[] = [],
    lastTime = -Infinity;
  let activePress: Press | undefined, gesture: Gesture | undefined;
  let skipRepeat = repeatGuard();
  const idMap = new WeakMap<HTMLElement, string>();
  let index = 0,
    handle = 0;
  function nearby(p: Point) {
    const elements = document.querySelectorAll<HTMLElement>(candidates);
    const items: Control[] = [];
    for (let j = 0; j < Math.min(elements.length, 500); j++) {
      const node = elements[j];
      const b = node.getBoundingClientRect();
      if (p.x < b.left - 120 || p.x > b.right + 120 || p.y < b.top - 120 || p.y > b.bottom + 120) continue;
      if (!idMap.has(node)) idMap.set(node, String(++index));
      const t = safeControl(node, idMap.get(node)!);
      if (t) items.push(t);
    }
    return items.sort((a, b) => gap(p, a) - gap(p, b)).slice(0, 8);
  }
  function show() {
    if (!active || !path.length || !overlay) return;
    const p = path[path.length - 1],
      targets = nearby(p);
    const prediction = score(path, targets);
    const t = hit(p, targets) ?? prediction.target;
    if (!t || gap(p, t) > Math.max(22, cfg.radius * 2) || prediction.probability < 0.5) {
      overlay.hidden = true;
      return;
    }
    overlay.hidden = false;
    Object.assign(overlay.style, {
      left: `${t.x - t.w / 2 - 5}px`,
      top: `${t.y - t.h / 2 - 5}px`,
      width: `${t.w + 10}px`,
      height: `${t.h + 10}px`,
    });
  }
  function clear() {
    gesture = undefined;
    activePress = undefined;
    path = [];
    lastTime = -Infinity;
    if (overlay) overlay.hidden = true;
  }
  function stop() {
    active = false;
    controller?.abort();
    clear();
    cancelAnimationFrame(handle);
    handle = 0;
    overlay?.remove();
    overlay = undefined;
    skipRepeat = repeatGuard();
  }
  function move(e: PointerEvent) {
    if (!e.isTrusted || e.pointerType !== "mouse") return;
    if (performance.now() - lastTime > 350) path = [];
    lastTime = performance.now();
    path.push(pt(e.clientX, e.clientY));
    if (path.length > 60) path.shift();
    if (!handle)
      handle = requestAnimationFrame(() => {
        handle = 0;
        try {
          show();
        } catch {
          clear();
        }
      });
  }
  function ordinary(e: MouseEvent) {
    return e.isTrusted && e.button === 0 && !e.altKey && !e.shiftKey && !e.ctrlKey && !e.metaKey;
  }
  function down(e: PointerEvent) {
    activePress = undefined;
    gesture = undefined;
    if (!ordinary(e) || e.pointerType !== "mouse" || e.defaultPrevented) return;
    const p = pt(e.clientX, e.clientY),
      targets = nearby(p);
    const directHit = targets.find((t) => t.node === direct(e));
    const blank = background(e);
    if (!directHit && !blank) return;
    const history = performance.now() - lastTime > 350 ? [] : path.slice(-59);
    activePress = {
      p,
      targets,
      path: [...history, p],
      direct: directHit,
      at: performance.now(),
      blank,
      url: location.href,
    };
  }
  function up(e: PointerEvent) {
    const d = activePress;
    activePress = undefined;
    if (!d || !ordinary(e) || e.pointerType !== "mouse" || performance.now() - d.at > 520) return;
    gesture = { ...d, up: pt(e.clientX, e.clientY), emptyRelease: background(e), upAt: performance.now() };
  }
  function click(e: MouseEvent) {
    const d = gesture;
    gesture = undefined;
    if (
      !d ||
      !active ||
      !ordinary(e) ||
      !e.detail ||
      e.defaultPrevented ||
      location.href !== d.url ||
      performance.now() - d.upAt > 130 ||
      getSelection()?.toString()
    )
      return;
    const directNode = direct(e);
    if (directNode) {
      const t = d.targets.find((t) => t.node === directNode);
      if (t && d.direct === t && safeControl(t.node, t.id) && skipRepeat(t.id, performance.now(), cfg)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      return;
    }
    if (!background(e) || !d.emptyRelease || norm(d.p, d.up) > cfg.slip || d.path.length < 2) return;
    if (!d.blank && !d.direct) return;
    const predicted = score(d.path, d.targets);
    const result = decide(d.p, d.up, d.targets, predicted, cfg);
    const target = d.targets.find((t) => t.id === result.selected);
    if (!target || (!result.rescued && target !== d.direct) || (result.rescued && (!d.blank || d.direct)))
      return;
    const now = safeControl(target.node, target.id);
    if (
      !now ||
      now.label !== target.label ||
      norm(now, target) > 1 ||
      now.w !== target.w ||
      now.h !== target.h ||
      !target.node.isConnected
    )
      return;
    if (skipRepeat(target.id, performance.now(), cfg)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    target.node.click();
  }
  function start() {
    stop();
    active = true;
    controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    overlay = document.createElement("div");
    overlay.dataset.legatoHalo = "active";
    overlay.hidden = true;
    overlay.setAttribute("aria-hidden", "true");
    Object.assign(overlay.style, {
      position: "fixed",
      zIndex: "2147483647",
      pointerEvents: "none",
      boxSizing: "border-box",
      border: "3px solid #075cce",
      borderRadius: "11px",
      boxShadow: "0 0 0 2px #fff, 0 0 0 5px #075cce25",
    });
    document.documentElement.append(overlay);
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerdown", down, options);
    window.addEventListener("pointerup", up, options);
    window.addEventListener("click", click, options);
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") stop();
      },
      options,
    );
    for (const ev of ["scroll", "resize", "blur", "pointercancel", "dragstart"])
      window.addEventListener(ev, clear, options);
    window.addEventListener("pagehide", stop, options);
  }
  chrome.runtime.onMessage.addListener((msg, sender, respond) => {
    if (sender.id !== chrome.runtime.id || msg.channel !== "legato-v1") return;
    if (msg.type === "start" || msg.type === "adjust") {
      const next = msg.policy as Policy;
      if (
        !(
          next.radius <= 12 &&
          next.radius >= 0 &&
          next.slip <= 12 &&
          next.slip >= 0 &&
          next.repeatMs <= 350 &&
          next.repeatMs >= 90 &&
          next.threshold >= selected.cfg.threshold &&
          next.threshold <= 1
        )
      )
        return;
      cfg = next;
      if (msg.type === "start") start();
    } else if (msg.type === "stop") stop();
    respond({ active });
  });
}
if (!world.legatoHelper) {
  world.legatoHelper = true;
  install();
}
