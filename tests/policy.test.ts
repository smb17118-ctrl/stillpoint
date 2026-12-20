import { strict as assert } from "node:assert";
import test from "node:test";
import weights from "../ml/weights.json" with { type: "json" };
import { pt, rect, type Target } from "../packages/core/math.ts";
import { canRescue, decide, policy, predictor, repeatGuard, unsafe } from "../packages/core/safety.ts";

const a = rect("a", "Hours", 30, 25, 40, 30),
  b = rect("b", "Details", 80, 25, 40, 30);
const pred = (target: Target) => ({ target, probability: 1, none: 0 });
test("direct hits are never reassigned to a stronger prediction", () => {
  assert.equal(decide(a, a, [a, b], pred(b), policy).selected, "a");
  assert.equal(decide(a, b, [a, b], pred(b), policy).selected, undefined);
  assert.equal(decide(pt(54, 25), b, [a, b], pred(a), policy).selected, undefined);
  assert.equal(decide(pt(47, 25), pt(54, 25), [a, b], pred(b), policy).selected, "a");
  assert.equal(decide(pt(47, 25), pt(54, 25), [a, b], pred(b), policy, false, true).selected, undefined);
});
test("only a narrow empty-space press and release can be rescued", () => {
  const p = pt(54, 25);
  assert.deepEqual(decide(p, p, [a, b], pred(b), policy), { selected: "b", rescued: true, endpoint: p });
  for (const q of [pt(-100, 0), pt(NaN, 8), pt(65, 25)]) {
    assert.equal(decide(p, q, [a, b], pred(a), policy).selected, undefined);
  }
  assert.equal(canRescue(p, a, policy, 0.69), false);
  assert.equal(canRescue(p, a, policy, NaN), false);
  assert.equal(canRescue(pt(65, 25), a, policy, 1), false);
  assert.equal(decide(p, p, [a], pred(b), policy).selected, undefined);
  assert.equal(decide(p, p, [a], pred(a), { ...policy, threshold: 1.01 }).selected, undefined);
});
test("a confidence score never authorizes risky or unlabeled actions", () => {
  for (const label of [
    "Delete",
    "Remove item",
    "PAY NOW",
    "buy",
    "Send",
    "Submit",
    "Confirm refill",
    "Unsubscribe",
    "Log out",
    "C o n f i r m",
    "ＰＡＹ",
    "Delete…",
    "결제",
    "구매",
    "enviar",
    "",
    "Checkout",
    "post",
    "Order now",
  ]) {
    const danger = { ...a, label };
    assert.ok(unsafe(danger), label);
    const near = pt(54, 25);
    assert.equal(decide(near, near, [danger], pred(danger), policy).selected, undefined);
    assert.equal(decide(danger, danger, [danger], pred(danger), policy).selected, "a");
    assert.equal(decide(pt(48, 25), near, [danger], pred(danger), policy).selected, undefined);
  }
});
test("repeat guard is local to a control, does not suppress a later click", () => {
  const blocked = repeatGuard();
  assert.equal(blocked("details", 110, policy), false);
  assert.equal(blocked("details", 180, policy), true);
  assert.equal(blocked("details", 510, policy), false);
  assert.equal(blocked("hours", 555, policy), false);
});
test("intent network includes none and is invariant under candidate permutation", () => {
  const predict = predictor(weights.intent);
  const path = Array.from({ length: 30 }, (_, i) => pt(30, 120 - 3 * i));
  assert.equal(predict(path, []).none, 1);
  const p = predict(path, [a, b]),
    q = predict(path, [b, a]);
  assert.equal(p.target?.id, "a");
  assert.deepEqual(p, q);
  assert.ok(p.probability > 0.5 && p.probability <= 1);
});
