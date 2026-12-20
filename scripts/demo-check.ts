import { strict as assert } from "node:assert";
import split from "../ml/split.json" with { type: "json" };
import r from "../results/replay.json" with { type: "json" };
import { save } from "./io.ts";
import { runFixture } from "./replicate.ts";

assert(split.test.includes(r.id));
// Fixed public stage demonstration. No model selection, cohort estimate or benchmark revision.
save("results/interactive.json", {
  purpose: "Public browser code check. Demonstration only, separate from the registered evaluation.",
  id: r.id,
  expected: runFixture({ id: r.id, traces: [r] }),
});
