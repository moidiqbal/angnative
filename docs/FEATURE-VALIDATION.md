# Feature validation on 2 January 2027

Target release **v0.30.0**. The last public release is v0.24.0.
The intermediate milestone numbers below group work for feature-level testing.

The integration branch includes CSS selector and width handling, child-node snapshots and containment. Six new renderer probes exercise nested forms, cross-field validation, Material errors, lists and radio buttons, and PrimeNG multiline Arabic input. The run used Windows and Node with a native renderer and test hosts. No device results are implied.

## Shared build

The core TypeScript build succeeded. Vitest passed 630 tests in 43 files. The separate Angular compatibility run passed 26 of 26 probes, including the six new probes. The HMR development fixture emitted a missing bootstrap export warning.

After installing the compatibility dependencies listed in the v0.24.0 release, use these commands from the repository root.

~~~sh
pnpm exec tsc -b packages/core
pnpm test
node scripts/check-native-compat.mjs
node scripts/check-native-compat.mjs form-nested forms-cross
node scripts/check-native-compat.mjs mat-errors mat-list mat-radio
node scripts/check-native-compat.mjs prime-area
~~~

The runner uses up to three isolated Node processes concurrently. A failed probe returns a nonzero exit code after the other probes finish.

## Draft inventory

The snapshot covers 63 drafts. Five probes were already integrated and six were added here. Eight more failed against the renderer. The isolated run covers 44 draft IDs in 45 test files. Two packaging files share v28-06. The multi-window draft used the installed happy-dom environment in place of jsdom.

## Eight renderer probes held back

| Draft | First unresolved observation |
| --- | --- |
| mat-progress | Renderer rejected transform |
| mat-select | Floating label association did not match the fixture |
| prime-btn | Button text stayed at the initial value after the update |
| prime-check | Checked class assertion failed |
| prime-toggle | Input checked state did not follow the model |
| zorro-check | Blur did not mark the control touched |
| zorro-radio | Radio blur did not mark the control touched |
| zorro-switch | Click did not toggle the model |

These observations may involve test hosts, component versions or the renderer. Review each before changing runtime behavior.

## Isolated draft results

Local scratch copies use import shims and test hosts. Drafts may supply their own implementations or fake backends. Passing here does not establish integration or roadmap completion. The isolated files and raw logs are local under dist/drafts and are excluded from Git. The report counts 422 passed, 71 failed, 45 skipped and 4 TODO assertions. Suite setup errors are separate.

~~~sh
pnpm exec vitest run --config dist/drafts/vitest.config.mjs
~~~

| Draft | Scope | Pass | Fail | Skip | TODO | Suite |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| css-selectors | css-selectors | 0 | 0 | 9 | 0 | blocked |
| css-variants | css-variants | 26 | 0 | 0 | 0 | passed |
| css-width | css-width | 9 | 1 | 0 | 0 | failed |
| dom-query | dom-query | 12 | 0 | 1 | 0 | passed |
| rtl-edges | rtl-edges | 0 | 0 | 0 | 0 | blocked |
| v25-01 | Parse compound selectors and child/descendant relationships. Reject unsupported selectors with file and line diagnostics. | 28 | 1 | 0 | 0 | failed |
| v25-02 | Resolve specificity, source order, important declarations and inline overrides. Restore the previous winner when a class disappears. | 7 | 1 | 0 | 0 | failed |
| v25-03 | Inherit custom properties and resolve var fallbacks. Detect cycles without hanging. | 11 | 6 | 0 | 0 | failed |
| v25-05 | Compile a Tailwind v4 fixture at build time. Compare spacing, sizing, colours and typography with expected native values. | 5 | 7 | 0 | 0 | failed |
| v25-06 | Gate android, ios, dark, focus and hover variants by host state. Unsupported variants must warn without leaking styles. | 12 | 0 | 0 | 0 | passed |
| v25-07 | Exercise Flexbox wrap, Grid, gaps, overflow and intrinsic sizes against Taffy layouts at three widths. | 0 | 0 | 23 | 4 | no passes |
| v25-08 | Verify nested RTL overrides, logical edges, Arabic text and mixed prices in Market Pulse without double mirroring. | 6 | 0 | 0 | 0 | passed |
| v25-09 | Batch MutationObserver and ResizeObserver callbacks. Verify disconnect and renderer teardown. | 10 | 0 | 0 | 0 | passed |
| v25-10 | Run the forms and styling fixture on Android. Record focus, keyboard composition, dropdown, dialog and table results separately from Node. | 8 | 0 | 5 | 0 | passed |
| v26-01 | Bind Angular Router pushes, replacements and pops to native stacks. Test guards, cancellation and lazy modules. | 0 | 9 | 0 | 0 | failed |
| v26-02 | Restore independent tab histories, header actions, route parameters and scroll positions after switching tabs. | 6 | 0 | 0 | 0 | passed |
| v26-03 | Handle deep links at startup and while running. Reject unknown routes and test Android back against dialogs and navigation. | 15 | 0 | 0 | 0 | passed |
| v26-04 | Expose screen, theme, keyboard, safe areas and app lifecycle as signals. Verify initial values and cleanup. | 11 | 0 | 0 | 0 | passed |
| v26-05 | Add connectivity, orientation, text scale and reduced motion signals. Verify permission denial and unavailable sensors. | 14 | 2 | 0 | 0 | failed |
| v26-06 | Build virtual and section lists with stable keys, recycling, variable row heights, sticky headers and bounded overscan. | 12 | 0 | 0 | 0 | passed |
| v26-07 | Benchmark 10,000 rows on a named Android device. Record live widget count, frame times and memory after repeated scrolling. | 9 | 0 | 0 | 0 | passed |
| v26-08 | Verify camera, biometrics, foreground location and notifications with a permission and cancellation matrix. | 4 | 12 | 0 | 0 | failed |
| v27-01 | Compile CSS transitions and keyframes with easing, delay, repeat and cancellation tests. | 6 | 0 | 0 | 0 | passed |
| v27-02 | Implement Angular enter and leave hooks. Retain exiting views until completion and test interrupted transitions. | 9 | 2 | 0 | 0 | failed |
| v27-03 | Schedule host-side transform and opacity updates. Measure frame pacing under JavaScript load. | 9 | 0 | 0 | 0 | passed |
| v27-04 | Add tap, long press, pan and pinch recognition. Verify nested scroll conflicts and cancellation. | 22 | 0 | 0 | 0 | passed |
| v27-05 | Respect reduced motion and app suspension. Confirm paused views release animation resources. | 6 | 0 | 0 | 0 | passed |
| v27-06 | Profile startup, mutation batches, allocation and layout invalidation. Compare against the same device and dataset. | 9 | 0 | 0 | 0 | passed |
| v28-01 | Exercise Windows, Linux and macOS window creation, resize, DPI, focus and teardown. Record platform-specific evidence. | 13 | 0 | 0 | 0 | passed |
| v28-02 | Implement keyboard traversal, shortcuts, context menus, hover, wheel, clipboard and pointer capture. | 0 | 12 | 0 | 0 | failed |
| v28-03 | Multi-window isolation using happy-dom | 4 | 2 | 0 | 0 | failed |
| v28-04 | Mount shared components inside an existing Angular web app. Test style isolation, DI and repeated unmount. | 0 | 4 | 0 | 0 | failed |
| v28-05 | Compare the same form, routed list and dialog across desktop, web and Android. Document unsupported properties. | 25 | 0 | 6 | 0 | passed |
| v28-06 | Package sample apps and verify clean installation and launch separately per supported platform. (v28-06.spec.ts) | 3 | 1 | 0 | 0 | failed |
| v28-06 | Package sample apps and verify clean installation and launch separately per supported platform. (verify.spec.ts) | 11 | 0 | 0 | 0 | passed |
| v29-01 | Preserve form state, scroll and route across template and CSS edits. Fall back safely on incompatible TypeScript edits. | 8 | 0 | 0 | 0 | passed |
| v29-02 | Provide Testing Library helpers for role, label, events and async queries on the fake backend. Include a starter test. | 8 | 0 | 0 | 0 | passed |
| v29-03 | Add Maestro flows for login, validation, navigation, dropdowns, RTL and back. Capture failure screenshots. | 11 | 7 | 0 | 0 | failed |
| v29-04 | Ship AGENTS.md in generated apps and publish llms.txt with tested examples and supported APIs. | 21 | 0 | 0 | 0 | passed |
| v29-05 | Expose the migration scanner through the CLI with JSON output, locations and a configurable CI failure threshold. | 5 | 0 | 0 | 0 | passed |
| v29-06 | Add inspector views for the native tree, layout bounds, event lifecycle and warnings. Redact input values by default. | 6 | 4 | 0 | 0 | failed |
| v29-07 | Smoke-test project creation, development, reload and packaging from a clean directory. | 7 | 0 | 1 | 0 | passed |
| v30-01 | Choose a permitted, sanitized enterprise fixture. Inventory templates, dependencies and browser APIs before migration. | 16 | 0 | 0 | 0 | passed |
| v30-02 | Run login, permissions, dashboard, tables, approval and edit flows. Count unchanged components, adapters and rewrites. | 9 | 0 | 0 | 0 | passed |
| v30-04 | Validate offline edits, reconnect, conflict handling and retry without duplicate submissions. | 9 | 0 | 0 | 0 | passed |
