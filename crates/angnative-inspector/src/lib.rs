/**
 * AngNative Inspector - CDP-compatible debugging protocol.
 *
 * Provides a Chrome DevTools Protocol compatible debugging interface
 * for live inspection of running AngNative applications.
 */

pub mod inspector;

pub use inspector::{Inspector, InspectorConfig, InspectorSession, ComponentNode, LayoutInfo, FrameEvent};

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn test_inspector_creation() {
        let config = InspectorConfig::default();
        let inspector = Inspector::new(config);
        assert_eq!(inspector.config().port, 9229);
    }
}