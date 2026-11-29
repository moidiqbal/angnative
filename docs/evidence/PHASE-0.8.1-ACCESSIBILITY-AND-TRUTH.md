# Phase 0.8.1 evidence — tracker truth + accessibility contract (2026-11-29)

Scope: contract/API and local mapping only. No TalkBack/VoiceOver, keyboard
navigation or device accessibility verification; no iOS/Mac work. Branch:
`feat/phase-0.8.1-a11y-truth` on top of `feat/phase-0.8-kickoff` (`8854e16`);
local commit, not merged or pushed.

## Tracker truth

- `tasklist.txt`: fixed the stale "na-data-grid still showcase-local" row,
  recorded contract-level theming/accessibility as declared, and clarified that
  TalkBack/VoiceOver, foldable posture and OS dark-mode remain device/host work.
- `docs/UNSUPPORTED-FEATURES.md`: added an accessibility section that states
  exactly what is verified (wire keys + web/native local mapping) and what is
  not (device accessibility behaviour).
- HMR device reload and hardware plugin device rows in `docs/ROADMAP.md` remain
  explicitly unverified; no claim was promoted.

## Accessibility contract

- `packages/contract/src/elements.ts`: `ACCESSIBILITY_ATTRIBUTES`
  (`attr:aria-label`, `attr:role`, `attr:hint`), optional `accessibility` field
  on `ElementContract`, declared for `na-text` and `na-pressable`.
- Shared fixture `accessibility-attributes.json` added to the manifest;
  generic TS/Rust conformance applies it unchanged.
- Node-only component spec proves an Angular template emits the three keys as
  native `SetProperty` mutations on a Button node.
- Web adapter spec proves `attr:*` maps to DOM `aria-label`, `role`, `hint`.
- `native-ui-core`: new pure `AccessibilityCodec` maps label/hint →
  `contentDescription` and role → `importantForAccessibility`; used from
  `NativeViewFactory.applyStyle`. `AccessibilityCodecTest` adds 3 JUnit tests.

No device accessibility claim is made: these are wire keys and local field
assignments, not TalkBack/VoiceOver or keyboard-navigation evidence.

## Gate commands and observed output

```
$ pnpm run build:packages                         EXIT=0
$ pnpm test
 Test Files  27 passed (27)
      Tests  375 passed (375)                     EXIT=0
$ cargo test --workspace
 204 passed / 0 failed / 19 ignored
$ bash ./gradlew :native-ui-core:testDebugUnitTest --no-daemon
 BUILD SUCCESSFUL
 AccessibilityCodecTest 3 + DesignTokensTest 5 + StyleCodecTest 6 = 14 tests
$ pnpm compile:aot:web && pnpm bundle:aot:web && node scripts/check-web-size-budget.mjs
 gzip bundle: 113368 B / 128000 B (headroom 14632 B)
 forbidden packages: 0; unlinked partial declarations: 0    EXIT=0
$ pnpm run docs:portal && pnpm run check:links
 all local targets exist                          EXIT=0
```

Baseline before this sub-phase: 361 JS tests / 26 files; Kotlin 11 tests.

## Scope limits

- No device accessibility run, no TalkBack/VoiceOver or keyboard navigation.
- No new Rust layout/style keys; web budget not raised.
- iOS/Mac untouched (Ammar's scope); no device/emulator runs.
- The portal allowlist was extended with this evidence before regeneration.
