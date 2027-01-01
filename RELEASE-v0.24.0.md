# AngNative v0.24.0 — Angular compatibility preview

This milestone focuses on reusing Angular templates and forms. The supported
examples run against AngNative's renderer in Node. Device behavior still needs
verification, including keyboard composition, focus, touch and overlay placement.

## Changes

- Native elements expose tag names, common form properties, class lists, simple
  selectors, target event listeners, focus requests and layout measurements.
- Projected views can move from the synthetic root. Destroying one component
  preserves sibling listeners and document access.
- Market Pulse adds Arabic labels and RTL layout. Unsupported conditional
  Tailwind utilities produce warnings instead of applying unconditionally.
- The migration scanner reports potential DOM dependencies by source location.
  Its results are heuristics and require review.

## Coverage

The 20 Node probes exercise Reactive Forms, ngModel, Signal Forms, form arrays,
number inputs, composition events, submission and validation. Selected library
checks cover CDK Overlay, Material inputs, form fields, checkboxes, slide toggles,
tables and dialog open/close, PrimeNG InputText and Select, and NG-ZORRO Input.

Probes use synthetic events and test providers, including a document fixture for
overlays. A passing probe covers its assertions only. Full browser DOM support,
complete library compatibility and zero-rewrite migration are not guaranteed.

## Reproduce from the repository root

```sh
pnpm install --frozen-lockfile
pnpm run build:packages
pnpm test
npm install --prefix dist/compat-tools --ignore-scripts --legacy-peer-deps @angular/cdk@22.3.6 @angular/material@22.3.6 primeng@22.1.7 ng-zorro-antd@22.3.0
node scripts/check-native-compat.mjs
node scripts/compat/scan.mjs --json apps/demo-app/src
```
