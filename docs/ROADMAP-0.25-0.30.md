# AngNative delivery plan through v0.30.0

The public release after v0.24.0 is **v0.30.0** (Angular compatibility and
native runtime preview). Versions v0.25.0 through v0.29.0 identify internal
milestones only. Features were integrated and tested separately on the shared
branch, then verified together for v0.30.0. See the
[feature validation report](FEATURE-VALIDATION.md) and
[release notes](../RELEASE-v0.30.0.md). Unchecked items below remain open
preview limits and unfinished work.
Each unchecked item is open. Link the implementation, command, platform and
result before checking it off. A draft or review alone does not close an item.
Work on independent items can continue when a device, provider or build is unavailable.

## v0.25.0 — Styling and layout

- [ ] 25-01 Parse compound selectors and child/descendant relationships. Reject unsupported selectors with file and line diagnostics.
- [x] [25-02](FEATURE-VALIDATION.md#feature-evidence) Resolve specificity, source order, important declarations and inline overrides. Restore the previous winner when a class disappears.
- [x] [25-03](FEATURE-VALIDATION.md#feature-evidence) Inherit custom properties and resolve var fallbacks. Detect cycles without hanging.
- [ ] 25-04 Recompute min/max media rules on width, orientation and font-scale changes. Check exact boundaries.
- [ ] 25-05 Compile a Tailwind v4 fixture at build time. Compare spacing, sizing, colours and typography with expected native values.
- [ ] 25-06 Gate android, ios, dark, focus and hover variants by host state. Unsupported variants must warn without leaking styles.
- [ ] 25-07 Exercise Flexbox wrap, Grid, gaps, overflow and intrinsic sizes against Taffy layouts at three widths.
- [ ] 25-08 Verify nested RTL overrides, logical edges, Arabic text and mixed prices in Market Pulse without double mirroring.
- [ ] 25-09 Batch MutationObserver and ResizeObserver callbacks. Verify disconnect and renderer teardown.
- [ ] 25-10 Run the forms and styling fixture on Android. Record focus, keyboard composition, dropdown, dialog and table results separately from Node.

## v0.26.0 — Navigation and device integration

- [ ] 26-01 Bind Angular Router pushes, replacements and pops to native stacks. Test guards, cancellation and lazy modules.
- [ ] 26-02 Restore independent tab histories, header actions, route parameters and scroll positions after switching tabs.
- [ ] 26-03 Handle deep links at startup and while running. Reject unknown routes and test Android back against dialogs and navigation.
- [ ] 26-04 Expose screen, theme, keyboard, safe areas and app lifecycle as signals. Verify initial values and cleanup.
- [ ] 26-05 Add connectivity, orientation, text scale and reduced motion signals. Verify permission denial and unavailable sensors.
- [ ] 26-06 Build virtual and section lists with stable keys, recycling, variable row heights, sticky headers and bounded overscan.
- [ ] 26-07 Benchmark 10,000 rows on a named Android device. Record live widget count, frame times and memory after repeated scrolling.
- [ ] 26-08 Verify camera, biometrics, foreground location and notifications with a permission and cancellation matrix.

## v0.27.0 — Motion and performance

- [ ] 27-01 Compile CSS transitions and keyframes with easing, delay, repeat and cancellation tests.
- [ ] 27-02 Implement Angular enter and leave hooks. Retain exiting views until completion and test interrupted transitions.
- [ ] 27-03 Schedule host-side transform and opacity updates. Measure frame pacing under JavaScript load.
- [ ] 27-04 Add tap, long press, pan and pinch recognition. Verify nested scroll conflicts and cancellation.
- [ ] 27-05 Respect reduced motion and app suspension. Confirm paused views release animation resources.
- [ ] 27-06 Profile startup, mutation batches, allocation and layout invalidation. Compare against the same device and dataset.

## v0.28.0 — Desktop and web

- [ ] 28-01 Exercise Windows, Linux and macOS window creation, resize, DPI, focus and teardown. Record platform-specific evidence.
- [ ] 28-02 Implement keyboard traversal, shortcuts, context menus, hover, wheel, clipboard and pointer capture.
- [ ] 28-03 Verify multiple windows with isolated renderer lifetimes and shared application services.
- [ ] 28-04 Mount shared components inside an existing Angular web app. Test style isolation, DI and repeated unmount.
- [ ] 28-05 Compare the same form, routed list and dialog across desktop, web and Android. Document unsupported properties.
- [ ] 28-06 Package sample apps and verify clean installation and launch separately per supported platform.

## v0.29.0 — Developer experience

- [ ] 29-01 Preserve form state, scroll and route across template and CSS edits. Fall back safely on incompatible TypeScript edits.
- [ ] 29-02 Provide Testing Library helpers for role, label, events and async queries on the fake backend. Include a starter test.
- [ ] 29-03 Add Maestro flows for login, validation, navigation, dropdowns, RTL and back. Capture failure screenshots.
- [ ] 29-04 Ship AGENTS.md in generated apps and publish llms.txt with tested examples and supported APIs.
- [x] [29-05](FEATURE-VALIDATION.md#feature-evidence) Expose the migration scanner through the CLI with JSON output, locations and a configurable CI failure threshold.
- [ ] 29-06 Add inspector views for the native tree, layout bounds, event lifecycle and warnings. Redact input values by default.
- [ ] 29-07 Smoke-test project creation, development, reload and packaging from a clean directory.

## v0.30.0 — Enterprise validation

- [ ] 30-01 Choose a permitted, sanitized enterprise fixture. Inventory templates, dependencies and browser APIs before migration.
- [ ] 30-02 Run login, permissions, dashboard, tables, approval and edit flows. Count unchanged components, adapters and rewrites.
- [ ] 30-03 Exercise federation mount, rollback, offline recovery, scoped providers and disposal. Document packaged Android restrictions.
- [ ] 30-04 Validate offline edits, reconnect, conflict handling and retry without duplicate submissions.
- [ ] 30-05 Audit accessibility, screen readers, large fonts, focus restoration, RTL and keyboard-only operation.
- [ ] 30-06 Check release logging, data handling, permission boundaries, dependency inventory and plugin lifecycle.
- [ ] 30-07 Repeat long sessions and cold starts. Publish device metadata, crash counts, memory and latency distributions.
- [ ] 30-08 Publish reproducible compatibility results, platform limitations, upgrade instructions and rollback procedure.

## Carryover from v0.24.0

- [ ] Resolve the remaining compatibility drafts from the original 19. All 14 renderer probes now pass. Five isolated CSS, DOM and RTL drafts remain under review in the [feature report](FEATURE-VALIDATION.md).
- [ ] Add Angular AOT and Android evidence for renderer-only probes. Keep synthetic events and actual device interactions distinct.
- [ ] Run package builds, the full regression suite and the compatibility runner for each release. Document any skipped platform checks.
