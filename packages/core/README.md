# Open pointing benchmark

The controller reaches for ring targets or fictional form controls while feedback is delayed. A scaled, rotated pen displacement is added at each fixed simulation tick. The filter's output goes back into the loop, so the next movement can change. We pair random sources across methods. See the [frozen analysis plan](../../docs/PREREGISTRATION.md), [data sheet](../../docs/DATA.md) and [interpretation](../../docs/EVALUATION.md).

## Try another filter

From the repository root with Node 24, put the following in `work/my-filter.ts`. The included excerpt is validation data, never the locked test set.

```ts
import {score, vSeed} from '../packages/core/benchmark.ts';
import {type FilterFactory, identity} from '../packages/core/math.ts';
import {safe} from '../packages/core/filters.ts';
import q from '../results/quick.json' with {type:'json'};

const myFilter: FilterFactory = () => {
  let previous: {x: number, y: number} | undefined;
  return safe((p) => {
    if (!previous) previous = p;
    previous = {x: 0.7 * p.x + 0.3 * previous.x, y: 0.7 * p.y + 0.3 * previous.y};
    return previous;
  });
};
for (const filter of [identity, myFilter]) console.log(score([q.data], filter, vSeed));
```

Run `node work/my-filter.ts`. Each factory must return a fresh causal filter for one reach. It sees the current 2D raw point in CSS pixels at 60 Hz, without future samples or intended coordinates. Return the displayed point. The safety wrapper clamps displacement and falls back to raw on errors. For full per-attempt traces call `generate(source, seed, factory, level, layout)`. Pass the result to `summarize` in `simulator.ts` for movement time, effective throughput, re-entries, efficiency and misses. Replacing the decision function is a separate experiment.

## Compare fairly

The web button and `npm run eval-quick` use `scripts/replicate.ts`. Each short run covers one ring cycle per geometry. The web version uses only the public demo excerpt. CI uses an independent validation excerpt for its numerical regression check. The `score` example above runs the longer default schedule. Neither is an estimate on unseen people. Retain the participant split, pair traces and seeds, select only on validation and register any new endpoint and comparison before running a new frozen evaluation. Keep independent reproductions separate from the original results. Please report misses and delay together.

The code is MIT. The displacement excerpts are adapted UCI data under CC BY 4.0. See [notices](../../THIRD_PARTY_NOTICES.md). This task approximates pointing behavior. A success here cannot replace consensual testing with people.
