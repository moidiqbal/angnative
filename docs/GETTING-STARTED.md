# Getting Started with AngNative

> **Prerequisites**: Node.js 22+, pnpm 11+, Rust nightly, JDK 21+, Android SDK 34, NDK 27+
> **Platform**: Linux (primary), macOS (iOS), Windows (desktop/Android)

---

## 1. Clone & Install

```bash
git clone https://github.com/moidiqbal/angnative.git
cd angnative

# Ensure Git's patch.exe is first on PATH (Windows, for rquickjs-sys)
export PATH="/usr/bin:$PATH"  # Linux/macOS
# $env:PATH="C:\Program Files\Git\usr\bin;$env:PATH"  # Windows PowerShell

pnpm install --frozen-lockfile
```

---

## 2. Build Everything (Fresh Checkout)

```bash
# Build TypeScript packages (required first)
pnpm run build:packages

# Compile Angular AOT (real ngc, Ivy verified)
pnpm run compile:aot

# Build Rust workspace (192 tests pass)
cargo build --workspace
cargo test --workspace

# Run JS/TS tests (455 tests pass)
pnpm test

# Verify size budget (203 B gzip gate)
node scripts/check-size-budget.mjs
```

---

## 3. Run Android Demo

### Option A: Prebuilt APK (Fastest)

```bash
# Install ecosystem-core showcase (Angular AOT bundle boots in QuickJS)
adb install dist/device-testing/ecosystem-core-debug.apk
adb shell am start -n com.angnative.demo.ecosystem.core/com.angnative.app.MainActivity
```

### Option B: Build from Source

```bash
# Build native libraries (JNI + prebuilt Rust .a)
./scripts/build-android-native.sh all

# Build the Android app
cd platforms/android && ./gradlew assembleDebug
# Or for a specific showcase:
cd showcases/ecosystem-core && ./gradlew assembleDebug

# Install & launch
adb install app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n com.angnative.demo.ecosystem.core/com.angnative.app.MainActivity
```

### With HMR (Hot Module Reload)

```bash
# Terminal 1: Start dev server
node packages/cli/dist/cli.js dev

# Terminal 2: Setup port forwarding & launch with HMR
adb reverse tcp:5173 tcp:5173
adb shell am start -n com.angnative.demo.ecosystem.core/com.angnative.app.MainActivity \
  --ez hmr true --es hmrBaseUrl http://127.0.0.1:5173
```

---

## 4. Create Your Own App

```bash
# Scaffold a new AngNative app
npx angnative create my-app
cd my-app
pnpm install

# The scaffold includes:
# - package.json with @angnative/* deps
# - tsconfig.json extending monorepo base
# - src/main.ts with bootstrapNativeAngularApp
# - src/app.component.ts using <na-view>, <na-text>, etc.
```

### App Structure

```
my-app/
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── src/
    ├── main.ts          # bootstrapNativeAngularApp(AppComponent)
    └── app.component.ts # Your root component
```

### Root Component Template

```typescript
import { Component, signal } from '@angular/core';
import { NaViewComponent, NaTextComponent, NaButtonComponent, NaPressableComponent } from '@angnative/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NaViewComponent, NaTextComponent, NaButtonComponent, NaPressableComponent],
  template: `
    <na-view style="flex-direction: column; padding: 24px; gap: 16px;">
      <na-text style="font-size: 28px; font-weight: bold;">My AngNative App</na-text>
      <na-text style="font-size: 18px;">Clicks: {{ count() }}</na-text>
      <na-button (click)="increment()" style="background-color: #4F46E5; padding: 14px 20px;">
        <na-text style="color: #FFFFFF;">Tap Me! 🚀</na-text>
      </na-button>
    </na-view>
  `
})
export class AppComponent {
  count = signal(0);
  increment() { this.count.update(c => c + 1); }
}
```

---

## 5. Run Tests

```bash
# All tests
pnpm test              # 455 JS/TS tests
cargo test --workspace # 210 Rust tests

# Specific package
pnpm --filter @angnative/core test
pnpm --filter @angnative/common test
cargo test -p angnative-runtime-bridge
```

---

## 6. Build for Production

```bash
# Full production build (AOT + esbuild + size report)
node packages/cli/dist/cli.js build

# Output:
# dist/aot/           - AOT compiled output
# dist/aot/*.js       - QuickJS bundles (minified, IIFE)
# dist/size-report.json - Bundle size analysis
```

---

## 7. Platform-Specific Guides

| Platform | Guide |
|----------|-------|
| Android | [docs/ANDROID-BUILD.md](ANDROID-BUILD.md) |
| iOS (Simulator) | [docs/IOS-BUILD.md](IOS-BUILD.md) |
| Desktop (winit + wgpu) | [docs/DESKTOP-BUILD.md] |
| Web | [packages/web/README.md](../packages/web/README.md) |

---

## 🎯 Next Steps

1. **Explore showcases**: `showcases/` — 9 native apps (5 UI + 4 ecosystem)
2. **Read architecture**: [docs/ARCHITECTURE.md](ARCHITECTURE.md)
3. **Check compatibility**: [docs/COMPATIBILITY.md](COMPATIBILITY.md)
4. **View benchmarks**: [docs/BENCHMARKS.md](BENCHMARKS.md)
5. **Join development**: [docs/CONTRIBUTORS.md](CONTRIBUTORS.md)

---

## ❓ Troubleshooting

| Issue | Solution |
|-------|----------|
| `rquickjs-sys` build fails | Ensure `patch.exe` from Git is first in PATH |
| Android `jniLibs` missing | Run `./scripts/build-android-native.sh all` |
| `cargo test` fails | Ensure Rust nightly + `rustup component add rust-src` |
| HMR not connecting | `adb reverse tcp:5173 tcp:5173` + check dev server running |
| iOS build fails | Requires macOS + Xcode 27.2+; see [IOS-BUILD.md](IOS-BUILD.md) |

---

## 📚 Further Reading

- [Architecture Blueprint](ARCHITECTURE.md)
- [Framework Comparison](COMPARISON.md)
- [Library Compatibility](COMPATIBILITY.md)
- [Event Bridge](EVENT-BRIDGE.md)
- [Roadmap](ROADMAP.md)
- [Hosted Docs Portal](https://moidiqbal.github.io/angnative/)