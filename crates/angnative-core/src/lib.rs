//! angnative-core — Core types and traits for AngNative.
//!
//! This crate provides the fundamental types and traits used across the AngNative ecosystem.

// Re-export core modules
pub mod mutation;
pub mod node;

pub use mutation::{MutationEngine, MutationError, TreeSnapshot, NodeSnapshot};
pub use node::{NodeId, NodeType, ViewNode, ElementRegistry};

/// Initialize the core library.
pub fn init() {
    // Initialize logging if not already initialized
    let _ = env_logger::try_init();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_core_init() {
        init();
    }
}