# Trial the Chrome extension

An opt-in Manifest V3 prototype. It can highlight a nearby control and help a small miss reach a low-risk action. It does not replace the native pointer or enable browser-wide stabilization. Try it on a disposable practice page first.

## Install from the project

1. Download [the ZIP](../../submission/downloads/legato-pointer-extension.zip) using **Download raw file** or get the same file from [Releases](https://github.com/smb17118-ctrl/stillpoint/releases/latest). Extract it and keep the folder.
2. In desktop Chrome open `chrome://extensions`. Turn on **Developer mode**, choose **Load unpacked**, then select the extracted folder containing `manifest.json`. Do not choose the source directory. An organization may disable this feature.
3. Open the [public experiment](https://smb17118-ctrl.github.io/stillpoint/#try-extension). Choose **Extensions** in the toolbar, select the extension, and press **Enable on this tab**. Approach the left edge of the “Details” disclosure under “Try a near miss here” with the mouse. A blue outline indicates a suggestion. Click just outside its left edge. The panel may expand if the score clears the stricter action threshold. A missing suggestion or action is expected on many controls.
4. Open the icon again for strength and **Personal settings**. Strength scales rescue distance and slip tolerance. Setting it to zero stops assistance. Calibration is optional. Hold on the dot, try the moving targets and choose **Save settings**. **Delete settings** resets the saved calibration.
5. To stop, press **Escape** on the page, choose **Turn off on this tab** or reload. Other enabled tabs have independent switches. To uninstall, choose **Remove** in `chrome://extensions`. Delete the extracted folder if no longer needed.

## What can change

The helper protects direct clicks from redirection. It may suppress a rapid repeat, keep a safe press despite a small slip, or relay an ordinary primary click on empty space to a nearby allowed target. This uses the shared intent model and selected confidence threshold. Advice is less strict than activation. It considers a bounded set of visible top-level disclosures, in-page anchors, tabs and explicitly labelled non-submit buttons. The button vocabulary is intentionally small. There is no drag support. Sites may reject a synthetic click, intercept events, use invisible controls, or give an unsafe action a misleading label.

**Do not enable on sensitive, financial, medical, messaging or destructive workflows.** This is a heuristic. A website can implement arbitrary behavior behind any element. No label filter or model can guarantee safety. Modified clicks, key commands and page navigation are outside the target assistance behavior. The helper will not attach to restricted browser pages.

Only `activeTab` and `scripting` are requested. No host list, automatic injection, background worker or telemetry. The popup injects a bundled script when explicitly enabled. No motion history is saved. Local preferences are stored on the extension popup’s own origin, separately from demo settings. The storage API would need another permission. A host page can still observe ordinary input, the outline and resulting clicks or make its own network requests.

## Build and test

From the root, run `npm ci`, `npx playwright install chromium`, `npm run build`, then `npm run e2e`. Load the generated `work/extension` folder if developing. The test uses a fresh test-only Chromium profile and its debugging pipe to operate the actual action popup and the installed extension, with no additional extension permissions. It checks an empty-space rescue, direct neighbor, form, destructive and modified clicks, repeat suppression, release slip and Escape. It never connects to your browser profile.
