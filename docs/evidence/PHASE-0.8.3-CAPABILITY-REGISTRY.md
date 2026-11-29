# Phase 0.8.3 evidence — contract-only capability plugin registry (2026-11-29)

Scope: Rust/TS contract layer only. No device camera/biometric/geolocation/push
API, permissions, detection or host implementation; no iOS/Mac work. Branch:
`feat/phase-0.8.3-capability-registry` on top of `master` @ `ee7085b`; local
commit, not merged or pushed.

## What was added

- `crates/angnative-services-core/src/capability_plugins.rs`:
  `CapabilityPluginRegistry` reuses `CapabilityResolver`, `CapabilityToken` and
  `DegradationDiagnostic`. It declares all four hardware tokens, maps each to a
  `-probe` task descriptor (`camera-probe`, `biometrics-probe`,
  `geolocation-probe`, `push-notifications-probe`), preserves degradation
  diagnostics, validates host-task kinds (`fetch`, `timerSchedule`,
  `timerCancel` + probe kinds) and emits an explicit diagnostic for unknown
  kinds. `CapabilityTask` is serializable.
- **ABI decision:** no C header, JNI or `check-ffi-declarations.py` change.
  A real plugin would need device evidence before an ABI surface; the existing
  host tasks only cover fetch/timer. The FFI checker was rerun unchanged.
- `@angnative/testing` exports `HOST_TASK_KINDS`, `capabilityProbeKind`,
  `allProbeKinds`, with a TS spec that checks parity against the Rust source.
- Rust unit tests (5 new) + one public-API integration test cover task mapping,
  undeclared capability errors, unknown kinds, degraded status preservation and
  serialization.
- `docs/UNSUPPORTED-FEATURES.md` and `docs/ROADMAP.md` keep the row unchecked:
  device-backed plugins remain missing and are explicitly not claimed.

## Gate commands and observed output

```
$ cargo test -p angnative-services-core
 31 unit tests / 10 integration tests — all ok, 0 failed
$ pnpm run build:packages                         EXIT=0
$ pnpm test
 Test Files  30 passed (30)
      Tests  403 passed (403)                     EXIT=0
$ cargo test --workspace
 210 passed / 0 failed / 19 ignored
$ python scripts/check-ffi-declarations.py
 40 JNI / 22 Swift / 31 headers; iOS staticlib wiring OK  EXIT=0
$ pnpm run docs:portal && pnpm run check:links
 all local targets exist                          EXIT=0
```

Baseline before this sub-phase: services-core 26/9 tests, workspace 204, JS
401/29 files.

## Scope limits

- No device capability implementation, permissions, OS detection, result
  callback or new ABI. Probe tasks are descriptors, not executed work.
- No claim about Android/iOS plugin surfaces; `HostCapabilities.kt` remains a
  fetch/timer host-task pump.
- No real-time, speed or platform claim; no device/emulator run.
- iOS/Mac untouched (Ammar's scope).
