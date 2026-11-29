# Phase 0.11.3 evidence — typed capability-probe envelope (2026-11-30)

Scope: declarative Rust/TS contract only. No device API, permissions,
detection, callback, ABI change or iOS/Mac work. Branch:
`feat/phase-0.11.3-task-envelope` on top of `master` @ `e72077b`; local commit,
not merged or pushed.

## What was added

- Rust `CapabilityProbeTask { id, kind, capability, payload }` with
  `kind = "<capability>-probe"`, plus `validate_probe_task()` returning a
  `DegradationDiagnostic` for unknown kinds or non-declared capabilities.
  Reuses `CapabilityToken`, `HOST_TASK_KINDS` and existing diagnostics.
- TS mirror in `@angnative/testing`: `CapabilityProbeTask`, `probeTaskFor()`,
  `isProbeTask()` with the same kind/capability rules; exported from index.
- Tests: Rust covers all four tokens, serialization round-trip and both
  rejection paths (2 new tests); TS validates all four envelopes and rejects
  empty ids, wrong kinds and unknown capabilities (1 new spec).
- No C header, JNI, `JniBridge.kt` or FFI check change — the envelope is data
  only and no host task is executed.

## Gates

```
$ pnpm run build:packages                         EXIT=0
$ pnpm test
 Test Files  32 passed (32)
      Tests  455 passed (455)                     EXIT=0
$ cargo test -p angnative-services-core
 33 unit / 10 integration tests — all ok
$ cargo test --workspace
 212 passed / 0 failed / 19 ignored
$ python scripts/check-ffi-declarations.py
 40 JNI / 22 Swift / 31 headers; iOS wiring OK     EXIT=0
```

Baseline: 454 JS tests, workspace 210 passed.

## Scope limits

- No camera/biometric/geolocation/push device API, permission or detection.
- No new host-task kind is executed by the runtime bridge; no ABI surface added.
- No device/emulator run, no iOS/Mac work (Ammar's scope).
