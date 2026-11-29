# Phase 0.9.3 evidence — device evidence deferred (2026-11-30)

Scope: attempted device accessibility/foldable evidence capture; **not executed**.
No iOS/Mac work. Branch: `feat/phase-0.9.3-device-evidence` on top of
`master` @ `f994c96`; merged into `master` and tagged in v0.9.0 at `7c983b6`.

## Observed blocker

```
$ adb devices -l
List of devices attached

$ adb kill-server && adb start-server && adb devices -l
List of devices attached
```

The OnePlus `b6640c8f` that was authorized and used for the 2026-11-29 HMR
verification is no longer attached to this host. Restarting the adb server did
not restore it. No device command, instrumentation run, screenshot or XML was
captured in this sub-phase.

## What remains verified vs not

- **Verified earlier (unchanged):** `docs/evidence/DEVICE-HMR-VERIFICATION.md`
  records 10 instrumentation tests / 0 failures on `CPH2551` and a live SSE →
  `hmrReload` round trip.
- **Verified locally:** `AccessibilityCodec` maps `attr:aria-label`/`attr:hint`
  → `contentDescription` and `attr:role` → importance with pure-JVM tests
  (`docs/evidence/PHASE-0.8.1-ACCESSIBILITY-AND-TRUTH.md`).
- **Not verified:** TalkBack/VoiceOver behavior, keyboard navigation,
  device-level `contentDescription` instrumentation, and foldable posture
  geometry. No Jetpack WindowManager / `FoldingFeature` dependency was added,
  and no OEM `mFoldingAngle` was treated as a contract.

## Decision

Keep the a11y/foldable device sub-phase deferred until the device is reattached.
Do not fabricate a device claim. Proceed to Phase 0.9.4 release packaging with
this deferral explicitly recorded in the release notes and trackers.

## Gate commands observed here

```
$ adb devices -l                     exit 0, empty device list
$ cargo test --workspace             210 passed / 0 failed / 19 ignored
$ pnpm test                          417 passed / 30 files
$ pnpm run docs:portal && pnpm run check:links   all local targets exist
```

No `connectedDebugAndroidTest` run is claimed.
