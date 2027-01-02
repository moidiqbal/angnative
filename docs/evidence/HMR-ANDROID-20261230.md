# Android live HMR verification

On 30 December 2026 (Asia/Karachi), the Android 14 x86_64 emulator completed
ten consecutive saves in one app process. The physical OnePlus was unavailable
through ADB. The emulator used a temporary read-only instance of AngNative34.

| Measurement | Result |
| --- | --- |
| Save to host receipt of the Android draw log | 717–805 ms, median 770 ms |
| Saves below one second | 10 of 10 |
| Missed save on disconnect | Version 12 drawn after reconnect with cursor 11, 828 ms |
| Native counter layout and main-thread checks | 3 passed |

The [Android results](hmr-android14-emulator-20261230.json) measure the time
from starting the source write until the host receives a log line from the
Android view tree's draw callback. This includes ADB latency. It does not
measure hardware presentation. The [Chrome run](hmr-browser-save-sse-dom-20261230-020159.json)
uses a different endpoint, the DOM mutation.

## 2 January 2027 rerun

On the final v0.30.0 debug and test APKs, the emulator reload still worked:
`LiveHmrTest` passed (`OK (1 test)`), ten consecutive saves reached the Android
draw log in the same process, and version 12 was replayed after reconnect with
`Last-Event-ID: 11`. The latency budget was missed on this rerun. Save-to-draw-log
timings were 979-1103 ms (median 1011 ms), only 3 of 10 below one second, so
`verify-hmr-android.mjs` exited 1 with `passed: false`. The replay took 1108 ms.
This is a timing miss on the current emulator, not a failed reload; the
historical 30 December run above remains the last run that met the 1 s budget.
The raw [2 January Android result](hmr-android14-emulator-20270102.json) is
retained. A fresh Chrome rerun on the same day passed 10 of 10 measured saves
at 790.9-988.3 ms save-to-DOM in the
[2 January Chrome result](hmr-browser-save-sse-dom-20270102-190000.json).

## What the test exercises

The runner starts the CLI DevServer with the real Angular compiler in watch
mode. An ADB reverse mapping connects the app to a local proxy that can
interrupt the SSE connection. The Kotlin subscriber fetches the native bundle
and runs it through JNI and QuickJS. The first generation seeds a signal with
37. Each replacement starts at zero and must restore 37 before it can send
its version label through `na_dispatchBatch`. The Android test checks the text
of the same visible button during draw. A warm-up and a disconnected save
are excluded from the ten timings.

This fixture explicitly writes to a native view. Automatic remounting of
arbitrary Angular templates remains unverified. A useful next step is a
renderer hook that updates a mounted component after successful replacement,
with separate acknowledgments for module application and view drawing.

## Repeat on a device

Build the CLI, the platform debug app for the device ABI, and its Android
instrumentation APK. Install both APKs on the selected test device. With the
device unlocked, run from the repository root.

```sh
node scripts/verify-hmr-android.mjs <adb-serial>
```

The runner allocates an ephemeral ADB reverse port, removes it on exit, and
writes a JSON result under `dist/hmr-android-*/`. The instrumentation test
skips when run without the explicit HMR endpoint.
