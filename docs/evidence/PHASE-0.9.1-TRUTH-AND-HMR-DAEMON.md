# Phase 0.9.1 evidence — truth pass + HMR daemon seams (2026-11-29)

Scope: tracker accuracy and dev-server/subscriber hardening. iOS/Mac untouched;
no new device claim beyond the already-pushed `DEVICE-HMR-VERIFICATION.md`.
Branch: `feat/phase-0.9.1-truth-hmr-daemon` on top of `feat/phase-0.9-kickoff`
(`7b3794a`). Merged into `master` and tagged in v0.9.0 at `7c983b6`. Gate
numbers below are the sub-phase snapshot (405 JS tests); current master is 417.

## Truth pass

- `tasklist.txt`: header now v0.8.0 / master `a95d40b`; sustained-load physical
  repeat marked historical (33/33, no new rerun); social drafts still drafts;
  HMR device reload marked **verified**; iOS Simulator marked done (physical
  iPhone pending).
- `docs/ROADMAP.md`: iOS Simulator row closed with Ammar's evidence; HMR row
  is now `[~]` (device reload verified, daemon seams in this sub-phase); added
  Phase 0.7/0.8/0.9 sections ending at the v0.8.0 + device-fix state.
- `STATUS.md`: current gates (403/30 JS was already there; now 405/30 with the
  two new dev specs), 210 Rust / 19 ignored, 113,596 B web, and historical
  v0.4.0 rows explicitly labelled as snapshots.
- `docs/UNSUPPORTED-FEATURES.md`: scope pointer moved to pushed master, counts
  refreshed, and the earlier "no device run repeated" note superseded by the
  2026-11-29 device verification.
- `docs/releases/v0.8.0.md`: the "device unauthorized" snapshot and its
  addendum were folded into one closed section; no release gate changed.

## HMR daemon seams

- `packages/cli/src/dev.ts`: reconnecting SSE clients can send
  `Last-Event-ID`; if it is behind the current version, the dev server replays
  the current immutable bundle event once. `hmrEventForVersion()` removes the
  duplicated event construction in `publishHmr()`.
- Added `hmrDeviceInstructions(port)` and `devMain` now prints the bound port's
  `adb reverse` and launch command — no hardcoded 5173 in the CLI.
- `HmrDevSubscriber.kt`: wraps the stream in a retry loop with capped back-off
  (500 ms → 5 s), sends `Last-Event-ID` from the last applied version, tracks
  that version from the event payload, and exits cleanly on `stop()`. The
  verified named-event path and owner-thread `hmrReload()` call are unchanged.
- Specs: `packages/cli/src/dev.spec.ts` now has 8 tests (added reconnect replay
  and the copy-pasteable device instructions). The replay test drives the
  real change handler directly to avoid chokidar readiness flakiness.

## Gate commands and observed output

```
$ pnpm run build:packages                         EXIT=0
$ pnpm test
 Test Files  30 passed (30)
      Tests  405 passed (405)                     EXIT=0
$ cargo test --workspace
 210 passed / 0 failed / 19 ignored
$ pnpm run docs:portal && pnpm run check:links
 all local targets exist                          EXIT=0
$ ./gradlew :app:compileDebugKotlin --no-daemon
 BUILD SUCCESSFUL                                 EXIT=0
```

Baseline before this sub-phase: 403 JS tests / 30 files.

## Scope limits

- Reconnect/replay was verified by the dev-server spec and Kotlin compilation;
  a new physical-device reconnect run was not executed in this sub-phase.
- No change to the C ABI, `hmr_reload`, or the verified SSE → device path.
- No latency/speed claim; no iOS/Mac work (Ammar's scope).
- Historical release numbers remain labelled as snapshots, not overwritten.
