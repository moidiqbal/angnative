# Phase 0.6.4 evidence — quality/docs pass (2026-11-28)

Scope: quality review + known-nit fixes + tracker consistency for the stacked
local Phase 0.6 work. No iOS/Mac files touched (Ammar's scope); no device runs.
Branch: `feat/phase-0.6.4-quality-docs` on top of `0.6.3` (`63806e1`), based on
`master` @ `d50b823`. All commits are local; nothing merged or pushed.

## Quality-agent mode

The 0.6 design calls for a standing agent. In this harness it is an **on-demand
subagent session invoked once after the sub-phases**, not a continuously running
daemon. That limitation is recorded here rather than papered over. The agent
performed a read-only diff review of `d0c2bb0..63806e1` and reported:

- zero iOS/Mac files touched; `pnpm-lock.yaml` and `Cargo.lock` unchanged;
- no pre-existing public API signature changes;
- fixture/manifest lockstep consistent (16 manifest entries);
- no arithmetic errors in the earlier evidence docs;
- four correctness issues worth fixing (below) plus stale trackers.

## Fixes applied

1. **`MAGIC.len()`** — `crates/angnative-host-engine/src/bytecode.rs` used
   hardcoded `9` for the magic length in `HEADER_LEN`, magic comparison, payload
   and fingerprint slices, and tests. Added `MAGIC_LEN` / derived offsets; no
   format change.
2. **Exact package-specifier matching** — `scripts/check-web-size-budget.mjs`
   used `input.includes(fp)`, so `@angular/compiler` matched
   `@angular/compiler-cli`. Added `packageSpecifiers()` which parses
   `node_modules/<specifier>/` segments (including scoped packages and pnpm
   layout) and compares exact specifiers; added a regression spec proving
   `@angular/compiler-cli` is not flagged as `@angular/compiler`.
3. **`ease` alias** — `packages/core/src/animation.ts` mapped `ease` to
   smoothstep. Renamed the key to `smoothstep`; CSS `ease` (cubic-bezier) is not
   implemented and now falls back to linear. `docs/evidence/REAL-TIME-EASING.md`
   and `docs/architecture/issue-register.md` updated.
4. **`finished` replay semantics** — the player created one `finished` Promise
   and merely reset `finishFired`, unlike WAAPI. `finished` is now a live getter;
   replay from idle/finished replaces it, `cancel()` rejects the current one
   with an `AbortError`, and a no-op `.catch()` prevents unhandled-rejection
   noise. Added a replay/cancel test in `packages/core/src/animation.spec.ts`.

Additional review-driven fixes:

- Corrected a false claim that the renderer's `destroyNode()` is a no-op: it is
  mapped to `destroyNativeNode()`; the harness simply does not invoke it for the
  host tree in `ComponentRef.destroy()`. Updated spec comment and 0.6.1 evidence.
- `NativeComponentHarness.expectMutations()` claimed "exact match" but used
  `includes`; it now compares order and duplicates exactly.
- `OfflineSyncQueue::storage_error()` no longer hides a load failure after the
  first successful save (separate `load_error` / `save_error` fields); added a
  regression test. `detect_conflict()` no longer writes on the no-conflict
  path; `FileKvBackend::save()` now rejects unsupported schema versions; added
  a version test; narrowed the crash-safety claim to Unix-tested scope.
- Declaring `@angular/platform-browser-dynamic` as a package peer dependency
  would require a lockfile change that current pnpm cannot resolve for
  `@angnative/*` workspace links; left undeclared and recorded as a known
  packaging note instead of breaking frozen installs.

## Gate commands and observed output

```
$ pnpm install --frozen-lockfile                  EXIT=0
$ pnpm run build:packages                         EXIT=0
$ pnpm compile:aot:web && pnpm bundle:aot:web     EXIT=0
$ pnpm test
 Test Files  24 passed (24)
      Tests  343 passed (343)                     EXIT=0

$ cargo test --workspace
 204 passed / 0 failed / 19 ignored               EXIT=0
$ cargo test -p angnative-runtime-bridge -- --ignored
 19 passed / 0 failed                             EXIT=0
$ cargo test -p angnative-host-view --test conformance_spec
 15 passed / 0 failed                             EXIT=0
$ cargo test -p angnative-services-core
 26 unit / 9 integration / 0 doc tests, all ok    EXIT=0
$ cargo test -p angnative-host-engine
 45 tests + 4 integration, all ok                 EXIT=0
$ node scripts/check-web-size-budget.mjs
 gzip bundle: 112346 B / 128000 B (headroom 15654 B)
 forbidden packages: 0; unlinked partial declarations: 0   EXIT=0
$ python scripts/check-ffi-declarations.py
 40 JNI / 22 Swift (13 runtime bridge) / 31 header declarations; iOS wiring OK  EXIT=0
```

V0.4.0 baselines (22 files / 287 JS tests, workspace 192 passed / 19 ignored)
remain the historical release snapshot in `docs/releases/v0.4.0.md`; trackers
now cross-link both sets rather than overwriting release history.

## Scope limits

- iOS/Mac build, simulator and device runs remain unverified (Ammar's scope).
- No Android device/emulator rerun for these local branches; earlier device
  results are historical evidence.
- No hosted GitHub Actions run; all gates are local replays.
- `finished` semantics are WAAPI-like (replacement + `AbortError` on cancel),
  not a full WAAPI implementation (no timing controls or animation effects API).
- The quality agent is on-demand, not a daemon; review coverage is this diff.
