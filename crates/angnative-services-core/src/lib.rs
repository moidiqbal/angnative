/**
 * lib.rs — angnative-services-core: capability resolver, offline-sync,
 * crypto, serialization, and diagnostics — usable without Angular.
 *
 * Identity D-4 / spec §5.9: these services are backend-agnostic and do not
 * depend on Angular. They support the capability system (C1–C5) and the
 * diagnostics channel (§9).
 *
 * Modules:
 *   - capability  — CapabilityRegistry interface + resolver + fallback chain
 *   - sync        — Offline-sync queue (durable, conflict-aware, no lost acknowledged op)
 *   - storage     — Pluggable persistence trait + in-memory and file KV backends
 *   - crypto      — Crypto + secure storage (behind `crypto` feature)
 *   - serialization — Serialization helpers
 *   - diagnostics — Performance diagnostics channel
 */

#[cfg(feature = "crypto")]
pub mod crypto;
pub mod capability;
pub mod capability_plugins;
pub mod diagnostics;
pub mod serialization;
pub mod storage;
pub mod sync;

pub use capability::{
    Capability, CapabilityDeclaration, CapabilityId, CapabilityRegistry, CapabilityResolver,
    CapabilityStatus, CapabilityToken, DegradationDiagnostic,
};
pub use capability_plugins::{
    validate_probe_task, CapabilityPluginRegistry, CapabilityProbeTask, CapabilityTask,
    HOST_TASK_KINDS,
};
pub use diagnostics::{
    DiagnosticsChannel, DiagnosticsEvent, DiagnosticsLevel, PerformanceDiagnostics,
};
pub use serialization::{
    deserialize, deserialize_json, serialize, serialize_json, DeserializeError, SerializeError,
    SerializationFormat,
};
pub use storage::{FileKvBackend, MemoryBackend, PersistedState, StorageBackend};
pub use sync::{
    OfflineSyncQueue, QueuedOperation, SyncConflict, SyncDirection, SyncResult, SyncStatus,
};
