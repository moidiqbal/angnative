# @angnative/federation

Microfrontend runtime for AngNative. It loads standalone Angular remotes into
the same renderer tree as the host, keeps the Angular singleton and injector
hierarchy explicit, and provides four interchangeable loaders:

- **Signed ESM registry** (`webRegistry`) — AngNative's own browser transport
  with an ECDSA-signed manifest, SHA-256 content pinning and offline cache.
- **Native Federation adapter** (`nativeFederationLoader`) — use a host's
  existing [`@softarc/native-federation-runtime`](https://www.npmjs.com/package/@softarc/native-federation-runtime)
  registration.
- **Webpack Module Federation adapter** (`containerLoader`) — mount an existing
  Webpack 5 container with an initialized shared scope.
- **Packaged catalog** (`packaged`) — remotes compiled into the native bundle
  and evaluated by the embedded QuickJS runtime (Android demo today).

The package is renderer-agnostic. `Federation` owns the lifecycle (load,
dedupe, activate, rollback, dispose); `angularMount` bridges a remote
`Component` into an AngNative `RendererFactory2`; the browser and native shells
supply the concrete renderer.

> Status (2026-12-31): the browser signed-registry flow, the Native Federation
> ESM interop and the Webpack container interop are verified end-to-end, and the
> packaged native flow is verified on the Android emulator for both x86_64 and
> arm64-v8a (the latter under the emulator's ARM translation). See
> [Verification](#verification) and [Limitations](#limitations).

## Install / build

This is a pnpm workspace package (`@angnative/federation`, peer
`@angular/core` 22.3.0). From the repository root:

```bash
pnpm install
pnpm build:packages     # builds every workspace package, incl. @angnative/web
pnpm build:federation   # federation tsc build + AOT fixtures + demo bundles
```

`pnpm build:federation` runs, in order:

1. `pnpm --filter @angnative/federation build` (`tsc -b` → `packages/federation/dist`);
2. `node scripts/compile-aot.mjs tsconfig.aot.federation.json` — real `ngc`
   Ivy output for the demo remotes in
   `packages/testing/fixtures/federation/*.ts` → `dist/federation-aot/`;
3. `node scripts/build-federation.mjs` — wraps each AOT remote in a shared-core
   factory and emits the browser host, the signed `remotes/` directory and the
   packaged native bundle.

`build-federation.mjs` fails fast with a build-order hint if
`packages/web/dist/renderer.js` is missing.

### Build outputs

| Path | Contents |
|---|---|
| `dist/federation/web/host.js`, `index.html` | Browser operations shell using `@angnative/web` |
| `dist/federation/web/remotes/<sha256>.mjs` | One ESM factory per remote |
| `dist/federation/web/remotes/manifest.json` | `{ payload, signature }` signed manifest envelope |
| `dist/federation/native/federation.js` | Single IIFE bundle (shell + manifest + catalog) for QuickJS |
| `dist/federation-aot/{finance,inventory}.js` | AOT-compiled demo remotes used by the interop checks |

Environment / flags:

- `ANGNATIVE_FEDERATION_OUT` — output root (default `dist/federation`).
- `ANGNATIVE_SIGNING_KEY` — path to a PKCS#8 PEM EC private key. Without it the
  build generates an **ephemeral demo key pair** and embeds the public key in
  the browser host; regenerating the key requires rebuilding the host.
- `--remotes-only` — emit only `remotes/` (no host/native bundle). Requires
  `ANGNATIVE_SIGNING_KEY` so an already-shipped host keeps trusting the update.
- An optional first positional argument is a remotes spec JSON (same shape as
  `packages/testing/fixtures/federation/remotes.json`).

## Core model

```ts
interface Entry {
  name: string;      // ^[a-z][a-z0-9-]*$
  path: string;      // unique route segment, same slug rule
  version: string;   // strict x.y.z
  angular: string;   // must equal @angular/core VERSION.full exactly
  sha256: string;    // 64 lowercase hex chars
}
interface Manifest { protocol: 1; entries: Entry[] }

type Remote = { component: Type<unknown>; providers?: Provider[] };
type Factory = (shared: { '@angular/core': typeof core }) => Remote;
type Loader  = (entry: Readonly<Entry>) => Promise<Factory>;
type Mount   = (remote: Remote, entry: Readonly<Entry>) => () => void;
```

Remotes must be **standalone components** exporting `component` and, optionally,
`providers`. `Federation` rejects non-standalone components and manifests that
fail validation (duplicate names/paths, bad versions/hashes, Angular version
mismatch).

```ts
const app = new Federation(manifest, loader, angularMount(parentInjector, rendererFactory, root));
await app.navigate('finance');   // load + mount; old view disposed after swap
app.routes();                    // Angular Router loadChildren-compatible records
await app.rollback('finance');   // swap back to the previous good version
app.update(newManifest);         // apply a freshly fetched manifest
app.close();                     // dispose view, injectors and cached modules
```

Concurrent navigations to the same entry share one load promise. A stale
navigation after a newer one (or after `close()`) does not mount. A failed
activation leaves the currently visible view intact; failed module promises are
evicted so the next navigation retries.

## Browser: signed registry

`webRegistry(base, publicKey)` implements the trust model used by the demo:

```ts
import { webRegistry } from '@angnative/federation/web';

const registry = await webRegistry(
  new URL('https://federation.example.com/ops/'),
  publicKeyJwk,                 // ECDSA P-256 public JWK baked into the host
);
const manifest = await registry.manifest();   // signature + schema verified
const app = new Federation(manifest, registry.load, mount);
```

Guarantees in `packages/federation/src/web.ts`:

- Manifest envelope is ECDSA **P-256 / SHA-256** verified before parsing.
- Each remote is downloaded as `<sha256>.mjs` and its bytes are SHA-256
  verified before it is imported through a short-lived blob URL.
- The directory must be HTTPS, except `http://localhost` / `127.0.0.1` for
  local development.
- Requests use `cache: 'no-store'`, `credentials: 'omit'`,
  `redirect: 'error'` and a 12 s timeout.
- The Cache API copy is **re-verified on every read**; it is only used when the
  network fetch itself rejects (offline start).

Serve the built demo locally:

```bash
python -m http.server -d dist/federation/web 8080
# open http://127.0.0.1:8080/
```

The shell auto-opens the first remote, lazily opens the second, and provides
**Check updates** and **Rollback** buttons.

## Browser: Native Federation adapter

If the host already runs the official Native Federation runtime, register the
remote with it and pass its `loadRemoteModule` to the adapter:

```ts
import { fetchAndRegisterRemote, loadRemoteModule } from '@softarc/native-federation-runtime';
import { nativeFederationLoader } from '@angnative/federation/web';

await fetchAndRegisterRemote('https://remote.example/remoteEntry.json');
const loader = nativeFederationLoader(loadRemoteModule); // exposed defaults to './Screen'
```

The adapter calls `loadRemoteModule(entry.name, './Screen')` and treats the
returned module namespace as the `{ component, providers }` remote. The
Angular singleton is whatever the Native Federation import map / shared scope
resolves — the AngNative manifest still records the expected Angular version,
but the adapter does not itself verify `entry.sha256` (see
[Security model](#security-model)).

## Browser: Webpack Module Federation adapter

For an existing Webpack 5 container with an initialized shared scope:

```ts
import { containerLoader } from '@angnative/federation/web';

const loader = containerLoader(container, sharedScope, './Screen');
const app = new Federation(manifest, loader, mount);
```

`container.init(scope)` runs at most once (a failed init resets the promise so
it can retry); `container.get('./Screen')` resolves the exposed module.

## Packaged native path (QuickJS / Android)

For native shells there is no runtime download in this revision. The remotes
and manifest are compiled into one IIFE bundle
(`dist/federation/native/federation.js`) and loaded with the same
`loadScript` path as the rest of the Angular native demos. The bundle uses
`packaged(new Map([[sha256, factory], ...]))`, so only remotes present in the
shipped catalog can activate.

### Android

- `platforms/android/app/build.gradle.kts` adds
  `../../../dist/federation/native` as a **debug-only** assets source directory,
  so `federation.js` is packaged as `assets/federation.js`. Release variants do
  not consume this dev asset directory.
- `MainActivity` starts the demo only for a debug build with
  `--ez federationDemo true` (and not the HMR path); `AngNativeView` reads
  `federation.js` from assets and boots it through the QuickJS bridge.
- `FederationTest`
  (`platforms/android/app/src/androidTest/java/com/angnative/app/FederationTest.kt`)
  assumes the asset exists, launches the activity with the extra, and performs
  nine Finance ⇄ Inventory switches, asserting the heading/detail texts and
  that views do not overlap after each switch.

Verified commands (PowerShell, repository root):

```powershell
# Build the debug APK + instrumentation APK (x86_64 emulator example)
cd platforms/android
.\gradlew.bat :app:assembleDebug :app:assembleDebugAndroidTest `
  '-Pandroid.injected.build.abi=x86_64' --no-daemon
cd ../..

# Injected/IDE-style APKs carry android:testOnly="true": install with -t
adb install -r -t platforms/android/app/build/intermediates/apk/debug/app-debug.apk
adb install -r    platforms/android/app/build/intermediates/apk/androidTest/debug/app-debug-androidTest.apk

# Run just the federation test
adb shell am instrument -w `
  -e class com.angnative.app.FederationTest `
  com.angnative.app.test/androidx.test.runner.AndroidJUnitRunner

# Launch the demo manually
adb shell am start -n com.angnative.app/.MainActivity --ez federationDemo true
```

For an ARM64 artifact replace the ABI property with `arm64-v8a`. The verified
artifacts from 2026-12-31 are copied to:

- `dist/federation-arm64-debug.apk` — `arm64-v8a` only, debug/testOnly, ~16 MB,
  includes `assets/federation.js`;
- `dist/federation-x86_64-debug.apk` — the exact x86_64 build that passed
  instrumentation.

The ARM64 APK passed the same `FederationTest` on `emulator-5562` with
`primaryCpuAbi=arm64-v8a`, i.e. under the x86_64 emulator's ARM translation.
That is **not** a physical ARM device result.

### iOS

The SwiftPM target includes `platforms/ios/Sources/AngNativeHost/Federation.swift`.
Add `dist/federation/native/federation.js` to the app target's Copy Bundle Resources.
After initializing the bridge, call `try bridge.loadPackagedFederation()` on its
owning thread. The helper loads the fixed resource through `loadScript(_:)`.
There is no iOS demo wiring. This helper has not been compiled or tested on iOS.

## Verification

All commands run from the repository root. The optional interop packages are
installed under `dist/fed-tools` (gitignored), not as workspace dependencies:

```bash
npm install --prefix dist/fed-tools \
  webpack@5.114.5 @softarc/native-federation-runtime@3.5.6
```

| Check | Command | What it proves |
|---|---|---|
| Unit tests | `pnpm exec vitest run packages/federation` | 8 lifecycle/router tests (validation, dedupe, stale generation, rollback, retry, Webpack init, signature/hash, real Angular router injectors) |
| Full regression | `pnpm test` | 39 files / 538 tests |
| Signed browser E2E | `python scripts/verify-federation.py` | Real ESM remotes, lazy navigation, module cache, offline Cache recovery |
| Upgrade / rollback / tamper | `python scripts/verify-federation-update.py` | Independent `--remotes-only` deploy, host unchanged, rollback, rejected signature keeps the old view |
| Native Federation interop | `python scripts/verify-federation-native.py` | Real `@softarc/native-federation-runtime` 3.5.6 `remoteEntry.json` + ESM remote, import-map Angular singleton, remote DI |
| Webpack interop | `node scripts/verify-federation-webpack.mjs` | Real Webpack 5.114.5 `ModuleFederationPlugin` container, shared `@angular/core` singleton |
| Android instrumentation | `FederationTest` (above) | Packaged remotes mount/switch/dispose in the native tree, 9 switches, no stale/overlapping views |

The Python browser checks use the system Chrome at
`C:\Program Files\Google\Chrome\Application\chrome.exe` when present and
otherwise fall back to the Playwright-bundled Chromium.
`verify-federation-native.py` additionally honors a `CHROME_PATH` environment
variable, anchors all relative paths to the repository root and performs an
explicit preflight for the built artifacts and the optional runtime.

## Security model

- **Signed web path:** the manifest is the trust anchor. Its ECDSA P-256
  signature is verified with a public key baked into the host, every remote is
  content-hash pinned, and the transport is restricted to HTTPS (loopback
  excepted). A tampered manifest or remote is rejected and the previous view
  remains mounted.
- **Packaged native path:** there is no network fetch. The manifest and catalog
  are embedded in `federation.js`, which is an app asset protected by the
  Android/iOS application signature and the normal release pipeline. Do not
  load `federation.js` from writable external storage.
- **Interop adapters:** `nativeFederationLoader` and `containerLoader` bridge to
  ecosystems with their own trust models. They do **not** perform AngNative
  manifest-signature or `sha256` verification; the required `sha256` field is
  still validated for shape. Only enable them against a Native Federation
  registry or Webpack container you already trust, over HTTPS, with the
  ecosystem's shared-singleton/version checks enabled.

## Limitations

- **No native OTA/remote download yet.** Native shells run only the packaged
  catalog. `webRegistry` relies on browser `fetch`, `Cache`, `Blob` and
  `crypto.subtle`; an equivalent signed registry over the QuickJS host-task
  fetch bridge is not implemented.
- **Exact Angular version match.** `entry.angular` must equal
  `@angular/core` `VERSION.full`; there is no semver range negotiation beyond
  what Native Federation/Webpack shared scopes provide in the browser.
- **Standalone remotes only.** The mount path uses `createComponent` with an
  `EnvironmentInjector`; NgModule-based remotes and their lazy modules are not
  adapted.
- **Native remotes share the native renderer constraints.** A remote that
  reaches for the DOM will not work in a native shell; the same
  `na-*`/native-widget rules as the rest of AngNative apply.
- The Android ARM64 result is
  emulator-translation, not a physical device.
- The operations shell in `scripts/federation-shell.mjs` is a verification
  harness: it demonstrates mounting, updates and rollback but is not a full
  microfrontend platform (no URL-synced routing, no CSS isolation beyond
  Angular view encapsulation, no shared libraries other than the injected
  `@angular/core` factory argument on the packaged path).

See also the microfrontend rows in
[`docs/COMPATIBILITY.md`](../../docs/COMPATIBILITY.md),
[`docs/ECOSYSTEM-COMPATIBILITY.md`](../../docs/ECOSYSTEM-COMPATIBILITY.md) and
[`docs/UNSUPPORTED-FEATURES.md`](../../docs/UNSUPPORTED-FEATURES.md).
