# Angular Library Compatibility — AngNative

**Status: 2026-11-21.** This document answers the community question:
"Do third-party Angular libraries that reach for the DOM work on AngNative?"

## Short answer

| Path | DOM libraries | Why |
|---|---|---|
| **Native shells** (Android / iOS / Desktop) | ❌ No | The native renderer only understands `na-*` primitives and maps them to `TextView` / `UIKit` / `wgpu` rectangles. There is no DOM, no CSS, no browser. |
| **Web adapter** (`@angnative/web`) | ✅ Yes | It runs in a real browser DOM — Angular Material, PrimeNG, etc. work normally. |

A library that reads/writes `document`, uses CSS selectors, or renders HTML cannot
run on the native path without a **native port** (or a DOM shim, which we do not
ship — it would erase the performance advantage).

## 1. UI component libraries (community ask)

| Library | Native path | Web adapter | Notes |
|---|---|---|---|
| Angular Material | ❌ needs native port | ✅ works | Map `MatButton` → `na-button`, `MatCard` → `na-view`, etc. |
| PrimeNG | ❌ needs native port | ✅ works | Tables/dialogs are DOM-heavy; native `na-data-grid` is the planned replacement |
| NG-ZORRO | ❌ needs native port | ✅ works | Ant Design tokens can be mapped to native styles |
| Taiga UI | ❌ needs native port | ✅ works | Form primitives need native equivalents |
| Spartan UI | ❌ needs native port | ✅ works | Tailwind classes have no meaning on native widgets |

**Showcase APKs:** `apps/showcase/<library>/` — WebView/Capacitor demos built for
comparison. They are **not** native AngNative performance demos; each README says so.

## 2. Other important Angular libraries

| Category | Library | User preference | Native path | Web adapter |
|---|---|---|---|---|
| State management | NgRx SignalStore | ✅ SignalStore | ✅ (signals are renderer-agnostic) | ✅ |
| Data grid | AG Grid | ✅ AG Grid | ⚠️ needs native `na-data-grid` | ✅ |
| Dynamic forms | Formly / Reactive Forms | ✅ Formly | ⚠️ Reactive Forms yes; Formly needs native field types | ✅ |
| Charts | ngx-echarts | ✅ ngx-echarts | ❌ needs native chart renderer | ✅ |
| Animation | GSAP | ✅ GSAP | ❌ DOM-only; use native animators | ✅ |
| i18n | Transloco | ✅ Transloco | ✅ (pure TS) | ✅ |
| Monorepo | Nx / Angular CLI | ✅ Nx | ✅ tooling only | ✅ |
| Async data | RxJS + TanStack Query | ✅ RxJS + targeted Query | ✅ | ✅ |
| Component primitives | Angular CDK / Angular Aria | ✅ CDK | ⚠️ CDK behaviours need native equivalents | ✅ |
| Testing | Playwright + Vitest | ✅ | ✅ (Rust tests + conformance) | ✅ |
| Rich text | Tiptap | ✅ Tiptap | ❌ DOM-only | ✅ |
| Calendar | FullCalendar | ✅ FullCalendar | ❌ needs native calendar | ✅ |
| Microfrontends | Native Federation / Webpack Module Federation / signed ESM | architecture-dependent | ⚠️ Packaged remotes only: verified on Android (QuickJS, x86_64 + arm64 translation); iOS source-only/unverified; no native OTA download yet | ✅ Verified: signed ESM registry, real Native Federation runtime and real Webpack 5 container |

## 2b. Verified third-party spot-check (2026-11-22)

One real third-party package was actually bundled and executed on the **native
JS path** (embedded QuickJS inside `angnative-runtime-bridge`), not just assessed:

| Library | Version | How verified | Result |
|---|---|---|---|
| RxJS | 7.8.2 (already pinned in `pnpm-lock.yaml`) | `pnpm bundle:third-party` → `dist/aot/rxjs-bundle.js`; ignored Rust test `third_party_rxjs_runs_unchanged_in_quickjs` | `of(1,2,3).pipe(map(x => x*2)).subscribe(...)` produced `[2,4,6]`, `complete` fired, no error |

This confirms the "pure TS / DOM-free libraries work" row for RxJS specifically.
It is a **spot-check, not a compatibility guarantee**: no DOM-heavy UI library
(Material, PrimeNG, NG-ZORRO, Taiga, Spartan), NgRx, Transloco, AG Grid, ECharts,
Tiptap or FullCalendar was installed or executed, and no unmodified third-party
*app* was ingested end-to-end. The web-adapter claims in the tables above remain
design/reasoning claims except where a test is named.

## 2c. Microfrontend / federation verification (2026-12-31)

The old "not applicable to native path / no federation setup exists" row is
superseded. `@angnative/federation` (`packages/federation/`) now provides a
federation lifecycle, an Angular mount and three loaders. Current evidence:

- **Signed browser ESM:** `scripts/verify-federation.py` passes — real ESM
  remotes, lazy navigation, module-cache reuse and offline Cache recovery;
  `scripts/verify-federation-update.py` passes — independent `--remotes-only`
  upgrade, rollback, and rejection of a tampered manifest with the previous
  view retained.
- **Native Federation interop:** `scripts/verify-federation-native.py` passes
  against the real `@softarc/native-federation-runtime` 3.5.6 with a separate
  ESM remote, an import-map-shared `@angular/core` singleton and remote DI.
- **Webpack interop:** `scripts/verify-federation-webpack.mjs` passes against a
  real Webpack 5.114.5 `ModuleFederationPlugin` container and shared Angular
  singleton.
- **Native packaged path:** the remotes/manifest are compiled into
  `dist/federation/native/federation.js` and run in the embedded QuickJS
  bridge. `FederationTest` performs nine Finance ⇄ Inventory switches with
  no stale/overlapping views and passes on `emulator-5562` for both x86_64 and
  an arm64-v8a build (the latter under the emulator's ARM translation, not a
  physical phone). The debug APK is wired through a debug-only assets source
  set and the `federationDemo` activity extra.

Scope limits: native shells run **packaged** remotes only — there is no signed
OTA remote download into QuickJS yet; the Native Federation/Webpack adapters
trust their own ecosystems rather than the AngNative signature/hash chain. Build, commands and the full trust model are documented
in [`packages/federation/README.md`](../packages/federation/README.md).

## 3. What we recommend to the community

- **Native apps:** use `@angnative/common` primitives + `@angnative/core` renderer.
  Design tokens can imitate Material/Cupertino without the DOM libraries.
- **Complex enterprise admin screens (grids, charts, rich text, calendars):**
  run them through `@angnative/web` in the browser today, or sponsor a native port.
- **State, i18n, RxJS, testing:** these work on both paths already.

## 4. Native port wishlist (community-driven)

1. `na-data-grid` — virtualized rows (Android `RecyclerView`, iOS `UICollectionView`)
2. `na-chart` — GPU-backed charts
3. `na-calendar` — native calendar view
4. `na-rich-text` — native text editing
5. Material 3 / Cupertino token packs for `na-*`
