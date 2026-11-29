/**
 * capability_plugins.rs — contract-level capability plugin registry.
 *
 * Reuses the typed capability tokens and degradation diagnostics from
 * `capability.rs` and maps them to *probe task descriptors*. This is NOT a
 * camera/biometric/location/push API: no permissions, device detection or host
 * implementation exists. The existing host-task ABI (fetch/timer) is unchanged;
 * a new ABI would need device evidence first.
 */

use crate::capability::{
    CapabilityResolver, CapabilityStatus, CapabilityToken, DegradationDiagnostic,
};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::collections::HashMap;

/** Host-task kinds already implemented by the runtime bridge shims. */
pub const HOST_TASK_KINDS: [&str; 3] = ["fetch", "timerSchedule", "timerCancel"];

/** A declarative task descriptor; the host may ignore it or degrade explicitly. */
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CapabilityTask {
    pub capability_id: String,
    pub task_kind: String,
    pub payload: Value,
}

/**
 * Typed, declarative host-task envelope for capability probes. `kind` follows
 * the `<capability>-probe` convention; no host callback or device API is
 * implied. The existing fetch/timer host-task ABI is unchanged.
 */
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CapabilityProbeTask {
    pub id: String,
    pub kind: String,
    pub capability: String,
    pub payload: Value,
}

impl CapabilityProbeTask {
    pub fn new(id: impl Into<String>, capability: CapabilityToken, payload: Value) -> Self {
        Self {
            id: id.into(),
            kind: format!("{}-probe", capability.as_str()),
            capability: capability.as_str().to_string(),
            payload,
        }
    }
}

/** Validate a probe envelope as data; unknown kinds/capabilities are diagnosed. */
pub fn validate_probe_task(task: &CapabilityProbeTask) -> Result<(), DegradationDiagnostic> {
    if !CapabilityPluginRegistry::is_known_host_task_kind(&task.kind) {
        return Err(CapabilityPluginRegistry::unknown_kind_diagnostic(&task.kind));
    }
    if !CapabilityToken::ALL.iter().any(|t| t.as_str() == task.capability) {
        return Err(DegradationDiagnostic {
            capability_id: task.capability.clone(),
            reason: format!("Capability '{}' is not a declared probe token", task.capability),
            suggested_fallback: None,
        });
    }
    Ok(())
}

pub struct CapabilityPluginRegistry {
    resolver: CapabilityResolver,
    task_kinds: HashMap<String, String>,
}

impl Default for CapabilityPluginRegistry {
    fn default() -> Self {
        Self::new()
    }
}

impl CapabilityPluginRegistry {
    pub fn new() -> Self {
        Self {
            resolver: CapabilityResolver::new(),
            task_kinds: HashMap::new(),
        }
    }

    /** Declare all four hardware tokens with probe task descriptors. */
    pub fn with_standard_tokens() -> Self {
        let mut registry = Self::new();
        for token in CapabilityToken::ALL {
            registry.register_probe(token);
        }
        registry
    }

    /** Declare a token and its probe task kind (data only, no device call). */
    pub fn register_probe(&mut self, token: CapabilityToken) {
        self.resolver.declare_token(token);
        self.task_kinds.insert(
            token.as_str().to_string(),
            format!("{}-probe", token.as_str()),
        );
    }

    /** Resolve a token to a probe task, preserving degradation diagnostics. */
    pub fn task_for(&mut self, capability_id: &str) -> Result<CapabilityTask, DegradationDiagnostic> {
        let status = self.resolver.resolve(capability_id)?;
        let task_kind = self
            .task_kinds
            .get(capability_id)
            .cloned()
            .unwrap_or_else(|| "probe".to_string());
        Ok(CapabilityTask {
            capability_id: capability_id.to_string(),
            task_kind,
            payload: json!({
                "capability": capability_id,
                "status": serde_json::to_value(&status).unwrap_or(Value::Null),
            }),
        })
    }

    /** Unknown host-task kinds are diagnosed, never silently dropped. */
    pub fn is_known_host_task_kind(kind: &str) -> bool {
        HOST_TASK_KINDS.contains(&kind) || kind.ends_with("-probe")
    }

    pub fn unknown_kind_diagnostic(kind: &str) -> DegradationDiagnostic {
        DegradationDiagnostic {
            capability_id: kind.to_string(),
            reason: format!("Host task kind '{}' has no registered capability plugin", kind),
            suggested_fallback: None,
        }
    }

    pub fn diagnostics(&self) -> &[DegradationDiagnostic] {
        self.resolver.diagnostics()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn standard_tokens_resolve_to_probe_tasks() {
        let mut registry = CapabilityPluginRegistry::with_standard_tokens();
        for token in CapabilityToken::ALL {
            let task = registry.task_for(token.as_str()).expect("probe task");
            assert_eq!(task.capability_id, token.as_str());
            assert_eq!(task.task_kind, format!("{}-probe", token.as_str()));
            assert_eq!(task.payload["capability"], json!(token.as_str()));
            assert_eq!(task.payload["status"], json!("Available"));
        }
        assert!(registry.diagnostics().is_empty());
    }

    #[test]
    fn undeclared_capability_is_explicit() {
        let mut registry = CapabilityPluginRegistry::new();
        let diag = registry.task_for("camera").unwrap_err();
        assert_eq!(diag.capability_id, "camera");
        assert!(diag.suggested_fallback.is_none());
    }

    #[test]
    fn host_task_kinds_are_checked() {
        for kind in HOST_TASK_KINDS {
            assert!(CapabilityPluginRegistry::is_known_host_task_kind(kind));
        }
        assert!(CapabilityPluginRegistry::is_known_host_task_kind("camera-probe"));
        assert!(!CapabilityPluginRegistry::is_known_host_task_kind("camera-device-api"));
        let diag = CapabilityPluginRegistry::unknown_kind_diagnostic("camera-device-api");
        assert_eq!(diag.capability_id, "camera-device-api");
    }

    #[test]
    fn degradation_is_preserved_not_hidden() {
        let mut registry = CapabilityPluginRegistry::new();
        let token = CapabilityToken::Biometrics;
        // Only the fallback is declared, so the primary degrades explicitly.
        registry.resolver.declare_hardware_fallback(token);
        registry.task_kinds.insert(
            token.as_str().to_string(),
            format!("{}-probe", token.as_str()),
        );
        let task = registry.task_for(token.as_str()).expect("degraded probe task");
        assert_eq!(task.payload["status"], json!("Degraded"));
        assert_eq!(registry.diagnostics().len(), 1);
        assert_eq!(registry.diagnostics()[0].capability_id, token.as_str());
    }

    #[test]
    fn probe_task_envelopes_validate_as_data() {
        for token in CapabilityToken::ALL {
            let task = CapabilityProbeTask::new("probe-1", token, json!({ "reason": "contract" }));
            assert_eq!(task.kind, format!("{}-probe", token.as_str()));
            assert!(validate_probe_task(&task).is_ok());
            let json = serde_json::to_string(&task).unwrap();
            assert_eq!(serde_json::from_str::<CapabilityProbeTask>(&json).unwrap(), task);
        }
    }

    #[test]
    fn probe_task_rejects_unknown_kind_and_capability() {
        let mut task = CapabilityProbeTask::new("bad", CapabilityToken::Camera, json!({}));
        task.kind = "camera-device-api".to_string();
        let diag = validate_probe_task(&task).unwrap_err();
        assert_eq!(diag.capability_id, "camera-device-api");

        let mut task = CapabilityProbeTask::new("bad", CapabilityToken::Camera, json!({}));
        task.capability = "unknown".to_string();
        let diag = validate_probe_task(&task).unwrap_err();
        assert_eq!(diag.capability_id, "unknown");
    }

    #[test]
    fn task_descriptor_is_serializable() {
        let mut registry = CapabilityPluginRegistry::with_standard_tokens();
        let task = registry.task_for("geolocation").unwrap();
        let json = serde_json::to_string(&task).unwrap();
        assert!(json.contains("geolocation-probe"));
        assert_eq!(serde_json::from_str::<CapabilityTask>(&json).unwrap(), task);
    }
}
