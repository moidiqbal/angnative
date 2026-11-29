# Phase 0.10.2 evidence — na-card composite contract (2026-11-30)

Scope: contract/API promotion only. No Material 3 / Cupertino rendering claim,
no DOM/WebView, no device verification, no iOS/Mac work. Branch:
`feat/phase-0.10.2-card` on top of `master` @ `38d896a`; local commit, not
merged or pushed.

## What was added

- Contract tag `ELEMENT_TAGS.card` / `Custom:na-card` with `card` capability,
  default styles and declared accessibility attributes.
- `NaCardComponent` emits an HTML-free JSON string under `attr:card`
  (`{title, subtitle, actions}`), with `ngOnChanges` so later input changes are
  re-emitted. Registered in `NATIVE_COMPONENTS`.
- Shared fixture `na-card.json` added to the manifest; TS and Rust conformance
  runners assert the tagged custom node and payload string.
- `tagToNodeType('na-card')` mapping and a Node-only `mountNativeComponent`
  spec asserting the emitted `SetProperty`.
- Kotlin `ViewTypes.CARD` mapping with pure-JVM test coverage;
  `NativeViewFactory` routes it to a plain stock container. Real composite
  widgets remain a `viewCreator` responsibility (ADR 0004).

## Gates

```
$ pnpm run build:packages                         EXIT=0
$ pnpm test
 Test Files  30 passed (30)
      Tests  430 passed (430)                     EXIT=0
$ cargo test --workspace
 210 passed / 0 failed / 19 ignored
$ cargo test -p angnative-host-view --test conformance_spec
 15 passed / 0 failed                             EXIT=0
$ ./gradlew :native-ui-core:testDebugUnitTest
 BUILD SUCCESSFUL — 17 tests
$ pnpm compile:aot:web && pnpm bundle:aot:web && node scripts/check-web-size-budget.mjs
 gzip bundle: 113857 B / 128000 B (headroom 14143 B)
 forbidden packages: 0; unlinked partial declarations: 0    EXIT=0
```

Baseline: 418 JS tests, web 113,734 B.

## Scope limits

- Promotion alone is not a rendering claim. No Material/Cupertino component
  implementation or third-party library compatibility is introduced.
- No device/emulator run, no iOS/Mac work (Ammar's scope).
- Web budget not raised; portal refreshed with this evidence.
