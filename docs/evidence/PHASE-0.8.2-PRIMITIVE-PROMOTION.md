# Phase 0.8.2 evidence — primitive promotion wave 1 (2026-11-29)

Scope: contract/API promotion only. No Canvas/Spannable rendering, device
hit-test, virtualization or ECharts/FullCalendar compatibility claim; no iOS/Mac
work. Branch: `feat/phase-0.8.2-primitive-promotion` on top of `master` @
`6ccd3cb`; local commit, not merged or pushed.

## Changes

- **Contracts:** `ELEMENT_TAGS.chart` / `calendar`, `Custom:na-chart` /
  `Custom:na-calendar` element contracts with default styles and `chart` /
  `calendar` capabilities; `tagToNodeType` mappings in `@angnative/core`.
- **Angular APIs:** `NaChartComponent` (`attr:series`) and `NaCalendarComponent`
  (`attr:events`), both JSON-string payloads following the `attr:bars` /
  `attr:rows` pattern; registered in `NATIVE_COMPONENTS`.
- **Shared fixtures:** `na-chart-series.json`, `na-calendar-events.json` added
  to the manifest, so the generic TS/Rust conformance runners assert the exact
  property keys and tagged custom node types.
- **Node-only specs:** two `mountNativeComponent` tests assert the payloads
  become native `SetProperty` mutations; no DOM, emulator or device.
- **Kotlin:** `ViewTypes` adds `CHART` / `CALENDAR` kinds with pure-JVM tests;
  `NativeViewFactory` routes them to a plain stock slot and documents that a
  real Canvas/Spannable view remains a `viewCreator` responsibility. **No native
  rendering code was promoted or device-tested.**
- **Shared token contract:** `@angnative/contract/tokens` exports the five
  stable preset ids with a subpath export; a TS spec reads `DesignTokens.kt` and
  asserts exact name parity. No JSON asset or new Rust style keys were added —
  the 0.7 design's "shared JSON/TS token contract" is satisfied as a TS contract
  with Kotlin parity check; a separate JSON schema remains deferred.

Showcases `ecosystem-charts` and `ecosystem-calendar` were not edited (ADR 0004).
`na-rich-text` remains showcase-local.

## Gate commands and observed output

```
$ pnpm run build:packages                         EXIT=0
$ pnpm test
 Test Files  29 passed (29)
      Tests  401 passed (401)                     EXIT=0
$ cargo test --workspace
 204 passed / 0 failed / 19 ignored
$ cargo test -p angnative-host-view --test conformance_spec
 15 passed / 0 failed                             EXIT=0
$ bash ./gradlew :native-ui-core:testDebugUnitTest --no-daemon
 BUILD SUCCESSFUL
 16 tests (AccessibilityCodec 3, DesignTokens 5, StyleCodec 6, ViewTypes 2)
$ pnpm compile:aot:web && pnpm bundle:aot:web && node scripts/check-web-size-budget.mjs
 gzip bundle: 113596 B / 128000 B (headroom 14404 B)
 forbidden packages: 0; unlinked partial declarations: 0    EXIT=0
```

Baseline before this sub-phase: 375 JS tests / 27 files; Kotlin 14 tests;
web gzip 113,368 B.

## Scope limits

- No device Canvas rendering, hit-testing, chart/calendar interactions or
  virtualization claim. The native slots are plain Views until a host supplies
  a `viewCreator`.
- `na-rich-text` promotion is not in this wave.
- No ECharts/FullCalendar compatibility claim (ADR 0002/0003 labelling kept).
- No iOS/Mac work (Ammar's scope); no device/emulator runs.
- Web budget not raised; portal regenerated with this evidence entry.
