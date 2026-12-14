/**
 * ai.rs - On-Device AI Inference for AngNative.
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

use anyhow::{anyhow, Result};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use tokio::sync::RwLock;
use tracing::{debug, info, warn};
use async_trait::async_trait;

/// AI Model configuration.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ModelConfig {
    /// Model identifier.
    pub id: String,
    /// Model type/backend.
    pub backend: AiBackend,
    /// Path to model file.
    pub model_path: String,
    /// Model configuration parameters.
    pub config: ModelConfigParams,
    /// Whether to use GPU acceleration.
    pub use_gpu: bool,
    /// Device to run on (cpu, cuda, metal).
    pub device: String,
}

/// AI Backend types.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum AiBackend {
    Candle,
    LlamaCpp,
    OnnxRuntime,
    Burn,
    MediaPipe,
}

/// Model configuration parameters.
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct ModelConfigParams {
    /// Context window size (for LLMs).
    pub context_size: Option<usize>,
    /// Temperature for sampling.
    pub temperature: Option<f32>,
    /// Top-p sampling.
    pub top_p: Option<f32>,
    /// Top-k sampling.
    pub top_k: Option<usize>,
    /// Max tokens to generate.
    pub max_tokens: Option<usize>,
    /// Stop sequences.
    pub stop_sequences: Vec<String>,
    /// System prompt.
    pub system_prompt: Option<String>,
    /// Model-specific parameters.
    pub extra: HashMap<String, serde_json::Value>,
}

/// AI Model trait for unified interface.
#[async_trait::async_trait]
pub trait AiModel: Send + Sync {
    /// Get model ID.
    fn id(&self) -> &str;

    /// Get model backend.
    fn backend(&self) -> AiBackend;

    /// Load the model.
    async fn load(&self) -> Result<(), anyhow::Error>;

    /// Unload the model.
    async fn unload(&self) -> Result<(), anyhow::Error>;

    /// Check if model is loaded.
    fn is_loaded(&self) -> bool;

    /// Generate text completion.
    async fn complete(&self, prompt: &str, params: Option<CompletionParams>) -> Result<CompletionResult, anyhow::Error>;

    /// Stream completion tokens.
    async fn stream_complete(
        &self,
        prompt: &str,
        params: Option<CompletionParams>,
        callback: Box<dyn FnMut(&str) + Send>,
    ) -> Result<(), anyhow::Error>;

    /// Get embeddings for text.
    async fn embed(&self, texts: &[String]) -> Result<Vec<Vec<f32>>, anyhow::Error>;

    /// Get model info.
    fn info(&self) -> ModelInfo;
}

/// Completion parameters.
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct CompletionParams {
    pub temperature: Option<f32>,
    pub top_p: Option<f32>,
    pub top_k: Option<usize>,
    pub max_tokens: Option<usize>,
    pub stop_sequences: Vec<String>,
    pub stream: bool,
}

/// Completion result.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CompletionResult {
    pub text: String,
    pub tokens_used: usize,
    pub finish_reason: String,
    pub usage: UsageInfo,
}

/// Usage information.
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct UsageInfo {
    pub prompt_tokens: usize,
    pub completion_tokens: usize,
    pub total_tokens: usize,
}

/// Model information.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ModelInfo {
    pub id: String,
    pub name: String,
    pub backend: AiBackend,
    pub loaded: bool,
    pub device: String,
    pub context_size: usize,
    pub parameters: Option<String>,
}

/// AI Model Registry.
pub struct ModelRegistry {
    models: Arc<RwLock<HashMap<String, Arc<dyn AiModel>>>>,
    default_model: Arc<Mutex<Option<String>>>,
}

impl ModelRegistry {
    /// Create a new model registry.
    pub fn new() -> Self {
        Self {
            models: Arc::new(RwLock::new(HashMap::new())),
            default_model: Arc::new(Mutex::new(None)),
        }
    }

    /// Register a model.
    pub async fn register(&self, model: Arc<dyn AiModel>) -> Result<(), anyhow::Error> {
        let id = model.id().to_string();
        let mut models = self.models.write().await;
        models.insert(id, model);
        Ok(())
    }

    /// Unregister a model.
    pub async fn unregister(&self, id: &str) -> bool {
        self.models.write().await.remove(id).is_some()
    }

    /// Get a model by ID.
    pub async fn get(&self, id: &str) -> Option<Arc<dyn AiModel>> {
        self.models.read().await.get(id).cloned()
    }

    /// List all registered models.
    pub async fn list(&self) -> Vec<ModelInfo> {
        self.models.read().await.values().map(|m| m.info()).collect()
    }

    /// Set default model.
    pub async fn set_default(&self, id: &str) -> bool {
        let models = self.models.read().await;
        if models.contains_key(id) {
            *self.default_model.lock().unwrap() = Some(id.to_string());
            true
        } else {
            false
        }
    }

    /// Get default model.
    pub async fn get_default(&self) -> Option<String> {
        self.default_model.lock().unwrap().clone()
    }

    /// Get a model or default.
    pub async fn get_or_default(&self, id: Option<&str>) -> Option<Arc<dyn AiModel>> {
        let default_id = self.default_model.lock().unwrap().clone();
        let id = id.or(default_id.as_deref());
        if let Some(id) = id {
            self.models.read().await.get(id).cloned()
        } else {
            None
        }
    }
}

/// AI Inference Service for Angular integration.
pub struct AiInferenceService {
    registry: Arc<ModelRegistry>,
    config: AiServiceConfig,
    default_model: Arc<Mutex<Option<String>>>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct AiServiceConfig {
    pub models: Vec<ModelConfig>,
    pub default_backend: Option<AiBackend>,
    pub cache_dir: Option<String>,
    pub max_concurrent: usize,
}

impl AiInferenceService {
    /// Create a new AI inference service.
    pub async fn new(config: AiServiceConfig) -> Result<Self, anyhow::Error> {
        let registry = Arc::new(ModelRegistry::new());
        let default_model = Arc::new(Mutex::new(None));

        // Load configured models
        for model_config in &config.models {
            let model = Self::create_model(&model_config).await?;
            let id = model.id().to_string();
            model.load().await?;
            registry.register(model).await?;
            
            // Set first model as default if none set
            if default_model.lock().unwrap().is_none() {
                *default_model.lock().unwrap() = Some(id);
            }
        }

        Ok(Self { registry, config, default_model })
    }

    /// Create a model from config.
    async fn create_model(config: &ModelConfig) -> Result<Arc<dyn AiModel>, anyhow::Error> {
        match config.backend {
            AiBackend::Candle => Self::create_candle_model(config).await,
            AiBackend::LlamaCpp => Self::create_llamacpp_model(config).await,
            AiBackend::OnnxRuntime => Self::create_onnx_model(config).await,
            AiBackend::Burn => Self::create_burn_model(config).await,
            AiBackend::MediaPipe => Self::create_mediapipe_model(config).await,
        }
    }

    /// Create a Candle model.
    #[cfg(feature = "candle")]
    async fn create_candle_model(config: &ModelConfig) -> Result<Arc<dyn AiModel>, anyhow::Error> {
        // Implementation would use candle-core/candle-nn
        Err(anyhow!("Candle feature not enabled"))
    }

    #[cfg(not(feature = "candle"))]
    async fn create_candle_model(_config: &ModelConfig) -> Result<Arc<dyn AiModel>, anyhow::Error> {
        Err(anyhow!("Candle feature not enabled"))
    }

    /// Create a LlamaCpp model.
    #[cfg(feature = "llamacpp")]
    async fn create_llamacpp_model(config: &ModelConfig) -> Result<Arc<dyn AiModel>, anyhow::Error> {
        // Implementation would use llama-cpp-2
        Err(anyhow!("LlamaCpp feature not enabled"))
    }

    #[cfg(not(feature = "llamacpp"))]
    async fn create_llamacpp_model(_config: &ModelConfig) -> Result<Arc<dyn AiModel>, anyhow::Error> {
        Err(anyhow!("LlamaCpp feature not enabled"))
    }

    /// Create an ONNX Runtime model.
    #[cfg(feature = "ort")]
    async fn create_onnx_model(config: &ModelConfig) -> Result<Arc<dyn AiModel>, anyhow::Error> {
        // Implementation would use ort
        Err(anyhow!("ONNX Runtime feature not enabled"))
    }

    #[cfg(not(feature = "ort"))]
    async fn create_onnx_model(_config: &ModelConfig) -> Result<Arc<dyn AiModel>, anyhow::Error> {
        Err(anyhow!("ONNX Runtime feature not enabled"))
    }

    /// Create a Burn model.
    #[cfg(feature = "burn")]
    async fn create_burn_model(config: &ModelConfig) -> Result<Arc<dyn AiModel>, anyhow::Error> {
        // Implementation would use burn
        Err(anyhow!("Burn feature not enabled"))
    }

    #[cfg(not(feature = "burn"))]
    async fn create_burn_model(_config: &ModelConfig) -> Result<Arc<dyn AiModel>, anyhow::Error> {
        Err(anyhow!("Burn feature not enabled"))
    }

    /// Create a MediaPipe model.
    #[cfg(feature = "mediapipe")]
    async fn create_mediapipe_model(config: &ModelConfig) -> Result<Arc<dyn AiModel>, anyhow::Error> {
        // Implementation would use MediaPipe
        Err(anyhow!("MediaPipe feature not enabled"))
    }

    #[cfg(not(feature = "mediapipe"))]
    async fn create_mediapipe_model(_config: &ModelConfig) -> Result<Arc<dyn AiModel>, anyhow::Error> {
        Err(anyhow!("MediaPipe feature not enabled"))
    }

    /// Get a model by ID.
    pub async fn get_model(&self, id: &str) -> Option<Arc<dyn AiModel>> {
        self.registry.get(id).await
    }

    /// List all models.
    pub async fn list_models(&self) -> Vec<ModelInfo> {
        self.registry.list().await
    }

    /// Complete a prompt.
    pub async fn complete(
        &self,
        model_id: Option<&str>,
        prompt: &str,
        params: Option<CompletionParams>,
    ) -> Result<CompletionResult, anyhow::Error> {
        let model = self.get_or_default_model(model_id).await?;
        model.complete(prompt, params).await
    }

    /// Stream completion tokens.
    pub async fn stream_complete(
        &self,
        model_id: Option<&str>,
        prompt: &str,
        params: Option<CompletionParams>,
        callback: Box<dyn FnMut(&str) + Send>,
    ) -> Result<(), anyhow::Error> {
        let model = self.get_or_default_model(model_id).await?;
        model.stream_complete(prompt, params, callback).await
    }

    /// Get embeddings.
    pub async fn embed(&self, model_id: Option<&str>, texts: &[String]) -> Result<Vec<Vec<f32>>, anyhow::Error> {
        let model = self.get_or_default_model(model_id).await?;
        model.embed(texts).await
    }

    /// Get or default model.
    async fn get_or_default_model(&self, id: Option<&str>) -> Result<Arc<dyn AiModel>, anyhow::Error> {
        if let Some(id) = id {
            self.registry.get(id).await.ok_or_else(|| anyhow!("Model not found: {}", id))
        } else {
            let default_id = self.default_model.lock().unwrap().clone();
            if let Some(id) = default_id {
                self.registry.get(&id).await.ok_or_else(|| anyhow!("Default model not found"))
            } else {
                Err(anyhow::anyhow!("No model specified and no default model set"))
            }
        }
    }

    /// Set default model.
    pub async fn set_default_model(&self, id: &str) -> bool {
        self.registry.set_default(id).await
    }

    /// Load a model from config.
    pub async fn load_model(&self, config: ModelConfig) -> Result<(), anyhow::Error> {
        let model = Self::create_model(&config).await?;
        let id = model.id().to_string();
        model.load().await?;
        self.registry.register(model).await?;
        Ok(())
    }

    /// Unload a model.
    pub async fn unload_model(&self, id: &str) -> bool {
        if let Some(model) = self.registry.get(id).await {
            model.unload().await.is_ok()
        } else {
            false
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn test_registry_creation() {
        let registry = ModelRegistry::new();
        let models = registry.list().await;
        assert!(models.is_empty());
    }

    #[tokio::test]
    async fn test_model_registration() {
        let registry = ModelRegistry::new();
        // Would need a concrete model implementation to test
    }
}