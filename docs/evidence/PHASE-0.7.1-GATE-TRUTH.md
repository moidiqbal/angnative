# Phase 0.7.1 evidence — developer gate truth (2026-11-29)

Scope: developer tooling and tracker accuracy only. No iOS/Mac work, no device
runs, no runtime product changes. Branch: `feat/phase-0.7.1-gate-truth` on top
of pushed `master` @ `1094789` (v0.5.0). Local commit; not merged or pushed.

## Stale rows corrected

`tasklist.txt` and `docs/ROADMAP.md` had five stale claims:

- zero-copy JNI / binary transport were marked missing — implemented and
  evidenced in `docs/evidence/HMR-ZEROCOPY-BINARY-PROTOCOL.md`.
- web-demo AOT migration was marked missing — done in `WEB-AOT-MIGRATION.md`.
- "HMR placeholder in dev.ts:175" — no placeholder exists; `dev.ts` has a real
  resident `ngc --watch` compile and named SSE `/hmr`. Product wiring remains
  and is tracked as 0.7.2 in the proposed plan.
- `validate-build-tools` counts were stale (6 INFO); actual run is 7 INFO.
- the closing status block contradicted ROADMAP 0.6.1–0.6.4.

`docs/ROADMAP.md` Phase 0 zero-copy row is now checked with an evidence link.

## Gate wiring

- `scripts/validate-build-tools.mjs` was **failing** before this phase:
  `FAIL | Per-package tsconfig.json | missing in: packages/native-ui-core`.
  That package is Kotlin/Gradle only and has no TS sources. Added an explicit
  `NON_TS_PACKAGES` exemption rather than adding a meaningless tsconfig.
- Added root scripts `validate:build-tools` and `test:rust`.
- Added a CI step after `check:toolchain` in `.github/workflows/ci.yml`:
  `pnpm run validate:build-tools`.
- Implemented `runTest()` in `packages/cli/src/commands.ts`: `spawnSync('pnpm',
  ['test'])` then `spawnSync('cargo', ['test','--workspace'])`, `stdio:
  'inherit'`, `shell: true` on Windows, first non-zero status forwarded. Added
  `packages/cli/src/test-command.spec.ts` with mocked `child_process` (4 tests:
  both pass, pnpm fails, cargo fails, command cannot start).
- Created `docs/CONTRIBUTORS.md` (sponsor/contributor register, no fabricated
  names) and linked it from README and `docs/SPONSORS.md`.

## Gate commands and observed output

```
$ pnpm run build:packages                      EXIT=0
$ pnpm run validate:build-tools
SUMMARY: 25 PASS, 0 FAIL, 7 INFO
RESULT: PASS                                   EXIT=0

$ pnpm test
 Test Files  25 passed (25)
      Tests  347 passed (347)                   EXIT=0

$ node packages/cli/dist/cli.js test
 [angnative test] pnpm test
 [angnative test] cargo test --workspace
 ... both suites complete ...                   EXIT=0

$ cargo test --workspace
 204 passed / 0 failed / 19 ignored             (unchanged from v0.5.0)
```

Baseline before this sub-phase: 343 tests / 24 files, validator FAIL with
24 PASS / 1 FAIL / 7 INFO.

## Scope limits

- No hosted GitHub Actions run; the CI step was added and the validator run
  locally. `shell: true` for `pnpm` on Windows was not executed on Windows.
- INFO rows in the validator were not converted to FAIL; they remain advisory.
- HMR product wiring (0.7.2), design-system foundation (0.7.3) and docs portal
  (0.7.4) are not part of this sub-phase.
- iOS/Mac and device work untouched (Ammar's scope).
