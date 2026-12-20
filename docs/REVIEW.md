# Pre-submission review

This is a development record written by the coding agent. The timed readings below are self-assessments. There was no review by an event judge, independent tester or study participant. Fresh browser profiles reset page state. They cannot erase an author's familiarity with a project or reveal how the cursor feels in someone's hand.

## Sceptic's pass

The question for each claim was what a reader could reasonably infer from the most prominent wording, including the captions, before opening the methods.

| Claim under scrutiny | Evidence checked | Boundary or correction |
|---|---|---|
| A real recording drives the demo | [Data audit](DATA.md), [split](../ml/split.json), [replay](../results/replay.json) | The source is tablet pen motion. The analysis band may contain purposeful movements. Files proxy identity. Rotation, gain and simulated clicks belong to this demonstration. |
| A much lower miss rate | [Protocol](PREREGISTRATION.md), [run log](../results/test_runs.json), [participant summaries](../results/participants.json) | Lead with simulation and the amplified setting. Explain the target width and the press-and-release rule next to the chart. Intervals resample source files in pairs. No participant tested the software. |
| An advantage over classical filtering | [Validation grid](../results/classical.json), [selection](../results/selection.json), [analysis](EVALUATION.md) | Compare the learned filter alone against the best qualifying validation baseline. Distinguish guard and rescue. Similar training mixtures can favor the network. This is no claim of superiority over other products. |
| Stability, latency and generalization | [Model card](MODEL_CARD.md), [timing](../results/runtime.json), [parity tests](../tests/model.test.ts) | Separate filter lag on clean signals from batch compute time on the recorded machine. Rendering and human reaction are outside that timing. A smoother path can depart from intended motion. |
| No added tremor or unscaled drawings | [Study](../results/study.json), [controller calibration](../results/calibration.json) | The throughput check uses simulated feedback. The drawing check measures oscillation and deviation. Neither establishes everyday benefit, absence of harm or successful inference of intent. |
| Safe actions | [Policy tests](../tests/policy.test.ts), [extension test](../scripts/extension-test.ts), [safeguards](RESPONSIBLE_AI.md) | Distinguish a direct hit on the displayed cursor from a raw trail. Empty-space assistance is conditional. Too few redirects occurred to establish a low error bound. A page can mislabel an action. Keep the extension off for sensitive tasks. |
| Actual use and control | [Extension guide](../apps/extension/README.md), [tool checks](../scripts/tools-test.ts) | Added a reversible help disclosure on the public site. The toolbar helper works per enabled tab and leaves the native cursor in place. Saved settings cannot supply a confidence threshold. A deliberate repeat can be suppressed. |
| Private use and accessibility | [Browser checks](../scripts/browser.ts), [lab report](../results/site.json), [practice protocol](../submission/pilot/README.md) | Scope zero later requests to the main demo. The host gets initial requests, other websites can observe their own events, and install, downloads and exports are separate. Automated checks cannot certify accessibility. The timed pointing task requires a pointer. |
| Prevalence, targets, originality and rules | [Source ledger](CLAIMS.md), [prior work](REFERENCES.md), [decisions](DECISIONS.md) | Give differing prevalence estimates without converting them to demand. Include the target-size exceptions. Credit prior methods. Avoid priority claims or assigning an unconfirmed judging weight. |
| Demonstration versus evidence | [Storyboard](../results/storyboard.json), [example](../results/illustration.json), [media guide](MEDIA.md) | Severe opening clicks were staged. Moderate study attempts were prespecified. The pictured timed test uses automated input. No testimonial or pilot outcome is implied. |
| Authorship and credit | [AI disclosure](AI_DISCLOSURE.md), [notices](../THIRD_PARTY_NOTICES.md), [submission](../submission/devpost.md) | Describe the coding agent's contribution and source of the strategy credit. Leave unconfirmed human work unchecked. Preserve both data references, adaptation notices and code licences. |

## Visual checks

Compared the live stage on laptop and desktop, the narrow and wider phone layouts, the assisted finish, section links, keyboard focus and the captioned player. On phones, the mouse requirement now comes before the stage. Replay controls keep the animation usable without a mouse. At laptop width the form, switches, counters and recording credit fit above the fold.

Inspected the animated and static project covers, the video cover, and each gallery panel. Adjusted trail fading and pointer margins, moved the schematic near miss outside the button and replaced the extension scene with the actual project help disclosure. The popup is a separate capture. Kept the automation label on the example scorecard.

Decoded the entire H.264 file in strict mode. Inspected frames every five seconds, plus click moments in the opening, under the caption strip used in the final export. Checked that the recording credit, simulated study label, separate correction and click rules, exposed uncertainty and end links remain visible. No film frame supplies study data.

## Timed readings

[Review script](../scripts/review.ts) renders the story in a local Markdown preview and opens the deployed site in clean Chromium profiles. Devpost may apply different styling. The scores express an editorial judgment on a ten-point scale. They are excluded from product evidence.

<!-- rubric -->

### Reading 1

[Public site revision 5c39329](https://github.com/smb17118-ctrl/stillpoint/commit/5c393299f4cfdc56bb99abfba717194a60d64418) · 2026-12-20 · approximately 02:11:43–02:16:45 UTC

- **30 seconds** — The thumbnail and the working form make the two paths obvious, but the large simulated effect needs an immediate explanation of Moderate.
- **2 minutes** — The spectrum, guard, intent halo and timing make sense. The extension needs a concrete situation in which to try it. The duplicate rubric label distracts from the evidence.
- **5 minutes** — The registration, predictions, limits and task are checkable. The weakest link is everyday relevance. The architecture sketch shows an arrow inside the very control it is supposed to have missed.

| Criterion | Self-score out of 10 | Reason |
|---|---:|---|
| Innovation & Creativity | 9 | Recorded motion, a live comparison, a visible target prediction and a filter interface are a distinctive combination with the antecedents credited. |
| Technical Implementation | 9 | The source split, protocol history, matched simulation and parity tests make the claim inspectable within the assumptions of the controller. |
| Real-World Impact | 7 | The audience is clear, but a reader has to imagine a useful low-risk action and there is no user study. |
| Functionality & Execution | 8 | The short demo and local exercise work, though the extension's benefit and scope are harder to see. |
| Presentation & Documentation | 8 | The film and guided narrative are readable, but the baseline context is easy to miss and one diagram conflicts with the rule. |

Explained the amplified task near the result, removed the rubric speculation from the guide, added and tested an expandable help panel, clarified the per-tab limit and corrected the diagram.

### Reading 2

[Public site revision 5a50184](https://github.com/smb17118-ctrl/stillpoint/commit/5a501847a87ac2d386de625bf0eefe82de804829) · 2026-12-20 · approximately 02:24:26–02:29:30 UTC

- **30 seconds** — The opening shows a miss and a direct hit. The lead now explains small targets, amplified pen motion and simulated clicks. The laptop view includes the source credit.
- **2 minutes** — The spectrum and ablations explain the role of the stabilizer. The help disclosure gives a low-risk extension example alongside the native-pointer limitation. The personal comparison has a separate purpose.
- **5 minutes** — I can trace the protocol and distinguish the staged illustration from the study and possible harms. Installation takes extra steps. Comfort, safety and sustained use still need direct study.

| Criterion | Self-score out of 10 | Reason |
|---|---:|---|
| Innovation & Creativity | 9 | The same motion can be inspected as a reach, a spectrum and a prediction, with an open way to compare a different filter. |
| Technical Implementation | 9 | The model comparison has fixed inputs and a public decision history, with a deliberately narrow simulation limiting generality. |
| Real-World Impact | 8 | An independently usable practice task, per-tab help and private comparison make the intended benefit concrete, while the absence of human evidence limits this score. |
| Functionality & Execution | 9 | The stage fits and responds, the offline option is separate and the tab helper now has an end-to-end practice path, though installation is manual. |
| Presentation & Documentation | 9 | The first screen, recorded examples and limits now agree, with the final Devpost rendering still dependent on the platform. |

Stopped after this reading. The remaining questions require human input. Keep the prototype framing and avoid adding unsupported claims.
