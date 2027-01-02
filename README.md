# 🚀 AngNative

<p align="center">
  <img src="docs/assets/banner.svg" alt="AngNative Banner" width="100%"/>
</p>

<p align="center">
  <b>The High-Performance Native Mobile & Desktop Runtime for Angular.</b><br/>
  <i>True Native UI widgets. Zero WebViews. Powered by a Rust Host Engine &amp; Taffy Layout.</i>
</p>

<p align="center">
  <a href="https://github.com/moidiqbal/angnative/releases/tag/v0.30.0"><img src="https://img.shields.io/badge/release-v0.30.0-brightgreen?style=for-the-badge" alt="Release"/></a>
  <a href="https://github.com/moidiqbal/angnative/actions/workflows/ci.yml"><img src="https://github.com/moidiqbal/angnative/actions/workflows/ci.yml/badge.svg?branch=master" alt="CI"/></a>
  <a href="https://angular.dev"><img src="https://img.shields.io/badge/Angular-22%2B-DD0031?style=for-the-badge&logo=angular&logoColor=white" alt="Angular"/></a>
  <a href="https://www.rust-lang.org"><img src="https://img.shields.io/badge/Rust-nightly-orange?style=for-the-badge&logo=rust&logoColor=white" alt="Rust"/></a>
  <a href="https://developer.android.com"><img src="https://img.shields.io/badge/Android-API%2034-34A853?style=for-the-badge&logo=android&logoColor=white" alt="Android"/></a>
  <a href="https://github.com/moidiqbal/angnative/blob/master/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=for-the-badge" alt="License"/></a>
</p>

> [**v0.30.0 release notes**](RELEASE-v0.30.0.md) · [Milestones and open work](docs/ROADMAP-0.25-0.30.md) · [Feature validation](docs/FEATURE-VALIDATION.md)
>
> **[v0.24.0 release notes](RELEASE-v0.24.0.md)** — Angular forms, a DOM API subset, RTL layout and migration analysis. The 20 renderer probes run in Node. Device parity remains under test.
>
> **[v0.23.0 release notes](RELEASE-v0.23.0.md)** — [Microfrontends](packages/federation/README.md) with signed browser modules and packaged Android screens.
>
> **[v0.21.0 release notes](RELEASE-v0.21.0.md)** — Angular component preview, responsive forms, template adapters and Android device APIs.

---

## Evaluate an existing Angular app

The v0.30.0 preview adds selector relationships, CSS priority and inherited
custom properties, a migration scanner, and 34 Node renderer probes. Run the
scanner against your own sources to locate direct browser API access before
testing components on a device.

```sh
pnpm install --frozen-lockfile
pnpm run build:packages
node packages/cli/dist/cli.js scan --json --fail-on medium apps/demo-app/src
```

A finding at or above the threshold returns exit code 1; the fresh scan of the
demo app returned zero findings across 10 files and exited 0. Omit
`--fail-on medium` to generate an informational report. [Release notes and
rollback](RELEASE-v0.30.0.md) cover the tested scope and remaining device checks.

## Try Angular component preview

[Open the profile example](packages/testing/fixtures/hmr/profile.component.ts) to
see a reactive first-name field, a two-way `ngModel` binding and a reset button
in one Angular template. The Android renderer uses native text fields and
reflows the form at 600 dp.

Run these commands from the repository root after installing the toolchain.

```sh
pnpm install --frozen-lockfile
pnpm run build:packages
node packages/cli/dist/cli.js dev --component
```

Open the local URL printed by the CLI. Increment the counter, then change
`Count:` in [the template](packages/testing/fixtures/hmr/counter.component.ts)
and save. The preview keeps the writable signal value. For Android, install
the [debug shell](platforms/android/README.md) and run the printed ADB commands.

| Feature | Coverage in v0.30.0 preview |
| --- | --- |
| Angular templates | Common HTML elements, text input, validation and selected [Material and PrimeNG adapters](packages/common/src/template-adapters.ts) |
| Layout | Component CSS with compound, child and descendant selectors, specificity and inherited custom properties, flex properties and width queries |
| Routing and DI | Angular Router providers and injected guards tested in a simulated browser. The Android profile uses injected configuration. |
| Android APIs | Camera, strong biometrics, foreground location and notifications. [Firebase setup](docs/ANDROID-COMPONENT-PREVIEW.md#remote-push) is required for remote push. |

Local verification covered 689 JavaScript/TypeScript tests across 47 files,
241 Rust tests plus 19 ignored tests run separately, and 34 Node renderer
probes. Android checks used an Android 14 emulator: 25 instrumentation tests
ran (18 passed, 7 skipped), Market Pulse was captured in English and Arabic
RTL, and the unsigned release APK was verified. Live HMR passed the browser
budget; the Android reload succeeded but missed the 1 s latency budget on the
2 January rerun. Physical phone validation, video capture and live Firebase
delivery remain open for this version. See the [validation report](docs/FEATURE-VALIDATION.md)
for the exact scope and skips.

## ⚡ Why AngNative?

Angular developers should not have to choose between WebViews and abandoning TypeScript. AngNative runs a custom Angular `Renderer2` over a Rust host engine: template mutations become `CommandBatch`es, a shadow tree is maintained in Rust, Taffy computes Flexbox/Grid layout, and platform shells render real native widgets via C-FFI/JNI — **no WebView, no DOM, no embedded browser in native mode**.

> Honest note: JSON remains the fallback mutation wire format; the versioned ANB1 binary protocol and a borrowed-direct-buffer JNI transport are implemented and verified in unit, FFI and retained on-device instrumentation (`docs/evidence/HMR-ZEROCOPY-BINARY-PROTOCOL.md`), with no speed-superiority claim. Real Angular AOT bundles now boot inside the embedded QuickJS runtime on Android — the flagship `ecosystem-core` shell and the socket-only MarketPulse shell — and a native event reaches the Angular listener (see [`docs/CODE-REVIEW-2026-11-22.md`](docs/CODE-REVIEW-2026-11-22.md)); the other showcase shells still render Rust/Kotlin-driven trees (see [`docs/EVENT-BRIDGE.md`](docs/EVENT-BRIDGE.md)). Third-party DOM libraries are represented by clearly labelled **native reimplementations** (see [`docs/COMPATIBILITY.md`](docs/COMPATIBILITY.md)).

---

## ✅ Historical verification (v0.19.0 / 34599d4)

[Published v0.19.0 release](https://github.com/moidiqbal/angnative/releases/tag/v0.19.0) · [`docs/VERIFICATION-REPORT.md`](docs/VERIFICATION-REPORT.md) · [`docs/COMPATIBILITY-EVIDENCE.md`](docs/COMPATIBILITY-EVIDENCE.md)

| Component | Status | Proof |
|---|---|---|
| Rust host crates + engine | ✅ | `cargo test --workspace` → **210 passed / 19 ignored**; ignored runtime-bridge suite → **19 passed** |
| Angular renderer / contract / testing | ✅ | `pnpm test` → **430 passed** (30 files) |
| Production AOT (`ngc` + esbuild) | ✅ | `pnpm run compile:aot`, `angnative build`; Ivy `ɵɵdefineComponent` verified in `dist/aot/` |
| Android shell (10 APKs) | ✅ | built, installed and launched on emulator **and OnePlus Open (Android 16)**; `WebViews: 0` on every app |
| MarketPulse socket-only demo | ✅ | Coinbase `matches` → match-derived 30m OHLC + volume; physical `bars=0 → bars=1 state=live`, painted `Custom:na-candlestick`, ABI pass and 11-app sustained repeat 33/33 valid. No real-time guarantee; see [`docs/evidence/ANDROID-MARKETPULSE.md`](docs/evidence/ANDROID-MARKETPULSE.md) section 11 |
| Desktop shell (winit + wgpu) | ✅ | 11 tests; window opens; interactive button; shader fix |
| Web adapter (`@angnative/web`) | ✅ | DOM backend + Playwright verified render/click |
| iOS shell | ✅ Simulator-only (8 XCTests); physical iPhone unverified | Xcode 27.2, iPhone 17 Pro sim: `build-ios-native.sh simulator --test` → **8 passed** (Angular AOT bundle → QuickJS → UIKit, click → `UILabel`); demo app launched + screenshot; device build compiles unsigned, **physical iPhone not run**. [Evidence](docs/evidence/IOS-SIMULATOR.md) |
| Size budget gate | ✅ | `GATE EXIT=0`, 203 B gzip / 60 KB |

### Performance (real hardware, OnePlus Open, Android 16)

| Benchmark | Emulator (SwiftShader) | OnePlus Open (real GPU) |
|---|---:|---:|
| 10,000-row virtualized grid jank | 16.13% | **1.76%** |
| Grid p50 frame time | 20 ms | **6 ms** |
| Views recycled during scroll test | 177 | **771** |

Reports + screenshots: [`docs/benchmarks/physical/README.md`](docs/benchmarks/physical/README.md), [`docs/BENCHMARKS.md`](docs/BENCHMARKS.md).

---

## 📱 Native showcases

All 10 showcase sources + prebuilt APKs: [`dist/device-testing/`](dist/device-testing/), [`showcases/`](showcases/). Device benchmark numbers (no screenshots) are in [`docs/benchmarks/physical/README.md`](docs/benchmarks/physical/README.md).

---

## 🏛️ System Architecture

```
+-------------------------------------------------------------+
|                      Angular 22+ App                        |
|        (Signals, Zoneless, Dependency Injection)             |
+-------------------------------------------------------------+
                      @angnative/core
              (Custom Renderer2 & Shadow Tree)
                               |  CommandBatch JSON
                               v
+-------------------------------------------------------------+
|                      Rust Host Engine                       |
|  host-core (mutations) | host-view (ops) | host-layout (Taffy 0.16.0)
|  host-ffi (C ABI)      | host-engine (QuickJS) | services-core
+-------------------------------------------------------------+
          | JNI / C-FFI          | C-ABI          | DOM backend
          v                      v                v
+-------------------+  +-------------------+  +-------------------+
| Android shell     |  | iOS / Desktop     |  | @angnative/web    |
| native View tree  |  | UIKit / wgpu      |  | DOM (browser)     |
+-------------------+  +-------------------+  +-------------------+
```

---

## 🧩 Writing an AngNative Component

```typescript
import { Component, signal } from '@angular/core';
import { NaViewComponent, NaTextComponent, NaButtonComponent } from '@angnative/common';

@Component({
  selector: 'app-counter',
  standalone: true,
  imports: [NaViewComponent, NaTextComponent, NaButtonComponent],
  template: `
    <na-view style="flex-direction: column; padding: 24px; gap: 16px;">
      <na-text style="font-size: 28px; font-weight: bold;">AngNative Demo</na-text>
      <na-text style="font-size: 18px;">Clicks: {{ count() }}</na-text>
      <na-button (click)="increment()" style="background-color: #4F46E5; padding: 14px 20px;">
        <na-text style="color: #FFFFFF;">Tap Me! 🚀</na-text>
      </na-button>
    </na-view>
  `
})
export class CounterComponent {
  count = signal(0);
  increment() { this.count.update(c => c + 1); }
}
```

---

## 📦 Workspace

```
angnative/
├── crates/            # Rust host core, layout, view, ffi, engine, services, desktop
├── packages/          # core, common, contract, platform, cli, testing, web, native-ui-core
├── platforms/         # android (JNI + Kotlin), ios (Swift 6 + UIKit)
├── showcases/         # 10 native showcase projects (5 UI + 5 ecosystem)
├── scripts/           # build, verify, benchmark, AOT helpers
├── dist/              # AOT output, size reports, device-testing APKs
└── docs/              # architecture, compatibility, benchmarks, ADRs, tracker
```

---

## 🛠️ Quick start / reproduce

```powershell
# Windows: put Git's patch.exe first on PATH (rquickjs-sys build script)
$env:PATH="C:\Program Files\Git\usr\bin;$env:PATH"

pnpm install --frozen-lockfile
pnpm run build:packages         # required on a fresh checkout
pnpm run compile:aot            # real Angular ngc, Ivy verified
node packages/cli/dist/cli.js build
cargo build --workspace
cargo test --workspace
pnpm test
node scripts/check-size-budget.mjs
```

`Cargo.lock` is committed for reproducible Rust builds. Prebuilt Android `.a`
libraries in `jniLibs/` are **not** tracked — regenerate them with
`pwsh -File scripts/build-android-native.ps1` (or `./scripts/build-android-native.sh all`)
before building any Android project.

Run Android demo: `pwsh -File scripts/build-android-stack.ps1 -Stack latest` then `./gradlew assembleDebug` in `platforms/android/` — or install a prebuilt APK from [`dist/device-testing/`](dist/device-testing/).

See [Angular component preview and Android device APIs](docs/ANDROID-COMPONENT-PREVIEW.md) for plain HTML templates, live edits, camera, biometrics, location and Firebase setup.

iOS (requires a Mac):
```bash
./scripts/build-ios-native.sh simulator --test   # Rust staticlib + xcodebuild + XCTest in the Simulator
./scripts/run-ios-simulator.sh                     # install + launch the demo, save a screenshot
```

iOS physical device via xtool (Linux/Windows/macOS with an Apple SDK — **untested path**):
```bash
./scripts/setup-ios-native.sh   # usbmuxd, Swift 6.4+, xtool, Rust iOS target
xtool setup                     # register the Xcode/iOS SDK
./scripts/deploy-ios.sh         # build + stage Rust staticlib, then `xtool dev`
```
This deploys the same canonical shell as the Mac build (no stub FFI). See
[`docs/IOS-BUILD.md`](docs/IOS-BUILD.md) for the on-device verification checklist;
iOS is **not** claimed as device-verified until those checks pass.

---

## 🍎 Help us finish iOS — sponsors / Mac needed

[![Sponsor](https://img.shields.io/badge/Sponsor-GitHub-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/moidiqbal)
[![Sponsor](https://img.shields.io/badge/Sponsor-Open%20Collective-3385FF?style=for-the-badge&logo=opencollective&logoColor=white)](https://opencollective.com/angnative)
· Details & transparency: [`docs/SPONSORS.md`](docs/SPONSORS.md)

The iOS shell now **builds and runs in the iOS Simulator**: 8 XCTests pass, including a real Angular AOT bundle booting in QuickJS and rendering into UIKit, and the demo app launches (see [`docs/evidence/IOS-SIMULATOR.md`](docs/evidence/IOS-SIMULATOR.md)). It has not yet run on a physical iPhone or in CI.

We are looking for:
- **A macOS CI runner** to run `./scripts/build-ios-native.sh simulator --test` on every change, and **a physical iPhone + Apple Developer Program** to verify and release on device.
- **Sponsorship** for a macOS mini / GitHub Actions macOS runner / Apple Developer Program so iOS can be verified and released with the same evidence bar as Android.

If you can help, open an issue titled **"iOS Mac verification"** or reach out via the repository. Contributors who provide Mac time will be credited in `docs/CONTRIBUTORS.md` and the release notes.

---

## 📖 Documentation

- [Hosted docs portal](https://moidiqbal.github.io/angnative/) ([source](docs/portal/index.html)) — curated entry point; historical snapshots and phase evidence are explicitly labelled
- [Verification report](docs/VERIFICATION-REPORT.md) — dated 2026-11-21 snapshot, not current numbers
- [Compatibility evidence](docs/COMPATIBILITY-EVIDENCE.md) — per-library versions, APIs, tests, limits
- [Library compatibility](docs/COMPATIBILITY.md) and [11-category ecosystem matrix](docs/ECOSYSTEM-COMPATIBILITY.md)
- [Benchmarks](docs/BENCHMARKS.md) + [physical-device results](docs/benchmarks/physical/README.md)
- [Showcase tracker](docs/SHOWCASE-TRACKER.md), [Deliverables index](docs/DELIVERABLES.md), [Unsupported features](docs/UNSUPPORTED-FEATURES.md), [Contributors & sponsors](docs/CONTRIBUTORS.md)
- [Architecture](docs/ARCHITECTURE.md), [Requirements](docs/REQUIREMENTS.md), [Specifications](docs/SPECIFICATIONS.md), [Android build](docs/ANDROID-BUILD.md), [iOS build](docs/IOS-BUILD.md), [Event bridge](docs/EVENT-BRIDGE.md)
- [Framework comparison (NativeScript / React Native / Flutter / Capacitor)](docs/COMPARISON.md) — includes honest gaps and AngNative-only measured numbers
- ADRs: [0001 Taffy](docs/adr/0001-taffy-0151-layout-adapter.md), [0002 Taffy 0.16.0 upgrade](docs/adr/0002-taffy-016-upgrade.md), [0003 Zero WebView](docs/adr/0003-zero-webview-showcases.md), [0004 Labelling](docs/adr/0004-native-reimplementation-labelling.md), [0005 shared native UI core](docs/adr/0005-shared-native-ui-core.md)
- Original review + remediation log: [PROJECT-REVIEW-2026-11-20.md](docs/PROJECT-REVIEW-2026-11-20.md)

---

## 📄 License

MIT — see [`LICENSE`](LICENSE). Third-party libraries referenced in compatibility reports remain under their own licenses; no third-party UI library code is bundled into native showcases.
