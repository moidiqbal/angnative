# Phase 0.11.1 evidence — ThemeSwitch integration (2026-11-30)

Scope: contract/codec integration only. No OS dark-mode detection, repaint of
existing views, UIKit/iOS runtime or device claim. Branch:
`feat/phase-0.11.1-theme-switch` on top of `master` @ `5ebbdaa`; local commit,
not merged or pushed.

## What was added

- `ThemeSwitchCodec.resolve(name)` returns `ThemeSwitchResolution(name, theme,
  known)`: known preset names resolve to their `NativeUiTheme`, unknown names
  fall back to `DEFAULT` but are reported `known = false`. This aligns with TS
  `isThemeSwitch`, which rejects unknown names, without throwing in the host path.
- `NativeViewFactory.setThemeByName(name)` is the real descriptor consumer:
  resolves via the codec, applies the theme to future views and returns whether
  the name was known. No repaint of already-created views.
- `ThemeSwitchCodecTest` (2 pure-JVM tests): all six names resolve as known and
  equal their presets; unknown name reported with DEFAULT fallback.
- TS parity spec now asserts exactly six ids and that the Kotlin source has
  exactly six `"name" to ` preset pairs, not merely that names appear.

## Gates

```
$ pnpm run build:packages                         EXIT=0
$ pnpm test
 Test Files  30 passed (30)
      Tests  430 passed (430)                     EXIT=0
$ cargo test --workspace
 210 passed / 0 failed / 19 ignored
$ ./gradlew :native-ui-core:testDebugUnitTest
 BUILD SUCCESSFUL — 19 tests (a11y 3, design tokens 6, style 6,
                              theme switch 2, view types 2)
$ pnpm compile:aot:web && pnpm bundle:aot:web && node scripts/check-web-size-budget.mjs
 gzip bundle: 113857 B / 128000 B (headroom 14143 B)
 forbidden packages: 0; unlinked partial declarations: 0    EXIT=0
```

Baseline: Kotlin 17 tests, web 113,857 B, JS 430.

## Scope limits

- No OS dark-mode detection, no repaint behavior, no device/iOS claim.
- The descriptor is consumed at the native-ui-core factory level; no Android
  app-level UI preference storage was added.
- Web budget not raised; portal refreshed with this evidence.
