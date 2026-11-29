# Phase 0.9.2 evidence — na-rich-text contract promotion (2026-11-30)

Scope: contract/API promotion only. No Tiptap/CKEditor compatibility, HTML/DOM
payload, Spannable rendering, editor hit-test or device claim; no iOS/Mac work.
Branch: `feat/phase-0.9.2-rich-text` on top of `master` @ `e693261`; local
commit. Merged into `master` and tagged in v0.9.0 at `7c983b6`. Gate numbers
below are the sub-phase snapshot.

## What was added

- Contract tag `ELEMENT_TAGS.richText` / `Custom:na-rich-text` with
  `rich-text` capability, default styles and declared accessibility attributes.
- `@Input document` on `NaRichTextComponent` emits an HTML-free JSON string
  under `attr:document`: `{version, selection:[start,end], runs:[{text,marks}]}`.
  Registered in `NATIVE_COMPONENTS`.
- Shared fixture `na-rich-text-document.json` added to the manifest, so both
  the TS and Rust conformance runners assert the tagged custom node and the
  exact payload string.
- `tagToNodeType('na-rich-text')` mapping plus a Node-only
  `mountNativeComponent` spec asserting the `SetProperty` mutation.
- Kotlin `ViewTypes.RICH_TEXT` mapping with pure-JVM test coverage;
  `NativeViewFactory` routes it to a plain stock View. The real Spannable
  editor remains showcase-local via `viewCreator` (ADR 0004).

This completes the showcase-primitive contract wave: `na-data-grid`,
`na-chart`, `na-calendar` and `na-rich-text` all have contract tags, Angular
APIs and shared fixtures. None claims device rendering by virtue of promotion.

## Gate commands and observed output

```
$ pnpm run build:packages                         EXIT=0
$ pnpm test
 Test Files  30 passed (30)
      Tests  417 passed (417)                     EXIT=0
$ cargo test --workspace
 210 passed / 0 failed / 19 ignored
$ cargo test -p angnative-host-view --test conformance_spec
 15 passed / 0 failed                             EXIT=0
$ ./gradlew :native-ui-core:testDebugUnitTest
 BUILD SUCCESSFUL — 16 tests (a11y 3, tokens 5, style 6, view-types 2)
$ pnpm compile:aot:web && pnpm bundle:aot:web && node scripts/check-web-size-budget.mjs
 gzip bundle: 113698 B / 128000 B (headroom 14302 B)
 forbidden packages: 0; unlinked partial declarations: 0    EXIT=0
```

Baseline before this sub-phase: 405 JS tests / 30 files; web gzip 113,596 B.

## Scope limits

- No claim that `attr:document` actually renders formatted text. That would
  need a `viewCreator`-supplied Spannable editor, `Spanned.getSpans`
  instrumentation and retained device evidence — out of this sub-phase.
- No HTML payload, DOM/WebView or third-party editor code introduced.
- No iOS/Mac work (Ammar's scope); no device/emulator runs.
- Web budget not raised; portal refreshed with this evidence entry.
