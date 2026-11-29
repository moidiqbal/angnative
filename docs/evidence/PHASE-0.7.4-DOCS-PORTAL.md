# Phase 0.7.4 evidence — curated docs portal (2026-11-29)

Scope: documentation entry point and offline link validation only. No source
doc was rewritten, no iOS/Mac or device work, no hosted site/CMS. Branch:
`feat/phase-0.7.4-docs-portal` on top of `master` @ `338ecd3`; local commit,
not merged or pushed.

## What was added

- `scripts/build-docs-portal.mjs` (Node stdlib only): fixed allowlist of
  curated docs, explicit honesty labels (`current`, `current register`,
  `historical snapshot`, `phase evidence`, `scoped evidence`, `decision record`,
  `guide`, `release`), and a curated MarketPulse summary. It emits
  `docs/portal/index.html` and `docs/portal/manifest.json`. The gitignored
  `dist/showcases/market-pulse/compatibility-report.md` is **not** linked;
  the summary points at `docs/evidence/ANDROID-MARKETPULSE.md` instead.
- `scripts/check-doc-links.mjs` (Node stdlib only): validates local targets in
  `README.md`, `STATUS.md`, the generated portal HTML and its manifest. Skips
  `http(s):`, `mailto:`, `tel:`, `data:` and anchors; checks existence, not
  whether an old claim is still current (per the 0.7 design risk).
- Root scripts `docs:portal` and `check:links`; CI step in `test` job after
  `validate:build-tools` running both.
- README doc list now links the portal and labels the verification report as a
  dated snapshot. STATUS header updated to current pushed state and links the
  portal while remaining the single source of truth. ROADMAP portal item closed
  with the hosted-site/CMS limit stated.

## Honesty rules preserved

- ADR 0002/0003 wording kept: third-party UI libraries are design references,
  not bundled DOM libraries; `ecosystem-core` is the only Angular-driven shell,
  the other nine are imperative native reimplementations by design.
- MarketPulse summary retains "no REST/history, no real-time guarantee".
- Historical docs (`VERIFICATION-REPORT.md`, `COMPATIBILITY-EVIDENCE.md`,
  `DELIVERABLES.md`, v0.3.0/v0.4.0 releases) are labelled snapshots.
- iOS Simulator evidence from Ammar is labelled scoped; physical iPhone remains
  unverified. No claim was added about device, performance or 60 FPS.

## Gate commands and observed output

```
$ pnpm run docs:portal
[docs-portal] wrote docs/portal/index.html and docs/portal/manifest.json (33 entries)
EXIT=0

$ pnpm run check:links
[doc-links] checked 4 sources — all local targets exist
EXIT=0

$ pnpm run validate:build-tools
SUMMARY: 25 PASS, 0 FAIL, 7 INFO / RESULT: PASS        EXIT=0

$ pnpm test
 Test Files  26 passed (26)
      Tests  361 passed (361)                          EXIT=0
```

The checker initially reported 19 false failures because manifest paths are
repo-relative (fixed by resolving them from the repo root) and two README links
point at gitignored `dist/device-testing/` (now skipped as generated artifacts).
Final output: `[doc-links] checked 4 sources — all local targets exist`.

## Scope limits

- No hosted/public URL, no CMS, no search index; this is a static local portal.
- The link checker verifies existence only — historical claims remain labelled,
  not silently promoted to current truth.
- External URLs were not network-checked.
- iOS/Mac and device work untouched (Ammar's scope).
