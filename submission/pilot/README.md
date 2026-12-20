# A ten-minute pointing pilot

This is a voluntary usability exercise with three to five adults. It cannot demonstrate medical effects, clinical safety or accessibility for a population. It is fine to skip it. Do not approach patients, recruit through a care relationship or ask for diagnoses. Get any permissions required by your setting. Use your own practice computer, with the Chrome helper off. Keep zoom, display size and mouse settings unchanged. Use the offline HTML to avoid a host connection. Do not retain names, contact details, photos, recordings, pointer traces, device identifiers or a list linking people to files.

## Read aloud before starting · minutes 0–2

> Would you like to try a short computer pointing exercise? We are checking a prototype, not testing you. It adds an optional replay of pen movement, which might be distracting or uncomfortable. You can pause or stop at any time without giving a reason. We do not collect medical information or record the screen. With your permission we would keep anonymous click totals and the order of the rounds locally, and might publish only a group summary for the hackathon. You can ask us to discard your counts before they are combined. After anonymous aggregation we cannot identify your results. Please tell me if you want to stop. Do you agree to take part and to that use of your anonymous counts?

Proceed only after a clear yes. Do not record the answer or the person's identity. Someone who declines can still watch or try the demo privately. Do not save their counts.

## Practice · minutes 2–3

Open **Self-test**. Explain how to click the filled circle on the ring and how to pause or press Escape. Try a few targets, then stop this practice round. The stage and the exercise are separate. Neither requires calibration.

## Two paired runs · minutes 3–7

- Give each session a sequential code such as `p1` that has no key. Alternate the first replay setting across sessions. Start odd sessions with **Off**, even sessions with **Moderate**. The software randomly chooses the order of assistance within each run. Do not restart because a result looks surprising.
- Choose **Off** or **Moderate** under **Choose a replay** and press **Start 60-second test**. Ask the volunteer to aim comfortably for the filled target and keep going. There are two 30-second periods with brief countdowns. A miss leaves the target in place.
- With permission, choose **Export JSON** and save locally under `submission/pilot/data/p1-off.json` or `p1-moderate.json`. Choose **Clear & restart**. Offer a rest. Repeat with the other replay. Never save an incomplete pair. Delete withdrawn exports, including browser download copies.

## Debrief and cleanup · minutes 7–10

Ask which setting felt easier and whether they noticed lag, an unexpected click or fatigue. Invite suggestions without recording personal details. Confirm whether to keep the two anonymous files. Do not quote a comment without specific permission and agreement on the exact wording. Remove stray downloads. After checking the group summary and resolving withdrawal requests, delete the raw exports. Keep the folder out of version control.

## Local analysis

Use only real, consented exports in `data/`. With Node 24 from the repository root run `npm run pilot` (or `node run.mjs pilot`). Validation rejects extra fields, missing pairs, inconsistent conditions, empty rounds and unrecognized filenames. The command writes only an aggregate to `results/pilot.json` and its paragraph to `work/pilot.md`. Run `npm run docs` to regenerate the README and Devpost draft while the pairs are present. Review the wording and denominators before sharing any aggregate. Do not push personal files. The original study and its results never change.

For each replay report the mean of individual miss proportions and the mean number of successful selections per second. Include all complete pairs, both favorable and unfavorable. The Off comparison is an exploratory check for slower or less accurate pointing on real motion. It is different from the simulator's throughput test. Suppressed repeats are not counted as attempts. Learning, order, pace, the fixed target size and a small convenience sample limit interpretation. Never combine these observations with the simulated results.
