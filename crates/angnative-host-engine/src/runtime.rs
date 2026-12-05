/**
 * runtime.rs — AngNative JS runtime API exposed to scripts.
 *
 * Exposes the native view operations (createElement, setStyle, appendChild,
 * etc.) to JavaScript/TypeScript code running in the engine. JS calls these
 * functions, which translate to command-protocol mutations sent to the host
 * (host-core MutationEngine + host-view OpEmitter).
 *
 * This is the bridge between the embedded JS engine and the Rust host tree.
 */
use serde_json::Value;
use std::collections::HashMap;
use std::sync::{Arc, Mutex};

use crate::engine::{EngineError, JsEngine, JsValue};
use crate::quickjs_shims::install_dom_shims;

/// Configuration for the AngNative JS runtime.
#[derive(Debug, Clone)]
pub struct RuntimeConfig {
    /// Whether to enable debug mode (stack traces, etc.)
    pub debug: bool,
    /// Whether to install the DOM compatibility shim (default: true)
    pub install_dom_shim: bool,
}

impl Default for RuntimeConfig {
    fn default() -> Self {
        Self {
            debug: false,
            install_dom_shim: true,
        }
    }
}

impl RuntimeConfig {
    pub fn with_dom_shim(mut self, install: bool) -> Self {
        self.install_dom_shim = install;
        self
    }
}

/// The AngNative JS runtime. Wraps a `JsEngine` and exposes native view
/// operations to JS code.
pub struct AngNativeRuntime<E: JsEngine> {
    engine: E,
    adapter: MutationEngineAdapter,
    config: RuntimeConfig,
    /// (node_id, event_name) → registered listener ids. Listeners are invoked
    /// by calling the JS global `na_onEvent(listenerId, payloadJson)`.
    event_listeners: Arc<Mutex<HashMap<(u64, String), Vec<u64>>>>,
}

impl<E: JsEngine> AngNativeRuntime<E> {
    /// Create a new runtime with the given engine and config.
    pub fn new(engine: E, config: RuntimeConfig) -> Self {
        Self {
            engine,
            adapter: MutationEngineAdapter::new(),
            config,
            event_listeners: Arc::new(Mutex::new(HashMap::new())),
        }
    }

    /// Create a new runtime with default config (DOM shim enabled).
    pub fn new_default(engine: E) -> Self {
        Self::new(engine, RuntimeConfig::default())
    }

    /// Install the DOM compatibility shim into the JS engine's global scope.
    ///
    /// This provides minimal `document`, `window`, `Element`, `Node`, `HTMLElement`,
    /// `Event`, `EventTarget`, and other DOM APIs so Angular's DOM-dependent
    /// code paths don't crash in the embedded QuickJS runtime.
    ///
    /// Uses the flat ID-based DOM shim from quickjs_shims to avoid rquickjs
    /// cyclic GC stack overflow issues.
    pub fn install_dom_shim(&mut self) -> Result<(), EngineError> {
        install_dom_shims(&mut self.engine)
    }

    /// Install the AngNative runtime API into the JS engine's global scope.
    ///
    /// After calling this, JS code can use:
    ///   `na.createElement(tag)` → creates a native node, returns node id
    ///   `na.appendChild(parentId, childId)` → appends child
    ///   `na.setStyle(nodeId, key, value)` → sets a style
    ///   `na.setProperty(nodeId, key, value)` → sets a property
    ///   `na.setTextContent(nodeId, text)` → sets text
    ///   `na.flush()` → flushes pending mutations
    pub fn install_api(&mut self) -> Result<(), EngineError> {
        let create_adapter = self.adapter.clone();
        let append_adapter = self.adapter.clone();
        let style_adapter = self.adapter.clone();
        let property_adapter = self.adapter.clone();
        let text_adapter = self.adapter.clone();
        let flush_adapter = self.adapter.clone();

        // createElement(tag) → nodeId
        self.engine
            .register_function("na_createElement", move |args| {
                if args.len() != 1 {
                    return Err(EngineError::CallError(
                        "na.createElement expects 1 arg".to_string(),
                    ));
                }
                match &args[0] {
                    JsValue::String(tag) => {
                        let mut lock = create_adapter.lock();
                        let node_id = lock.create_element(tag)?;
                        Ok(JsValue::Number(node_id as f64))
                    }
                    _ => Err(EngineError::CallError(
                        "na.createElement expects a string tag".to_string(),
                    )),
                }
            });

        // appendChild(parentId, childId)
        self.engine
            .register_function("na_appendChild", move |args| {
                if args.len() != 2 {
                    return Err(EngineError::CallError(
                        "na.appendChild expects 2 args".to_string(),
                    ));
                }
                match (&args[0], &args[1]) {
                    (JsValue::Number(p), JsValue::Number(c)) => {
                        let mut lock = append_adapter.lock();
                        lock.append_child(*p as u64, *c as u64)?;
                        Ok(JsValue::Null)
                    }
                    _ => Err(EngineError::CallError(
                        "na.appendChild expects two numbers".to_string(),
                    )),
                }
            });

        // setStyle(nodeId, key, value)
        self.engine.register_function("na_setStyle", move |args| {
            if args.len() != 3 {
                return Err(EngineError::CallError(
                    "na.setStyle expects 3 args".to_string(),
                ));
            }
            match (&args[0], &args[1], &args[2]) {
                (JsValue::Number(id), JsValue::String(key), JsValue::String(value)) => {
                    let mut lock = style_adapter.lock();
                    lock.set_style(*id as u64, key, value)?;
                    Ok(JsValue::Null)
                }
                _ => Err(EngineError::CallError(
                    "na.setStyle expects (number, string, string)".to_string(),
                )),
            }
        });

        // setProperty(nodeId, key, value)
        self.engine
            .register_function("na_setProperty", move |args| {
                if args.len() != 3 {
                    return Err(EngineError::CallError(
                        "na.setProperty expects 3 args".to_string(),
                    ));
                }
                match (&args[0], &args[1], &args[2]) {
                    (JsValue::Number(id), JsValue::String(key), value) => {
                        let mut lock = property_adapter.lock();
                        lock.set_property(*id as u64, key, serde_json::Value::from(value.clone()))?;
                        Ok(JsValue::Null)
                    }
                    _ => Err(EngineError::CallError(
                        "na.setProperty expects (number, string, value)".to_string(),
                    )),
                }
            });

        // setTextContent(nodeId, text)
        self.engine
            .register_function("na_setTextContent", move |args| {
                if args.len() != 2 {
                    return Err(EngineError::CallError(
                        "na.setTextContent expects 2 args".to_string(),
                    ));
                }
                match (&args[0], &args[1]) {
                    (JsValue::Number(id), JsValue::String(text)) => {
                        let mut lock = text_adapter.lock();
                        lock.set_text_content(*id as u64, text)?;
                        Ok(JsValue::Null)
                    }
                    _ => Err(EngineError::CallError(
                        "na.setTextContent expects (number, string)".to_string(),
                    )),
                }
            });

        // Event bridge: JS registers listener ids for (node, event); the host
        // dispatches native events through `AngNativeRuntime::dispatch_event`.
        let add_listeners = self.event_listeners.clone();
        self.engine
            .register_function("na_addEventListener", move |args| {
                if args.len() != 3 {
                    return Err(EngineError::CallError(
                        "na.addEventListener expects (number, string, number)".to_string(),
                    ));
                }
                match (&args[0], &args[1], &args[2]) {
                    (JsValue::Number(node), JsValue::String(event), JsValue::Number(listener)) => {
                        add_listeners
                            .lock()
                            .unwrap()
                            .entry((*node as u64, event.clone()))
                            .or_default()
                            .push(*listener as u64);
                        Ok(JsValue::Null)
                    }
                    _ => Err(EngineError::CallError(
                        "na.addEventListener expects (number, string, number)".to_string(),
                    )),
                }
            });

        let remove_listeners = self.event_listeners.clone();
        self.engine
            .register_function("na_removeEventListener", move |args| {
                if args.len() != 3 {
                    return Err(EngineError::CallError(
                        "na.removeEventListener expects (number, string, number)".to_string(),
                    ));
                }
                match (&args[0], &args[1], &args[2]) {
                    (JsValue::Number(node), JsValue::String(event), JsValue::Number(listener)) => {
                        let key = (*node as u64, event.clone());
                        let mut map = remove_listeners.lock().unwrap();
                        let removed = if let Some(ids) = map.get_mut(&key) {
                            if let Some(pos) = ids.iter().position(|id| *id == *listener as u64) {
                                ids.remove(pos);
                                true
                            } else {
                                false
                            }
                        } else {
                            false
                        };
                        if removed {
                            map.retain(|_, ids| !ids.is_empty());
                        }
                        Ok(JsValue::Boolean(removed))
                    }
                    _ => Err(EngineError::CallError(
                        "na.removeEventListener expects (number, string, number)".to_string(),
                    )),
                }
            });

        // flush() → flush pending mutations
        self.engine.register_function("na_flush", move |_args| {
            let mut lock = flush_adapter.lock();
            lock.flush()?;
            Ok(JsValue::Null)
        });

        // Create a convenience `na` namespace object. register_function() above
        // exposed each na_* function directly as a JS global, so call them by name.
        let na_js = r#"
            var na = {
                createElement: function(tag) { return na_createElement(tag); },
                appendChild: function(parentId, childId) { return na_appendChild(parentId, childId); },
                setStyle: function(nodeId, key, value) { return na_setStyle(nodeId, key, value); },
                setProperty: function(nodeId, key, value) { return na_setProperty(nodeId, key, value); },
                setTextContent: function(nodeId, text) { return na_setTextContent(nodeId, text); },
                addEventListener: function(nodeId, event, listenerId) { return na_addEventListener(nodeId, event, listenerId); },
                removeEventListener: function(nodeId, event, listenerId) { return na_removeEventListener(nodeId, event, listenerId); },
                flush: function() { return na_flush(); }
            };
        "#;
        self.engine.eval(na_js)?;

        Ok(())
    }

    /// Install the full AngNative runtime: DOM shim (if enabled) + native API.
    ///
    /// This is the recommended way to initialize the runtime for Angular apps.
    /// The DOM shim must be installed before the native API so that Angular's
    /// bootstrap code can access `document`, `window`, etc.
    pub fn install_full(&mut self) -> Result<(), EngineError> {
        if self.config.install_dom_shim {
            self.install_dom_shim()?;
        }
        self.install_api()?;
        Ok(())
    }

    /// Dispatch a native event to registered JS listeners by invoking the
    /// global `na_onEvent(listenerId, payloadJson)` for each match.
    /// Returns the number of listeners invoked.
    pub fn dispatch_event(
        &mut self,
        node_id: u64,
        event_name: &str,
        payload_json: &str,
    ) -> Result<u32, EngineError> {
        let ids = self
            .event_listeners
            .lock()
            .unwrap()
            .get(&(node_id, event_name.to_string()))
            .cloned()
            .unwrap_or_default();
        let mut invoked = 0;
        for id in ids {
            self.engine.call_function(
                "na_onEvent",
                &[
                    JsValue::Number(id as f64),
                    JsValue::String(payload_json.to_string()),
                ],
            )?;
            invoked += 1;
        }
        // Zoneless Angular change detection runs in microtasks; drain them
        // after the event callback so the DOM/native tree is up to date.
        self.engine.drain_microtasks()?;
        Ok(invoked)
    }

    /// Evaluate a JS source string with the AngNative API available.
    pub fn eval(&mut self, source: &str) -> Result<JsValue, EngineError> {
        self.engine.eval(source)
    }

    /// Load an arbitrary script (e.g. a self-contained AOT bundle) and drain
    /// any microtasks it schedules. The source is evaluated as-is — never
    /// interpolated into a generated string literal.
    pub fn load_script(&mut self, source: &str) -> Result<JsValue, EngineError> {
        let result = self.engine.eval(source)?;
        self.engine.drain_microtasks()?;
        Ok(result)
    }

    /// Load a versioned bytecode artifact with the AngNative API available.
    ///
    /// Mirrors `load_script`: the engine drains its queues before returning.
    /// Engines without bytecode support report `EngineError::Unsupported`.
    pub fn load_bytecode(&mut self, bytes: &[u8]) -> Result<JsValue, EngineError> {
        let result = self.engine.load_bytecode(bytes)?;
        self.engine.drain_microtasks()?;
        Ok(result)
    }

    /// Drain pending microtasks explicitly (useful after manual `eval` calls).
    pub fn drain_microtasks(&mut self) -> Result<u32, EngineError> {
        self.engine.drain_microtasks()
    }

    /// Get the underlying engine (for advanced use).
    pub fn engine(&mut self) -> &mut E {
        &mut self.engine
    }

    /// Get a reference to the adapter (for inspecting the tree).
    pub fn adapter(&self) -> &MutationEngineAdapter {
        &self.adapter
    }

    /// Return the runtime options supplied at construction.
    pub fn config(&self) -> &RuntimeConfig {
        &self.config
    }
}

/// Thread-safe adapter bridging JS calls to the Rust host tree.
///
/// Wraps a MutationEngine and provides the methods called by registered JS
/// functions. Uses interior mutability so closures can capture it.
#[derive(Clone, Default)]
pub struct MutationEngineAdapter {
    inner: std::sync::Arc<std::sync::Mutex<MutationEngineAdapterInner>>,
}

#[derive(Default)]
struct MutationEngineAdapterInner {
    engine: angnative_host_core::mutation::MutationEngine,
    frame_id: u64,
}

impl MutationEngineAdapter {
    pub fn new() -> Self {
        Self::default()
    }

    fn lock(&self) -> std::sync::MutexGuard<'_, MutationEngineAdapterInner> {
        self.inner.lock().unwrap()
    }
}

impl MutationEngineAdapterInner {
    pub fn create_element(&mut self, tag: &str) -> Result<u64, EngineError> {
        let node_type = match tag {
            "na-view" | "view" | "div" => "View",
            "na-text" | "text" | "span" | "p" => "Text",
            "na-button" | "button" => "Button",
            "na-image" | "image" | "img" => "Image",
            "na-scroll-view" | "scroll" | "scrollview" => "ScrollView",
            "na-text-input" | "text-input" | "input" => "TextInput",
            _ => "Custom",
        };

        // Allocate an id via the engine's public API
        let id = self.engine.allocate_id();
        self.engine
            .run_command(angnative_host_core::command::Command::CreateNode {
                id,
                node_type: node_type.to_string(),
            })?;
        Ok(id)
    }

    pub fn append_child(&mut self, parent_id: u64, child_id: u64) -> Result<(), EngineError> {
        // Compute the append position from the parent's current child count.
        let index = self
            .engine
            .get_node(parent_id)
            .map(|n| n.children.len())
            .unwrap_or(0);
        self.engine
            .run_command(angnative_host_core::command::Command::InsertChild {
                parent_id,
                child_id,
                index,
            })?;
        Ok(())
    }

    pub fn set_style(&mut self, node_id: u64, key: &str, value: &str) -> Result<(), EngineError> {
        self.engine
            .run_command(angnative_host_core::command::Command::SetStyle {
                id: node_id,
                key: key.to_string(),
                value: value.to_string(),
            })?;
        Ok(())
    }

    pub fn set_property(
        &mut self,
        node_id: u64,
        key: &str,
        value: Value,
    ) -> Result<(), EngineError> {
        self.engine
            .run_command(angnative_host_core::command::Command::SetProperty {
                id: node_id,
                key: key.to_string(),
                value,
            })?;
        Ok(())
    }

    pub fn set_text_content(&mut self, node_id: u64, text: &str) -> Result<(), EngineError> {
        self.engine
            .run_command(angnative_host_core::command::Command::SetTextContent {
                id: node_id,
                text: text.to_string(),
            })?;
        Ok(())
    }

    pub fn flush(&mut self) -> Result<(), EngineError> {
        self.frame_id += 1;
        // In a real implementation, this would flush the OpEmitter ops to
        // the platform shell via ViewFactory. For now, it's a no-op beyond
        // incrementing the frame id (mutations are applied immediately).
        Ok(())
    }
}
