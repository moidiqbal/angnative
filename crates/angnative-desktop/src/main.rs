/**
 * main.rs — AngNative Market Pulse shell entry point (desktop and iOS).
 *
 * Creates a winit window, initializes the Rust host bridge, loads the
 * MarketPulse Angular app (AOT bytecode, or the JS bundle on iOS), and renders
 * via wgpu.
 *
 * Usage:
 *   cargo run --release --package angnative-desktop
 *   ./scripts/run-marketpulse-ios-simulator.sh     # iPhone Simulator
 */

use angnative_desktop::MarketPulseApp;
use pollster::block_on;
use winit::dpi::PhysicalPosition;
use winit::event::{ElementState, Event, MouseButton, MouseScrollDelta, TouchPhase};
use winit::event_loop::{ControlFlow, EventLoop};
use std::path::PathBuf;
use std::time::{Duration, Instant};

fn market_pulse_bytecode_path() -> Result<PathBuf, String> {
    let exe_dir = std::env::current_exe()
        .ok()
        .and_then(|exe| exe.parent().map(PathBuf::from));
    // iOS .app bundles and portable Windows ZIPs keep the JS beside the executable.
    let adjacent_bundle = exe_dir
        .as_ref()
        .filter(|_| cfg!(any(target_os = "ios", target_os = "windows")))
        .map(|dir| dir.join("market-pulse-bundle.js"));
    // macOS .app bundle: Contents/MacOS/<exe> -> Contents/Resources/
    let mac_bundle = exe_dir.map(|dir| dir.join("../Resources/market-pulse-bundle.qjsbc"));
    let installed = PathBuf::from("/usr/share/angnative-desktop/market-pulse-bundle.qjsbc");
    let development = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .join("dist/aot/market-pulse-bundle.qjsbc");

    adjacent_bundle
        .into_iter()
        .chain(mac_bundle)
        .chain([installed, development])
        .find(|path| path.is_file())
        .ok_or_else(|| {
            "Market Pulse bytecode not found. Install the angnative-desktop package with its data files, or build dist/aot/market-pulse-bundle.qjsbc.".to_string()
        })
}

/// A touch that moves less than this (physical pixels) counts as a tap.
const TAP_SLOP: f64 = 24.0;

struct TouchState {
    id: u64,
    start: PhysicalPosition<f64>,
    last: PhysicalPosition<f64>,
    scrolled: bool,
}

fn main() {
    let event_loop = EventLoop::new().unwrap();
    let bytecode_path = market_pulse_bytecode_path()
        .expect("Failed to find Market Pulse desktop application bundle");

    // The window is created once the event loop is running: iOS cannot
    // create a UIWindow before UIApplicationMain has launched.
    let mut app: Option<MarketPulseApp> = None;
    let mut cursor = (0.0f32, 0.0f32);
    let mut touch: Option<TouchState> = None;
    event_loop.run(move |event, elwt| {
        if app.is_none() {
            if !matches!(event, Event::Resumed) {
                return;
            }
            app = Some(
                block_on(MarketPulseApp::new(elwt, bytecode_path.clone()))
                    .expect("Failed to initialize MarketPulse app"),
            );
        }
        let app = app.as_mut().expect("app created on resume");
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
                    winit::event::WindowEvent::Touch(event) => match event.phase {
                        TouchPhase::Started => {
                            touch = Some(TouchState {
                                id: event.id,
                                start: event.location,
                                last: event.location,
                                scrolled: false,
                            });
                        }
                        TouchPhase::Moved => {
                            if let Some(state) = touch.as_mut().filter(|state| state.id == event.id) {
                                let moved = (event.location.y - state.start.y).abs()
                                    .max((event.location.x - state.start.x).abs());
                                state.scrolled |= moved > TAP_SLOP;
                                if state.scrolled {
                                    let dy = event.location.y - state.last.y;
                                    app.scroll(MouseScrollDelta::PixelDelta(PhysicalPosition::new(0.0, dy)));
                                }
                                state.last = event.location;
                            }
                        }
                        TouchPhase::Ended => {
                            if let Some(state) = touch.take().filter(|state| state.id == event.id) {
                                if !state.scrolled {
                                    app.on_click(state.start.x as f32, state.start.y as f32);
                                    app.release_button();
                                }
                            }
                        }
                        TouchPhase::Cancelled => touch = None,
                    },
                    winit::event::WindowEvent::CloseRequested => {
                        elwt.exit();
                    }
                    winit::event::WindowEvent::Resized(new_size) => {
                        app.resize(new_size);
                    }
                    winit::event::WindowEvent::ScaleFactorChanged { .. } => {
                        let window = app.window_mut();
                        let size = if cfg!(target_os = "ios") { window.outer_size() } else { window.inner_size() };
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
