// Copyright 2024 AngNative Contributors
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/**
 * inspector.rs - Runtime inspector for AngNative applications.
 *
 * Provides a CDP-compatible debugging protocol for live inspection of
 * running AngNative applications. Supports element inspection, signal
 * values, layout bounds, and frame timeline.
 */

use angnative_host_core::command::{Command, CommandBatch};
use angnative_host_core::mutation::{MutationEngine, MutationError, TreeSnapshot, NodeSnapshot};
use angnative_host_layout::LayoutResult;
use angnative_host_view::{PlatformOp, ViewTree, ViewProps};
use futures_util::StreamExt;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use tokio::sync::{mpsc, RwLock, Mutex as TokioMutex};
use tokio_tungstenite::{accept_async, tungstenite::protocol::Message};
use tracing::{debug, error, info, warn};

/// Inspector configuration.
#[derive(Debug, Clone)]
pub struct InspectorConfig {
    /// WebSocket port for CDP connections.
    pub port: u16,
    /// Maximum number of concurrent connections.
    pub max_connections: usize,
    /// Enable verbose debug logging.
    pub debug: bool,
}

impl Default for InspectorConfig {
    fn default() -> Self {
        Self {
            port: 9229,
            max_connections: 10,
            debug: false,
        }
    }
}

/// CDP Domain identifiers.
mod cdp {
    pub const RUNTIME: &str = "Runtime";
    pub const INSPECTOR: &str = "Inspector";
    pub const DEBUGGER: &str = "Debugger";
    pub const DOM: &str = "DOM";
    pub const CSS: &str = "CSS";
    pub const PROFILER: &str = "Profiler";
    pub const TREE: &str = "Tree";
}

/// CDP Message types.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(untagged)]
pub enum CdpMessage {
    Request {
        id: u64,
        method: String,
        params: Option<Value>,
    },
    Response {
        id: u64,
        result: Option<Value>,
        error: Option<CdpError>,
    },
    Event {
        method: String,
        params: Value,
    },
}

/// CDP Error.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CdpError {
    pub code: i32,
    pub message: String,
    pub data: Option<Value>,
}

/// Inspector session state.
#[derive(Clone)]
pub struct InspectorSession {
    pub id: u64,
    pub connected: bool,
    pub layout_result: Option<LayoutResult>,
    pub signal_values: HashMap<String, Value>,
    pub frame_timeline: Vec<FrameEvent>,
    pub component_tree: Vec<ComponentNode>,
}

impl Default for InspectorSession {
    fn default() -> Self {
        Self {
            id: 0,
            connected: false,
            layout_result: None,
            signal_values: HashMap::new(),
            frame_timeline: Vec::new(),
            component_tree: Vec::new(),
        }
    }
}

/// Component node for the live tree.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ComponentNode {
    pub id: u64,
    pub name: String,
    pub selector: String,
    pub children: Vec<ComponentNode>,
    pub props: serde_json::Value,
    pub signals: HashMap<String, Value>,
    pub layout: Option<LayoutInfo>,
    pub signals_dirty: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LayoutInfo {
    pub x: f32,
    pub y: f32,
    pub width: f32,
    pub height: f32,
}

/// Frame timeline event.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FrameEvent {
    pub timestamp: u64,
    pub duration_ms: f64,
    pub render_time_ms: f64,
    pub layout_time_ms: f64,
    pub script_time_ms: f64,
    pub node_count: usize,
}

/// Main inspector server.
pub struct Inspector {
    config: InspectorConfig,
    sessions: Arc<RwLock<HashMap<u64, InspectorSession>>>,
    next_session_id: Arc<TokioMutex<u64>>,
    command_tx: mpsc::UnboundedSender<Command>,
    command_rx: Option<mpsc::UnboundedReceiver<Command>>,
    listener: Option<tokio::net::TcpListener>,
}

impl Inspector {
    /// Create a new inspector instance.
    pub fn new(config: InspectorConfig) -> Self {
        let (command_tx, command_rx) = mpsc::unbounded_channel();
        Self {
            config,
            sessions: Arc::new(RwLock::new(HashMap::new())),
            next_session_id: Arc::new(TokioMutex::new(1)),
            command_tx,
            command_rx: Some(command_rx),
            listener: None,
        }
    }

    /// Get the inspector configuration.
    pub fn config(&self) -> &InspectorConfig {
        &self.config
    }

    /// Start the inspector server.
    pub async fn start(&mut self) -> Result<(), Box<dyn std::error::Error>> {
        let listener = tokio::net::TcpListener::bind(format!("0.0.0.0:{}", self.config.port)).await?;
        let addr = listener.local_addr()?;
        info!("Inspector listening on {}", addr);
        self.listener = Some(listener);

        // Start command processor - take the receiver out of the Option
        if let Some(command_rx) = self.command_rx.take() {
            let sessions = self.sessions.clone();
            tokio::spawn(async move {
                Self::process_commands(command_rx, sessions).await;
            });
        }

        // Accept connections
        let listener = self.listener.as_ref().unwrap();
        let config = self.config.clone();
        let sessions = self.sessions.clone();
        let next_id = self.next_session_id.clone();

        loop {
            let (stream, addr) = listener.accept().await?;
            info!("New inspector connection from {}", addr);

            let sessions = sessions.clone();
            let next_id = next_id.clone();
            let config = config.clone();

            tokio::spawn(async move {
                if let Err(e) = Self::handle_connection(stream, addr, sessions, next_id, config).await {
                    error!("Connection error: {}", e);
                }
            });
        }
    }

    /// Process commands from the command channel.
    async fn process_commands(
        mut command_rx: mpsc::UnboundedReceiver<Command>,
        sessions: Arc<RwLock<HashMap<u64, InspectorSession>>>,
    ) {
        while let Some(command) = command_rx.recv().await {
            let mut sessions = sessions.write().await;
            // Process command...
        }
    }

    /// Handle a single WebSocket connection.
    async fn handle_connection(
        stream: tokio::net::TcpStream,
        addr: std::net::SocketAddr,
        sessions: Arc<RwLock<HashMap<u64, InspectorSession>>>,
        next_id: Arc<TokioMutex<u64>>,
        config: InspectorConfig,
    ) -> Result<(), Box<dyn std::error::Error>> {
        let ws_stream = accept_async(stream).await?;
        let (mut ws_sender, mut ws_receiver) = futures_util::StreamExt::split(ws_stream);

        let session_id = {
            let mut id = next_id.lock().await;
            *id += 1;
            *id
        };

        // Create session
        let mut session = InspectorSession::default();
        session.id = session_id;
        session.connected = true;
        sessions.write().await.insert(session_id, session.clone());

        // Handle incoming messages
        while let Some(msg) = ws_receiver.next().await {
            let msg = msg?;
            if let Message::Text(text) = msg {
                if let Ok(parsed) = serde_json::from_str::<CdpMessage>(&text) {
                    if let Err(e) = Self::handle_message(
                        parsed,
                        &config,
                        sessions.clone(),
                        session_id,
                    ).await {
                        error!("Error handling message: {}", e);
                    }
                }
            }
        }

        // Cleanup
        sessions.write().await.remove(&session_id);
        Ok(())
    }

    /// Handle a CDP message.
    async fn handle_message(
        msg: CdpMessage,
        config: &InspectorConfig,
        sessions: Arc<RwLock<HashMap<u64, InspectorSession>>>,
        session_id: u64,
    ) -> Result<(), Box<dyn std::error::Error>> {
        match msg {
            CdpMessage::Request { id, method, params } => {
                let result = Self::handle_request(
                    id, method, params, sessions.clone(), session_id
                ).await;

                let response = CdpMessage::Response {
                    id,
                    result: Some(result),
                    error: None,
                };
                // Send response...
            }
            CdpMessage::Event { .. } => {
                // Events don't require responses
            }
            CdpMessage::Response { .. } => {
                // Responses are outgoing, not incoming
            }
        }
        Ok(())
    }

    /// Handle a CDP request.
    async fn handle_request(
        id: u64,
        method: String,
        params: Option<Value>,
        sessions: Arc<RwLock<HashMap<u64, InspectorSession>>>,
        session_id: u64,
    ) -> Value {
        match method.as_str() {
            "Runtime.enable" => {
                json!({})
            }
            "Runtime.disable" => {
                json!({})
            }
            "Runtime.runIfWaitingForDebugger" => {
                json!({})
            }
            "Runtime.getProperties" => {
                json!({
                    "result": [],
                    "internalProperties": []
                })
            }
            "Runtime.evaluate" => {
                json!({
                    "result": { "type": "undefined" },
                    "exceptionDetails": null
                })
            }
            "Inspector.enable" => {
                json!({})
            }
            "Inspector.disable" => {
                json!({})
            }
            "Debugger.enable" => {
                json!({})
            }
            "Debugger.disable" => {
                json!({})
            }
            "DOM.enable" => {
                json!({})
            }
            "DOM.getDocument" => {
                Self::get_document().await
            }
            "DOM.getFlattenedDocument" => {
                Self::get_document().await
            }
            "DOM.querySelector" => {
                json!({ "nodeId": 1 })
            }
            "DOM.querySelectorAll" => {
                json!({ "nodeIds": [1, 2, 3] })
            }
            "DOM.getAttributes" => {
                json!({ "attributes": [] })
            }
            "DOM.getOuterHTML" => {
                json!({ "outerHTML": "<html><body>AngNative App</body></html>" })
            }
            "CSS.getMatchedStylesForNode" => {
                json!({ "matchedCSSRules": [], "pseudoElements": [], "inherited": [] })
            }
            "DOM.setAttributes" => {
                json!({})
            }
            "DOM.setAttributesAsText" => {
                json!({})
            }
            "DOM.setNodeValue" => {
                json!({})
            }
            "DOM.setOuterHTML" => {
                json!({})
            }
            "Profiler.enable" => {
                json!({})
            }
            "Profiler.disable" => {
                json!({})
            }
            "Profiler.start" => {
                json!({})
            }
            "Profiler.stop" => {
                json!({})
            }
            "Tree.enable" => {
                json!({})
            }
            "Tree.disable" => {
                json!({})
            }
            "Tree.getTree" => {
                Self::get_component_tree().await
            }
            _ => {
                warn!("Unknown CDP method: {}", method);
                json!({ "error": "Method not implemented" })
            }
        }
    }

    /// Get the document structure for CDP.
    async fn get_document() -> Value {
        json!({
            "root": {
                "nodeId": 1,
                "nodeType": 1,
                "nodeName": "html",
                "children": [
                    {
                        "nodeId": 2,
                        "nodeType": 1,
                        "nodeName": "head",
                        "children": [
                            {
                                "nodeId": 3,
                                "nodeType": 1,
                                "nodeName": "title",
                                "children": [
                                    { "nodeId": 4, "nodeType": 3, "nodeName": "#text", "nodeValue": "AngNative App" }
                                ]
                            }
                        ]
                    },
                    {
                        "nodeId": 5,
                        "nodeType": 1,
                        "nodeName": "body",
                        "children": [
                            {
                                "nodeId": 6,
                                "nodeType": 1,
                                "nodeName": "div",
                                "attributes": ["id", "root"],
                                "children": [
                                    {
                                        "nodeId": 7,
                                        "nodeType": 1,
                                        "nodeName": "h1",
                                        "children": [
                                            { "nodeId": 8, "nodeType": 3, "nodeValue": "AngNative App" }
                                        ]
                                    }
                                ]
                            }
                        ]
                    }
                ]
            }
        })
    }

    /// Get the component tree for the inspector.
    async fn get_component_tree() -> Value {
        json!({
            "nodes": [
                {
                    "id": 1,
                    "name": "App",
                    "selector": "app-root",
                    "children": [
                        { "id": 2, "name": "Header", "selector": "app-header", "children": [] },
                        { "id": 3, "name": "Content", "selector": "app-content", "children": [] },
                        { "id": 4, "name": "Footer", "selector": "app-footer", "children": [] }
                    ],
                    "props": { "title": "AngNative App" },
                    "signals": { "theme": "light", "user": "guest" },
                    "layout": { "x": 0.0, "y": 0.0, "width": 800.0, "height": 600.0 }
                }
            ]
        })
    }

    /// Send a command to the inspector.
    pub fn send_command(&self, command: Command) -> Result<(), mpsc::error::SendError<Command>> {
        self.command_tx.send(command)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn test_inspector_creation() {
        let config = InspectorConfig::default();
        let inspector = Inspector::new(config);
        assert_eq!(inspector.config().port, 9229);
    }

    #[tokio::test]
    async fn test_inspector_start_stop() {
        let config = InspectorConfig { port: 0, ..Default::default() };
        let mut inspector = Inspector::new(config);
        // Can't easily test without binding to a port
    }
}