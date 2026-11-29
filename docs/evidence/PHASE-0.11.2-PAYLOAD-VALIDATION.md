# Phase 0.11.2 evidence — promoted primitive payload validation (2026-11-30)

Scope: wire-shape validation and diagnostics only. No rendering, DOM, device,
iOS/Mac or third-party library compatibility claim. Branch:
`feat/phase-0.11.2-payload-validation` on top of `master` @ `2222c31`; local
commit, not merged or pushed.

## What was added

- `@angnative/contract/payloads`: `validatePrimitivePayload(kind, value)`
  returns `{ ok, errors }` as data (never throws), covering `attr:rows`,
  `attr:series`, `attr:events`, `attr:document` and `attr:card`. Exposes
  `PRIMITIVE_PAYLOAD_KEYS`, `primitiveErrorKey()` and types.
- All five `Na*Component` inputs now validate before emitting the payload and
  write `attr:<kind>-error` with the JSON error list on failure (or `null` when
  valid). `ngOnChanges` paths were kept in sync for rich-text/card.
- Contract spec: valid + invalid payloads for all five kinds plus malformed
  JSON (12 tests). Node-only spec asserts every invalid primitive records one
  diagnostic property with a reason. Shared fixture `primitive-payloads-valid.json`
  puts all five valid wire payloads in one manifest batch.

## Gates

```
$ pnpm run build:packages                         EXIT=0
$ pnpm test
 Test Files  32 passed (32)
      Tests  454 passed (454)                     EXIT=0
$ cargo test --workspace
 210 passed / 0 failed / 19 ignored
$ cargo test -p angnative-host-view --test conformance_spec
 15 passed / 0 failed                             EXIT=0
$ pnpm compile:aot:web && pnpm bundle:aot:web && node scripts/check-web-size-budget.mjs
 gzip bundle: 114327 B / 128000 B (headroom 13673 B)
 forbidden packages: 0; unlinked partial declarations: 0    EXIT=0
```

Baseline: 430 JS tests, web 113,857 B.

## Scope limits

- Validation is shape-only: does not prove any native view renders the payload.
- No device/emulator run, no iOS/Mac work (Ammar's scope).
- Web budget not raised; portal refreshed with this evidence.
