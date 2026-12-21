use crate::node::{NodeId, NodeType};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

/// Operations emitted by Angular's Custom Renderer to mutate the native view tree.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ViewMutation {
    CreateNode {
        id: NodeId,
        node_type: NodeType,
    },
    RemoveNode {
        id: NodeId,
    },
    InsertChild {
        parent_id: NodeId,
        child_id: NodeId,
        index: usize,
    },
    RemoveChild {
        parent_id: NodeId,
        child_id: NodeId,
    },
    SetProperty {
        id: NodeId,
        key: String,
        value: serde_json::Value,
    },
    SetStyle {
        id: NodeId,
        key: String,
        value: String,
    },
    SetTextContent {
        id: NodeId,
        text: String,
    },
}

/// A batched collection of view mutations dispatched from the JS/TS context.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MutationBatch {
    pub frame_id: u64,
    pub timestamp_ms: u64,
    pub mutations: Vec<ViewMutation>,
}

impl MutationBatch {
    pub fn new(frame_id: u64, timestamp_ms: u64) -> Self {
        Self {
            frame_id,
            timestamp_ms,
            mutations: Vec::new(),
        }
    }

    pub fn push(&mut self, mutation: ViewMutation) {
        self.mutations.push(mutation);
    }
}

/// Engine for applying mutations to the native view tree.
pub struct MutationEngine {
    pending: Vec<MutationBatch>,
}

impl MutationEngine {
    pub fn new() -> Self {
        Self { pending: Vec::new() }
    }

    pub fn enqueue(&mut self, batch: MutationBatch) {
        self.pending.push(batch);
    }

    pub fn drain(&mut self) -> Vec<MutationBatch> {
        std::mem::take(&mut self.pending)
    }
}

/// Error types for mutation operations.
#[derive(Debug, Clone, Serialize, Deserialize, thiserror::Error)]
pub enum MutationError {
    #[error("Node not found: {0}")]
    NodeNotFound(NodeId),
    #[error("Invalid parent: {0}")]
    InvalidParent(NodeId),
    #[error("Invalid operation: {0}")]
    InvalidOperation(String),
}

/// Snapshot of the mutation tree at a point in time.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TreeSnapshot {
    pub root_id: NodeId,
    pub nodes: Vec<crate::node::ViewNode>,
    pub timestamp_ms: u64,
}

/// Snapshot of a single node in the tree.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NodeSnapshot {
    pub id: NodeId,
    pub node_type: crate::node::NodeType,
    pub parent_id: Option<NodeId>,
    pub children: Vec<NodeId>,
    pub properties: std::collections::HashMap<String, serde_json::Value>,
    pub styles: HashMap<String, String>,
    pub text_content: Option<String>,
}
