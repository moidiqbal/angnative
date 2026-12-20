/**
 * renderer.rs — wgpu GPU renderer for AngNative desktop.
 *
 * Renders the native view tree computed by the Rust host using GPU-accelerated
 * drawing. Each na-* element becomes an instance with its own layout rectangle
 * and color, so distinct nodes render at distinct positions with distinct
 * colors (all in a single draw call).
 *
 * No WebView, no Electron — pure GPU-accelerated native desktop rendering.
 */

use raw_window_handle::{HasDisplayHandle, HasWindowHandle};
use ab_glyph::{point, Font, FontVec, ScaleFont};
use crate::{LocalViewNode, LocalViewTree};
use wgpu::util::DeviceExt;
use winit::window::Window;

use angnative_host_layout::LayoutResult;

/**
 * RectUniform — per-instance data for one view node, consumed as a vertex
 * buffer with `Instance` step mode. `rect` is in NDC (x, y, w, h), and `color`
 * is RGBA.
 */
#[repr(C)]
#[derive(Copy, Clone, Debug, PartialEq)]
struct RectUniform {
    rect: [f32; 4],
    color: [f32; 4],
}

unsafe impl bytemuck::Pod for RectUniform {}
unsafe impl bytemuck::Zeroable for RectUniform {}

const SHADER_SRC: &str = r#"
struct VertexOutput {
    @builtin(position) position: vec4<f32>,
    @location(0) color: vec4<f32>,
};

@vertex
fn vs_main(
    @builtin(vertex_index) vertex_index: u32,
    @location(0) rect: vec4<f32>,
    @location(1) color: vec4<f32>,
) -> VertexOutput {
    // Derive the corner from the vertex index arithmetically. Indexing a
    // const array with a dynamically-provided vertex_index is rejected by
    // naga/wgpu ("expression may only be indexed by a constant").
    let x = f32(vertex_index & 1u) * 2.0 - 1.0;
    let y = f32((vertex_index >> 1u) & 1u) * 2.0 - 1.0;
    let pos = vec2<f32>(x, y) * rect.zw + rect.xy;

    var output: VertexOutput;
    output.position = vec4<f32>(pos, 0.0, 1.0);
    output.color = color;
    return output;
}

@fragment
fn fs_main(input: VertexOutput) -> @location(0) vec4<f32> {
    return input.color;
}
"#;

/// Number of rectangles the instance buffer holds initially. The buffer is
/// grown automatically when a frame contains more nodes than this.
const INITIAL_INSTANCE_CAPACITY: usize = 256;

/**
 * DesktopRenderer — wgpu-based renderer for the desktop shell.
 *
 * Draws colored rectangles for each native view node, sized and positioned
 * according to the Taffy layout computed by the Rust host.
 */
pub struct DesktopRenderer {
    surface: wgpu::Surface<'static>,
    device: wgpu::Device,
    queue: wgpu::Queue,
    config: wgpu::SurfaceConfiguration,
    size: winit::dpi::PhysicalSize<u32>,
    pipeline: wgpu::RenderPipeline,
    index_buffer: wgpu::Buffer,
    instance_buffer: wgpu::Buffer,
    instance_capacity: usize,
    /// Demo interaction state: currently pressed button and counter value.
    pressed: Option<u64>,
    counter: i32,
    fonts: Option<(FontVec, Option<FontVec>)>,
}

impl DesktopRenderer {
    /// Create a new renderer for the given window.
    pub async fn new(window: &Window) -> Result<Self, String> {
        // On iOS winit reports the safe area as the inner size, but the
        // drawable covers the whole screen.
        let size = if cfg!(target_os = "ios") { window.outer_size() } else { window.inner_size() };

        let instance = wgpu::Instance::new(wgpu::InstanceDescriptor {
            backends: wgpu::Backends::PRIMARY,
            ..Default::default()
        });

        // Create the surface from the window's raw handles so it is 'static
        // rather than borrowing the window for its lifetime. SAFETY: the raw
        // handles stay valid while the winit window is alive; the owning
        // AngNativeDesktop drops its renderer before the window.
        let raw_window_handle = window
            .window_handle()
            .map_err(|e| format!("Failed to get raw window handle: {e}"))?
            .as_raw();
        let raw_display_handle = window
            .display_handle()
            .map_err(|e| format!("Failed to get raw display handle: {e}"))?
            .as_raw();
        let surface = unsafe {
            instance.create_surface_unsafe(wgpu::SurfaceTargetUnsafe::RawHandle {
                raw_display_handle,
                raw_window_handle,
            })
        }
        .map_err(|e| e.to_string())?;

        let adapter = instance
            .request_adapter(&wgpu::RequestAdapterOptions {
                power_preference: wgpu::PowerPreference::HighPerformance,
                compatible_surface: Some(&surface),
                force_fallback_adapter: false,
            })
            .await
            .ok_or_else(|| "Failed to request a wgpu adapter for this surface".to_string())?;

        let (device, queue) = adapter
            .request_device(
                &wgpu::DeviceDescriptor {
                    required_features: wgpu::Features::empty(),
                    required_limits: wgpu::Limits::default(),
                    label: Some("angnative-device"),
                },
                None,
            )
            .await
            .map_err(|e| format!("Failed to create device: {e}"))?;

        let surface_caps = surface.get_capabilities(&adapter);
        let surface_format = surface_caps
            .formats
            .iter()
            .copied()
            .find(|f| f.is_srgb())
            .unwrap_or(surface_caps.formats[0]);

        let config = wgpu::SurfaceConfiguration {
            usage: wgpu::TextureUsages::RENDER_ATTACHMENT,
            format: surface_format,
            width: size.width,
            height: size.height,
            present_mode: surface_caps.present_modes[0],
            alpha_mode: surface_caps.alpha_modes[0],
            view_formats: vec![],
            desired_maximum_frame_latency: 2,
        };
        surface.configure(&device, &config);

        let shader = device.create_shader_module(wgpu::ShaderModuleDescriptor {
            label: Some("angnative-shader"),
            source: wgpu::ShaderSource::Wgsl(SHADER_SRC.into()),
        });

        // Rectangles are instanced via a vertex buffer, so no bind groups are
        // needed — each instance carries its own rectangle and color.
        let pipeline_layout = device.create_pipeline_layout(&wgpu::PipelineLayoutDescriptor {
            label: Some("angnative-pipeline-layout"),
            bind_group_layouts: &[],
            push_constant_ranges: &[],
        });

        let pipeline = device.create_render_pipeline(&wgpu::RenderPipelineDescriptor {
            label: Some("angnative-render-pipeline"),
            layout: Some(&pipeline_layout),
            vertex: wgpu::VertexState {
                module: &shader,
                entry_point: "vs_main",
                compilation_options: Default::default(),
                buffers: &[wgpu::VertexBufferLayout {
                    array_stride: std::mem::size_of::<RectUniform>() as u64,
                    step_mode: wgpu::VertexStepMode::Instance,
                    attributes: &[
                        wgpu::VertexAttribute {
                            offset: 0,
                            shader_location: 0,
                            format: wgpu::VertexFormat::Float32x4,
                        },
                        wgpu::VertexAttribute {
                            offset: 16,
                            shader_location: 1,
                            format: wgpu::VertexFormat::Float32x4,
                        },
                    ],
                }],
            },
            fragment: Some(wgpu::FragmentState {
                module: &shader,
                entry_point: "fs_main",
                compilation_options: Default::default(),
                targets: &[Some(wgpu::ColorTargetState {
                    format: surface_format,
                    blend: Some(wgpu::BlendState::ALPHA_BLENDING),
                    write_mask: wgpu::ColorWrites::ALL,
                })],
            }),
            primitive: wgpu::PrimitiveState::default(),
            depth_stencil: None,
            multisample: wgpu::MultisampleState::default(),
            multiview: None,
        });

        let index_buffer = device.create_buffer_init(&wgpu::util::BufferInitDescriptor {
            label: Some("index-buffer"),
            // Vertex bits encode the column and row. Both triangles share
            // the diagonal between the lower-right and upper-left corners.
            contents: bytemuck::cast_slice(&[0u16, 1, 2, 2, 1, 3]),
            usage: wgpu::BufferUsages::INDEX,
        });

        let instance_buffer = Self::create_instance_buffer(&device, INITIAL_INSTANCE_CAPACITY);

        Ok(Self {
            surface,
            device,
            queue,
            config,
            size,
            pipeline,
            index_buffer,
            instance_buffer,
            instance_capacity: INITIAL_INSTANCE_CAPACITY,
            pressed: None,
            counter: 0,
            fonts: None,
        })
    }

    fn create_instance_buffer(device: &wgpu::Device, capacity: usize) -> wgpu::Buffer {
        device.create_buffer(&wgpu::BufferDescriptor {
            label: Some("rect-instance-buffer"),
            size: (capacity * std::mem::size_of::<RectUniform>()) as u64,
            usage: wgpu::BufferUsages::VERTEX | wgpu::BufferUsages::COPY_DST,
            mapped_at_creation: false,
        })
    }

    pub fn resize(&mut self, new_size: winit::dpi::PhysicalSize<u32>) {
        if new_size.width > 0 && new_size.height > 0 {
            self.size = new_size;
            self.config.width = new_size.width;
            self.config.height = new_size.height;
            self.surface.configure(&self.device, &self.config);
        }
    }

    /// Update the lightweight interaction state used for visual feedback.
    pub fn set_state(&mut self, counter: i32, pressed: Option<u64>) {
        self.counter = counter;
        self.pressed = pressed;
    }

    pub fn render(&mut self, layout: Option<&LayoutResult>) -> Result<(), String> {
        // Build one RectUniform per node — each instance gets its own rect and
        // color, so nodes no longer share a single uniform that is overwritten
        // inside the render pass.
        let instances: Vec<RectUniform> = match layout {
            Some(layout) => layout
                .nodes
                .iter()
                .map(|rect| RectUniform {
                    rect: rect_to_ndc(
                        rect.x,
                        rect.y,
                        rect.width,
                        rect.height,
                        self.size.width,
                        self.size.height,
                    ),
                    color: if self.pressed == Some(rect.node_id) {
                        [0.95, 0.75, 0.2, 1.0] // pressed button highlight
                    } else {
                        color_for_node(rect.node_id)
                    },
                })
                .collect(),
            None => vec![RectUniform {
                rect: [-0.5, -0.5, 1.0, 1.0],
                color: [0.3, 0.3, 0.35, 1.0],
            }],
        };

        // Counter readout: one green dot per click (up to 10), drawn in a row
        // at the bottom of the window. Text rendering is not wired up yet.
        let mut instances = instances;
        for i in 0..self.counter.clamp(0, 10) {
            instances.push(RectUniform {
                rect: [-0.92 + i as f32 * 0.11, -0.88, 0.07, 0.07],
                color: [0.1, 0.85, 0.45, 1.0],
            });
        }

        self.present(&instances, wgpu::Color { r: 0.1, g: 0.1, b: 0.1, a: 1.0 })
    }

    /// Draw the actual Android/desktop shared Angular view styles and content.
    pub(crate) fn render_tree(
        &mut self, tree: &LocalViewTree, scale: f32, scroll_y: f32,
    ) -> Result<(), String> {
        if self.fonts.is_none() {
            self.fonts = Some(load_fonts()?);
        }
        let (regular, bold) = self.fonts.as_ref().expect("fonts loaded");
        let mut instances = Vec::new();
        let mut stack = vec![1];
        while let Some(id) = stack.pop() {
            let Some(node) = tree.node(id) else { continue };
            stack.extend(node.children.iter().rev().copied());
            let mut scene = Scene {
                instances: &mut instances, scale, scroll_y,
                width: self.size.width, height: self.size.height,
            };
            if node.width <= 0.0 || node.height <= 0.0
                || node.y + node.height <= scroll_y
                || node.y - scroll_y >= self.size.height as f32 / scale
            {
                continue;
            }
            let bounds = [node.x, node.y, node.width, node.height];
            if let Some(color) = style_color(node, "backgroundColor") {
                scene.background(bounds, style_px(node, "borderRadius", 0.0), color);
            }
            if node.view_type == "Custom:na-candlestick" {
                scene.candles(node, regular);
            }
            if let Some(text) = node.text.as_deref().filter(|text| !text.is_empty()) {
                let button = node.view_type == "Button";
                let color = style_color(node, "color").unwrap_or_else(|| {
                    hex_color(if button { "#FFFFFF" } else { "#172E27" }).unwrap()
                });
                let weight = node.props.styles.get("fontWeight").map(String::as_str);
                let font = if button || matches!(weight, Some("bold" | "600" | "700" | "800" | "900")) {
                    bold.as_ref().unwrap_or(regular)
                } else {
                    regular
                };
                scene.text(bounds, text, font, style_px(node, "fontSize", 14.0), color, button);
            }
        }
        let [r, g, b, _] = hex_color("#EAF2EE").unwrap();
        self.present(&instances, wgpu::Color { r: r.into(), g: g.into(), b: b.into(), a: 1.0 })
    }

    fn present(&mut self, instances: &[RectUniform], clear: wgpu::Color) -> Result<(), String> {
        if instances.len() > self.instance_capacity {
            let mut capacity = self.instance_capacity.max(1);
            while capacity < instances.len() {
                capacity *= 2;
            }
            self.instance_buffer = Self::create_instance_buffer(&self.device, capacity);
            self.instance_capacity = capacity;
        }
        self.queue
            .write_buffer(&self.instance_buffer, 0, bytemuck::cast_slice(instances));

        let frame = match self.surface.get_current_texture() {
            Ok(frame) => frame,
            Err(wgpu::SurfaceError::Timeout) => return Ok(()),
            Err(wgpu::SurfaceError::Lost | wgpu::SurfaceError::Outdated) => {
                self.surface.configure(&self.device, &self.config);
                match self.surface.get_current_texture() {
                    Ok(frame) => frame,
                    Err(wgpu::SurfaceError::OutOfMemory) => return Err("Desktop GPU is out of memory".into()),
                    Err(_) => return Ok(()),
                }
            }
            Err(error) => return Err(format!("Failed to acquire surface texture: {error}")),
        };

        let view = frame.texture.create_view(&wgpu::TextureViewDescriptor::default());

        let mut encoder = self
            .device
            .create_command_encoder(&wgpu::CommandEncoderDescriptor {
                label: Some("angnative-command-encoder"),
            });

        {
            let mut render_pass = encoder.begin_render_pass(&wgpu::RenderPassDescriptor {
                label: Some("angnative-render-pass"),
                color_attachments: &[Some(wgpu::RenderPassColorAttachment {
                    view: &view,
                    resolve_target: None,
                    ops: wgpu::Operations {
                        load: wgpu::LoadOp::Clear(clear),
                        store: wgpu::StoreOp::Store,
                    },
                })],
                depth_stencil_attachment: None,
                occlusion_query_set: None,
                timestamp_writes: None,
            });

            render_pass.set_pipeline(&self.pipeline);
            render_pass.set_vertex_buffer(0, self.instance_buffer.slice(..));
            render_pass.set_index_buffer(
                self.index_buffer.slice(..),
                wgpu::IndexFormat::Uint16,
            );
            render_pass.draw_indexed(0..6, 0, 0..instances.len() as u32);
        }

        self.queue.submit(std::iter::once(encoder.finish()));
        frame.present();

        Ok(())
    }
}

/// Convert a layout rectangle in device-independent pixels to NDC.
/// Zero-sized surfaces are clamped to one pixel to avoid divide-by-zero.
fn rect_to_ndc(
    x: f32,
    y: f32,
    width: f32,
    height: f32,
    surface_width: u32,
    surface_height: u32,
) -> [f32; 4] {
    let w = surface_width.max(1) as f32;
    let h = surface_height.max(1) as f32;
    [
        x / w * 2.0 - 1.0,
        y / h * 2.0 - 1.0,
        width / w * 2.0,
        height / h * 2.0,
    ]
}

#[cfg(not(target_os = "ios"))]
fn load_fonts() -> Result<(FontVec, Option<FontVec>), String> {
    use ab_glyph::VariableFont;
    fn load(pattern: &str, windows_file: &str, mac_file: &str) -> Option<FontVec> {
        let path = if cfg!(target_os = "linux") {
            let result = std::process::Command::new("fc-match")
                .args(["-f", "%{file}", pattern]).output().ok()?;
            if !result.status.success() {
                return None;
            }
            std::path::PathBuf::from(String::from_utf8(result.stdout).ok()?)
        } else if cfg!(target_os = "windows") {
            std::path::PathBuf::from(std::env::var_os("WINDIR")?).join("Fonts").join(windows_file)
        } else {
            std::path::PathBuf::from("/System/Library/Fonts/Supplemental").join(mac_file)
        };
        FontVec::try_from_vec(std::fs::read(path).ok()?).ok()
    }
    let regular = load("sans", "segoeui.ttf", "Arial.ttf").ok_or("No desktop sans-serif font found")?;
    let mut bold = load("sans:weight=bold", "segoeuib.ttf", "Arial Bold.ttf");
    if let Some(font) = bold.as_mut() {
        font.set_variation(b"wght", 700.0);
    }
    Ok((regular, bold))
}

/// iOS: read Helvetica from the system font collection. In the Simulator the
/// iOS system root lives under `IPHONE_SIMULATOR_ROOT`.
#[cfg(target_os = "ios")]
fn load_fonts() -> Result<(FontVec, Option<FontVec>), String> {
    let roots = [
        std::env::var("IPHONE_SIMULATOR_ROOT").ok(),
        std::env::var("SIMULATOR_ROOT").ok(),
        Some(String::new()),
    ];
    let data = roots.into_iter().flatten().find_map(|root| {
        std::fs::read(format!("{root}/System/Library/Fonts/Core/Helvetica.ttc")).ok()
    }).ok_or("No iOS system font found")?;
    let count = ttf_parser::fonts_in_collection(&data).unwrap_or(1);
    // iOS system collections often carry only Mac-platform (Roman) names,
    // so compare the raw bytes as well as the decoded Unicode names.
    let has_full_name = |index: u32, wanted: &str| -> bool {
        let Ok(face) = ttf_parser::Face::parse(&data, index) else { return false };
        face.names().into_iter()
            .filter(|name| name.name_id == ttf_parser::name_id::FULL_NAME)
            .any(|name| name.name == wanted.as_bytes() || name.to_string().as_deref() == Some(wanted))
    };
    let find = |wanted: &str| (0..count).find(|&i| has_full_name(i, wanted));
    let regular_index = find("Helvetica").unwrap_or(0);
    let regular = FontVec::try_from_vec_and_index(data.clone(), regular_index)
        .map_err(|e| format!("Invalid iOS system font: {e}"))?;
    let bold = find("Helvetica Bold")
        .and_then(|index| FontVec::try_from_vec_and_index(data.clone(), index).ok());
    Ok((regular, bold))
}

fn style_px(node: &LocalViewNode, key: &str, fallback: f32) -> f32 {
    node.props.styles.get(key)
        .and_then(|value| value.trim_end_matches("px").parse::<f32>().ok())
        .filter(|value| value.is_finite() && *value >= 0.0)
        .unwrap_or(fallback)
}

fn style_color(node: &LocalViewNode, key: &str) -> Option<[f32; 4]> {
    hex_color(node.props.styles.get(key)?)
}

fn hex_color(value: &str) -> Option<[f32; 4]> {
    let hex = value.strip_prefix('#')?;
    if hex.len() != 6 || !hex.is_ascii() {
        return None;
    }
    let channel = |start| {
        let srgb = f32::from(u8::from_str_radix(&hex[start..start + 2], 16).ok()?) / 255.0;
        Some(if srgb <= 0.04045 { srgb / 12.92 } else { ((srgb + 0.055) / 1.055).powf(2.4) })
    };
    Some([channel(0)?, channel(2)?, channel(4)?, 1.0])
}

struct Scene<'a> {
    instances: &'a mut Vec<RectUniform>,
    scale: f32,
    scroll_y: f32,
    width: u32,
    height: u32,
}

impl Scene<'_> {
    fn rect(&mut self, [x, y, w, h]: [f32; 4], color: [f32; 4]) {
        if w <= 0.0 || h <= 0.0 {
            return;
        }
        let sx = self.scale / self.width.max(1) as f32;
        let sy = self.scale / self.height.max(1) as f32;
        self.instances.push(RectUniform {
            rect: [(2.0 * x + w) * sx - 1.0, 1.0 - (2.0 * (y - self.scroll_y) + h) * sy, w * sx, h * sy],
            color,
        });
    }

    fn background(&mut self, [x, y, w, h]: [f32; 4], radius: f32, color: [f32; 4]) {
        let r = radius.min(w / 2.0).min(h / 2.0);
        self.rect([x, y + r, w, h - 2.0 * r], color);
        let steps = (r * self.scale).ceil() as u32;
        for row in 0..steps {
            let step = r / steps as f32;
            let distance = r - (row as f32 + 0.5) * step;
            let inset = r - (r * r - distance * distance).sqrt();
            self.rect([x + inset, y + row as f32 * step, w - 2.0 * inset, step], color);
            self.rect([x + inset, y + h - (row + 1) as f32 * step, w - 2.0 * inset, step], color);
        }
    }

    fn text(&mut self, [x, y, width, height]: [f32; 4], text: &str, font: &FontVec,
            size: f32, color: [f32; 4], centered: bool) {
        let scale = self.scale;
        let scaled = font.as_scaled(font.pt_to_px_scale(size * 0.75 * scale).unwrap_or((size * scale).into()));
        let width_px = width * scale;
        let mut glyphs = Vec::new();
        let mut advance = 0.0;
        let mut previous = None;
        for ch in text.chars().take_while(|ch| *ch != '\n') {
            let id = scaled.glyph_id(ch);
            let kern = previous.map_or(0.0, |previous| scaled.kern(previous, id));
            let next = advance + kern + scaled.h_advance(id);
            if next > width_px {
                break;
            }
            glyphs.push((id, advance + kern));
            advance = next;
            previous = Some(id);
        }
        let start = x * scale + if centered { (width_px - advance) / 2.0 } else { 0.0 };
        let baseline = (y + height / 2.0) * scale + (scaled.ascent() + scaled.descent()) / 2.0;
        for (id, offset) in glyphs {
            let glyph = id.with_scale_and_position(scaled.scale(), point(start + offset, baseline));
            if let Some(outline) = font.outline_glyph(glyph) {
                let bounds = outline.px_bounds();
                outline.draw(|col, row, coverage| {
                    if coverage > 0.04 {
                        self.rect([
                            (bounds.min.x + col as f32) / scale,
                            (bounds.min.y + row as f32) / scale,
                            1.0 / scale, 1.0 / scale,
                        ], [color[0], color[1], color[2], color[3] * coverage]);
                    }
                });
            }
        }
    }

    fn candles(&mut self, node: &LocalViewNode, font: &FontVec) {
        #[derive(serde::Deserialize)]
        struct Bar { o: f64, h: f64, l: f64, c: f64 }
        #[derive(serde::Deserialize)]
        struct Quote { bars: Vec<Bar> }

        let bounds = [node.x, node.y, node.width, node.height];
        self.background(bounds, 10.0, hex_color("#F1F6F3").unwrap());
        let quote = node.props.properties.get("attr:bars").and_then(|value| value.as_str())
            .and_then(|json| serde_json::from_str::<Quote>(json).ok());
        let Some(quote) = quote.filter(|quote| !quote.bars.is_empty()) else {
            self.text(bounds, "No candles available", font, 13.0, hex_color("#4E655D").unwrap(), true);
            return;
        };
        let high = quote.bars.iter().map(|bar| bar.h).fold(f64::NEG_INFINITY, f64::max);
        let low = quote.bars.iter().map(|bar| bar.l).fold(f64::INFINITY, f64::min);
        let range = (high - low).max(0.01);
        let plot_height = (node.height - 30.0).max(1.0);
        let plot_width = (node.width - 24.0).max(1.0);
        let top = node.y + 15.0;
        let left = node.x + 12.0;
        let price_y = |price: f64| top + ((high - price) / range).clamp(0.0, 1.0) as f32 * plot_height;
        for step in 0..=4 {
            self.rect([left, top + step as f32 * plot_height / 4.0, plot_width, 1.0], hex_color("#D8E6DF").unwrap());
        }
        let spacing = plot_width / quote.bars.len() as f32;
        let body = (spacing * 0.58).min(24.0);
        for (i, bar) in quote.bars.iter().enumerate() {
            let center = left + (i as f32 + 0.5) * spacing;
            let color = hex_color(if bar.c >= bar.o { "#17604D" } else { "#B53A35" }).unwrap();
            let open = price_y(bar.o);
            let close = price_y(bar.c);
            let high = price_y(bar.h);
            self.rect([center - 0.5, high, 1.0, (price_y(bar.l) - high).max(1.0)], color);
            self.rect([center - body / 2.0, open.min(close), body, (open - close).abs().max(2.0)], color);
        }
    }
}

/// Deterministic, distinct color per demo node id so each rectangle is
/// visually distinguishable.
fn color_for_node(node_id: u64) -> [f32; 4] {
    match node_id {
        1 => [0.2, 0.2, 0.25, 1.0],
        2 | 3 => [0.1, 0.4, 0.7, 1.0],
        4 => [0.15, 0.15, 0.2, 1.0],
        5 | 6 | 7 => [0.2, 0.6, 0.9, 1.0],
        8 => [0.0, 0.8, 0.4, 1.0],
        _ => [0.3, 0.3, 0.35, 1.0],
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rect_to_ndc_maps_layout_space_to_clip_space() {
        let ndc = rect_to_ndc(100.0, 50.0, 200.0, 100.0, 800, 600);
        assert_eq!(ndc[0], -0.75);
        assert!((ndc[1] - (-0.833_333_3)).abs() < 1e-5);
        assert_eq!(ndc[2], 0.5);
        assert!((ndc[3] - 0.333_333_3).abs() < 1e-5);
    }

    #[test]
    fn rect_to_ndc_handles_zero_sized_surface() {
        let ndc = rect_to_ndc(0.0, 0.0, 10.0, 10.0, 0, 0);
        assert!(ndc.iter().all(|v| v.is_finite()));
    }

    #[test]
    fn node_colors_are_distinct_across_groups() {
        assert_ne!(color_for_node(1), color_for_node(2));
        assert_ne!(color_for_node(4), color_for_node(5));
        assert_ne!(color_for_node(8), color_for_node(99));
        // Unknown ids share a fallback color, which is deterministic.
        assert_eq!(color_for_node(99), color_for_node(100));
    }

    #[test]
    fn rect_uniform_is_32_bytes() {
        assert_eq!(std::mem::size_of::<RectUniform>(), 32);
    }
}
