# Phase 0.6.1 evidence — Node-only standalone component harness (2026-11-28)

Scope: developer tooling only. No emulator, browser, WebView, QuickJS/Rust
runtime, iOS or Mac files involved. Worktree/branch:
`feat/phase-0.6.1-component-harness` (isolated; not merged).

## Plan alignment and one correction

`docs/plans/2026-11-28-phase-0.6-developer-and-system-capabilities-design.md`
asks for a runner that boots a component through `@angnative/core` +
`ReferenceEngine`. `ReferenceEngine` is **Rust-only**
(`crates/angnative-host-engine/src/reference_engine.rs`): it records scripts and
dispatches functions, and there is no TS/Node equivalent in any `packages/`
file. The TS counterpart used by the conformance suite is `FakeBackend`
(`packages/testing/src/fake-backend.ts`), which applies the same wire commands
and exposes the same node/mutation snapshot. The harness therefore uses
`@angnative/core`'s `AngNativeRendererFactory2` + `FakeBackend` and says so in
its source header. No JS `ReferenceEngine` was invented to satisfy the wording.

## Delivered API

`packages/testing/src/component-harness.ts`, exported from
`packages/testing/src/index.ts`:

- `mountNativeComponent<T>(component, options?)` → `NativeComponentHarness<T>`
- `NativeComponentHarness`: `instance`, `batchJson`, `commands`,
  `mutationKinds`, `result`, `detectChanges()`, `flush()`, `dispatchEvent()`,
  `findNodes()`, `expectMutations()`, `expectNoMutation()`, `destroy()`.

Mount path: Angular `createComponent()` with an `EnvironmentInjector` built from
`provideNativeAngular({flush})`, `APP_ID` and a minimal `DOCUMENT` token value
(the native renderer never touches the DOM). `@angular/platform-browser-dynamic`
is imported first so partially compiled `@angnative/common` primitives and JIT
fixture components can be linked. Spec import order matters for the
package-local Vitest config (which has no Angular linker plugin); the harness
spec imports the harness first.

## Fixtures (5, all in `component-harness.spec.ts`)

| # | Fixture | Covers |
|---|---|---|
| 1 | `TextFixture` | initial creation batch; `SetTextContent` after a text binding update |
| 2 | `PropFixture` | `[attr.data-mode]` → `SetProperty` with key `attr:data-mode` |
| 3 | `ChildFixture` | `@if` insert → `CreateNode` + `InsertChild`, node count grows |
| 4 | `EventFixture` | native `click` dispatch reaches an Angular listener, updates text |
| 5 | `TeardownFixture` | `ngOnDestroy` runs, harness teardown leaves a stable snapshot |

Negative test: `expectMutations(['RemoveNode'])` and
`expectNoMutation('SetTextContent')` both throw on the real emitted mutation
list; the matching positive assertion does not. This proves the assertion has
teeth rather than merely recording output.

Scope note recorded in the spec: the core renderer **does** map `destroyNode()`
to `destroyNativeNode()` (which emits `RemoveChild` / `RemoveNode`), but
Angular's `ComponentRef.destroy()` path as exercised by this harness does not
invoke it for the host tree. Fixture 5 therefore asserts lifecycle teardown
(`ngOnDestroy`), not removal ops from the renderer. This is not a renderer
no-op.

## Gate commands and observed output

```
$ pnpm --filter @angnative/testing exec vitest run src/component-harness.spec.ts
 Test Files  1 passed (1)
      Tests  6 passed (6)
EXIT=0

$ pnpm --filter @angnative/testing test
 Test Files  4 passed (4)
      Tests  160 passed (160)
EXIT=0

$ pnpm --filter @angnative/testing build
$ node ../../scripts/tsc7.mjs -b
EXIT=0

$ pnpm test
 Test Files  23 passed (23)
      Tests  293 passed (293)   # baseline was 287 (+6 from this spec)
EXIT=0
```

Root Vitest config has the Angular linker plugin and 60 s timeouts; the
package-local config does not. Both configurations pass.

## Not verified here

- iOS/Mac work of any kind (Ammar's scope; excluded).
- Browser/DOM, WebView, emulator or physical-device runs.
- QuickJS/Rust runtime execution — the harness deliberately uses the TS fake
  backend, so it proves renderer→wire-command behavior, not engine behavior.
- Whether this API is stable enough to publish outside `@angnative/testing`;
  it is exported for tests only.
