# Feature validation on 2 January 2027

Target release **v0.30.0** (compatibility and native runtime preview). The
previous public release is v0.24.0.
The intermediate milestone numbers below group work for feature-level testing.

## Shared build

Windows with Node 26.13.1 passed 689 Vitest tests across 47 files and all
34 renderer probes. Rust passed 260 tests in two runs. The workspace run
passed 241 and skipped 19 fixture-dependent tests. All 19 passed separately
after generating the [QuickJS fixtures](evidence/QUICKJS-BYTECODE-LOADER.md).
The renderer probes use synthetic events and test providers. A passing test
covers its assertions only.

From a checkout with the [compatibility dependencies](../RELEASE-v0.30.0.md#upgrade-and-verify)
installed, run these commands at the repository root.

~~~sh
pnpm run build:packages
pnpm test
cargo test --workspace
# Generate the AOT bundles and bytecode fixtures linked above first.
cargo test -p angnative-runtime-bridge -- --ignored
node scripts/check-native-compat.mjs
node scripts/check-native-compat.mjs form-nested forms-cross
node scripts/check-native-compat.mjs mat-errors mat-list mat-radio mat-select mat-progress
node scripts/check-native-compat.mjs prime-area prime-btn prime-check prime-toggle zorro-check zorro-radio zorro-switch
~~~

The runner uses up to three isolated Node processes concurrently. A failed
probe returns a nonzero exit code after the other probes finish.

Package validation built packages, packed seven archives (`cli`, `common`,
`contract`, `core`, `platform`, `testing`, `web`) with `pnpm pack`, extracted
and verified every archive, then passed 23 public Node ESM import checks and a
linked Angular consumer check without a compiler dependency. The remaining
workspace packages have no equivalent archive-level result in this report.

## Feature evidence

| Milestone | Implementation and test command | Result on Windows and Node |
| --- | --- | --- |
| 25-02 and 25-03 | [Component styles](../packages/core/src/component-styles.ts) and [renderer](../packages/core/src/renderer.ts). Run `pnpm exec vitest run packages/core/src/component-styles.spec.ts packages/core/src/renderer.spec.ts` | Priority, source order, class removal, inline flags, inherited variables, nested fallback and cycles passed |
| 29-05 | [Scanner](../packages/cli/src/scan.mjs). Run `pnpm exec vitest run packages/cli/src/scan.spec.ts scripts/compat/scan.test.mjs scripts/compat/scan-extra.test.mjs` | 83 passed. The built CLI scanned `apps/demo-app/src` (10 files, 0 findings) and exited 0; a fixture with direct `document.querySelector` and `.nativeElement` access returned two medium-risk findings and exited 1 with `--fail-on medium` |
| Renderer probes | [Compatibility runner](../scripts/check-native-compat.mjs) | 34 passed, including 14 newly integrated probes across forms, Material, PrimeNG and NG-ZORRO |

## Android, runtime and release artifact verification

- **Federation:** Three browser checks passed: lazy loading, navigation, module
  cache and offline remote recovery; independent upgrade, rollback and rejected
  signature with the previous view retained; and Native Federation ESM remote
  with a shared Angular singleton and remote DI.
- **Android toolchain profiles:** The active `latest` profile (AGP 9.5.2,
  Gradle 9.9.2, Kotlin built into AGP, JDK 25, compile SDK 36, build tools
  37.0.0) and the `legacy` profile (AGP 8.2.0, Gradle 8.2, Kotlin 1.9.20,
  JDK 17, compile SDK 34, build tools 34.0.0) both built the v0.30.0 shell.
  The build script accepts `-Jdk` or `ANGNATIVE_JAVA_HOME` for JDK selection.
- **Instrumentation:** On the Android 14 x86_64 emulator (`AngNative34`,
  `emulator-5554`), the final debug and test APKs ran 25 instrumentation tests:
  18 passed and 7 skipped. `FederationTest.switchesPackagedRemotesWithoutLeavingStaleContent`
  passed. Skips were `LiveHmrTest.drawsEachReplacement` without an explicit HMR
  endpoint and six `DeviceApiTest` cases: `biometricPrompt`,
  `deniedCameraDoesNotInventACapture`, `localNotification`, `locationFix`,
  `locationWatch` and `takePhoto`.
- **Market Pulse:** UI dumps from the final debug APK show the English screen
  (`MARKETPULSE · SPOT MARKETS`, `العربية` toggle) and the Arabic screen
  (`ماركت بالس · السوق الفوري`, `English` toggle) with mirrored RTL bounds:
  [English XML](evidence/marketpulse-v0.30.0-en.xml) and
  [Arabic XML](evidence/marketpulse-v0.30.0-ar.xml).
- **Live HMR:** A fresh Chrome run passed 10 of 10 measured saves at
  790.9–988.3 ms save-to-DOM with local state preserved
  ([browser result](evidence/hmr-browser-save-sse-dom-20270102-190000.json)).
  On the final Android APKs, `LiveHmrTest` passed and ten saves reached the
  Android draw log in one process, with version 12 replayed after reconnect
  (`Last-Event-ID: 11`) in 1108 ms. The Android 1 s latency budget was missed on
  the rerun: 979–1103 ms, median 1011 ms, 3 of 10 below one second, so
  `verify-hmr-android.mjs` exited 1 with `passed: false`
  ([Android result](evidence/hmr-android14-emulator-20270102.json)). The
  threshold was not weakened; the historical 30 December run met the budget.
  See [Android HMR evidence](evidence/HMR-ANDROID-20261230.md).
- **Unsigned release APK:** The final `assembleRelease` artifact is 28,713,885
  bytes, SHA-256
  `B3B559B229755BDFF4F4215491FC382BE893445566F123410E5CC861FE3A10F6`,
  `com.angnative.app` versionCode 3000, versionName 0.30.0, minSdk 24,
  targetSdk 34, compileSdk 36. It contains `assets/angnative-bundle.js` and
  `assets/market-pulse-bundle.js` and excludes `assets/federation.js`, which is
  present only in debug builds. `apksigner verify` exited 1 with
  `DOES NOT VERIFY` / `Missing META-INF/MANIFEST.MF`, as expected for an
  unsigned APK. Signing with a distribution key remains required before store
  distribution; a debug-signed APK is not a production artifact.
- **Docs and CLI checks:** `pnpm run docs:portal`, `pnpm run check:links`
  (4 sources) and `pnpm run check:toolchain` passed.

## CSS regression checks

The independent Qoder review identified three parser bugs. Tests in
[component-styles.spec.ts](../packages/core/src/component-styles.spec.ts)
now cover semicolons inside strings and URLs, literal quoted `var()` text
and nested media rules that must retain both the outer and inner width
limits. A separate renderer regression verifies that an explicit column
layout reaches the host even when it equals the shadow tree's default.

## Historical draft inventory

The initial 63-draft snapshot included five previously integrated probes,
14 new renderer probes and 44 isolated draft IDs. Eight of the 14 initially
failed. All 14 now pass in the shared runner. The historical results below
come from a different run with 45 files because v28-06 used two files.
The multi-window draft used happy-dom in place of jsdom.

## Isolated draft results

Local scratch copies use import shims and test hosts. Drafts may supply their own implementations or fake backends. Passing here does not establish integration or roadmap completion. The isolated files and raw logs are local under dist/drafts and are excluded from Git. The report counts 422 passed, 71 failed, 45 skipped and 4 TODO assertions. Suite setup errors are separate.

~~~sh
pnpm exec vitest run --config dist/drafts/vitest.config.mjs
~~~

| Draft | Scope | Pass | Fail | Skip | TODO | Suite |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| css-selectors | css-selectors | 0 | 0 | 9 | 0 | blocked |
| css-variants | css-variants | 26 | 0 | 0 | 0 | passed |
| css-width | css-width | 9 | 1 | 0 | 0 | failed |
| dom-query | dom-query | 12 | 0 | 1 | 0 | passed |
| rtl-edges | rtl-edges | 0 | 0 | 0 | 0 | blocked |
| v25-01 | Parse compound selectors and child/descendant relationships. Reject unsupported selectors with file and line diagnostics. | 28 | 1 | 0 | 0 | failed |
| v25-02 | Resolve specificity, source order, important declarations and inline overrides. Restore the previous winner when a class disappears. | 7 | 1 | 0 | 0 | failed |
| v25-03 | Inherit custom properties and resolve var fallbacks. Detect cycles without hanging. | 11 | 6 | 0 | 0 | failed |
| v25-05 | Compile a Tailwind v4 fixture at build time. Compare spacing, sizing, colours and typography with expected native values. | 5 | 7 | 0 | 0 | failed |
| v25-06 | Gate android, ios, dark, focus and hover variants by host state. Unsupported variants must warn without leaking styles. | 12 | 0 | 0 | 0 | passed |
| v25-07 | Exercise Flexbox wrap, Grid, gaps, overflow and intrinsic sizes against Taffy layouts at three widths. | 0 | 0 | 23 | 4 | no passes |
| v25-08 | Verify nested RTL overrides, logical edges, Arabic text and mixed prices in Market Pulse without double mirroring. | 6 | 0 | 0 | 0 | passed |
| v25-09 | Batch MutationObserver and ResizeObserver callbacks. Verify disconnect and renderer teardown. | 10 | 0 | 0 | 0 | passed |
| v25-10 | Run the forms and styling fixture on Android. Record focus, keyboard composition, dropdown, dialog and table results separately from Node. | 8 | 0 | 5 | 0 | passed |
| v26-01 | Bind Angular Router pushes, replacements and pops to native stacks. Test guards, cancellation and lazy modules. | 0 | 9 | 0 | 0 | failed |
| v26-02 | Restore independent tab histories, header actions, route parameters and scroll positions after switching tabs. | 6 | 0 | 0 | 0 | passed |
| v26-03 | Handle deep links at startup and while running. Reject unknown routes and test Android back against dialogs and navigation. | 15 | 0 | 0 | 0 | passed |
| v26-04 | Expose screen, theme, keyboard, safe areas and app lifecycle as signals. Verify initial values and cleanup. | 11 | 0 | 0 | 0 | passed |
| v26-05 | Add connectivity, orientation, text scale and reduced motion signals. Verify permission denial and unavailable sensors. | 14 | 2 | 0 | 0 | failed |
| v26-06 | Build virtual and section lists with stable keys, recycling, variable row heights, sticky headers and bounded overscan. | 12 | 0 | 0 | 0 | passed |
| v26-07 | Benchmark 10,000 rows on a named Android device. Record live widget count, frame times and memory after repeated scrolling. | 9 | 0 | 0 | 0 | passed |
| v26-08 | Verify camera, biometrics, foreground location and notifications with a permission and cancellation matrix. | 4 | 12 | 0 | 0 | failed |
| v27-01 | Compile CSS transitions and keyframes with easing, delay, repeat and cancellation tests. | 6 | 0 | 0 | 0 | passed |
| v27-02 | Implement Angular enter and leave hooks. Retain exiting views until completion and test interrupted transitions. | 9 | 2 | 0 | 0 | failed |
| v27-03 | Schedule host-side transform and opacity updates. Measure frame pacing under JavaScript load. | 9 | 0 | 0 | 0 | passed |
| v27-04 | Add tap, long press, pan and pinch recognition. Verify nested scroll conflicts and cancellation. | 22 | 0 | 0 | 0 | passed |
| v27-05 | Respect reduced motion and app suspension. Confirm paused views release animation resources. | 6 | 0 | 0 | 0 | passed |
| v27-06 | Profile startup, mutation batches, allocation and layout invalidation. Compare against the same device and dataset. | 9 | 0 | 0 | 0 | passed |
| v28-01 | Exercise Windows, Linux and macOS window creation, resize, DPI, focus and teardown. Record platform-specific evidence. | 13 | 0 | 0 | 0 | passed |
| v28-02 | Implement keyboard traversal, shortcuts, context menus, hover, wheel, clipboard and pointer capture. | 0 | 12 | 0 | 0 | failed |
| v28-03 | Multi-window isolation using happy-dom | 4 | 2 | 0 | 0 | failed |
| v28-04 | Mount shared components inside an existing Angular web app. Test style isolation, DI and repeated unmount. | 0 | 4 | 0 | 0 | failed |
| v28-05 | Compare the same form, routed list and dialog across desktop, web and Android. Document unsupported properties. | 25 | 0 | 6 | 0 | passed |
| v28-06 | Package sample apps and verify clean installation and launch separately per supported platform. (v28-06.spec.ts) | 3 | 1 | 0 | 0 | failed |
| v28-06 | Package sample apps and verify clean installation and launch separately per supported platform. (verify.spec.ts) | 11 | 0 | 0 | 0 | passed |
| v29-01 | Preserve form state, scroll and route across template and CSS edits. Fall back safely on incompatible TypeScript edits. | 8 | 0 | 0 | 0 | passed |
| v29-02 | Provide Testing Library helpers for role, label, events and async queries on the fake backend. Include a starter test. | 8 | 0 | 0 | 0 | passed |
| v29-03 | Add Maestro flows for login, validation, navigation, dropdowns, RTL and back. Capture failure screenshots. | 11 | 7 | 0 | 0 | failed |
| v29-04 | Ship AGENTS.md in generated apps and publish llms.txt with tested examples and supported APIs. | 21 | 0 | 0 | 0 | passed |
| v29-05 | Expose the migration scanner through the CLI with JSON output, locations and a configurable CI failure threshold. | 5 | 0 | 0 | 0 | passed |
| v29-06 | Add inspector views for the native tree, layout bounds, event lifecycle and warnings. Redact input values by default. | 6 | 4 | 0 | 0 | failed |
| v29-07 | Smoke-test project creation, development, reload and packaging from a clean directory. | 7 | 0 | 1 | 0 | passed |
| v30-01 | Choose a permitted, sanitized enterprise fixture. Inventory templates, dependencies and browser APIs before migration. | 16 | 0 | 0 | 0 | passed |
| v30-02 | Run login, permissions, dashboard, tables, approval and edit flows. Count unchanged components, adapters and rewrites. | 9 | 0 | 0 | 0 | passed |
| v30-04 | Validate offline edits, reconnect, conflict handling and retry without duplicate submissions. | 9 | 0 | 0 | 0 | passed |
