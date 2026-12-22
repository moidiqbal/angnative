# AngNative v0.20.0 — Enterprise AG Grid + Release Hygiene

**Release date:** 2026-12-22

## 🎯 Highlights

### Native AG Grid (Enterprise Ready)
Full AG Grid feature parity on the native path — no WebView, no DOM:
- **Virtualized rows** via RecyclerView (10k+ rows at 60fps)
- **Multi-column sorting** — click header to cycle: none → asc → desc
- **Per-column text filtering** — live filter row with debounced input
- **Cell editing** — double-click/long-press to edit, Enter to commit, Escape to cancel
- **Column pinning** — left/right frozen columns with synchronized scrolling
- **Row selection** — single/multiple with keyboard navigation

Driven entirely by PlatformOps from the Rust host. Zero WebView. Works on Android (physical OnePlus Open verified) and desktop.

### Release Hygiene (from v0.19.0 cleanup)
- Repo hygiene: removed 9 `.tgz` tarballs, 6 `SOCIAL-*.txt`, `HANDOFF-*.txt`, `marketpulse.png`
- Version lockstep: all 13 Rust crates + 24 npm packages at **0.20.0** with correct repository URL
- Binary provenance: Android `jniLibs/*.so` tracked with `SHA256SUMS` + `BUILD_METADATA` (rust-toolchain, NDK, cargo profile)
- ADR reconciliation: fixed duplicate ADR 0002 numbering
- Legacy crate removed: `angnative-core` deleted (marked LEGACY since v0.19)
- Zero-WebView CI gate: new `zero-webview-hygiene` job on every PR

## 📦 Version Lockstep

| Ecosystem | Version |
|-----------|---------|
| Rust workspace (13 crates) | 0.20.0 |
| npm packages (24 packages) | 0.20.0 |
| Repository | github.com/moidiqbal/angnative |

## ✅ Verified Gates

| Gate | Result |
|------|--------|
| `cargo test --workspace` | 240 passed / 19 ignored |
| `pnpm test` | 523 passed (35 files) |
| Android Kotlin unit tests | passed |
| Desktop build + GPU-free integration | passed |
| Web size budget | 113,857 B / 128 KB |
| Zero-WebView CI gate | configured |

## 🔧 Platform Status

| Platform | Status |
|----------|--------|
| Android (API 24+) | ✅ Physical OnePlus Open (Android 16) verified |
| iOS Simulator | ✅ 8 XCTests pass |
| iOS Device | ⚠️ Not verified (needs Apple Developer Program) |
| Desktop (Linux/Windows/macOS) | ✅ Build + GPU-free integration |
| Web (AOT) | ✅ JIT-free bundle |

## 🚀 Installation

### Android
```kotlin
// build.gradle.kts
implementation("com.angnative:native-ui-core:0.20.0")

// jniLibs are included with SHA256SUMS verification
```

### npm
```bash
pnpm add @angnative/core @angnative/platform @angnative/native-ui-core
# or
pnpm add @angnative/ag-grid  # for AG Grid integration
```

### Rust
```toml
# Cargo.toml
angnative-host-core = "0.20.0"
angnative-host-view = "0.20.0"
angnative-host-layout = "0.20.0"
angnative-runtime-bridge = "0.20.0"
```

## 📝 Breaking Changes

- **`angnative-core` crate removed** — was marked LEGACY in v0.19.0. Migrate to `angnative-host-core` + `angnative-host-view`.
- **jniLibs provenance required** — CI now verifies `SHA256SUMS` on every PR.

## 🛣️ Roadmap (v0.21.0+)

1. **HMR <1s end-to-end** — real browser save → SSE → DOM <1s with Playwright artifact
2. **iOS physical device** — Mac CI runner + Apple Developer Program
3. **ECharts native interactions** — zoom/pan/animation for dashboards
4. **Microfrontends (Native Federation)** — JS runtime integration

## 🙏 Credits

Built by the AngNative team. Special thanks to the Rust, Angular, and Kotlin communities for the foundational tooling.

---

**Full changelog:** [CHANGELOG.md](CHANGELOG.md) (to be created)
**Documentation:** https://moidiqbal.github.io/angnative/
**Issues:** https://github.com/moidiqbal/angnative/issues