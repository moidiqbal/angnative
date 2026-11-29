/**
 * services_spec.rs — Integration tests for angnative-services-core (Task R7).
 *
 * Ties together all R7 modules:
 *   - capability: CapabilityRegistry + resolver + fallback chain
 *   - sync: OfflineSyncQueue (durable, conflict-aware)
 *   - diagnostics: DiagnosticsChannel (spec §9 event types)
 *   - serialization: JSON round-trip
 *   - crypto: SecureKey + CryptoService (behind `crypto` feature)
 *
 * These verify that services work together end-to-end and are usable
 * without Angular (spec §5.9).
 */

use angnative_services_core::capability::{
    CapabilityDeclaration, CapabilityRegistry, CapabilityResolver,
};
use angnative_services_core::diagnostics::{
    DiagnosticsChannel, DiagnosticsEventType,
};
use angnative_services_core::sync::{
    OfflineSyncQueue, SyncConflictResolution, SyncDirection, SyncOpType,
};
use angnative_services_core::{
    serialize, deserialize, SerializationFormat,
};
use serde_json::json;

#[test]
fn capability_and_diagnostics_work_together() {
    let mut resolver = CapabilityResolver::new();
    let mut channel = DiagnosticsChannel::new();

    // Declare a capability.
    resolver.declare(CapabilityDeclaration {
        id: "camera".to_string(),
        version: "1.0".to_string(),
        description: "Camera access".to_string(),
        platforms: vec!["android".to_string()],
        min_os_version: None,
    });

    // Resolve an available capability — no diagnostic.
    let status = resolver.resolve("camera").unwrap();
    assert_eq!(status, angnative_services_core::capability::CapabilityStatus::Available);
    assert!(channel.is_empty());

    // Resolve an unavailable capability — the resolver records a degradation
    // diagnostic; the caller bridges it to the shared diagnostics channel.
    let diag = resolver.resolve("gps").unwrap_err();
    assert_eq!(diag.capability_id, "gps");
    assert_eq!(resolver.diagnostics().len(), 1);
    assert_eq!(resolver.diagnostics()[0].capability_id, "gps");
    assert!(channel.is_empty());

    channel.native_capability_unavailable("gps", &diag.reason);
    assert_eq!(channel.len(), 1);
    assert_eq!(
        channel.events_by_type(&DiagnosticsEventType::NativeCapabilityUnavailable).len(),
        1
    );
}

#[test]
fn offline_sync_with_conflict_and_resolution() {
    let mut queue = OfflineSyncQueue::new();
    let channel = DiagnosticsChannel::new();

    // Enqueue operations: op2 is acknowledged (durable); op1 stays pending so
    // it can be marked Conflict when the remote version arrives.
    let op1 = queue.enqueue("user", "u1", SyncOpType::Create, json!({"name": "Alice"}));
    let op2 = queue.enqueue("user", "u2", SyncOpType::Update, json!({"name": "Bob"}));
    queue.acknowledge(&op2).unwrap();

    // Detect a conflict (remote has newer version).
    let conflict = queue.detect_conflict("u1", 5, json!({"name": "Alicia"}));
    assert!(conflict.is_some());

    // Resolve with remote wins.
    queue.resolve_conflict("u1", SyncConflictResolution::RemoteWins).unwrap();
    assert_eq!(queue.resolved_conflicts().len(), 1);
    assert_eq!(
        queue.resolved_conflicts()[0].resolution,
        Some(SyncConflictResolution::RemoteWins)
    );

    // The resolved op is pending again and can now be acknowledged.
    queue.acknowledge(&op1).unwrap();

    // Record the sync result.
    queue.record_sync_result(angnative_services_core::sync::SyncResult {
        direction: SyncDirection::Bidirectional,
        operations_processed: 2,
        operations_succeeded: 2,
        operations_failed: 0,
        conflicts_detected: 1,
        conflicts_resolved: 1,
        duration_ms: 150,
    });

    // Verify diagnostics were not auto-published (conflict resolution is silent
    // unless the caller publishes — diagnostics channel is separate).
    assert_eq!(queue.acknowledged_operations().len(), 2);
    assert_eq!(queue.sync_results().len(), 1);
    assert_eq!(queue.sync_results()[0].conflicts_resolved, 1);
    assert!(channel.is_empty());
}

#[test]
fn serialization_round_trip_with_sync_queue() {
    let mut queue = OfflineSyncQueue::new();
    let id = queue.enqueue(
        "document",
        "doc-1",
        SyncOpType::Create,
        json!({"title": "Hello", "content": "World"}),
    );

    // Serialize the queue state to JSON.
    let pending: Vec<&angnative_services_core::sync::QueuedOperation> =
        queue.pending_operations();
    let json_bytes = serialize(&pending, SerializationFormat::Json).unwrap();

    // Deserialize back.
    let restored: Vec<angnative_services_core::sync::QueuedOperation> =
        deserialize(&json_bytes, SerializationFormat::Json).unwrap();
    assert_eq!(restored.len(), 1);
    assert_eq!(restored[0].id, id);
    assert_eq!(restored[0].entity_id, "doc-1");
}

#[test]
fn full_r7_integration() {
    let mut resolver = CapabilityResolver::new();
    let mut channel = DiagnosticsChannel::new();
    let mut queue = OfflineSyncQueue::new();

    // 1. Declare capabilities.
    resolver.declare(CapabilityDeclaration {
        id: "offline-sync".to_string(),
        version: "1.0".to_string(),
        description: "Offline sync queue".to_string(),
        platforms: vec![],
        min_os_version: None,
    });

    // 2. Resolve available capability — no diagnostic.
    assert!(resolver.resolve("offline-sync").is_ok());
    assert_eq!(channel.len(), 0);

    // 3. Enqueue a sync operation (durable).
    let op_id = queue.enqueue(
        "document",
        "doc-1",
        SyncOpType::Create,
        json!({"title": "R7 Integration Test"}),
    );
    queue.acknowledge(&op_id).unwrap();

    // 4. Resolve an unavailable capability — resolver records a degradation
    // diagnostic; bridge it to the shared channel explicitly.
    let diag = resolver.resolve("camera").unwrap_err();
    assert_eq!(diag.capability_id, "camera");
    assert_eq!(resolver.diagnostics().len(), 1);
    assert!(channel.is_empty());
    channel.native_capability_unavailable("camera", &diag.reason);
    assert_eq!(channel.len(), 1);

    // 5. Serialize the acknowledged operation.
    let acked: Vec<&angnative_services_core::sync::QueuedOperation> =
        queue.acknowledged_operations();
    let json_bytes = serialize(&acked, SerializationFormat::Json).unwrap();
    let restored: Vec<angnative_services_core::sync::QueuedOperation> =
        deserialize(&json_bytes, SerializationFormat::Json).unwrap();
    assert_eq!(restored.len(), 1);

    // 6. All R7 services work together without Angular.
    assert_eq!(queue.len(), 1);
    assert_eq!(channel.len(), 1);
    assert!(resolver.is_declared("offline-sync"));
    assert!(!resolver.is_declared("camera"));
}

#[cfg(feature = "crypto")]
#[test]
fn crypto_with_diagnostics_and_sync() {
    use angnative_services_core::crypto::{CryptoService, SecureKey};

    let mut channel = DiagnosticsChannel::new();
    let mut queue = OfflineSyncQueue::new();
    let crypto = CryptoService::new();

    // Generate a secure key.
    crypto.generate_key("enc-key", 32).unwrap();

    // Encrypt some data.
    let plaintext = b"sensitive sync payload";
    let sealed = crypto.encrypt("enc-key", plaintext).unwrap();
    let decrypted = crypto.decrypt(&sealed).unwrap();
    assert_eq!(decrypted, plaintext);

    // Enqueue the encrypted payload as a sync operation.
    let op_id = queue.enqueue(
        "secure-doc",
        "sd-1",
        SyncOpType::Create,
        json!({"ciphertext_len": sealed.ciphertext.len(), "key_id": sealed.key_id}),
    );
    queue.acknowledge(&op_id).unwrap();

    // Publish a diagnostic about the crypto operation.
    channel.native_capability_degraded("secure-storage", Some("software-key"));

    // Verify all services work together.
    assert_eq!(crypto.key_count(), 1);
    assert_eq!(queue.len(), 1);
    assert_eq!(channel.len(), 1);
}

// ---------------------------------------------------------------------------
// Phase 0.6.2 — durable storage backend (new tests; existing ones unchanged).
// ---------------------------------------------------------------------------

fn temp_store_dir(label: &str) -> std::path::PathBuf {
    std::env::temp_dir().join(format!(
        "angnative-sync-{}-{}-{}",
        label,
        std::process::id(),
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_nanos()
    ))
}

#[test]
fn durable_backend_reopen_round_trip() {
    use angnative_services_core::storage::FileKvBackend;
    use angnative_services_core::sync::SyncResult;

    let dir = temp_store_dir("reopen");
    let mut queue = OfflineSyncQueue::with_backend(Box::new(FileKvBackend::new(&dir)));
    assert!(queue.storage_error().is_none());

    let op1 = queue.enqueue("note", "n-1", SyncOpType::Create, json!({"title": "first"}));
    let op2 = queue.enqueue("note", "n-2", SyncOpType::Update, json!({"title": "second"}));
    queue.acknowledge(&op1).unwrap();
    // Conflict detection attaches to pending ops, so use n-2 (n-1 is already
    // acknowledged).
    let conflict = queue.detect_conflict("n-2", 2, json!({"title": "remote"}));
    assert!(conflict.is_some());
    queue.resolve_conflict("n-2", SyncConflictResolution::RemoteWins).unwrap();
    queue.record_sync_result(SyncResult {
        direction: SyncDirection::Push,
        operations_processed: 2,
        operations_succeeded: 1,
        operations_failed: 0,
        conflicts_detected: 1,
        conflicts_resolved: 1,
        duration_ms: 3,
    });
    queue.set_max_retries(9);
    drop(queue);

    // "Restart": reopen over the same directory with a fresh backend instance.
    let reopened = OfflineSyncQueue::with_backend(Box::new(FileKvBackend::new(&dir)));
    assert!(reopened.storage_error().is_none());
    assert_eq!(reopened.len(), 2);
    assert_eq!(reopened.acknowledged_operations().len(), 1);
    assert_eq!(reopened.acknowledged_operations()[0].id, op1);
    assert_eq!(reopened.pending_operations().len(), 1);
    assert_eq!(reopened.pending_operations()[0].id, op2);
    assert_eq!(reopened.entity_version("n-1"), 1);
    assert_eq!(reopened.entity_version("n-2"), 2);
    assert_eq!(reopened.resolved_conflicts().len(), 1);
    assert_eq!(reopened.sync_results().len(), 1);
    assert_eq!(reopened.sync_results()[0].operations_succeeded, 1);

    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn interrupted_write_keeps_last_committed_state() {
    use angnative_services_core::storage::{FileKvBackend, PersistedState};

    let dir = temp_store_dir("crash");
    let mut queue = OfflineSyncQueue::with_backend(Box::new(FileKvBackend::new(&dir)));
    let op = queue.enqueue("note", "n-1", SyncOpType::Create, json!({"title": "committed"}));
    queue.acknowledge(&op).unwrap();
    drop(queue);

    // Simulate a process dying while writing state.json.tmp: the committed
    // state.json must still load, and the torn temp file must be ignored.
    FileKvBackend::new(&dir)
        .simulate_interrupted_write(b"{\"version\":1,\"operations\":")
        .unwrap();

    let bytes = std::fs::read(dir.join("state.json")).unwrap();
    let committed: PersistedState = serde_json::from_slice(&bytes).unwrap();
    assert_eq!(committed.operations.len(), 1);

    let reopened = OfflineSyncQueue::with_backend(Box::new(FileKvBackend::new(&dir)));
    assert!(reopened.storage_error().is_none());
    assert_eq!(reopened.acknowledged_operations().len(), 1);
    assert_eq!(reopened.acknowledged_operations()[0].payload, json!({"title": "committed"}));

    // A later commit replaces the stale temp and remains readable.
    let mut again = OfflineSyncQueue::with_backend(Box::new(FileKvBackend::new(&dir)));
    again.enqueue("note", "n-2", SyncOpType::Create, json!({"title": "after-crash"}));
    assert!(again.storage_error().is_none());
    assert!(!dir.join("state.json.tmp").exists());
    assert_eq!(again.len(), 2);

    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn in_memory_backend_preserves_historical_behaviour() {
    use angnative_services_core::storage::MemoryBackend;

    let mut queue = OfflineSyncQueue::with_backend(Box::new(MemoryBackend::default()));
    let op = queue.enqueue("note", "n-1", SyncOpType::Create, json!({"ok": true}));
    assert!(queue.storage_error().is_none());
    assert_eq!(queue.pending_operations().len(), 1);
    assert_eq!(queue.entity_version("n-1"), 1);
    assert_eq!(op, "op-1");
}

// ---------------------------------------------------------------------------
// Phase 0.6.3 — hardware capability tokens: Rust/TS/fixture lockstep.
// ---------------------------------------------------------------------------

#[test]
fn load_error_is_not_hidden_by_later_saves() {
    use angnative_services_core::storage::{PersistedState, StorageBackend};

    struct FailingLoad;
    impl StorageBackend for FailingLoad {
        fn load(&mut self) -> Result<Option<PersistedState>, String> {
            Err("load failed".to_string())
        }
        fn save(&mut self, _state: &PersistedState) -> Result<(), String> {
            Ok(())
        }
    }

    let mut queue = OfflineSyncQueue::with_backend(Box::new(FailingLoad));
    assert_eq!(queue.storage_error(), Some("load failed"));
    queue.enqueue("note", "n-1", SyncOpType::Create, json!({"ok": true}));
    assert_eq!(queue.storage_error(), Some("load failed"));
}

#[test]
fn capability_plugin_registry_is_contract_only() {
    use angnative_services_core::{CapabilityPluginRegistry, CapabilityToken, HOST_TASK_KINDS};

    for kind in HOST_TASK_KINDS {
        assert!(CapabilityPluginRegistry::is_known_host_task_kind(kind));
    }
    let mut registry = CapabilityPluginRegistry::with_standard_tokens();
    for token in CapabilityToken::ALL {
        let task = registry.task_for(token.as_str()).unwrap();
        assert_eq!(task.task_kind, format!("{}-probe", token.as_str()));
    }
    assert!(registry.diagnostics().is_empty());
    assert_eq!(
        CapabilityPluginRegistry::unknown_kind_diagnostic("camera-device-api").capability_id,
        "camera-device-api"
    );
}

#[test]
fn hardware_capability_tokens_match_shared_fixtures() {
    use angnative_services_core::{
        CapabilityResolver, CapabilityStatus, CapabilityToken,
    };
    use std::path::Path;

    let fixtures = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../packages/testing/fixtures");
    let manifest: Vec<String> = serde_json::from_str(
        &std::fs::read_to_string(fixtures.join("manifest.json")).unwrap(),
    ).unwrap();

    let mut resolver = CapabilityResolver::new();
    resolver.declare_standard_hardware_capabilities();

    for token in CapabilityToken::ALL {
        let name = format!("capability-{}", token.as_str());
        assert!(manifest.contains(&name), "manifest missing {}", name);
        let fixture: serde_json::Value = serde_json::from_str(
            &std::fs::read_to_string(fixtures.join(format!("{}.json", name))).unwrap(),
        ).unwrap();
        let key = token.property_key();
        assert_eq!(fixture["name"], json!(name));
        assert!(fixture["commands"].as_array().unwrap().iter().any(|cmd| {
            cmd["kind"] == json!("SetProperty")
                && cmd["key"] == json!(key)
                && cmd["value"] == json!(true)
        }), "fixture {} must record {}", name, key);
        assert_eq!(fixture["expect"]["capability"]["key"], json!(key));
        assert_eq!(
            resolver.resolve(token.as_str()).unwrap(),
            CapabilityStatus::Available,
        );
    }
}
