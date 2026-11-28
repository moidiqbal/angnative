# Phase 0.6.3 evidence — capability tokens and degradation (2026-11-28)

Scope: Rust contract layer (`angnative-services-core`) + shared fixtures in
`packages/testing`. No iOS/Mac work, no Android/device API implementation, no
browser/emulator run. Worktree/branch: `feat/phase-0.6.3-capability-plugins`
(stacked locally on the 0.6.2 branch; not merged or pushed).

## Correction to the task wording

There was no `Capability` enum and no `CapabilityToken` type in the tree —
capabilities were free-form `String` ids compared by exact equality. This phase
adds a typed `CapabilityToken` enum with stable kebab-case wire ids and keeps the
existing `CapabilityId = String` alias and resolver signatures intact. It also
adds resolver entries and contract fallbacks; it does **not** implement any
device-backed plugin. `HostCapabilities.kt` remains a fetch/timer host-task
pump, not a camera/biometric/location/push surface.

## Tokens and fallback ids (must stay in lockstep)

| Token | Wire id | Contract fallback (also a stub) |
|---|---|---|
| `Camera` | `camera` | `image-picker` |
| `Biometrics` | `biometrics` | `pin-code` |
| `Geolocation` | `geolocation` | `network-location` |
| `PushNotifications` | `push-notifications` | `polling` |

Rust: `CapabilityToken::{as_str, property_key, fallback_id, declaration, ALL}`,
`CapabilityResolver::{declare_token, declare_standard_hardware_capabilities,
declare_hardware_fallback}`. TS: `HARDWARE_CAPABILITY_TOKENS`,
`HARDWARE_CAPABILITY_FALLBACKS`, `capabilityPropertyKey`, `capabilityFixtureName`.

Fixture property keys are `capability:<wire id>`; four new fixtures were added
to `packages/testing/fixtures/manifest.json` alongside the existing
`capability-degradation` fixture.

## Tests added

Rust unit (`capability.rs`, 4): stable wire ids + serde shape, all four tokens
resolve `Available`, degradation through each contract fallback produces a
diagnostic with the right `capability_id`/`suggested_fallback`, and undeclared
tokens produce an explicit `Err` diagnostic (never silent).

Rust integration (`services_spec.rs`, 1): reads the shared fixture manifest and
JSON from `packages/testing/fixtures` via `CARGO_MANIFEST_DIR`, asserting each
token's fixture name, `SetProperty` key/value, `expect.capability` key, and the
resolver declaration. TS (`capability-tokens.spec.ts`, 4): exact token/fallback
ids, manifest coverage, fixture recording/diagnosis for each token, and
fallback map shape.

The shared Rust conformance runner
(`crates/angnative-host-view/tests/conformance_spec.rs`) was unchanged; it runs
all manifest fixtures and still passes 15/15.

## Gate commands and observed output

```
$ cargo test -p angnative-services-core
running 25 tests / 8 tests / 0 doc tests — test result: ok, 0 failed
EXIT=0

$ cargo test -p angnative-host-view --test conformance_spec
running 15 tests — test result: ok, 0 failed
EXIT=0

$ pnpm --filter @angnative/testing build
EXIT=0

$ pnpm --filter @angnative/testing test
 Test Files  5 passed (5)
      Tests  208 passed (208)
EXIT=0

$ pnpm test
 Test Files  24 passed (24)
      Tests  341 passed (341)
EXIT=0
```

Baselines before this phase: services 21+7 tests, testing package 4 files/160
tests, root 23 files/293 tests.

## Contract boundary — explicitly not claimed

- No camera, biometric, geolocation or push device API implementation on any
  platform; no Android/iOS plugin surface; no permission handling.
- No device detection: `platforms`/`min_os_version` in declarations are data
  only, never consulted by `resolve()`.
- No iOS work (Ammar's scope), no real device/simulator evidence.
- Fallbacks (`image-picker`, `pin-code`, `network-location`, `polling`) are
  contract ids for degradation tests, not implemented features.
- No change to the `CapabilityId = String` public alias or existing resolver
  method signatures; existing conformance tests were not modified.
