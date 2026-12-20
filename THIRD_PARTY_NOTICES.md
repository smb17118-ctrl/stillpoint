# Third-party notices

## Motion data
M. Isenkul, B. Sakar and P. PhD. (as credited by UCI). *Parkinson Disease Spiral Drawings Using Digitized Graphics Tablet*. [UCI Machine Learning Repository](https://doi.org/10.24432/C5Q01S), [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Changes include exclusion of ambiguous and repeated tests, resampling, band-pass filtering, scaling, trimming and quantization. Derived traces retain CC BY 4.0. No endorsement is implied. The MIT code license does not relicense the recordings.

UCI requests both references below. The second concerns speech data. That dataset is not used here.

- M. E. Isenkul, B. E. Sakar and O. Kursun. *Improved spiral test using digitized graphics tablet for monitoring Parkinson's disease.* ICEHTM, 2014, pp. 171–175.
- B. Erdogdu Sakar, M. Isenkul, C. O. Sakar, A. Sertbas, F. Gurgen, S. Delil, H. Apaydin and O. Kursun. *Collection and Analysis of a Parkinson Speech Dataset with Multiple Types of Sound Recordings.* IEEE Journal of Biomedical and Health Informatics 17(4), 2013, pp. 828–834.

## Presentation
System fonts only. Diagrams, marks, scripted movements and interface artwork were created here. Replayed paths incorporate the attributed pen recordings. No external fonts, icon packs, stock images, music or sound effects.

<!-- generated inventory -->

## Toolchain and libraries

The page and extension bundle first-party TypeScript, original UI, model parameters and project-generated data. No external JavaScript runtime, copied weights, font files, audio recordings, stock imagery or tracking code are distributed. The motion data above have their own terms. System fonts are rendered with the operating system's installed fonts.

Development tools run separately. The tools and their dependencies are not incorporated into the downloadable web application, extension or video. The following inventory includes optional platform variants in the dependency lock. Version-specific notices travel with each installed package. Scientific wheels include their own third-party notices, for example the numerical libraries in NumPy and SciPy.

- Node.js, MIT with its bundled component licenses. CPython, PSF License Version 2 and historic notices. pip, MIT. Git, GPL-2.0. npm CLI, Artistic-2.0.
- Chrome for Testing and Chromium headless shell, supplied by Playwright for testing and rendering. The Chromium project has a BSD-style license and component credits. Browser binaries remain external.
- FFmpeg for encoding, supplied by imageio-ffmpeg. The Windows reference executable reports GPL-3.0-or-later and includes the GPL x264 encoder. The executable and codecs are not shipped.
- GitHub Actions checkout, setup-node, upload-pages-artifact and deploy-pages, each MIT. Exact action references are in the workflow.
- Generative AI services are development assistance only. See docs/AI_DISCLOSURE.md. No AI service is called by the demo.

### Python environment

| Package and version | Declared license |
|---|---|
| `numpy@2.4.3` | BSD-3-Clause AND 0BSD AND MIT AND Zlib AND CC0-1.0 |
| `scipy@1.17.1` | BSD-3-Clause |
| `torch@2.11.0` | BSD-3-Clause |
| `imageio-ffmpeg@0.6.0` | BSD-2-Clause |
| `pillow@12.2.0` | MIT-CMU |
| `filelock@4.7.0` | MIT |
| `fsspec@2026.9.0` | BSD-3-Clause |
| `Jinja2@3.1.6` | BSD-3-Clause |
| `MarkupSafe@3.0.4` | BSD-3-Clause |
| `mpmath@1.3.0` | BSD-3-Clause |
| `networkx@3.7` | BSD-3-Clause |
| `setuptools@81.0.0` | MIT |
| `sympy@1.14.0` | BSD-3-Clause |
| `typing_extensions@4.16.0` | PSF-2.0 |

### JavaScript build, test and media environment

| Package and version | Declared license |
|---|---|
| `@biomejs/biome@2.4.8` | MIT OR Apache-2.0 |
| `@biomejs/cli-darwin-arm64@2.4.8` | MIT OR Apache-2.0 |
| `@biomejs/cli-darwin-x64@2.4.8` | MIT OR Apache-2.0 |
| `@biomejs/cli-linux-arm64-musl@2.4.8` | MIT OR Apache-2.0 |
| `@biomejs/cli-linux-arm64@2.4.8` | MIT OR Apache-2.0 |
| `@biomejs/cli-linux-x64-musl@2.4.8` | MIT OR Apache-2.0 |
| `@biomejs/cli-linux-x64@2.4.8` | MIT OR Apache-2.0 |
| `@biomejs/cli-win32-arm64@2.4.8` | MIT OR Apache-2.0 |
| `@biomejs/cli-win32-x64@2.4.8` | MIT OR Apache-2.0 |
| `@esbuild/aix-ppc64@0.27.4` | MIT |
| `@esbuild/android-arm64@0.27.4` | MIT |
| `@esbuild/android-arm@0.27.4` | MIT |
| `@esbuild/android-x64@0.27.4` | MIT |
| `@esbuild/darwin-arm64@0.27.4` | MIT |
| `@esbuild/darwin-x64@0.27.4` | MIT |
| `@esbuild/freebsd-arm64@0.27.4` | MIT |
| `@esbuild/freebsd-x64@0.27.4` | MIT |
| `@esbuild/linux-arm64@0.27.4` | MIT |
| `@esbuild/linux-arm@0.27.4` | MIT |
| `@esbuild/linux-ia32@0.27.4` | MIT |
| `@esbuild/linux-loong64@0.27.4` | MIT |
| `@esbuild/linux-mips64el@0.27.4` | MIT |
| `@esbuild/linux-ppc64@0.27.4` | MIT |
| `@esbuild/linux-riscv64@0.27.4` | MIT |
| `@esbuild/linux-s390x@0.27.4` | MIT |
| `@esbuild/linux-x64@0.27.4` | MIT |
| `@esbuild/netbsd-arm64@0.27.4` | MIT |
| `@esbuild/netbsd-x64@0.27.4` | MIT |
| `@esbuild/openbsd-arm64@0.27.4` | MIT |
| `@esbuild/openbsd-x64@0.27.4` | MIT |
| `@esbuild/openharmony-arm64@0.27.4` | MIT |
| `@esbuild/sunos-x64@0.27.4` | MIT |
| `@esbuild/win32-arm64@0.27.4` | MIT |
| `@esbuild/win32-ia32@0.27.4` | MIT |
| `@esbuild/win32-x64@0.27.4` | MIT |
| `@formatjs/ecma402-abstract@2.3.6` | MIT |
| `@formatjs/fast-memoize@2.2.7` | MIT |
| `@formatjs/icu-messageformat-parser@2.11.4` | MIT |
| `@formatjs/icu-skeleton-parser@1.8.16` | MIT |
| `@formatjs/intl-localematcher@0.6.2` | MIT |
| `@opentelemetry/api-logs@0.57.2` | Apache-2.0 |
| `@opentelemetry/api@1.9.1` | Apache-2.0 |
| `@opentelemetry/context-async-hooks@1.30.1` | Apache-2.0 |
| `@opentelemetry/core@1.30.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-amqplib@0.46.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-connect@0.43.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-dataloader@0.16.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-express@0.47.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-fs@0.19.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-generic-pool@0.43.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-graphql@0.47.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-hapi@0.45.2` | Apache-2.0 |
| `@opentelemetry/instrumentation-http@0.57.2` | Apache-2.0 |
| `@opentelemetry/instrumentation-ioredis@0.47.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-kafkajs@0.7.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-knex@0.44.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-koa@0.47.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-lru-memoizer@0.44.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-mongodb@0.52.0` | Apache-2.0 |
| `@opentelemetry/instrumentation-mongoose@0.46.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-mysql2@0.45.2` | Apache-2.0 |
| `@opentelemetry/instrumentation-mysql@0.45.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-pg@0.51.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-redis-4@0.46.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-tedious@0.18.1` | Apache-2.0 |
| `@opentelemetry/instrumentation-undici@0.10.1` | Apache-2.0 |
| `@opentelemetry/instrumentation@0.57.2` | Apache-2.0 |
| `@opentelemetry/redis-common@0.36.2` | Apache-2.0 |
| `@opentelemetry/resources@1.30.1` | Apache-2.0 |
| `@opentelemetry/sdk-trace-base@1.30.1` | Apache-2.0 |
| `@opentelemetry/semantic-conventions@1.28.0` | Apache-2.0 |
| `@opentelemetry/semantic-conventions@1.45.0` | Apache-2.0 |
| `@opentelemetry/sql-common@0.40.1` | Apache-2.0 |
| `@paulirish/trace_engine@0.0.61` | BSD-3-Clause |
| `@prisma/instrumentation@6.11.1` | Apache-2.0 |
| `@puppeteer/browsers@2.13.2` | Apache-2.0 |
| `@sentry/core@9.47.2` | MIT |
| `@sentry/node-core@9.47.2` | MIT |
| `@sentry/node@9.47.2` | MIT |
| `@sentry/opentelemetry@9.47.2` | MIT |
| `@tootallnate/quickjs-emscripten@0.23.0` | MIT |
| `@types/chrome@0.1.38` | MIT |
| `@types/connect@3.4.38` | MIT |
| `@types/filesystem@0.0.36` | MIT |
| `@types/filewriter@0.0.33` | MIT |
| `@types/har-format@1.2.16` | MIT |
| `@types/mysql@2.15.26` | MIT |
| `@types/node@24.12.0` | MIT |
| `@types/pg-pool@2.0.6` | MIT |
| `@types/pg@8.6.1` | MIT |
| `@types/shimmer@1.2.0` | MIT |
| `@types/tedious@4.0.14` | MIT |
| `@types/yauzl@2.10.3` | MIT |
| `acorn-import-attributes@1.9.5` | MIT |
| `acorn@8.19.2` | MIT |
| `agent-base@7.1.4` | MIT |
| `ansi-colors@4.1.3` | MIT |
| `ansi-regex@5.0.1` | MIT |
| `ansi-styles@4.3.0` | MIT |
| `ast-types@0.13.4` | MIT |
| `atomically@2.1.1` | MIT |
| `axe-core@4.11.1` | MPL-2.0 |
| `b4a@1.9.1` | Apache-2.0 |
| `balanced-match@1.0.2` | MIT |
| `bare-buffer@3.7.4` | Apache-2.0 |
| `bare-events@2.10.3` | Apache-2.0 |
| `bare-fs@4.10.0` | Apache-2.0 |
| `bare-path@3.1.3` | Apache-2.0 |
| `bare-stream@2.13.4` | Apache-2.0 |
| `bare-url@2.7.0` | Apache-2.0 |
| `basic-ftp@5.3.1` | MIT |
| `brace-expansion@2.1.8` | MIT |
| `buffer-crc32@0.2.13` | MIT |
| `chrome-launcher@1.2.3` | Apache-2.0 |
| `chromium-bidi@14.0.0` | Apache-2.0 |
| `cjs-module-lexer@1.4.3` | MIT |
| `cliui@8.0.1` | ISC |
| `color-convert@2.0.1` | MIT |
| `color-name@1.1.4` | MIT |
| `configstore@7.1.0` | BSD-2-Clause |
| `csp_evaluator@1.1.5` | Apache-2.0 |
| `data-uri-to-buffer@6.0.2` | MIT |
| `debug@4.4.3` | MIT |
| `decimal.js@10.6.0` | MIT |
| `define-lazy-prop@2.0.0` | MIT |
| `degenerator@5.0.1` | MIT |
| `devtools-protocol@0.0.1527314` | BSD-3-Clause |
| `devtools-protocol@0.0.1608973` | BSD-3-Clause |
| `dot-prop@9.0.0` | MIT |
| `emoji-regex@8.0.0` | MIT |
| `end-of-stream@1.4.5` | MIT |
| `enquirer@2.4.1` | MIT |
| `es-errors@1.3.0` | MIT |
| `esbuild@0.27.4` | MIT |
| `escalade@3.2.0` | MIT |
| `escape-string-regexp@4.0.0` | MIT |
| `escodegen@2.1.0` | BSD-2-Clause |
| `esprima@4.0.1` | BSD-2-Clause |
| `estraverse@5.3.0` | BSD-2-Clause |
| `esutils@2.0.3` | BSD-2-Clause |
| `events-universal@1.0.1` | Apache-2.0 |
| `extract-zip@2.0.1` | BSD-2-Clause |
| `fast-fifo@1.3.2` | MIT |
| `fd-slicer@1.1.0` | MIT |
| `fflate@0.8.2` | MIT |
| `forwarded-parse@2.1.2` | MIT |
| `fsevents@2.3.2` | MIT |
| `function-bind@1.1.2` | MIT |
| `get-caller-file@2.0.5` | ISC |
| `get-stream@5.2.0` | MIT |
| `get-uri@6.0.5` | MIT |
| `graceful-fs@4.2.12` | BlueOak-1.0.0 |
| `hasown@2.0.4` | MIT |
| `http-link-header@1.1.4` | MIT |
| `http-proxy-agent@7.0.2` | MIT |
| `https-proxy-agent@7.0.6` | MIT |
| `image-ssim@0.2.0` | MIT |
| `import-in-the-middle@1.15.0` | Apache-2.0 |
| `intl-messageformat@10.7.18` | BSD-3-Clause |
| `ip-address@10.7.7` | MIT |
| `is-core-module@2.19.0` | MIT |
| `is-docker@2.2.1` | MIT |
| `is-fullwidth-code-point@3.0.0` | MIT |
| `is-wsl@2.2.0` | MIT |
| `jpeg-js@0.4.4` | BSD-3-Clause |
| `js-library-detector@6.7.0` | MIT |
| `legacy-javascript@0.0.4` | Apache-2.0 |
| `lighthouse-logger@2.0.2` | Apache-2.0 |
| `lighthouse-stack-packs@1.12.3` | Apache-2.0 |
| `lighthouse@13.0.3` | Apache-2.0 |
| `lodash-es@4.18.1` | MIT |
| `lookup-closest-locale@6.2.0` | MIT |
| `lru-cache@7.18.3` | ISC |
| `marked@17.0.4` | MIT |
| `marky@1.3.0` | Apache-2.0 |
| `minimatch@9.0.9` | ISC |
| `mitt@3.0.1` | MIT |
| `module-details-from-path@1.0.4` | MIT |
| `ms@2.1.3` | MIT |
| `netmask@2.1.3` | MIT |
| `once@1.4.0` | ISC |
| `open@8.4.2` | MIT |
| `pac-proxy-agent@7.2.0` | MIT |
| `pac-resolver@7.0.1` | MIT |
| `path-parse@1.0.7` | MIT |
| `pend@1.2.0` | MIT |
| `pg-int8@1.0.1` | ISC |
| `pg-protocol@1.16.1` | MIT |
| `pg-types@2.2.0` | MIT |
| `playwright-core@1.59.1` | Apache-2.0 |
| `playwright@1.59.1` | Apache-2.0 |
| `postgres-array@2.0.0` | MIT |
| `postgres-bytea@1.0.1` | MIT |
| `postgres-date@1.0.7` | MIT |
| `postgres-interval@1.2.0` | MIT |
| `progress@2.0.3` | MIT |
| `proxy-agent@6.5.0` | MIT |
| `proxy-from-env@1.1.0` | MIT |
| `pump@3.0.4` | MIT |
| `puppeteer-core@24.43.1` | Apache-2.0 |
| `require-directory@2.1.1` | MIT |
| `require-in-the-middle@7.5.2` | MIT |
| `resolve@1.22.14` | MIT |
| `robots-parser@3.1.2` | MIT |
| `semver@7.8.6` | ISC |
| `shimmer@1.2.1` | BSD-2-Clause |
| `smart-buffer@4.2.0` | MIT |
| `socks-proxy-agent@8.0.5` | MIT |
| `socks@2.8.11` | MIT |
| `source-map@0.6.1` | BSD-3-Clause |
| `speedline-core@1.5.0` | MIT |
| `streamx@2.28.1` | MIT |
| `string-width@4.2.3` | MIT |
| `strip-ansi@6.0.1` | MIT |
| `stubborn-fs@2.0.0` | MIT |
| `stubborn-utils@1.0.2` | MIT |
| `supports-preserve-symlinks-flag@1.0.0` | MIT |
| `tar-fs@3.1.4` | MIT |
| `tar-stream@3.3.0` | MIT |
| `teex@1.0.1` | MIT |
| `text-decoder@1.2.7` | Apache-2.0 |
| `third-party-web@0.27.0` | MIT |
| `tldts-core@7.6.10` | MIT |
| `tldts-icann@7.6.10` | MIT |
| `tslib@2.9.1` | 0BSD |
| `type-fest@4.41.0` | (MIT OR CC0-1.0) |
| `typed-query-selector@2.12.4` | MIT |
| `typescript@5.9.3` | Apache-2.0 |
| `undici-types@7.16.0` | MIT |
| `webdriver-bidi-protocol@0.4.1` | Apache-2.0 |
| `when-exit@2.1.5` | MIT |
| `wrap-ansi@7.0.0` | MIT |
| `wrappy@1.0.2` | ISC |
| `ws@7.5.16` | MIT |
| `ws@8.23.4` | MIT |
| `xdg-basedir@5.1.0` | MIT |
| `xtend@4.0.2` | MIT |
| `y18n@5.0.8` | ISC |
| `yargs-parser@21.1.1` | ISC |
| `yargs@17.7.3` | MIT |
| `yauzl@2.10.0` | MIT |
| `zod@3.25.76` | MIT |
