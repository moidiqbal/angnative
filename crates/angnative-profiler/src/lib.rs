/**
 * angnative-profiler - Performance profiler for AngNative with Perfetto trace output.
 *
 * Provides CPU, memory, and frame sampling with Perfetto trace output.
 * Traces can be loaded in ui.perfetto.dev for analysis.
 */

pub mod profiler;

pub use profiler::{
    Profiler, ProfilerConfig, ProfilerStats,
    ProfileSample, PerfettoTrace, TraceEvent,
};

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_profiler_creation() {
        let mut config = ProfilerConfig::default();
        config.frame_profiling = false;
        let profiler = Profiler::new(config);
        assert!(!profiler.is_running());
    }
}