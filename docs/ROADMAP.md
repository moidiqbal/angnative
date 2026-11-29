# 🗺️ AngNative Project Roadmap

**Status:** Active  
**License:** MIT

---

## Phase 0: Foundations & Architecture Spike ✅
- [x] Establish canonical identity, repository structure, and MIT licensing.
- [x] Prove custom Angular `Renderer2` feasibility without DOM (`@angnative/core`).
- [x] Validate Taffy layout engine integration in Rust (`angnative-host-layout`).
- [x] Zero-copy JNI bridge on Android: versioned ANB1 binary mutations with JSON fallback and one-call borrowed direct-`ByteBuffer` transport (`docs/evidence/HMR-ZEROCOPY-BINARY-PROTOCOL.md`). No speed-superiority claim.

---

## Phase 1: Core Engine & Android Shell ✅
- [x] Implement complete mutation protocol (`CreateNode`, `SetProps`, `SetText`, `InsertChild`, `RemoveChild`).
- [x] Build core UI primitive set (`<na-view>`, `<na-text>`, `<na-button>`, `<na-text-input>`, `<na-scroll-view>`, `<na-image>`, `<na-pressable>`).
- [x] Integrate QuickJS embedded JavaScript runtime (`angnative-host-engine`).
- [x] Wire the Android JNI bridge end-to-end: 8 Rust `PlatformOp` callbacks → real Android views, `free_string` on all returned strings, real JNI global-ref `user_data`, layout request built from the live snapshot, ops-driven demo UI, native press → Rust batch (`onNativePress`).
- [x] Build the Android shell on Windows: SDK/NDK 27.2 + CMake 3.22.1 + JDK 17 installed; Rust host libs rebuilt for 3 ABIs; `./gradlew assembleDebug` **BUILD SUCCESSFUL**; `app-debug.apk` (21.9 MB) contains `libangnative.so` + `libangnative_host_ffi.so` for arm64-v8a, armeabi-v7a and x86_64.
- [x] Install/launch the APK on an Android 34 x86_64 emulator and verify the click round trip visually: the demo renders from Rust `PlatformOp`s and "Click Me!" updates the Rust-hosted output node to "Hello World!" (screenshots in `docs/assets/android-demo*.png`).
- [x] Native event bridge scaffolding: FFI `set_event_callback` / `add|remove|dispatch_event` with tests, plus QuickJS-side `na.addEventListener` / `na.removeEventListener` / `dispatch_event` API (`docs/EVENT-BRIDGE.md`).
- [x] Full Angular listener round trip **in the embedded runtime**: `angnative-runtime-bridge` + real AOT bundle in QuickJS, 9 ignored acceptance tests pass (`docs/CODE-REVIEW-2026-11-22.md`).
- [x] Third-party spot-check: unmodified RxJS 7.8.2 bundled via `pnpm bundle:third-party` and executed in QuickJS (`third_party_rxjs_runs_unchanged_in_quickjs`). One DOM-free library only — DOM-heavy UI libraries and unmodified third-party apps remain unverified (`docs/COMPATIBILITY.md` §2b).
- [x] Load a real AOT bundle in the flagship **shipping native shell on-device** and tap a real widget — verified on emulator and OnePlus (`docs/evidence/ANDROID-VIEWFACTORY-MAINTHREAD.md`). Other showcases remain imperative concept demos by design (ADR 0003).
- [x] Enforce size budgets with `check-rust-size.mjs` and R8/Proguard optimizations.

---

## Phase 2: iOS Shell & Cross-Compilation 🟡
- [x] SwiftPM package with Swift 6 tools version and `AngNativeHost` / `AngNativeApp` / `AngNativeDemo` targets.
- [x] C ABI bridge in Swift (`SwiftFFI.swift`, UInt64 node ids, all returned strings freed).
- [x] UIKit view factory: all 8 `PlatformOp` callbacks → `UIView`/`UILabel`/`UIButton`/etc.
- [x] Demo command batch, Taffy layout application, and button press → Rust batch.
- [x] `scripts/build-ios-native.sh` builds the correct iOS Rust target and stages the unified `libangnative_runtime_bridge.a` for `swift build`.
- [x] Swift runtime-bridge bindings + Mac runbook: `SwiftFFI.swift` binds the 5 `angnative_runtime_bridge_*` functions, `Package.swift` links the unified staticlib, and `check-ffi-declarations.py` verifies symbols/signatures/wiring statically. Swift compile and Simulator run still pending on a Mac (`docs/IOS-BUILD.md`).
- [x] Run `./scripts/build-ios-native.sh simulator --test` on a Mac; 8 XCTests pass including Angular AOT bundle → UIKit and click round trip (`docs/evidence/IOS-SIMULATOR.md`, Ammar). Physical iPhone still pending.
- [ ] iOS touch/scroll coordinator refinements based on device feedback.

---

## Phase 3: Desktop & Developer Tooling 🟡
- [x] Implement CLI scaffolding (`@angnative/cli create`).
- [x] Implement dev server and doctor commands (`angnative doctor`).
- [x] Implement native desktop shell via `winit` and `wgpu` (`angnative-desktop`) — 11 tests pass; `cargo run` opens a live window titled "AngNative Desktop" (a WGSL dynamic-index validation panic was found during the first live run and fixed).
- [~] Cross-platform Hot Module Replacement (HMR) daemon — web call site (0.7.2), Android JNI subscriber and a real SSE → `hmrReload` round trip on CPH2551 verified (`docs/evidence/DEVICE-HMR-VERIFICATION.md`). Reconnect/replay and bound-port CLI plumbing are in Phase 0.9.1.
- [x] Standalone component testing harness in Node.js without device emulator (Phase 0.6.1; `docs/evidence/PHASE-0.6.1-COMPONENT-HARNESS.md`).

---

## Phase 4: Enterprise Services & Ecosystem 🟢
- [x] Offline data sync engine (`angnative-services-core`: queue, conflict detection/resolution, capability resolver).
- [x] Durable KV storage backend for the sync queue (0.6.2, std-only file backend; no new Cargo dependency).
- [ ] Hardware capability **plugins** (Camera, Biometrics, Geolocation, Push Notifications) — contract tokens (0.6.3) and a contract-only probe-task registry (0.8.3) landed; no device-backed implementation, permissions or detection. Evidence: `docs/evidence/PHASE-0.8.3-CAPABILITY-REGISTRY.md`.
- [ ] High-level Material 3 & Cupertino component design system — 0.7.3 added preset lookup (`DesignTokens.byName`), mutable factory theme and `na-data-grid`; 0.8.2 added a shared TS/Kotlin token-name contract plus `na-chart` / `na-calendar` APIs. Full component set, Cupertino tokens, Canvas rendering and OS dark-mode remain out of scope. Evidence: `docs/evidence/PHASE-0.7.3-DESIGN-SYSTEM.md`, `PHASE-0.8.2-PRIMITIVE-PROMOTION.md`.
- [x] Curated static documentation portal (`docs/portal/index.html`, generated by `scripts/build-docs-portal.mjs`) with offline link checker. Evidence: `docs/evidence/PHASE-0.7.4-DOCS-PORTAL.md`. A hosted public site / CMS is still out of scope.

---

## Phase 5: Web Adapter ✅
- [x] `@angnative/web` package with DOM `PlatformOp` backend.
- [x] `WebRenderer2` / `WebRendererFactory2` sharing the core command protocol.
- [x] Browser bootstrap (`bootstrapWebApp`) with zoneless default.
- [x] Re-export of canonical `na-*` primitives.
- [x] DOM render + click event integration tests (6 tests).
- [x] `pnpm start` serves a working browser demo — verified in headless Chromium via Playwright: no console errors, 11 `na-*` elements render, and clicking `+` updates `Count: 0 → 1` / `even → odd` (screenshots `docs/assets/web-demo*.png`).

---

## Phase 0.5: Release engineering + fresh-CI determinism 🟡 (added 2026-11-28)
> Numbered `0.x` because it extends the Phase 0 foundations: a repeatable,
> evidence-backed release path. This is the next milestone after the pushed
> `feat/quickjs-bytecode-loader` work; iOS/Mac verification is Ammar's scope.

- [x] Reconcile `feat/quickjs-bytecode-loader` with pushed `master` (final `dea0beb`) in merge `29af248`, preserving both the HMR/zero-copy/ANB1 work and the bytecode v2 + promise + CI fixes.
- [x] Prove a genuinely fresh checkout: frozen pnpm install → `build:packages` → AOT/bundles/bytecode → Rust workspace + ignored suite + web/FFI gates (`docs/evidence/RELEASE-0.4.0-FRESH-CHECKOUT.md`).
- [x] Refresh all stale trackers to the fresh numbers and write `docs/evidence/RELEASE-0.4.0-FRESH-CHECKOUT.md` plus `docs/releases/v0.4.0.md`.
- [x] Cut annotated `v0.4.0` tag (`0aeda6a`, on docs commit `35f531e`) and push `release/v0.4.0`; also pushed the local `v0.3.0` tag (`9f90940`) to close the remote tag gap. `master` remains at `dea0beb`.
- Design: `docs/plans/2026-11-28-phase-0.5-release-engineering-design.md`.

---

## Phase 0.6: Developer and system capabilities 🟡 (added 2026-11-28)
- [x] **0.6.1** Node-only standalone component harness in `packages/testing` (5 fixtures, public runner API, negative test). Evidence: `docs/evidence/PHASE-0.6.1-COMPONENT-HARNESS.md` (local commit only, not merged).
- [x] **0.6.2** Durable KV backend for `angnative-services-core` sync queue with restart/crash-safe round-trip tests (std-only `FileKvBackend`, no new Cargo dep). Evidence: `docs/evidence/PHASE-0.6.2-DURABLE-STORAGE.md` (local commit only, not merged).
- [x] **0.6.3** Capability tokens + resolver + degradation tests for Camera, Biometrics, Geolocation and Push (contract layer only, no device-API claim). Evidence: `docs/evidence/PHASE-0.6.3-CAPABILITY-PLUGINS.md` (local commit only, not merged).
- [x] **0.6.4** Standing quality/docs agent: architecture-drift review, known nit fixes and tracker consistency (on-demand agent session, not a daemon). Evidence: `docs/evidence/PHASE-0.6.4-QUALITY-DOCS.md` (local commit only, not merged).
- Design: `docs/plans/2026-11-28-phase-0.6-developer-and-system-capabilities-design.md`.

## Phase 0.7: Wiring & evidence closure ✅ (released as v0.7.0)
- [x] Gate truth, HMR product call sites, design-system foundation and a curated static docs portal. Evidence: `docs/evidence/PHASE-0.7.1-GATE-TRUTH.md`, `PHASE-0.7.2-HMR-WIRING.md`, `PHASE-0.7.3-DESIGN-SYSTEM.md`, `PHASE-0.7.4-DOCS-PORTAL.md`.
- Design: `docs/plans/2026-11-29-phase-0.7-wiring-and-evidence-closure-design.md`.

## Phase 0.8: Ecosystem & system contracts ✅ (released as v0.8.0)
- [x] Accessibility attributes, `na-chart` / `na-calendar` promotion, shared token-name contract and contract-only capability plugin registry. Evidence: `docs/evidence/PHASE-0.8.1-ACCESSIBILITY-AND-TRUTH.md`, `PHASE-0.8.2-PRIMITIVE-PROMOTION.md`, `PHASE-0.8.3-CAPABILITY-REGISTRY.md`.
- [x] Physical OnePlus CPH2551: 10 instrumentation tests and live SSE HMR reload; QuickJS `location.toString()` shim fixed. Evidence: `docs/evidence/DEVICE-HMR-VERIFICATION.md`.
- Design: `docs/plans/2026-11-29-phase-0.8-ecosystem-and-system-contracts-design.md`.

## Phase 0.9: Device onboarding & truth closure ✅ (released as v0.9.0; device a11y/foldable deferred)
- [x] 0.9.1 truth pass + HMR daemon seams (reconnect/replay, bound-port CLI instructions). Evidence: `docs/evidence/PHASE-0.9.1-TRUTH-AND-HMR-DAEMON.md`.
- [x] 0.9.2 `na-rich-text` contract promotion (`attr:document`, contract tag, Angular API, shared fixture; no Spannable/device claim). Evidence: `docs/evidence/PHASE-0.9.2-RICH-TEXT.md`.
- [~] 0.9.3 device accessibility + foldable evidence probe — instrumented on 2026-11-30 (19 Android tests, live HMR, read-only foldable geometry). TalkBack/VoiceOver, keyboard navigation and `FoldingFeature` remain unverified. Evidence: `docs/evidence/DEVICE-RUNS-2026-11-30.md`.
- [x] 0.9.4 v0.9.0 release and evidence-only publishing package (`SOCIAL-v0.9.0.txt` drafts; GitHub release executed, external posting left to a human).
- Design: `docs/plans/2026-11-29-phase-0.9-device-onboarding-and-truth-design.md`.

## Phase 0.10: Design system wave 2 & publishing ✅ (released as v0.10.0)
- [x] 0.10.1 Cupertino token preset + app-level `ThemeSwitch` descriptor (no OS dark-mode or repaint claim). Evidence: `docs/evidence/PHASE-0.10.1-CUPERTINO-THEMES.md`.
- [x] 0.10.2 `na-card` composite contract promotion (`attr:card`, contract tag, Angular API, shared fixture; no Material/Cupertino rendering claim). Evidence: `docs/evidence/PHASE-0.10.2-CARD.md`.
- [x] 0.10.3 GitHub Pages static docs portal workflow (`.github/workflows/docs.yml`). Evidence: `docs/evidence/PHASE-0.10.3-PORTAL-PAGES.md`.
- [x] 0.10.4 v0.10.0 release and refreshed social drafts (`SOCIAL-v0.10.0.txt`; GitHub release executed).
- Design: `docs/plans/2026-11-30-phase-0.10-design-system-and-publishing-design.md`.

## Phase 0.11: Capability integration & payload discipline ✅ (released as v0.11.0)
- [x] 0.11.1 ThemeSwitch integration: pure Kotlin resolver with explicit unknown reporting, `NativeViewFactory.setThemeByName` consumer, stricter TS/Kotlin parity. Evidence: `docs/evidence/PHASE-0.11.1-THEME-SWITCH.md`.
- [x] 0.11.2 Shared payload validation contract for promoted primitives (`attr:*` validators + error properties; no rendering claim). Evidence: `docs/evidence/PHASE-0.11.2-PAYLOAD-VALIDATION.md`.
- [x] 0.11.3 Typed capability-probe host-task envelope (no ABI/device change). Evidence: `docs/evidence/PHASE-0.11.3-TASK-ENVELOPE.md`.
- [x] 0.11.4 v0.11.0 release and refreshed social drafts (`SOCIAL-v0.11.0.txt`; GitHub release executed).
- Design: `docs/plans/2026-11-30-phase-0.11-capability-integration-design.md`.
