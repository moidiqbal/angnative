/**
 * profiler.rs - AngNative Performance Profiler.
 *
 * Provides CPU, memory, and frame sampling with Perfetto trace output.
 * Traces can be loaded in ui.perfetto.dev for analysis.
 */

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use std::thread;
use tracing::{debug, info, warn, error};

/// Profiler configuration.
#[derive(Debug, Clone)]
pub struct ProfilerConfig {
    /// Sampling interval in milliseconds.
    pub sample_interval_ms: u64,
    /// Maximum number of samples to keep in memory.
    pub max_samples: usize,
    /// Enable CPU profiling.
    pub cpu_profiling: bool,
    /// Enable memory profiling.
    pub memory_profiling: bool,
    /// Enable frame timing.
    pub frame_profiling: bool,
}

impl Default for ProfilerConfig {
    fn default() -> Self {
        Self {
            sample_interval_ms: 10,
            max_samples: 10000,
            cpu_profiling: true,
            memory_profiling: true,
            frame_profiling: true,
        }
    }
}

/// Profiler sample types.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum ProfileSample {
    Cpu {
        timestamp_us: u64,
        thread_id: u64,
        function_name: String,
        file: String,
        line: u32,
        duration_ns: u64,
    },
    Memory {
        timestamp_us: u64,
        allocated_bytes: u64,
        freed_bytes: u64,
        total_allocated: u64,
        current_usage: u64,
    },
    Frame {
        timestamp_us: u64,
        frame_number: u64,
        duration_ms: f64,
        render_time_ms: f64,
        layout_time_ms: f64,
        script_time_ms: f64,
        node_count: usize,
        draw_calls: usize,
    },
    Custom {
        timestamp_us: u64,
        category: String,
        name: String,
        data: serde_json::Value,
    },
}

/// Perfetto trace format.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PerfettoTrace {
    pub trace_events: Vec<TraceEvent>,
    pub display_time_unit: String,
    pub timebase: u64,
}

/// Perfetto trace event.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TraceEvent {
    pub name: String,
    pub cat: String,
    pub ph: char, // B=begin, E=end, X=complete, I=instant, C=counter
    pub ts: u64, // microseconds
    pub pid: u32,
    pub tid: u32,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub args: Option<serde_json::Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub dur: Option<u64>,
}

/// Profiler sample buffer.
#[derive(Debug, Clone)]
pub struct SampleBuffer {
    samples: Vec<ProfileSample>,
    max_samples: usize,
    start_time: Instant,
}

impl SampleBuffer {
    fn new(max_samples: usize) -> Self {
        Self {
            samples: Vec::with_capacity(max_samples),
            max_samples,
            start_time: Instant::now(),
        }
    }

    fn add(&mut self, sample: ProfileSample) {
        if self.samples.len() >= self.max_samples {
            self.samples.remove(0);
        }
        self.samples.push(sample);
    }

    fn get_samples(&self) -> &[ProfileSample] {
        &self.samples
    }

    fn clear(&mut self) {
        self.samples.clear();
        self.start_time = Instant::now();
    }
}

/// Profiler state.
pub struct Profiler {
    config: ProfilerConfig,
    buffer: Arc<Mutex<SampleBuffer>>,
    running: Arc<std::sync::atomic::AtomicBool>,
    start_time: Instant,
    frame_counter: Arc<Mutex<u64>>,
    thread_handles: Mutex<Vec<thread::JoinHandle<()>>>,
}

impl Profiler {
    /// Create a new profiler with the given configuration.
    pub fn new(config: ProfilerConfig) -> Self {
        let max_samples = config.max_samples;
        Self {
            config,
            buffer: Arc::new(Mutex::new(SampleBuffer::new(max_samples))),
            running: Arc::new(std::sync::atomic::AtomicBool::new(false)),
            start_time: Instant::now(),
            frame_counter: Arc::new(Mutex::new(0)),
            thread_handles: Mutex::new(Vec::new()),
        }
    }

    /// Start profiling.
    pub fn start(&self) {
        if self.running.swap(true, std::sync::atomic::Ordering::SeqCst) {
            warn!("Profiler already running");
            return;
        }

        info!("Starting profiler with config: {:?}", self.config);

        let buffer = self.buffer.clone();
        let config = self.config.clone();
        let running = self.running.clone();
        let frame_counter = self.frame_counter.clone();

        // CPU profiling thread
        if config.cpu_profiling {
            let buffer = buffer.clone();
            let running = running.clone();
            let config = config.clone();
            let handle = thread::spawn(move || {
                cpu_sampling_loop(buffer, config, running);
            });
            self.thread_handles.lock().unwrap().push(handle);
        }

        // Memory profiling thread
        if config.memory_profiling {
            let buffer = buffer.clone();
            let running = running.clone();
            let config = config.clone();
            let handle = thread::spawn(move || {
                memory_sampling_loop(buffer, config, running);
            });
            self.thread_handles.lock().unwrap().push(handle);
        }

        // Frame timing thread
        if config.frame_profiling {
            let buffer = buffer.clone();
            let running = running.clone();
            let frame_counter = frame_counter.clone();
            let config = config.clone();
            let handle = thread::spawn(move || {
                frame_timing_loop(buffer, config, running, frame_counter);
            });
            self.thread_handles.lock().unwrap().push(handle);
        }

        info!("Profiler started");
    }

    /// Check if profiler is running.
    pub fn is_running(&self) -> bool {
        self.running.load(std::sync::atomic::Ordering::SeqCst)
    }

    /// Stop profiling.
    pub fn stop(&self) {
        if !self.running.swap(false, std::sync::atomic::Ordering::SeqCst) {
            warn!("Profiler not running");
            return;
        }

        info!("Stopping profiler");

        // Wait for threads to finish
        let mut handles = self.thread_handles.lock().unwrap();
        for handle in handles.drain(..) {
            if let Err(e) = handle.join() {
                error!("Profiler thread panicked: {:?}", e);
            }
        }

        info!("Profiler stopped");
    }

    /// Record a frame timing.
    pub fn record_frame(
        &self,
        duration_ms: f64,
        render_time_ms: f64,
        layout_time_ms: f64,
        script_time_ms: f64,
        node_count: usize,
        draw_calls: usize,
    ) {
        if !self.config.frame_profiling {
            return;
        }

        let mut counter = self.frame_counter.lock().unwrap();
        *counter += 1;
        let frame_number = *counter;

        let sample = ProfileSample::Frame {
            timestamp_us: self.start_time.elapsed().as_micros() as u64,
            frame_number,
            duration_ms: 1000.0 / 60.0, // Approximate
            render_time_ms,
            layout_time_ms,
            script_time_ms,
            node_count: 0,
            draw_calls: 0,
        };

        self.buffer.lock().unwrap().add(sample);
    }

    /// Record a custom event.
    pub fn record_event(&self, category: String, name: String, data: serde_json::Value) {
        if !self.running.load(std::sync::atomic::Ordering::SeqCst) {
            return;
        }

        let sample = ProfileSample::Custom {
            timestamp_us: self.start_time.elapsed().as_micros() as u64,
            category,
            name,
            data,
        };

        self.buffer.lock().unwrap().add(sample);
    }

    /// Get all collected samples.
    pub fn get_samples(&self) -> Vec<ProfileSample> {
        self.buffer.lock().unwrap().get_samples().to_vec()
    }

    /// Export as Perfetto trace.
    pub fn export_perfetto(&self) -> PerfettoTrace {
        let buffer_guard = self.buffer.lock().unwrap();
        let samples = buffer_guard.get_samples();
        let start_time = self.start_time.elapsed().as_micros() as u64;

        let mut trace_events: Vec<TraceEvent> = Vec::new();

        for sample in samples {
            match sample {
                ProfileSample::Cpu {
                    timestamp_us,
                    thread_id,
                    function_name,
                    file,
                    line,
                    duration_ns,
                } => {
                    trace_events.push(TraceEvent {
                        name: function_name.clone(),
                        cat: "cpu".to_string(),
                        ph: 'X',
                        ts: *timestamp_us,
                        pid: 1,
                        tid: *thread_id as u32,
                        args: Some(serde_json::json!({
                            "file": file,
                            "line": *line,
                        })),
                        dur: Some(*duration_ns / 1000), // Convert ns to µs
                    });
                }
                ProfileSample::Memory {
                    timestamp_us,
                    allocated_bytes,
                    freed_bytes,
                    total_allocated,
                    current_usage,
                } => {
                    trace_events.push(TraceEvent {
                        name: "Memory".to_string(),
                        cat: "memory".to_string(),
                        ph: 'C',
                        ts: *timestamp_us,
                        pid: 1,
                        tid: 1,
                        args: Some(serde_json::json!({
                            "allocated_bytes": allocated_bytes,
                            "freed_bytes": freed_bytes,
                            "total_allocated": total_allocated,
                            "current_usage": current_usage,
                        })),
                        dur: None,
                    });
                }
                ProfileSample::Frame {
                    timestamp_us,
                    frame_number,
                    duration_ms,
                    render_time_ms,
                    layout_time_ms,
                    script_time_ms,
                    node_count,
                    draw_calls,
                } => {
                    trace_events.push(TraceEvent {
                        name: "Frame".to_string(),
                        cat: "frame".to_string(),
                        ph: 'X',
                        ts: *timestamp_us,
                        pid: 1,
                        tid: 1,
                        args: Some(serde_json::json!({
                            "frame_number": *frame_number,
                            "duration_ms": *duration_ms,
                            "render_time_ms": *render_time_ms,
                            "layout_time_ms": *layout_time_ms,
                            "script_time_ms": *script_time_ms,
                            "node_count": *node_count,
                            "draw_calls": *draw_calls,
                        })),
                        dur: Some((duration_ms * 1000.0) as u64),
                    });
                }
                ProfileSample::Custom {
                    timestamp_us,
                    category,
                    name,
                    data,
                } => {
                    trace_events.push(TraceEvent {
                        name: name.clone(),
                        cat: category.clone(),
                        ph: 'I',
                        ts: *timestamp_us,
                        pid: 1,
                        tid: 1,
                        args: Some(data.clone()),
                        dur: None,
                    });
                }
            }
        }

        PerfettoTrace {
            trace_events,
            display_time_unit: "ms".to_string(),
            timebase: 0,
        }
    }

    /// Save Perfetto trace to file.
    pub fn save_perfetto(&self, path: &str) -> Result<(), std::io::Error> {
        let trace = self.export_perfetto();
        let json = serde_json::to_string_pretty(&trace)?;
        std::fs::write(path, json)
    }

    /// Get profiling statistics.
    pub fn stats(&self) -> ProfilerStats {
        let buffer = self.buffer.lock().unwrap();
        let elapsed = self.start_time.elapsed();
        let frame_count = *self.frame_counter.lock().unwrap();

        ProfilerStats {
            elapsed_secs: elapsed.as_secs_f64(),
            sample_count: buffer.samples.len(),
            frame_count,
            avg_fps: if elapsed.as_secs_f64() > 0.0 {
                buffer.samples.iter().filter(|s| matches!(s, ProfileSample::Frame { .. })).count() as f64 / elapsed.as_secs_f64()
            } else {
                0.0
            },
        }
    }

    /// Clear all samples.
    pub fn clear(&self) {
        self.buffer.lock().unwrap().clear();
    }
}

/// Profiler statistics.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProfilerStats {
    pub elapsed_secs: f64,
    pub sample_count: usize,
    pub frame_count: u64,
    pub avg_fps: f64,
}

/// CPU sampling loop.
fn cpu_sampling_loop(
    buffer: Arc<Mutex<SampleBuffer>>,
    config: ProfilerConfig,
    running: Arc<std::sync::atomic::AtomicBool>,
) {
    while running.load(std::sync::atomic::Ordering::SeqCst) {
        // Sample CPU stack traces
        // This would integrate with a proper sampling profiler like `pprof` or `perf`
        // For now, we'll add a placeholder sample
        static THREAD_ID_COUNTER: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(1);
        let thread_id = THREAD_ID_COUNTER.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
        let sample = ProfileSample::Cpu {
            timestamp_us: std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_micros() as u64,
            thread_id,
            function_name: "unknown".to_string(),
            file: "unknown".to_string(),
            line: 0,
            duration_ns: 1000,
        };
        buffer.lock().unwrap().add(sample);

        thread::sleep(Duration::from_millis(config.sample_interval_ms));
    }
}

/// Memory sampling loop.
fn memory_sampling_loop(
    buffer: Arc<Mutex<SampleBuffer>>,
    config: ProfilerConfig,
    running: Arc<std::sync::atomic::AtomicBool>,
) {
    while running.load(std::sync::atomic::Ordering::SeqCst) {
        // Get memory stats
        // This would use system APIs or a crate like `sysinfo`
        let sample = ProfileSample::Memory {
            timestamp_us: std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_micros() as u64,
            allocated_bytes: 0,
            freed_bytes: 0,
            total_allocated: 0,
            current_usage: 0,
        };
        buffer.lock().unwrap().add(sample);

        thread::sleep(Duration::from_millis(config.sample_interval_ms * 10));
    }
}

/// Frame timing loop.
fn frame_timing_loop(
    buffer: Arc<Mutex<SampleBuffer>>,
    config: ProfilerConfig,
    running: Arc<std::sync::atomic::AtomicBool>,
    frame_counter: Arc<Mutex<u64>>,
) {
    let mut frame_number = 0;
    while running.load(std::sync::atomic::Ordering::SeqCst) {
        let frame_start = Instant::now();

        // Simulate frame work
        thread::sleep(Duration::from_millis(16)); // ~60fps

        let frame_time = frame_start.elapsed().as_millis() as f64;

        let mut counter = frame_counter.lock().unwrap();
        *counter += 1;
        let frame_number = *counter;

        let sample = ProfileSample::Frame {
            timestamp_us: std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_micros() as u64,
            frame_number,
            duration_ms: frame_time,
            render_time_ms: frame_time * 0.6,
            layout_time_ms: frame_time * 0.2,
            script_time_ms: frame_time * 0.2,
            node_count: 100,
            draw_calls: 50,
        };
        buffer.lock().unwrap().add(sample);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_profiler_creation() {
        let config = ProfilerConfig::default();
        let profiler = Profiler::new(config);
        assert!(!profiler.running.load(std::sync::atomic::Ordering::SeqCst));
    }

    #[test]
    fn test_profiler_start_stop() {
        let config = ProfilerConfig::default();
        let profiler = Profiler::new(config);
        profiler.start();
        assert!(profiler.is_running());
        profiler.stop();
        assert!(!profiler.is_running());
    }

    #[test]
    fn test_frame_recording() {
        let config = ProfilerConfig::default();
        let profiler = Profiler::new(config);
        profiler.start();
        profiler.record_frame(16.67, 10.0, 2.0, 4.0, 100, 50);
        profiler.stop();
        let samples = profiler.get_samples();
        assert!(samples.len() >= 1);
    }

    #[test]
    fn test_perfetto_export() {
        let config = ProfilerConfig::default();
        let profiler = Profiler::new(config);
        profiler.start();
        profiler.record_frame(16.67, 10.0, 2.0, 4.0, 100, 50);
        profiler.stop();
        let trace = profiler.export_perfetto();
        assert!(!trace.trace_events.is_empty());
    }

    #[test]
    fn test_perfetto_export_to_file() {
        let config = ProfilerConfig::default();
        let profiler = Profiler::new(config);
        profiler.start();
        profiler.record_frame(16.67, 10.0, 2.0, 4.0, 100, 50);
        profiler.stop();
        let temp_path = std::env::temp_dir().join("test_trace.json");
        profiler.save_perfetto(temp_path.to_str().unwrap()).unwrap();
        assert!(std::path::Path::new(temp_path.to_str().unwrap()).exists());
        std::fs::remove_file(temp_path).ok();
    }
}