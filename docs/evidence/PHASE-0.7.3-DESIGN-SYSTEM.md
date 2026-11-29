# Phase 0.7.3 evidence — design-system foundation (2026-11-29)

Scope: contract/API foundation only. No device virtualization, no iOS/Mac work,
no OS dark-mode detection, no performance claim. Branch:
`feat/phase-0.7.3-design-system` on top of `master` @ `3dd3a32`; local commit,
not merged or pushed.

## Changes

- **Runtime preset lookup (Kotlin):** `DesignTokens.byName(name)` resolves the
  five existing presets by exact name and falls back to `NativeUiTheme.DEFAULT`.
  `NativeViewFactory.theme` is now mutable via `setTheme(theme)`. The theme is
  consulted only when views are created; already-created views are not repainted
  and the host owns any re-application of styles. Pure-JVM JUnit coverage in
  `DesignTokensTest.kt` (5 tests: all names resolve, unknown falls back, copy
  override is distinct).
- **`na-data-grid` Angular API:** new `NaDataGridComponent` emits
  `SetProperty(attr:rows)` from a JSON-string input on a tagged custom node.
  Registered in `@angnative/common` `NATIVE_COMPONENTS`. Added contract tag
  `ELEMENT_TAGS.dataGrid` / `Custom:na-data-grid` with `recycle` capability and
  `recyclesView: true`; `tagToNodeType` updated in `@angnative/core`. Two
  Node-only component specs (payload emission + native `rowPress` event routing)
  and a shared fixture `na-data-grid-rows.json` in the manifest.
- **No new style keys or JSON schema:** grid tokens map onto existing `style.ts`
  keys (`width`, `height`, `color`, `padding*`, etc.); the grid payload follows
  the proven `attr:bars` JSON-string pattern. No Kotlin/TS token duplication was
  introduced in this sub-phase.
- Showcase `ecosystem-grid` was not edited (ADR 0004: existing showcases stay
  untouched). The native RecyclerView implementation remains a future
  `native-ui-core` `viewCreator` consumer, not a shipped/verified primitive.

## Gate commands and observed output

```
$ pnpm run build:packages                         EXIT=0
$ pnpm test
 Test Files  26 passed (26)
      Tests  361 passed (361)                     EXIT=0

$ cargo test --workspace
 204 passed / 0 failed / 19 ignored
$ cargo test -p angnative-host-view --test conformance_spec
 15 passed / 0 failed                             EXIT=0

$ bash ./gradlew :native-ui-core:testDebugUnitTest --no-daemon
 BUILD SUCCESSFUL in 12s
 DesignTokensTest: 5 tests, StyleCodecTest: 6 tests (11 total, 0 failed)  EXIT=0

$ pnpm compile:aot:web && pnpm bundle:aot:web && node scripts/check-web-size-budget.mjs
 gzip bundle: 113308 B / 128000 B (headroom 14692 B)
 forbidden packages: 0; unlinked partial declarations: 0                  EXIT=0
```

Baseline before this sub-phase: 348 JS tests / 25 files; Kotlin 3+6 tests;
web gzip 113,192 B.

## Scope limits

- No Android RecyclerView virtualization was promoted or device-tested — only
  the Angular API, wire contract and shared fixture.
- No repaint of existing views on theme change; no OS dark-mode detection;
  no Cupertino token set or full Material 3 component library.
- No iOS/Mac work (Ammar's scope); no device/emulator runs.
- Web bundle re-export of the new primitive stays within the 128 KB budget;
  the budget was not raised.
