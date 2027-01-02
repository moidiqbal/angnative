# AngNative v0.30.0 Angular Compatibility and Native Runtime Preview

The last published version is v0.24.0. v0.30.0 combines changes from the
internal milestones. This is a compatibility and native runtime preview: the
[roadmap](docs/ROADMAP-0.25-0.30.md) keeps the remaining open work and preview
limits explicit.

## Changes

- Component styles cover compound, child and descendant relationships where
  supported by the parser, specificity, source order, per-property `!important`,
  inline priorities, inherited CSS variables and nested width queries. Updating
  a class restores the previous winning declaration. Parser fixes cover
  semicolons inside strings and URLs, literal quoted `var()` text and nested
  media rules that retain both outer and inner width limits. An explicit column
  layout reaches the host even when it equals the shadow tree's default.
- Native elements expose ordered child snapshots and containment checks.
  Additional Node probes cover nested reactive forms, cross-field validation,
  Material, PrimeNG and NG-ZORRO, including multiline Arabic text.
- `angnative scan` reports direct uses of `document` and `nativeElement` with
  file, line, column, risk and remediation. It scans syntax, so indirect access
  through aliases or injected documents can be missed.
- Web input helpers and Maestro flow generation have automated tests.
  Generated flows still need to run on the intended devices.
- ESM package preparation and packaging now resolve workspace dependencies in
  seven published-form archives. Twenty-three public Node ESM imports and a
  linked Angular consumer were verified. Other workspace packages have no
  equivalent archive-level result in this report.
- Android shell profiles are aligned with v0.30.0 (`versionCode` 3000,
  `versionName` 0.30.0, API 24 minimum, API 34 target). The `latest` profile
  targets AGP 9.5.2 / Gradle 9.9.2 / JDK 25 with compile SDK 36; the `legacy`
  profile targets AGP 8.2.0 / Gradle 8.2 / Kotlin 1.9.20 / JDK 17 with compile
  SDK 34. Both profiles build. The build script accepts `-Jdk` or
  `ANGNATIVE_JAVA_HOME` when a JDK is not in its default location.

## Upgrade and verify

Start from a clean checkout of the tagged v0.30.0 commit. Keep your v0.24.0
checkout and application lockfile available for rollback. The root package,
20 versioned packages and the Rust workspace members target 0.30.0. Use matching
workspace versions together. The dependency installation below targets only
the separate probe directory.

```sh
pnpm install --frozen-lockfile
pnpm run build:packages
pnpm test
cargo test --workspace
npm install --prefix dist/compat-tools --ignore-scripts --legacy-peer-deps @angular/cdk@22.3.6 @angular/material@22.3.6 primeng@22.1.7 ng-zorro-antd@22.3.0
node scripts/check-native-compat.mjs
node packages/cli/dist/cli.js scan --json --fail-on medium apps/demo-app/src
```

For CI, add `--fail-on high`, `--fail-on medium` or `--fail-on low`.
A finding at or above the threshold returns exit code 1. The fresh demo scan
above returned zero findings across 10 files and exit 0; a temporary fixture
containing a direct `document.querySelector` call and a `.nativeElement` access
returned two medium-risk findings and exit 1. The existing `--strict` flag
selects high risk. Invalid arguments and unreadable inputs with no scanned
files return 2. Without a threshold the scan is informational.

## Evidence and limits

[Feature validation](docs/FEATURE-VALIDATION.md) records the 2 January 2027
verification on Windows with Node 26.13.1:

- 689 Vitest passes across 47 files; 83 scanner tests. All 34 renderer probes
  passed. Rust passed 260 tests in two runs: 241 in the workspace run and all 19
  ignored fixture-dependent tests separately after generating the
  [QuickJS fixtures](docs/evidence/QUICKJS-BYTECODE-LOADER.md). The historical
  draft tests are separate and include failures.
- Seven npm archives verified with `pnpm pack` and archive extraction; 23 public
  Node ESM imports and the linked Angular consumer passed. Docs portal, local
  links and toolchain checks passed.
- Three federation browser checks passed: lazy loading, navigation, module cache
  and offline recovery; independent upgrade, rollback and rejected signature
  with the previous view retained; and Native Federation ESM remote with a
  shared Angular singleton and remote DI.
- Android instrumentation ran 25 tests on the Android 14 x86_64 emulator:
  18 passed and 7 skipped. `FederationTest.switchesPackagedRemotesWithoutLeavingStaleContent`
  passed. Skips were the endpoint-dependent `LiveHmrTest.drawsEachReplacement`
  and six `DeviceApiTest` cases (`biometricPrompt`,
  `deniedCameraDoesNotInventACapture`, `localNotification`, `locationFix`,
  `locationWatch`, `takePhoto`).
- Market Pulse was captured on the final debug APK in English and Arabic. The
  Arabic capture shows the Arabic title and labels, the `English` toggle and
  mirrored RTL bounds (`docs/evidence/marketpulse-v0.30.0-ar.xml`).
- Live HMR: a fresh Chrome run on 2 January 2027 passed 10 of 10 measured saves
  at 790.9–988.3 ms save-to-DOM with local state preserved (fresh
  [browser result](docs/evidence/hmr-browser-save-sse-dom-20270102-190000.json)).
  On the final Android debug/test APKs, `LiveHmrTest` passed and ten saves
  reached the Android draw log in one process with version 12 replayed after
  reconnect (`Last-Event-ID: 11`). The 1 s latency budget was missed on that
  rerun: 979–1103 ms, median 1011 ms, 3 of 10 below one second, so
  `verify-hmr-android.mjs` exited 1 with `passed: false`. The
  [Android result](docs/evidence/hmr-android14-emulator-20270102.json) is
  retained; the 30 December run met the budget. The threshold was not weakened.
- Android release builds produce an unsigned APK. The verified final artifact
  is 28,713,885 bytes, SHA-256
  `B3B559B229755BDFF4F4215491FC382BE893445566F123410E5CC861FE3A10F6`,
  `com.angnative.app` versionCode 3000, versionName 0.30.0, minSdk 24,
  targetSdk 34, compileSdk 36. It contains `assets/angnative-bundle.js` and
  `assets/market-pulse-bundle.js` and excludes `assets/federation.js`, which is
  packaged in debug builds only. `apksigner verify` reports `DOES NOT VERIFY`
  with `Missing META-INF/MANIFEST.MF`, as expected for an unsigned artifact.
  Android store distribution requires an authorized release signing key. Sign
  the verified unsigned artifact through the project's release pipeline and
  check its certificate and version before upload. A debug-signed build is
  suitable only for development.

Node probes use synthetic events and test providers. Confirm keyboard
composition, focus, overlays, native accessibility, performance and offline
recovery on target devices before rolling out to users. Physical phone
validation, video capture, live Firebase delivery and physical iOS device
validation remain unverified. Maestro flows have automated unit coverage but
have not been run on the intended devices. CSS values remain subject to the
native property table; the selector subset does not cover arbitrary
pseudo-selectors or browser layout. Verify affected screens at narrow and wide
widths, and test custom property overrides, RTL and inline bindings with the
actual libraries used by the application.

## Rollback

Restore your application's v0.24.0 dependency versions and saved lockfile.
Use the previous application artifact or rebuild the tagged source in a
separate worktree. Keep application data backups and follow the application's
own migration procedure before reverting any storage changes.

```sh
git worktree add --detach ../angnative-rollback v0.24.0
cd ../angnative-rollback
pnpm install --frozen-lockfile
pnpm run build:packages
pnpm test
```

Rebuild the native shell and JavaScript bundle from the same revision.
Repeat login, form editing and navigation checks before restoring traffic.
