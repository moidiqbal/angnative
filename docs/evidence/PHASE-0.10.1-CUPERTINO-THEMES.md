# Phase 0.10.1 evidence — Cupertino tokens & theme switch (2026-11-30)

Scope: contract/data only. No iOS UIKit runtime, OS dark-mode detection,
repaint of existing views, device verification or design-library compatibility
claim. Branch: `feat/phase-0.10.1-cupertino` on top of `master` @ `c3853cf`;
local commit, not merged or pushed.

## What was added

- `DesignTokens.CUPERTINO` — iOS/HIG-inspired `NativeUiTheme` values
  (`#1C1C1E` text, `#007AFF` button, 10dp corners, no all-caps). Added as
  `"cupertino"` to `DesignTokens.ALL`, so `byName("cupertino")` resolves.
- `@angnative/contract/tokens` now has six stable preset ids plus a
  `ThemeSwitch` descriptor (`{ name }`), `themeSwitchFor()` and
  `isThemeSwitch()`. This is an app-level selection contract: no OS dark-mode
  detection or repaint behavior is implied.
- Kotlin parity test asserts all six ids exist in `DesignTokens.kt`, plus a
  fresh `cupertino_preset_resolves_by_name` JUnit test.

## Gate commands and observed output

```
$ pnpm run build:packages                         EXIT=0
$ pnpm test
 Test Files  30 passed (30)
      Tests  418 passed (418)                     EXIT=0
$ cargo test --workspace
 210 passed / 0 failed / 19 ignored
$ ./gradlew :native-ui-core:testDebugUnitTest
 BUILD SUCCESSFUL — 17 tests (DesignTokens 6, a11y 3, style 6, view-types 2)
$ pnpm compile:aot:web && pnpm bundle:aot:web && node scripts/check-web-size-budget.mjs
 gzip bundle: 113734 B / 128000 B (headroom 14266 B)
 forbidden packages: 0; unlinked partial declarations: 0    EXIT=0
```

Baseline before this sub-phase: 417 JS tests, Kotlin 16 tests, web 113,698 B.

## Scope limits

- No UIKit/iOS runtime claim; Cupertino is a native-value preset only.
- No OS dark-mode detection, no repaint of already-created views, no device
  run, no GPU/60 FPS/speed claim.
- iOS/Mac remains Ammar's scope and untouched.
