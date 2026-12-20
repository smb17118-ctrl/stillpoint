# Reproducing the visual demonstration

Watch [deterministic playback](https://smb17118-ctrl.github.io/stillpoint/director/) or the [encoded film](../submission/video/legato-pointer.mp4). The web preview is a scripted player with a seek bar and a text transcript. It has no external assets or audio.

## From the repository root

Install Node 24, npm and Python 3.14 with a CPU build of PyTorch available. In a new clone run the following in order. The media-only path needs the JavaScript dependencies, Playwright Chromium and FFmpeg. It does not require training or access to the data archive.

~~~sh
npm ci
npx playwright install chromium
npm run build
npm run images
npm run video
npm run submission-check
~~~

Use `npm run setup` before building if you want the reference Python environment and the bundled imageio-ffmpeg executable. The scripts use that executable when present, otherwise `ffmpeg` on PATH. The `FFMPEG` environment variable can point to a local FFmpeg build with libx264. From a prepared checkout `node run.mjs video` works without a separate npm command. Place an optional recording in `submission/video/voiceover.wav` before rendering. Both the silent and narrated renders use the same output filename. The supplied [narration](../submission/video/narration.md) and [subtitles](../submission/video/captions.srt) come from the same cue data. No speech is synthesized.

- [Motion script](../apps/web/director/motion.ts) uses the same held-out pen excerpt as the main demo. The editorial orientation is fixed, using Severe scaling. It adds that displacement to a scripted reach. The [storyboard](../results/storyboard.json) includes the raw and corrected press and release coordinates and decision results. No output is forced into a control. The capture script asserts the intended sequence and fails if the decisions change.
- Click timing and aim were deliberately chosen to make the two misses and neighboring Cancel easy to see. There are brief holds on click frames. The corrected sequence stops at the first successful direct hit. This illustrates a mechanism. The headline experiment uses the entirely separate frozen controller, pairing and all preregistered attempts.
- The app's director uses the same motion and scoring modules and a larger rendering of the fictional controls. It draws charts from results JSON and scripted input. The plotted spectra use the same log scale with a lower display limit. Camera framing, scripted input, illustrative network links and holds are presentation choices.
- The extension screen is an actual capture of the project website with the extension enabled. Its popup is shown alongside, with a drawn address header. The personal comparison shows controlled Playwright pointer input and a fixed display order in an isolated capture profile. [Its export](../results/illustration.json) is separate from the pilot tool. No person supplied this example.
- For repeatable packaging, the [source captures](../apps/web/director/captures) are included. Recreate them from a local build with `npm run capture`, or from our deployed project page for the extension with `npm run capture -- --live`. Run `npm run build` again before rendering. OS font rendering, browser versions and encoder builds can affect pixels and file hashes.
- [Rendering](../scripts/media.ts) requests the individual frames in order through Playwright. FFmpeg consumes the frame stream and writes an H.264 MP4. A separate palette pass encodes the looping GIF. Video and images are checked from their binary headers. The film has hard-coded English captions so it can be understood without sound.

Motion is adapted by filtering, resampling, rotating and scaling from the UCI collection by Isenkul and collaborators, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [the required citations and credits](../THIRD_PARTY_NOTICES.md).

## Check the package

Run `npm run submission-check` from a full clone with the locked Node dependencies. It builds the static pages and extension, compares generated text, maps rendered figures to the stored inputs, inspects the subtitle sequence, parses the media headers and checks file digests. The MP4 check reads the video track, codec, dimensions, sample counts and timing table. The GIF check counts frames and delays. The saved [manifest](../results/media.json) covers the distributed media and the principal experiment files behind the illustrations. The image and film commands refresh the manifest when rendering. Inspect regenerated media before sharing.

`npm run review` opens the local Markdown preview and the built site in isolated Chromium profiles. It leaves screenshots in work/review/. Add `-- --live` to review the deployed site instead. The preview is a reading aid. Devpost may style Markdown differently. `npm run links` resolves local targets, anchors, Git objects, intended release resources and the external source ledger without network access. After publication, `npm run links -- --online` checks the public project links and distribution files. For a separate check of the outside sources in the submission, `npm run links -- --references` reports actual HTTP statuses. Services can challenge automated clients. In that case read the original entry separately. These reviewer commands are outside the product.

## Prepare local release files

From a clean, fully committed clone with dependencies installed, run `npm run verify` followed by `npm run release`. The latter writes files under release/ and never publishes them. The submission ZIP uses the committed public files, the standalone HTML page, a source revision note and the selected form fields under copy/. Compare the fields with the original write-up after any author edits. The kit has no Git history, so clone the repository to verify chronology.

The release task checks all archive members after compression and emits a checksum list for the ZIP, extension, HTML, MP4 and subtitles. The project brief, raw recordings, pilot exports, local audio source and build environment are excluded. A recording mixed into a film is part of that film. Review it before sharing.
