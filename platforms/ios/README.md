# AngNative iOS Shell

Native `UIKit` shell driven by the Rust host engine (C ABI / unified runtime
bridge). **No WebView, no DOM.** The authoritative guide is
[`docs/IOS-BUILD.md`](../../docs/IOS-BUILD.md).

## Packages / entry points

| Product | Purpose |
|---|---|
| `AngNativeHost` | Swift bindings for the host + runtime-bridge C ABI (`SwiftFFI.swift`) |
| `AngNativeApp` | UIKit view factory (8 callbacks) + `DemoViewController` |
| `AngNativeDemo` | SwiftPM executable demo (`@main` for `swift run` / Xcode) |
| `AngNativeXtoolApp` | iOS-only library product with its own `@main`, used by `xtool dev` |

Do not add a second `@main` to `Sources/AngNativeApp/` — the macOS demo and the
xtool app must remain separate targets.

## Deploy to a physical iPhone from Linux/Windows (xtool)

```bash
./scripts/setup-ios-native.sh   # usbmuxd, Swift 6.4, xtool, Rust iOS target
./scripts/deploy-ios.sh         # stage Rust staticlib, then `xtool dev`
```

Requires `xtool setup` with an Apple-provided Xcode/iOS SDK, Swift 6.4+,
`usbmuxd`, and a USB-connected iPhone with Developer Mode enabled. xtool signs
with an Apple ID (free IDs: 7-day signing). On Linux the Rust device target may
need the SDK exposed to `cc`; if the cross-build fails, stage
`libangnative_runtime_bridge.a` on a Mac with
`./scripts/build-ios-native.sh device` and run `./scripts/deploy-ios.sh --skip-rust`.

**Verification status:** the canonical Mac/Simulator path is verified —
8 XCTests pass on Xcode 27.2 / iPhone 17 Pro simulator, including an Angular AOT
bundle rendering into UIKit (`docs/evidence/IOS-SIMULATOR.md`). The xtool/Linux
path documented above, and a physical iPhone run, are **not verified**. Do not
claim device verification until the on-device checklist in `docs/IOS-BUILD.md`
passes.

## Legacy prototype

The pre-v0.4.0 SwiftUI/UIKit prototype (stale C header, weak fake stubs, duplicate
`@main`) lives in [`legacy/`](legacy/README.md) for reference only. It is outside
all SwiftPM target paths and is not compiled.
