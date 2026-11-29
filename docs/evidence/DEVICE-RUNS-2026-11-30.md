# Physical device runs — 2026-11-30 (OnePlus Open)

Device: `b6640c8f`, `product:CPH2551`, `model:CPH2551`, Android 16. adb reported
`device` (authorized). No iOS/Mac work is included in this evidence.

## 1. Rust Android libraries rebuilt

```
$ LIBCLANG_PATH=/usr/lib64 ./scripts/build-android-native.sh all
Android Rust libraries rebuilt (unified runtime bridge).  EXIT=0
```

## 2. ecosystem-core instrumentation (physical device)

```
$ ANDROID_SERIAL=b6640c8f ./gradlew connectedDebugAndroidTest --no-daemon
Running tests on devices: CPH2551 - 16
BUILD SUCCESSFUL
```

Result XML: **10 tests, 0 failures, 0 errors** — Anb1VsJsonBenchmarkTest (1),
AngularCounterLayoutTest (1), HmrZeroCopyBinaryTest (1),
RuntimeBridgeLifecycleTest (3), RuntimeBridgeThreadAffinityTest (2),
ViewFactoryMainThreadTest (2).

## 3. platforms/android instrumentation (physical device)

An older `com.angnative.app.test` APK had an incompatible signature; the app and
test packages were uninstalled for users 0 and 10, then the current debug APK
was installed with `adb install -r`.

```
$ ANDROID_SERIAL=b6640c8f ./gradlew connectedDebugAndroidTest --no-daemon
Running tests on devices: CPH2551 - 16
BUILD SUCCESSFUL
```

Result XML: **9 tests, 0 failures, 0 errors** — AngularCounterLayoutTest (1),
CandlestickViewFactoryTest (1), RuntimeBridgeLifecycleTest (3),
RuntimeBridgeThreadAffinityTest (2), ViewFactoryMainThreadTest (2).

## 4. Live HMR round trip with reconnect/replay

Dev server: `dist/hmr-device-evidence/dev-server.mjs` (real `ngc --watch`, named
`hmr` SSE, immutable versioned native bundles), `adb reverse tcp:5173 tcp:5173`.

```
$ adb shell am start -n com.angnative.app/.MainActivity --ez hmr true \
    --es hmrBaseUrl http://127.0.0.1:5173
I AngNativeHmr: connected to http://127.0.0.1:5173/hmr

# source edit v5-device -> v6-device
I AngNativeHmr: hmrReload module=root ok

# dev server killed; subscriber back-off observed
I/W AngNativeHmr: HMR stream stopped (...); retry 5 in 2500ms
... retry 12 in 5000ms

# server restarted, adb reverse re-established
I AngNativeHmr: connected to http://127.0.0.1:5173/hmr

# source edit v6-device -> v7-device
I AngNativeHmr: hmrReload module=root ok
```

This verifies the 0.11.1 reconnect path and the 0.9.1 version-aware replay on a
physical device. No latency guarantee is claimed; the dev server logged
`component compile ... exceeds 200 ms budget` during the watch compiles.

## 5. Foldable geometry snapshot (read-only)

```
$ adb shell wm size
Physical size: 1116x2484
$ adb shell wm density
Physical density: 520
```

`dumpsys display` reports two INTERNAL displays: `2268 x 2440` (unfolded panel)
and `1116 x 2484` (cover panel), both currently `state OFF` in the dump.
`dumpsys window` exposes OEM `mFoldingAngle = -1.0`. This is an observation
only: no Jetpack `FoldingFeature` dependency was added, and the OEM field is
not treated as a stable contract.

## Scope and limits

- No TalkBack/VoiceOver, keyboard-navigation or accessibility instrumentation
  was executed; `AccessibilityCodec` remains pure-JVM verified only.
- No sustained-load re-benchmark was run; retained results remain historical.
- No iOS/Mac work is included. No 60 FPS/GPU/speed claim is made.
- Signature mismatch handling uninstalled only the AngNative app/test packages
  for the current user; no user data was inspected.
