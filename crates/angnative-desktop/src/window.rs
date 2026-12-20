/**
 * window.rs — AngNativeDesktop window wrapper.
 *
 * Combines winit window, wgpu renderer, and Rust host bridge into a single
 * desktop window that can render native AngNative view trees. Ops emitted by
 * the host are applied to a retained local view tree instead of discarded.
 */

use crate::{DesktopBridge, DesktopRenderer, LocalViewTree};
use angnative_host_core::command::CommandBatch;
use angnative_host_layout::LayoutResult;
use std::collections::HashMap;
use winit::dpi::PhysicalSize;
use winit::window::{Window, WindowBuilder};

/**
 * AngNativeDesktop — the main desktop window.
 *
 * Owns the winit window, wgpu renderer, Rust host bridge, and a retained
 * view tree. Processes command batches, runs layout, applies the resulting
 * ops to the view tree, and renders via wgpu.
 */
pub struct AngNativeDesktop {
    // Declaration order is drop order: the renderer (and its GPU surface)
    // must be dropped before the window the surface was created from.
    renderer: DesktopRenderer,
    window: Window,
    bridge: DesktopBridge,
    view_tree: LocalViewTree,
    /// Interaction state forwarded to the renderer for visual feedback.
    counter: i32,
    pressed: Option<u64>,
    scroll_y: f32,
    content_height: f32,
}

impl AngNativeDesktop {
    /// Create a new desktop window.
    pub async fn new(event_loop: &winit::event_loop::EventLoopWindowTarget<()>) -> Result<Self, String> {
        let builder = WindowBuilder::new().with_title("AngNative Desktop");
        // On iOS the window fills the screen; a requested size would be
        // applied literally and overflow the display.
        let builder = if cfg!(target_os = "ios") {
            builder
        } else {
            builder
                .with_inner_size(winit::dpi::LogicalSize::new(900.0, 820.0))
                .with_min_inner_size(winit::dpi::LogicalSize::new(320.0, 360.0))
                .with_resizable(true)
        };
        let window = builder
            .build(event_loop)
            .map_err(|e| format!("Failed to create window: {e}"))?;

        let renderer = DesktopRenderer::new(&window).await?;
        let bridge = DesktopBridge::new();

        Ok(Self {
            window,
            renderer,
            bridge,
            view_tree: LocalViewTree::new(),
            counter: 0,
            pressed: None,
            scroll_y: 0.0,
            content_height: 0.0,
        })
    }

    /// Get a reference to the winit window.
    pub fn window(&self) -> &Window {
        &self.window
    }

    /// Get a mutable reference to the winit window.
    pub fn window_mut(&mut self) -> &mut Window {
        &mut self.window
    }

    /// Handle window resize.
    pub fn resize(&mut self, new_size: PhysicalSize<u32>) {
        self.renderer.resize(new_size);
    }

    /// Request a redraw.
    pub fn request_redraw(&self) {
        self.window.request_redraw();
    }

    /// Process a command batch through the Rust host and apply the emitted
    /// ops to the retained local view tree.
    pub fn process_batch(&mut self, batch: &CommandBatch) -> Result<(), String> {
        let ops = self.bridge.process_batch(batch)?;
        self.view_tree.apply_ops(&ops);
        Ok(())
    }

    /// Run layout and remember the result for rendering.
    pub fn run_layout(
        &mut self,
        nodes: &HashMap<u64, angnative_host_layout::LayoutNodeInput>,
        root_id: u64,
        available_width: f32,
        available_height: f32,
    ) -> Result<LayoutResult, String> {
        self.bridge
            .run_layout(nodes, root_id, available_width, available_height)
    }

    /// Apply a computed layout as SetFrame ops to the retained view tree.
    pub fn apply_layout(&mut self, layout: &LayoutResult) -> Result<(), String> {
        let ops = self.bridge.apply_layout(layout)?;
        self.view_tree.apply_ops(&ops);
        Ok(())
    }

    /// Set interaction state used for button highlight + counter dots.
    pub fn set_visual_state(&mut self, counter: i32, pressed: Option<u64>) {
        self.counter = counter;
        self.pressed = pressed;
        self.renderer.set_state(counter, pressed);
    }

    /// Render the current frame.
    pub fn render(&mut self) -> Result<(), String> {
        let size = self.window.inner_size();
        if size.width == 0 || size.height == 0 {
            return Ok(());
        }
        let layout = self.bridge.last_layout();
        self.renderer.render(layout)
    }

    /// Inspect the retained local view tree (tests/diagnostics).
    pub fn view_tree(&self) -> &LocalViewTree {
        &self.view_tree
    }

    /// Get a reference to the bridge (for sending commands).
    pub fn bridge_mut(&mut self) -> &mut DesktopBridge {
        &mut self.bridge
    }

    /// Initialize the Angular runtime with QuickJS engine.
    pub fn init_runtime(&mut self) -> Result<(), String> {
        self.bridge.init_runtime()
    }

    /// Load and run an Angular app from bytecode file.
    pub fn load_angular_app(&mut self, bytecode_path: &std::path::Path) -> Result<(), String> {
        self.bridge.load_angular_app(bytecode_path)
    }

    pub(crate) fn update_viewport(&mut self) -> Result<(), String> {
        let size = self.window.inner_size().to_logical::<f32>(self.window.scale_factor());
        if size.width == 0.0 || size.height == 0.0 {
            return Ok(());
        }
        let runtime = self.bridge.runtime_bridge_mut().ok_or("Runtime not initialized")?;
        runtime.load_script(&format!(
            "__marketPulseSetViewport({}, {}, 1); 0;",
            (size.width - 32.0).max(288.0).floor(),
            (size.height - 32.0).max(1.0).floor(),
        )).map_err(|error| error.to_string())?;
        self.sync_runtime_ui(true)?;
        Ok(())
    }

    /// Apply pending Angular mutations and lay out the connected native tree.
    pub(crate) fn sync_runtime_ui(&mut self, force_layout: bool) -> Result<bool, String> {
        let ops = self.bridge.take_runtime_ops()?;
        if ops.is_empty() && !force_layout {
            return Ok(false);
        }
        self.view_tree.apply_ops(&ops);
        if self.view_tree.node(1).is_none_or(|root| root.children.is_empty()) {
            return Err("Angular bundle booted without attaching any native views to the root".into());
        }
        let nodes = self.view_tree.nodes().map(|node| {
            (node.id, angnative_host_layout::LayoutNodeInput {
                node_id: node.id,
                styles: node.props.styles.clone(),
                children: node.children.clone(),
            })
        }).collect::<HashMap<_, _>>();
        let size = self.window.inner_size().to_logical::<f32>(self.window.scale_factor());
        let layout = self.run_layout(&nodes, 1, (size.width - 32.0).max(288.0), size.height.max(1.0))?;
        self.content_height = self.view_tree.apply_runtime_layout(&layout) + 32.0;
        self.scroll(0.0);
        Ok(true)
    }

    pub(crate) fn render_runtime(&mut self) -> Result<(), String> {
        let size = self.window.inner_size();
        if size.width == 0 || size.height == 0 {
            return Ok(());
        }
        let offset = self.scroll_y - self.safe_area_top();
        self.renderer.render_tree(&self.view_tree, self.window.scale_factor() as f32, offset)
    }

    /// Logical distance from the top of the drawable to the safe area (the
    /// status bar / Dynamic Island on iOS; zero on desktop).
    fn safe_area_top(&self) -> f32 {
        if !cfg!(target_os = "ios") {
            return 0.0;
        }
        self.window.inner_position()
            .map(|position| position.y as f32 / self.window.scale_factor() as f32)
            .unwrap_or(0.0)
    }

    pub(crate) fn scroll(&mut self, delta: f32) {
        let height = self.window.inner_size().to_logical::<f32>(self.window.scale_factor()).height;
        self.scroll_y = (self.scroll_y - delta).clamp(0.0, (self.content_height - height).max(0.0));
        self.request_redraw();
    }

    /// Dispatch a press to the native button under the physical cursor.
    pub fn on_click(&mut self, x: f32, y: f32) {
        let scale = self.window.scale_factor() as f32;
        let (x, y) = (x / scale, y / scale + self.scroll_y - self.safe_area_top());
        let id = self.view_tree.nodes().filter(|node| {
            node.view_type == "Button" && node.width > 0.0 && node.height > 0.0
                && x >= node.x && x < node.x + node.width
                && y >= node.y && y < node.y + node.height
        }).last().map(|node| node.id);
        if let (Some(id), Some(runtime)) = (id, self.bridge.runtime_bridge_mut()) {
            if let Err(error) = runtime.dispatch_event(id, "press", "{}") {
                eprintln!("Market Pulse button failed: {error}");
            }
        }
    }

    /// Release button press.
    pub fn release_button(&mut self) {
        self.set_visual_state(self.counter, None);
    }
}
