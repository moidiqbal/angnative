/**
 * bridge.rs — Connects the desktop shell to the Rust host crates.
 *
 * Wraps angnative-host-core (MutationEngine), angnative-host-layout
 * (LayoutEngine), angnative-host-view (OpEmitter), and angnative-runtime-bridge
 * (RuntimeBridge) into a single interface that the desktop shell can call.
 */

use angnative_host_core::command::{Command, CommandBatch};
use angnative_host_core::mutation::MutationEngine;
use angnative_host_engine::JsValue;
use angnative_host_layout::{LayoutEngine, LayoutNodeInput, LayoutResult};
use angnative_host_view::op_emitter::OpEmitter;
use angnative_host_view::ops::PlatformOp;
use angnative_runtime_bridge::RuntimeBridge;
use std::collections::HashMap;
use std::path::Path;

/**
 * DesktopBridge — bridges the desktop window/renderer to the Rust host.
 *
 * Owns the MutationEngine, LayoutEngine, OpEmitter, and RuntimeBridge.
 * Processes command batches from the desktop shell, runs layout, and emits platform ops
 * that the renderer draws. Also manages the Angular runtime for running Angular apps.
 */
pub struct DesktopBridge {
    engine: MutationEngine,
    layout: LayoutEngine,
    emitter: OpEmitter,
    runtime_bridge: Option<RuntimeBridge<angnative_host_engine::quickjs::QuickJsEngine>>,
    last_layout: Option<LayoutResult>,
}

impl DesktopBridge {
    pub fn new() -> Self {
        Self {
            engine: MutationEngine::new(),
            layout: LayoutEngine::default(),
            emitter: OpEmitter::new(),
            runtime_bridge: None,
            last_layout: None,
        }
    }

    /// Initialize the Angular runtime with QuickJS engine.
    pub fn init_runtime(&mut self) -> Result<(), String> {
        let mut bridge = RuntimeBridge::<angnative_host_engine::quickjs::QuickJsEngine>::new()
            .map_err(|e| e.to_string())?;
        bridge.load_script(r#"
            globalThis.__desktopOps = [];
            const dispatch = globalThis.__angnativeDispatchBatch;
            globalThis.__angnativeDispatchBatch = function (batch) {
                const ops = dispatch(batch);
                if (typeof ops === 'string') __desktopOps.push(...JSON.parse(ops));
                return ops;
            };
            0;
        "#).map_err(|e| e.to_string())?;
        self.runtime_bridge = Some(bridge);
        Ok(())
    }

    /// Load and run an Angular app from bytecode file.
    pub fn load_angular_app(&mut self, bytecode_path: &Path) -> Result<(), String> {
        let bridge = self.runtime_bridge.as_mut().ok_or("Runtime not initialized. Call init_runtime() first.")?;
        // QuickJS bytecode is tied to the target that wrote it, so iOS ships
        // the JavaScript bundle and compiles it on device.
        if bytecode_path.extension().is_some_and(|ext| ext == "js") {
            let source = std::fs::read_to_string(bytecode_path).map_err(|e| e.to_string())?;
            bridge.load_script(&source).map_err(|e| e.to_string())?;
        } else {
            let bytecode = std::fs::read(bytecode_path).map_err(|e| e.to_string())?;
            bridge.load_bytecode(&bytecode).map_err(|e| e.to_string())?;
        }
        Ok(())
    }

    /// Drain every batch emitted since the last desktop layout.
    pub fn take_runtime_ops(&mut self) -> Result<Vec<PlatformOp>, String> {
        let bridge = self.runtime_bridge.as_mut().ok_or("Runtime not initialized")?;
        let value = bridge.runtime_mut().eval(
            "JSON.stringify(__desktopOps.splice(0))",
        ).map_err(|e| e.to_string())?;
        let JsValue::String(json) = value else {
            return Ok(Vec::new());
        };
        serde_json::from_str(&json).map_err(|e| format!("Invalid Angular renderer ops: {e}"))
    }

    /// Process a command batch (JSON or raw commands).
    pub fn process_batch(&mut self, batch: &CommandBatch) -> Result<Vec<PlatformOp>, String> {
        self.emitter.process_batch(batch).map_err(|e| e.to_string())
    }

    /// Process raw commands.
    pub fn process_commands(&mut self, commands: &[Command]) -> Result<Vec<PlatformOp>, String> {
        let mut ops = Vec::new();
        for cmd in commands {
            self.engine.run_command(cmd.clone()).map_err(|e| e.to_string())?;
            ops.push(PlatformOp::Create {
                node_id: match cmd {
                    Command::CreateNode { id, .. } => *id,
                    _ => 0,
                },
                view_type: match cmd {
                    Command::CreateNode { node_type, .. } => node_type.clone(),
                    _ => String::new(),
                },
            });
        }
        Ok(ops)
    }

    /// Run layout over the current node tree.
    pub fn run_layout(
        &mut self,
        nodes: &HashMap<u64, LayoutNodeInput>,
        root_id: u64,
        available_width: f32,
        available_height: f32,
    ) -> Result<LayoutResult, String> {
        let result = self.layout.layout(root_id, nodes, available_width, available_height)?;
        self.last_layout = Some(result.clone());
        Ok(result)
    }

    /// Apply layout results as SetFrame ops.
    pub fn apply_layout(&mut self, layout: &LayoutResult) -> Result<Vec<PlatformOp>, String> {
        self.emitter.apply_layout(layout).map_err(|e| e.to_string())
    }

    /// Get all pending ops.
    pub fn take_ops(&mut self) -> Vec<PlatformOp> {
        self.emitter.ops().to_vec()
    }

    /// Clear pending ops.
    pub fn clear_ops(&mut self) {
        self.emitter.clear_ops();
    }

    /// Get the last layout result (for rendering).
    pub fn last_layout(&self) -> Option<&LayoutResult> {
        self.last_layout.as_ref()
    }

    /// Get the mutation engine (for tree inspection).
    pub fn engine(&mut self) -> &mut MutationEngine {
        &mut self.engine
    }

    /// Get mutable reference to runtime bridge (for event dispatch).
    pub fn runtime_bridge_mut(
        &mut self,
    ) -> Option<&mut RuntimeBridge<angnative_host_engine::quickjs::QuickJsEngine>> {
        self.runtime_bridge.as_mut()
    }
}

impl Default for DesktopBridge {
    fn default() -> Self {
        Self::new()
    }
}
