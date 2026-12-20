import { layoutFeatures } from "./features.ts";
import { finite, gap, hit, norm, type Point, type Target } from "./math.ts";
import { compile, type Network } from "./network.ts";
import type { Decision, Trial } from "./simulator.ts";

export type Policy = { radius: number; slip: number; repeatMs: number; threshold: number };
export const policy: Policy = { radius: 12, slip: 10, repeatMs: 235, threshold: 0.7 };
export type Prediction = { target?: Target; probability: number; none: number };
export type Predictor = (path: Point[], targets: Target[]) => Prediction;
export function predictor(net: Network): Predictor {
  const f = compile(net);
  return (path, targets) => {
    const list = layoutFeatures(path, targets);
    const scores = list.map((row) => f(row.z));
    const best = Math.max(0, ...scores);
    const total = Math.exp(-best) + scores.reduce((s, x) => s + Math.exp(x - best), 0);
    if (!Number.isFinite(total) || best <= 0) return { probability: 0, none: 1 / total };
    return { target: list[scores.indexOf(best)]?.t, probability: 1 / total, none: Math.exp(-best) / total };
  };
}

const restricted =
  /delet|remov|pay|purchas|buy|send|submit|confirm|unsubscribe|cancel|discard|erase|transfer|share|publish|post|withdraw|place\s*order|checkout|check\s*out|order|sign|logout|log\s*out|close|disconnect|disable|clear|reset|destroy|accept|allow|approve|agree|save|book|donat|subscribe|update|apply|upload|install|report|block|commit|proceed|register|archive|redeem|billing|shipping|account|cart|password|비밀번호|삭제|확인|결제|전송|보내|주문|제출|구매|해지|탈퇴|구독|취소|eliminar|pagar|enviar|comprar|borrar|supprimer|envoyer|löschen|entfernen|删除|支付|送信|購入|消去/iu;
export function unsafe(t: Target) {
  const label = t.label
    .normalize("NFKC")
    .replace(/[\p{Cf}\p{Cc}]/gu, "")
    .trim();
  return !!t.unsafe || !label || restricted.test(label) || restricted.test(label.replace(/[^\p{L}]/gu, ""));
}
export function canRescue(p: Point, t: Target, cfg: Policy, prob: number) {
  return (
    finite(p) &&
    !unsafe(t) &&
    Number.isFinite(prob) &&
    prob >= cfg.threshold &&
    prob <= 1 &&
    gap(p, t) > 0 &&
    gap(p, t) <= cfg.radius
  );
}
/** Direct hits are never reclassified. A conflicting release cancels the gesture. */
export function decide(
  down: Point,
  up: Point,
  targets: Target[],
  prediction: Prediction,
  cfg: Policy,
  guard = true,
  rescue = true,
): Decision {
  const endpoint = guard ? down : up;
  const a = hit(down, targets),
    b = hit(up, targets);
  const miss = { endpoint, rescued: false };
  if (!finite(down) || !finite(up)) return miss;
  if (a || b) {
    if (a && (a === b || (!b && guard && !unsafe(a) && norm(down, up) <= cfg.slip)))
      return { ...miss, selected: a.id };
    return miss;
  }
  const t = prediction.target;
  if (
    rescue &&
    t &&
    targets.includes(t) &&
    norm(down, up) <= cfg.slip &&
    canRescue(down, t, cfg, prediction.probability)
  ) {
    return { endpoint, rescued: true, selected: t.id };
  }
  return miss;
}
export function assist(score: Predictor, cfg: Policy, guard = true, rescue = true) {
  return (t: Trial): Decision => {
    if (t.timeout) return { endpoint: guard ? t.press : t.release, rescued: false };
    const pred = rescue
      ? score(t.path.slice(Math.max(0, t.pressFrame - 59), t.pressFrame + 1), t.targets)
      : { probability: 0, none: 1 };
    return decide(t.press, t.release, t.targets, pred, cfg, guard, rescue);
  };
}
export function repeatGuard() {
  let last = -Infinity,
    key = "";
  return (target: string, ms: number, cfg: Policy) => {
    if (target === key && ms >= last && ms - last < cfg.repeatMs) return true;
    key = target;
    last = ms;
    return false;
  };
}
