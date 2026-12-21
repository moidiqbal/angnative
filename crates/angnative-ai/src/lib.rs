/**
 * angnative-ai - On-Device AI Inference for AngNative.
 *
 * Provides unified AI inference API with multiple backend support:
 * - candle (Rust native)
 * - llama.cpp (llama.cpp bindings)
 * - ONNX Runtime (ORT)
 * - burn (with ndarray/cuda/metal backends)
 * - MediaPipe (via FFI)
 *
 * Provides AIInferenceService for Angular integration.
 */

pub mod ai;

pub use ai::{
    AiInferenceService, AiServiceConfig, ModelConfig, ModelConfigParams,
    AiBackend, ModelInfo, ModelRegistry,
    AiModel, CompletionParams, CompletionResult, UsageInfo,
};

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn test_registry_creation() {
        let registry = ModelRegistry::new();
        let models = registry.list().await;
        assert!(models.is_empty());
    }
}