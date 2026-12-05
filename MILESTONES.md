# AngNative — Milestone Release Plan (P0 → P2)

**Generated:** 2026-12-05 | **Base:** `master` @ `f76c91f` (v0.11.0)  
**Rule:** Each milestone ships a verifiable artifact + evidence. No fabricated claims.

---

## Milestone 0.12 — P0: Angular DOM Compatibility Layer + Core Library Compatibility
**Target:** 2026-Q1 | **Gate:** `pnpm test` + `cargo test --workspace` + device smoke

### Scope
| Item | Description | Evidence Required |
|------|-------------|-------------------|
| **DOM Compatibility Layer** | Minimal `document`/`window`/`Element`/`Node` shim for QuickJS so Angular's `Renderer2`/`DomRenderer` paths don't crash | Unit tests: `dom-shim.spec.ts` (createElement, appendChild, setAttribute, addEventListener, removeChild, querySelector) |
| **Angular Material** | Native reimplementation of `@angular/material` surface APIs: `MatButton`, `MatCard`, `MatInput`, `MatTable`, `MatDialog`, `MatSnackBar`, `MatTooltip` | Contract tests in `packages/common/material.spec.ts`; showcase app `showcases/material-demo` |
| **PrimeNG** | Native reimplementation of PrimeNG core: `Button`, `InputText`, `Table`, `Dialog`, `Toast`, `Dropdown`, `Calendar` | Contract tests in `packages/common/primeng.spec.ts`; showcase app `showcases/primeng-demo` |
| **NG-ZORRO** | Native reimplementation of NG-ZORRO Ant Design: `NzButton`, `NzInput`, `NzTable`, `NzModal`, `NzMessage`, `NzSelect`, `NzDatePicker` | Contract tests in `packages/common/ngzorro.spec.ts`; showcase app `showcases/ngzorro-demo` |
| **AOT Compilation Compatibility** | Verify all three libraries compile via `ngc` + esbuild + QuickJS bytecode load | `pnpm compile:aot:material`, `compile:aot:primeng`, `compile:aot:ngzorro` pass; bytecode loads in ignored acceptance suite |
| **Runtime Memory/Thread Safety** | Zero-copy JNI + borrowed `ByteBuffer` hardening; thread-affinity guards on all C ABI entry points | `RuntimeBridgeThreadAffinityTest.kt` + `test_c_abi_dispatch_from_non_owner_thread_returns_sentinel_without_panicking`; `connectedDebugAndroidTest` 4/4 on emulator + device |

### Acceptance Criteria
- [ ] All 3 library showcases build APK + run on emulator (API 34) + OnePlus Open (Android 16)
- [ ] `pnpm test` ≥ 500 tests (new contract tests included)
- [ ] `cargo test --workspace` 210+ pass / 0 fail / 19 ignored
- [ ] Size budget: web ≤ 128 KB gzip; Android APK ≤ 35 MB
- [ ] Evidence docs: `docs/evidence/PHASE-0.12-DOM-COMPAT.md`, `PHASE-0.12-MATERIAL.md`, `PHASE-0.12-PRIMENG.md`, `PHASE-0.12-NGZORRO.md`, `PHASE-0.12-AOT.md`, `PHASE-0.12-THREAD-SAFETY.md`

---

## Milestone 0.13 — P0: Android + iOS Feature Parity
**Target:** 2026-Q1 | **Gate:** Physical device parity matrix

### Scope
| Area | Android (Verified) | iOS (Simulator ✅ / Device ❌) | Parity Work |
|------|-------------------|-------------------------------|-------------|
| **Core primitives** | ✅ All 8 `PlatformOp` | ✅ 8/8 in Simulator | — |
| **Runtime bridge** | ✅ `RuntimeBridge` + QuickJS | ✅ `NativeRuntimeBridge` + QuickJS | — |
| **AOT bundle load** | ✅ 2 staged assets | ✅ Counter bundle in Simulator | Device load test |
| **Native tap → Angular** | ✅ Verified emulator + device | ✅ Simulator click round trip | **Physical iPhone tap test** |
| **HMR (SSE)** | ✅ Round trip + reconnect | ❌ Not wired | iOS HMR daemon |
| **Cupertino themes** | N/A | ✅ Token preset (0.10.1) | — |
| **Material themes** | ✅ Token preset (0.7.3) | ❌ No iOS Material rendering | iOS Material view factory |
| **Text input / IME** | ✅ `na-text-input` | ⚠️ Basic `UITextField` | IME parity + keyboard events |
| **Scroll / gesture** | ✅ RecyclerView virtualization | ⚠️ Basic `UIScrollView` | Momentum scroll, pull-to-refresh |
| **Image loading** | ✅ `na-image` (Coil/Glide) | ❌ Not implemented | `SDWebImage` / `Kingfisher` bridge |
| **Lifecycle / background** | ✅ `onPause`/`onResume` hooks | ❌ Not hooked | iOS `scenePhase` bridge |

### Acceptance Criteria
- [ ] `./scripts/build-ios-native.sh device` produces signed IPA for physical iPhone
- [ ] Physical iPhone: 8 XCTests pass (same as Simulator) + MarketPulse socket demo runs
- [ ] HMR SSE round trip works on iOS device (reconnect/back-off observed)
- [ ] Parity matrix doc: `docs/evidence/PHASE-0.13-IOS-PARITY.md` with ✅/❌ per row
- [ ] Sponsor deliverable: macOS CI runner + Apple Developer Program provisioned

---

## Milestone 0.14 — P1: Native CSS Engine + Tailwind + AG Grid + Formly + SignalStore
**Target:** 2026-Q2 | **Gate:** Web + Android + iOS parity for styling & data grid

### Scope
| Component | Description | Evidence |
|-----------|-------------|----------|
| **Native CSS Engine** | Taffy-backed Flexbox/Grid → native layout ops; support `style="..."` inline + `<style>` blocks + CSS custom properties | `na-view`/`na-text`/`na-button` layout tests match web pixel-perfect (Playwright diff ≤ 2px) |
| **Tailwind Engine** | JIT compiler → native `style` props; `@apply` / variants / dark mode / container queries | `tailwind.config.ts` consumed by CLI; showcase `showcases/tailwind-demo` renders identically on web/Android/iOS |
| **AG Grid** | Native reimplementation: virtualized rows, column pinning, sorting, filtering, cell editing, range selection | `na-data-grid` contract promoted (0.7.3) → full AG Grid API surface; 10k row benchmark ≤ 2% jank on OnePlus |
| **Formly** | Dynamic forms from JSON schema; `FormlyFieldConfig` → native `na-text-input`/`na-select`/`na-checkbox`/`na-radio` | `packages/common/formly.spec.ts`; showcase `showcases/formly-demo` |
| **SignalStore** | `@ngrx/signals` store + effects + entities running in QuickJS; devtools bridge | `signal-store.spec.ts`; MarketPulse migrated to SignalStore |

### Acceptance Criteria
- [ ] `showcases/tailwind-demo` builds for web/Android/iOS; visual parity screenshots
- [ ] `showcases/ag-grid-demo` 10k rows: p50 ≤ 8 ms, jank ≤ 2% on OnePlus Open
- [ ] Formly dynamic form renders + submits on all 3 platforms
- [ ] SignalStore + effects + entities work in QuickJS (ignored acceptance test)
- [ ] Evidence: `docs/evidence/PHASE-0.14-CSS-TAILWIND.md`, `PHASE-0.14-AG-GRID.md`, `PHASE-0.14-FORMLY.md`, `PHASE-0.14-SIGNALSTORE.md`

---

## Milestone 0.15 — P1: GSAP + ECharts + Full HMR Daemon + Native Plugin SDK
**Target:** 2026-Q2 | **Gate:** Animation parity + zero-downtime reload + plugin examples

### Scope
| Component | Description | Evidence |
|-----------|-------------|----------|
| **GSAP Compatibility** | Native reimplementation of core GSAP: `gsap.to/from/timeline`, `ScrollTrigger`, `MotionPath`, `Flip` | `na-animation` contract; `showcases/gsap-demo` 60fps on device |
| **ECharts Compatibility** | Native `na-chart` (0.8.2) → ECharts option subset: line/bar/pie/scatter/candlestick, tooltip, legend, dataZoom | `showcases/echarts-demo` parity with web ECharts 5.6; Canvas → Android `Canvas` / iOS `CGContext` |
| **HMR Daemon** | Resident `ngc --watch` + SSE `/hmr` + bound-port CLI (`angnative hmr --port 3000`); replay on reconnect | `docs/evidence/PHASE-0.15-HMR-DAEMON.md`; device: 10 sequential reloads, 0 Angular listener leaks |
| **Native Plugin SDK** | Capability contract (0.6.3) → Kotlin/Swift plugin template; `Camera`, `Biometrics`, `Geolocation`, `Push` reference implementations | `plugins/camera`, `plugins/biometrics` build + load via `RuntimeBridge.loadPlugin()`; device permission flow verified |

### Acceptance Criteria
- [ ] GSAP `timeline` + `ScrollTrigger` runs on Android/iOS device (no web fallback)
- [ ] ECharts candlestick + dataZoom matches web pixel-perfect (Playwright diff)
- [ ] HMR daemon: `angnative hmr` stays alive 30 min; 20 reloads, 0 memory growth > 5 MB
- [ ] 4 reference plugins install via `angnative plugin add @angnative/camera`; device permission grant → Angular callback fires
- [ ] Evidence: `docs/evidence/PHASE-0.15-GSAP.md`, `PHASE-0.15-ECHARTS.md`, `PHASE-0.15-HMR.md`, `PHASE-0.15-PLUGIN-SDK.md`

---

## Milestone 0.16 — P1: Angular CLI + Nx Integration
**Target:** 2026-Q3 | **Gate:** `ng add @angnative/schematics` + Nx workspace generator

### Scope
| Feature | Description | Evidence |
|---------|-------------|----------|
| **Angular CLI Schematics** | `ng add @angnative/schematics` → `angular.json` builder, `tsconfig.aot.json`, `angnative.config.json`, demo component | Fresh `ng new` → `ng add` → `ng build` → `angnative build android` works in CI |
| **Nx Plugin** | `nx g @angnative/nx:app` → monorepo-ready AngNative app with shared libs, affected graph, distributed caching | Nx Cloud cache hit on `angnative build`; `nx affected:build` only rebuilds changed apps |
| **VS Code Extension** | Angular Language Service + AngNative schema hints + device log panel + HMR toggle | Marketplace publishable `.vsix`; `F5` launches emulator + attaches debugger |

### Acceptance Criteria
- [ ] `ng new demo && cd demo && ng add @angnative/schematics && angnative build android` → APK in < 3 min (CI)
- [ ] Nx workspace with 3 AngNative apps: `nx run-many --target=build --all` respects affected graph
- [ ] VS Code extension installs, shows AngNative device logs, HMR toggle works
- [ ] Evidence: `docs/evidence/PHASE-0.16-CLI.md`, `PHASE-0.16-NX.md`, `PHASE-0.16-VSCODE.md`

---

## Milestone 0.17 — P2: Windows/macOS/Linux Desktop + Runtime Inspector + WASM + On-Device AI
**Target:** 2026-Q3–Q4 | **Gate:** Desktop parity + profiling + WASM modules + AI inference

### Scope
| Component | Description | Evidence |
|-----------|-------------|----------|
| **Desktop Shells** | Windows (winit+wgpu ✅), macOS (AppKit+Metal), Linux (GTK4/Wayland + wgpu) | All 3: `cargo run` opens window, renders `na-view` tree, click → Angular |
| **Runtime Inspector** | `angnative inspect` → connects to device/desktop; live component tree, props, signals, layout bounds, frame timeline | WebSocket protocol; Chrome DevTools Protocol (CDP) compatible; `inspect.html` served by daemon |
| **Profiler** | CPU/memory/frame sampling; `angnative profile --duration 30s` → `profile.json` (Perfetto trace) | Perfetto trace loads in `ui.perfetto.dev`; shows Rust + QuickJS + Angular frames |
| **WebAssembly Integration** | `wasmtime` component model in host-engine; Angular service → WASM module (e.g., `image-processor.wasm`) | `wasm-demo` showcase: WASM module called from Angular, returns `Uint8Array` |
| **On-Device AI Inference** | `burn` + `candle` bindings; `Llama.cpp` / `ONNX Runtime` / `MediaPipe` plugins; `AIInferenceService` API | `ai-demo` showcase: on-device LLM (1B param) token stream → Angular signal; ≤ 200 ms/token on OnePlus |

### Acceptance Criteria
- [ ] macOS + Linux desktop shells build + run (CI on GitHub Actions macOS + Ubuntu runners)
- [ ] `angnative inspect` connects to Android/iOS/desktop; shows live tree + signals
- [ ] Profiler produces Perfetto trace with Rust/QuickJS/Angular tiers labeled
- [ ] WASM module loads + executes in QuickJS (imports `na_fetch`, `na_timer`)
- [ ] AI inference: 1B param model streams tokens on device; Angular UI updates per token
- [ ] Evidence: `docs/evidence/PHASE-0.17-DESKTOP.md`, `PHASE-0.17-INSPECTOR.md`, `PHASE-0.17-PROFILER.md`, `PHASE-0.17-WASM.md`, `PHASE-0.17-AI.md`

---

## Release Cadence & Versioning

| Milestone | Version | Branch | Tag | Notes |
|-----------|---------|--------|-----|-------|
| 0.12 | `v0.12.0` | `release/v0.12.0` | `v0.12.0` | P0 DOM + libraries + AOT + thread safety |
| 0.13 | `v0.13.0` | `release/v0.13.0` | `v0.13.0` | P0 iOS device parity |
| 0.14 | `v0.14.0` | `release/v0.14.0` | `v0.14.0` | P1 CSS/Tailwind/AG Grid/Formly/SignalStore |
| 0.15 | `v0.15.0` | `release/v0.15.0` | `v0.15.0` | P1 GSAP/ECharts/HMR/Plugins |
| 0.16 | `v0.16.0` | `release/v0.16.0` | `v0.16.0` | P1 CLI/Nx/VSCode |
| 0.17 | `v0.17.0` | `release/v0.17.0` | `v0.17.0` | P2 Desktop/Inspector/WASM/AI |

**Each release requires:**
1. Fresh checkout verification (`docs/evidence/RELEASE-0.x.0-FRESH-CHECKOUT.md`)
2. All gates passing (tests, size, device)
3. Evidence docs published to portal (`.github/workflows/docs.yml`)
4. GitHub Release + `SOCIAL-v0.x.0.txt` drafts
5. `CHANGELOG.md` entry

---

## Resource Requirements

| Milestone | Mac/iOS Device | Android Device | CI Runners | Sponsorship Need |
|-----------|----------------|----------------|------------|------------------|
| 0.12 | Simulator only | OnePlus Open (have) | Linux x64 | — |
| 0.13 | **Physical iPhone + Apple Dev Program** | OnePlus Open | macOS + Linux | **Mac mini / GitHub Actions macOS** |
| 0.14 | Simulator | OnePlus Open | Linux x64 | — |
| 0.15 | Simulator | OnePlus Open | Linux x64 | — |
| 0.16 | Simulator | OnePlus Open | Linux x64 | — |
| 0.17 | **macOS runner + Mac hardware** | OnePlus Open | macOS + Linux + Windows | **Mac hardware for Metal/GTK** |

---

## Next Actions (This Week)

1. **Create tracking issues** for Milestone 0.12 epics (DOM shim, Material, PrimeNG, NG-ZORRO, AOT, Thread Safety)
2. **Prototype DOM shim** in `packages/core/src/dom-shim.ts` + QuickJS integration test
3. **Set up macOS CI runner** (GitHub Actions `macos-latest` or self-hosted Mac mini) for 0.13
4. **Apply for Apple Developer Program** (required for 0.13 physical device)
5. **Schedule weekly sync** to review milestone progress against this plan

---

*This plan supersedes the high-level ROADMAP.md. STATUS.md remains the single source of truth for current verified state.*