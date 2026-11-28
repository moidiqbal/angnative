# Legacy iOS prototype (reference only — NOT compiled)

These files are the pre-v0.4.0 xtool/SwiftUI prototype that existed before the
upstream v0.4.0 iOS shell landed on `master`. They are kept here for reference
only. SwiftPM target paths in `../Package.swift` deliberately do **not** include
this directory, so nothing here is built, linked, or tested.

Why they were moved out of `Sources/`:

- `Sources/CAngNativeHost/include/angnative_host_ffi.h` declares an **obsolete
  C ABI**: view-factory callbacks take `void* view_handle` instead of the
  current `uint64_t node_id`, `create_view` returns a view handle, and handles
  are `void*` rather than the current opaque `AngNativeHost*`. Importing it via
  `CAngNativeHost` would bind the wrong signatures.
- `Sources/CAngNativeHost/stub.c` provides **weak fake symbols**, including
  `angnative_host_node_count()` returning a hardcoded `6` and a fake
  `process_batch` response. A build using these stubs could pass while never
  running the Rust host — exactly the kind of fabricated success the project
  rules forbid.
- `AngNativeApp.swift` declares a second `@main` alongside the canonical
  `AngNativeDemo/main.swift`, and `AngNativeBridge.swift` duplicates the host
  wrapper with manual `CreateNode` counting instead of
  `angnative_host_node_count`.

What is still useful here: `AngNativeContentView.swift` and `AngNativeView.swift`
contain the SwiftUI / UIKit "Hello World" card, spring/haptic styling and the
Rust-shadow-tree sync flow. If a richer visual demo is wanted, port those views
to use `NativeHost` / `NativeRuntimeBridge` from `../Sources/AngNativeHost/`
and add them as a **separate** SwiftPM target, then verify on a Mac with
`./scripts/build-ios-native.sh simulator` and `swift test`. Do not simply copy
these files back into `Sources/AngNativeApp/`.
