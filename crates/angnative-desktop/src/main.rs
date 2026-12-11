/**
 * main.rs — AngNative desktop shell entry point.
 *
 * Creates a winit window, initializes the Rust host bridge, loads the
 * MarketPulse Angular app (AOT bytecode), and renders via wgpu.
 *
 * Usage:
 *   cargo run --release --package angnative-desktop
 */

use angnative_desktop::MarketPulseApp;
use pollster::block_on;
use winit::event::{ElementState, Event, MouseButton};
use winit::event_loop::{ControlFlow, EventLoop};
use std::path::PathBuf;
use std::time::{Duration, Instant};

fn market_pulse_bytecode_path() -> Result<PathBuf, String> {
    let installed = PathBuf::from("/usr/share/angnative-desktop/market-pulse-bundle.qjsbc");
    let development = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .join("dist/aot/market-pulse-bundle.qjsbc");

    [installed, development]
        .into_iter()
        .find(|path| path.is_file())
        .ok_or_else(|| {
            "Market Pulse bytecode not found. Install the angnative-desktop package with its data files, or build dist/aot/market-pulse-bundle.qjsbc.".to_string()
        })
}

fn main() {
    let event_loop = EventLoop::new().unwrap();
    let bytecode_path = market_pulse_bytecode_path()
        .expect("Failed to find Market Pulse desktop application bundle");

    // Initialize the MarketPulse app asynchronously (wgpu device creation is async)
    let mut app = block_on(MarketPulseApp::new(&event_loop, bytecode_path))
        .expect("Failed to initialize MarketPulse desktop app");

    let mut cursor = (0.0f32, 0.0f32);
    event_loop.run(move |event, elwt| {
        match event {
            Event::WindowEvent { event, .. } => {
                match event {
                    winit::event::WindowEvent::CursorMoved { position, .. } => {
                        cursor = (position.x as f32, position.y as f32);
                    }
                    winit::event::WindowEvent::MouseInput {
                        state: ElementState::Pressed,
                        button: MouseButton::Left,
                        ..
                    } => {
                        app.on_click(cursor.0, cursor.1);
                    }
                    winit::event::WindowEvent::MouseInput {
                        state: ElementState::Released,
                        button: MouseButton::Left,
                        ..
                    } => {
                        app.release_button();
                    }
                    winit::event::WindowEvent::CloseRequested => {
                        elwt.exit();
                    }
                    winit::event::WindowEvent::Resized(new_size) => {
                        app.resize(new_size);
                    }
                    winit::event::WindowEvent::ScaleFactorChanged { .. } => {
                        let size = app.window_mut().inner_size();
                        app.resize(size);
                    }
                    winit::event::WindowEvent::MouseWheel { delta, .. } => {
                        app.scroll(delta);
                    }
                    winit::event::WindowEvent::RedrawRequested => {
                        if let Err(e) = app.render() {
                            eprintln!("Render error: {e}");
                            elwt.exit();
                        }
                    }
                    _ => {}
                }
            }
            Event::AboutToWait => {
                if let Err(error) = app.tick() {
                    eprintln!("Market Pulse runtime update failed: {error}");
                    elwt.exit();
                }
                elwt.set_control_flow(ControlFlow::WaitUntil(Instant::now() + Duration::from_millis(32)));
            }
            _ => {}
        }
    }).unwrap();
}
