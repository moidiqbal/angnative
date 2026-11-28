# Phase 0.6.2 evidence — durable storage backend (2026-11-28)

Scope: `angnative-services-core` only. No iOS/Mac files, no device runs, no
browser/emulator. Worktree/branch: `feat/phase-0.6.2-durable-storage`
(stacked locally on the 0.6.1 branch; not merged or pushed).

## Problem and correction

The design cites `sync.rs:88-95` (an in-memory `BTreeMap`) versus durable
language in code/docs. Fix: a pluggable `StorageBackend` trait with a std-only
`FileKvBackend` implementation. No SQLite/KV crate was added to `Cargo.lock`
(none was vendored); `FileKvBackend` writes a versioned JSON snapshot to
`state.json.tmp`, fsyncs it, then atomically renames to `state.json`. A stale or
torn temp file is ignored on load. Directory fsync is best-effort under `cfg(unix)`.

`OfflineSyncQueue::new()` and every existing method signature are unchanged:
the in-memory collections remain a mirror, and persistence errors are recorded
in `last_storage_error` and exposed via `storage_error()` rather than changing
return types. `OfflineSyncQueue::with_backend(Box<dyn StorageBackend>)` is the
new reopen constructor; `MemoryBackend` preserves historical behaviour.

## Files

- `crates/angnative-services-core/src/storage.rs` — trait, `PersistedState`,
  `MemoryBackend`, `FileKvBackend`, 2 unit tests.
- `crates/angnative-services-core/src/sync.rs` — backend field, mirror/persist,
  `with_backend`, `storage_error`; all mutators persist.
- `crates/angnative-services-core/src/lib.rs` — module + re-exports.
- `crates/angnative-services-core/tests/services_spec.rs` — 3 new tests
  (reopen round-trip, interrupted write, in-memory behaviour); the 4 pre-existing
  tests were not modified.

## New tests

1. `durable_backend_reopen_round_trip` — enqueue 2 ops, acknowledge one, detect
   and resolve a conflict on the pending entity, record a sync result, set max
   retries, drop the queue, then reopen over the same directory. All borrowed
   views (`acknowledged_operations`, `pending_operations`, `sync_results`,
   `resolved_conflicts`) and entity versions match the pre-drop state.
2. `interrupted_write_keeps_last_committed_state` — after a committed snapshot,
   write garbage to `state.json.tmp` to simulate a crash mid-write. `state.json`
   still parses, load ignores the temp file, a later save replaces it and leaves
   no `state.json.tmp` behind.
3. `in_memory_backend_preserves_historical_behaviour` — `MemoryBackend` keeps
   the original queue semantics.

## Gate commands and observed output

```
$ cargo test -p angnative-services-core
running 21 tests        # 19 existing + 2 storage unit tests
test result: ok. 21 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out
running 7 tests         # 4 existing + 3 new persistence tests
test result: ok. 7 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out
running 0 tests         # doc tests
EXIT=0

$ cargo test -p angnative-services-core --features crypto
running 25 tests / 8 tests / 0 doc tests — all ok
EXIT=0
```

Baseline before the change was 19 lib + 4 integration = 23 passing tests.
No compiler warnings after removing an unnecessary `mut`.

## Scope limits

- No claim of durability on filesystems that do not honour rename/fsync.
- No SQLite, encryption claim (`crypto.rs` stays API-shape only), cloud sync or
  schema migration beyond version 1.
- The Rust-host/JS bindings, Android shells and iOS shell were untouched; no
  device or simulator verification was performed.
- Persistence errors are observable (`storage_error()`), not propagated into
  the legacy `Result<(), String>`/void APIs; callers that need strict semantics
  must check it explicitly.
