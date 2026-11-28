/**
 * storage.rs — pluggable persistence for the offline-sync queue.
 *
 * `StorageBackend` is deliberately small: load a committed snapshot, save a
 * committed snapshot. `MemoryBackend` preserves the historical in-memory
 * behaviour of `OfflineSyncQueue::new()`. `FileKvBackend` is a std-only,
 * versioned JSON KV file written with temp-file + fsync + atomic rename, so a
 * crash before the rename leaves the previous committed snapshot intact.
 *
 * Scope: this is a local KV backend, not SQLite, cloud sync, schema migration
 * or encryption. Crash-safety tests are Unix-only; on other platforms the
 * atomic rename keeps a readable previous snapshot, but power-loss durability
 * is not claimed. No claim is made for networked filesystems.
 */

use crate::sync::{QueuedOperation, SyncConflict, SyncResult};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::fs::{self, File};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};

/** On-disk schema version. No migration beyond this initial version. */
pub const STATE_VERSION: u8 = 1;

/** Complete, serializable snapshot of a sync queue. */
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PersistedState {
    pub version: u8,
    pub operations: BTreeMap<String, QueuedOperation>,
    pub next_id: u64,
    pub entity_versions: BTreeMap<String, u64>,
    pub sync_results: Vec<SyncResult>,
    pub resolved_conflicts: Vec<SyncConflict>,
    pub max_retries: u32,
}

impl PersistedState {
    pub fn empty() -> Self {
        Self {
            version: STATE_VERSION,
            operations: BTreeMap::new(),
            next_id: 1,
            entity_versions: BTreeMap::new(),
            sync_results: Vec::new(),
            resolved_conflicts: Vec::new(),
            max_retries: 5,
        }
    }
}

/** Pluggable storage contract. Errors are surfaced via `OfflineSyncQueue::storage_error`. */
pub trait StorageBackend {
    /** Return the last committed snapshot, or `None` for a fresh store. */
    fn load(&mut self) -> Result<Option<PersistedState>, String>;

    /** Atomically commit a full snapshot. */
    fn save(&mut self, state: &PersistedState) -> Result<(), String>;
}

/** Historical in-memory behaviour (default for `OfflineSyncQueue::new()`). */
#[derive(Debug, Default)]
pub struct MemoryBackend {
    state: Option<PersistedState>,
}

impl StorageBackend for MemoryBackend {
    fn load(&mut self) -> Result<Option<PersistedState>, String> {
        Ok(self.state.clone())
    }

    fn save(&mut self, state: &PersistedState) -> Result<(), String> {
        self.state = Some(state.clone());
        Ok(())
    }
}

/**
 * Versioned JSON KV file backend. `state.json` is only ever replaced by an
 * atomic rename from `state.json.tmp`; a leftover or corrupt temp file is
 * ignored on load, which is what makes interrupted writes crash-safe.
 */
#[derive(Debug, Clone)]
pub struct FileKvBackend {
    dir: PathBuf,
}

impl FileKvBackend {
    pub fn new(dir: impl AsRef<Path>) -> Self {
        Self { dir: dir.as_ref().to_path_buf() }
    }

    pub fn directory(&self) -> &Path { &self.dir }

    fn state_path(&self) -> PathBuf { self.dir.join("state.json") }
    fn tmp_path(&self) -> PathBuf { self.dir.join("state.json.tmp") }

    /** Test helper: simulate a crash that left a partial temp file behind. */
    pub fn simulate_interrupted_write(&self, garbage: &[u8]) -> Result<(), String> {
        fs::create_dir_all(&self.dir).map_err(|e| e.to_string())?;
        fs::write(self.tmp_path(), garbage).map_err(|e| e.to_string())
    }
}

impl StorageBackend for FileKvBackend {
    fn load(&mut self) -> Result<Option<PersistedState>, String> {
        let path = self.state_path();
        if !path.exists() {
            // A temp file without a committed state.json is an interrupted
            // first write; ignore it so the queue starts clean.
            let _ = fs::remove_file(self.tmp_path());
            return Ok(None);
        }
        let mut bytes = Vec::new();
        File::open(&path)
            .and_then(|mut f| f.read_to_end(&mut bytes))
            .map_err(|e| format!("failed to read {}: {}", path.display(), e))?;
        let state: PersistedState = serde_json::from_slice(&bytes)
            .map_err(|e| format!("corrupt sync state at {}: {}", path.display(), e))?;
        if state.version != STATE_VERSION {
            return Err(format!(
                "unsupported sync state version {} at {} (expected {})",
                state.version,
                path.display(),
                STATE_VERSION
            ));
        }
        Ok(Some(state))
    }

    fn save(&mut self, state: &PersistedState) -> Result<(), String> {
        if state.version != STATE_VERSION {
            return Err(format!(
                "refusing to persist unsupported sync state version {} (expected {})",
                state.version, STATE_VERSION
            ));
        }
        fs::create_dir_all(&self.dir).map_err(|e| e.to_string())?;
        let bytes = serde_json::to_vec(state).map_err(|e| e.to_string())?;
        let tmp = self.tmp_path();
        {
            let mut file = File::create(&tmp)
                .map_err(|e| format!("failed to create {}: {}", tmp.display(), e))?;
            file.write_all(&bytes)
                .map_err(|e| format!("failed to write {}: {}", tmp.display(), e))?;
            file.sync_all()
                .map_err(|e| format!("failed to sync {}: {}", tmp.display(), e))?;
        }
        fs::rename(&tmp, self.state_path())
            .map_err(|e| format!("failed to commit sync state: {}", e))?;
        // Best-effort directory fsync: only Unix guarantees the rename itself
        // survives a power loss. No durability claim is made elsewhere.
        #[cfg(unix)]
        if let Ok(dir) = File::open(&self.dir) {
            let _ = dir.sync_all();
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn file_backend_round_trip() {
        let dir = std::env::temp_dir().join(format!(
            "angnative-storage-unit-{}-{}",
            std::process::id(),
            std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos()
        ));
        let mut backend = FileKvBackend::new(&dir);
        let mut state = PersistedState::empty();
        state.next_id = 7;
        state.max_retries = 3;
        assert_eq!(backend.load().unwrap(), None);
        backend.save(&state).unwrap();
        assert_eq!(backend.load().unwrap(), Some(state));
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn save_rejects_unsupported_version() {
        let dir = std::env::temp_dir().join(format!(
            "angnative-storage-version-{}-{}",
            std::process::id(),
            std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos()
        ));
        let mut backend = FileKvBackend::new(&dir);
        let mut state = PersistedState::empty();
        state.version = STATE_VERSION + 1;
        assert!(backend.save(&state).is_err());
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn interrupted_temp_write_is_ignored() {
        let dir = std::env::temp_dir().join(format!(
            "angnative-storage-crash-{}-{}",
            std::process::id(),
            std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos()
        ));
        let mut backend = FileKvBackend::new(&dir);
        let state = PersistedState::empty();
        backend.save(&state).unwrap();
        backend.simulate_interrupted_write(b"{\"version\":1,\"operations\":").unwrap();
        assert_eq!(backend.load().unwrap(), Some(state));
        let _ = fs::remove_dir_all(&dir);
    }
}
