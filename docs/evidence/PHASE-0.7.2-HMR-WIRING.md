# Phase 0.7.2 evidence — HMR product wiring (2026-11-29)

Scope: developer-tooling wiring only. No iOS/Mac work, no Android device or
emulator reload, no speed claim. Branch: `feat/phase-0.7.2-hmr-wiring` on top of
`0.7.1`; local commit, not merged or pushed.

## Correction to the design doc

The 0.7 design said the HMR C ABI rejects wrong-thread calls with `UInt32.max`.
That sentinel belongs to **dispatch**; `angnative_runtime_bridge_hmr_reload`
returns `2` (`LOAD_SCRIPT_PANIC`) via `wrong_thread_sentinel` at
`crates/angnative-runtime-bridge/src/lib.rs:895-897`. The design doc was
corrected. The Kotlin call site uses `JniBridge.hmrReload`, which already
marshals to the bridge owner/main thread.

## Changes

- **Web shipping entry** (`apps/demo-app/src/main.web.ts`): `startWebHmr` is now
  called from the shipping AOT entry behind an explicit `?hmr=1` flag (the
  static `pnpm start` server has no `/hmr` endpoint). It registers the initial
  `hmrModule` via `loadWebHmrModule`, uses module id `root`, and calls
  `app.tick()` after a replacement. No full reload, no JIT compiler.
- **Public API**: `@angnative/web` re-exports `HmrRuntime` / `HmrUpdate` from
  the shared contract so shipping entries need only `@angnative/web`. This also
  fixed esbuild resolution when bundling from the repo root.
- **Android call site** (new `HmrDevSubscriber.kt`, `AngNativeView.reloadModule`,
  `MainActivity`): opt-in via `--ez hmr true`. Reads the NAMED `hmr` SSE event,
  fetches `bundles.native`, appends a small shim registration/replacement
  wrapper, and calls `bridge.hmrReload`. Subscriber stops in `onDestroy`. No
  direct off-main native call.
- **Contract test** (`packages/contract/src/hmr.spec.ts`): asserts the native
  bundle URL reaches the loader, hook order is `snapshot → dispose → restore`,
  state survives and generation advances.
- **Browser evidence harness**: records `bundles.native` on each SSE entry;
  `verify-hmr-browser.py` asserts it ends with `?v=<version>` and adds a
  `native_reload_contract` claim block (Rust/web layers verified, Android device
  reload explicitly not executed). Existing disclaimers were kept.
- **Environment fix**: `verify-hmr-browser.py` now detects a native pnpm
  esbuild binary and invokes it directly instead of via `node`.

## Gate commands and observed output

```
$ pnpm run build:packages                          EXIT=0
$ pnpm compile:aot:web && pnpm bundle:aot:web      EXIT=0 (Ivy verified, JIT-free)
$ pnpm test
 Test Files  25 passed (25)
      Tests  348 passed (348)                      EXIT=0
$ node scripts/check-web-size-budget.mjs
 gzip bundle: 113192 B / 128000 B (headroom 14808 B)
 forbidden packages: 0; unlinked partial declarations: 0   EXIT=0
$ cargo test --workspace
 204 passed / 0 failed / 19 ignored
$ cargo test -p angnative-runtime-bridge tests::hmr_reload_preserves_counter_state_in_same_quickjs_realm -- --exact
 1 passed / 0 failed                               EXIT=0
$ bash ./gradlew :app:compileDebugKotlin --no-daemon
 BUILD SUCCESSFUL in 1m 37s                        EXIT=0
```

The browser verification script reached `page loaded` but the harness did not
report ready before its 300 s watchdog in this environment (Playwright's
`page.evaluate` stalls on the open EventSource — a behaviour the script itself
documents at its polling helper). **Its full measured run is not claimed here.**
The harness bundle compiled successfully; the Rust and TS HMR contract gates
above passed.

## Scope limits

- No Android device/emulator reload; `HmrDevSubscriber.kt` is compile-verified
  only. No physical-device or emulator claim.
- Product web auto-reload is opt-in (`?hmr=1`) and requires the CLI dev server;
  `pnpm start`'s static server has no `/hmr` endpoint.
- No speed, 60 FPS, GPU, ANB1-on-web or cross-engine claim.
- iOS/Mac untouched (Ammar's scope).
