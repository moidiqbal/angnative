/**
 * taffy.rs - Native CSS Layout Engine powered by Taffy.
 *
 * Provides Flexbox and Grid layout computation using the Taffy engine.
 * This is the core layout engine for native AngNative rendering.
 */

use std::collections::HashMap;
use taffy::{
    prelude::*, geometry::Size, layout::Layout, node::NodeId,
    style::{Display, FlexDirection, FlexWrap, JustifyContent, AlignItems, AlignSelf, AlignContent,
             Overflow, Position, Dimension, LengthPercentage, LengthPercentageAuto, Style},
    tree::LayoutTree,
};

use crate::interfaces::{LayoutNodeInput, LayoutResult, LayoutNode, LayoutStyle};

/// Native CSS Layout Engine powered by Taffy.
pub struct TaffyLayoutEngine {
    tree: LayoutTree<LayoutNodeData>,
    node_map: std::collections::HashMap<u64, NodeId>,
    next_node_id: u64,
}

#[derive(Debug, Clone, Default)]
struct LayoutNodeData {
    style: Style,
    children: Vec<u64>,
}

impl TaffyLayoutEngine {
    /// Create a new layout engine.
    pub fn new() -> Self {
        Self {
            tree: LayoutTree::new(),
            node_map: HashMap::new(),
            next_node_id: 1,
        }
    }

    /// Create a new layout node.
    pub fn create_node(&mut self, input: &LayoutNodeInput) -> u64 {
        let node_id = self.next_node_id;
        self.next_node_id += 1;

        let mut style = Style::default();
        style.display = Display::Flex;

        // Apply styles from input
        for (key, value) in &input.styles {
            self.apply_style(&mut style, key, value);
        }

        let node_id = self.tree.new_leaf(style).unwrap();
        self.node_map.insert(node_id, node_id);
        self.next_node_id = node_id + 1;

        node_id
    }

    /// Apply a single style property.
    fn apply_style(&self, style: &mut Style, key: &str, value: &str) {
        match key {
            "display" => {
                style.display = match value {
                    "flex" => Display::Flex,
                    "grid" => Display::Grid,
                    "none" => Display::None,
                    "block" => Display::Block,
                    "inline" => Display::Inline,
                    "inline-flex" => Display::Flex,
                    "inline-grid" => Display::Grid,
                    _ => Display::Flex,
                };
            }
            "flexDirection" => {
                style.flex_direction = match value {
                    "row" => FlexDirection::Row,
                    "row-reverse" => FlexDirection::RowReverse,
                    "column" => FlexDirection::Column,
                    "column-reverse" => FlexDirection::ColumnReverse,
                    _ => FlexDirection::Row,
                };
            }
            "flexWrap" => {
                style.flex_wrap = match value {
                    "wrap" => FlexWrap::Wrap,
                    "nowrap" => FlexWrap::NoWrap,
                    "wrap-reverse" => FlexWrap::WrapReverse,
                    _ => FlexWrap::NoWrap,
                };
            }
            "justifyContent" => {
                style.justify_content = match value {
                    "flex-start" => Some(JustifyContent::Start),
                    "flex-end" => Some(JustifyContent::End),
                    "center" => Some(JustifyContent::Center),
                    "space-between" => Some(JustifyContent::SpaceBetween),
                    "space-around" => Some(JustifyContent::SpaceAround),
                    "space-evenly" => Some(JustifyContent::SpaceEvenly),
                    _ => None,
                };
            }
            "alignItems" => {
                style.align_items = match value {
                    "flex-start" => Some(AlignItems::Start),
                    "flex-end" => Some(AlignItems::End),
                    "center" => Some(AlignItems::Center),
                    "baseline" => Some(AlignItems::Baseline),
                    "stretch" => Some(AlignItems::Stretch),
                    _ => None,
                };
            }
            "alignSelf" => {
                style.align_self = match value {
                    "auto" => Some(AlignSelf::Auto),
                    "flex-start" => Some(AlignSelf::FlexStart),
                    "flex-end" => Some(AlignSelf::FlexEnd),
                    "center" => Some(AlignSelf::Center),
                    "baseline" => Some(AlignSelf::Baseline),
                    "stretch" => Some(AlignSelf::Stretch),
                    _ => None,
                };
            }
            "alignContent" => {
                style.align_content = match value {
                    "flex-start" => Some(AlignContent::Start),
                    "flex-end" => Some(AlignContent::End),
                    "center" => Some(AlignContent::Center),
                    "space-between" => Some(AlignContent::SpaceBetween),
                    "space-around" => Some(AlignContent::SpaceAround),
                    "space-evenly" => Some(AlignContent::SpaceEvenly),
                    "stretch" => Some(AlignContent::Stretch),
                    _ => None,
                };
            }
            "flexGrow" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.flex_grow = Some(v);
                }
            }
            "flexShrink" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.flex_shrink = Some(v);
                }
            }
            "flexBasis" => {
                style.flex_basis = self.parse_dimension(value);
            }
            "gap" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.gap = Some(Size { width: LengthPercentage::Px(v), height: LengthPercentage::Px(v) });
                }
            }
            "gapX" | "columnGap" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.gap = Some(Size {
                        width: LengthPercentage::Px(v),
                        height: style.gap.map(|g| g.height).unwrap_or(LengthPercentage::Px(0.0)),
                    });
                }
            }
            "gapY" | "rowGap" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.gap = Some(Size {
                        width: style.gap.map(|g| g.width).unwrap_or(LengthPercentage::Px(0.0)),
                        height: LengthPercentage::Px(v),
                    });
                }
            }
            "padding" => {
                if let Ok(v) = value.parse::<f32>() {
                    let lp = LengthPercentage::Px(v);
                    style.padding = Rect {
                        left: lp, right: lp, top: lp, bottom: lp,
                    };
                }
            }
            "paddingTop" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.padding.top = LengthPercentage::Px(v);
                }
            }
            "paddingRight" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.padding.right = LengthPercentage::Px(v);
                }
            }
            "paddingBottom" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.padding.bottom = LengthPercentage::Px(v);
                }
            }
            "paddingLeft" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.padding.left = LengthPercentage::Px(v);
                }
            }
            "margin" => {
                if let Ok(v) = value.parse::<f32>() {
                    let lp = LengthPercentageAuto::Px(v);
                    style.margin = Rect {
                        left: lp, right: lp, top: lp, bottom: lp,
                    };
                }
            }
            "marginTop" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.margin.top = LengthPercentageAuto::Px(v);
                }
            }
            "marginRight" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.margin.right = LengthPercentageAuto::Px(v);
                }
            }
            "marginBottom" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.margin.bottom = LengthPercentageAuto::Px(v);
                }
            }
            "marginLeft" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.margin.left = LengthPercentageAuto::Px(v);
                }
            }
            "width" => {
                style.width = self.parse_dimension_auto(value);
            }
            "height" => {
                style.height = self.parse_dimension_auto(value);
            }
            "minWidth" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.min_width = Some(LengthPercentage::Px(v));
                }
            }
            "minHeight" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.min_height = Some(LengthPercentage::Px(v));
                }
            }
            "maxWidth" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.max_width = Some(LengthPercentage::Px(v));
                }
            }
            "maxHeight" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.max_height = Some(LengthPercentage::Px(v));
                }
            }
            "position" => {
                style.position = match value {
                    "relative" => Position::Relative,
                    "absolute" => Position::Absolute,
                    "fixed" => Position::Fixed,
                    "sticky" => Position::Sticky,
                    _ => Position::Relative,
                };
            }
            "top" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.inset.top = Some(LengthPercentageAuto::Px(v));
                }
            }
            "right" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.inset.right = Some(LengthPercentageAuto::Px(v));
                }
            }
            "bottom" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.inset.bottom = Some(LengthPercentageAuto::Px(v));
                }
            }
            "left" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.inset.left = Some(LengthPercentageAuto::Px(v));
                }
            }
            "overflow" => {
                style.overflow = match value {
                    "visible" => Overflow::Visible,
                    "hidden" => Overflow::Hidden,
                    "scroll" => Overflow::Scroll,
                    "auto" => Overflow::Auto,
                    _ => Overflow::Visible,
                };
            }
            "overflowX" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.overflow_x = Overflow::Auto;
                }
            }
            "overflowY" => {
                if let Ok(v) = value.parse::<f32>() {
                    style.overflow_y = Overflow::Auto;
                }
            }
            _ => {}
        }
    }

    fn parse_dimension(&self, value: &str) -> Dimension {
        if value == "auto" {
            Dimension::Auto
        } else if value.ends_with("px") {
            if let Ok(v) = value.trim_end_matches("px").parse::<f32>() {
                Dimension::Length(LengthPercentage::Px(v))
            } else {
                Dimension::Auto
            }
        } else if value.ends_with("%") {
            if let Ok(v) = value.trim_end_matches("%").parse::<f32>() {
                Dimension::Length(LengthPercentage::Percent(v / 100.0))
            } else {
                Dimension::Auto
            }
        } else if let Ok(v) = value.parse::<f32>() {
            Dimension::Length(LengthPercentage::Px(v))
        } else {
            Dimension::Auto
        }
    }

    fn parse_dimension_auto(&self, value: &str) -> Dimension {
        if value == "auto" {
            Dimension::Auto
        } else {
            self.parse_dimension(value)
        }
    }

    /// Set children for a node.
    pub fn set_children(&mut self, parent_id: u64, children: &[u64]) -> Result<(), String> {
        // Taffy doesn't have a direct set_children API, we need to rebuild
        // For now, this is a placeholder
        Ok(())
    }

    /// Compute layout for a node tree.
    pub fn compute_layout(&mut self, root_id: u64, available_width: f32, available_height: f32) -> Result<LayoutResult, String> {
        let root_node = self.node_map.get(&root_id).copied().ok_or("Root node not found")?;
        
        // Compute layout
        self.tree.compute_layout(root_node, Size { width: available_width, height: available_height })
            .map_err(|e| format!("Layout computation failed: {}", e))?;

        // Extract layout results
        let mut result_nodes = Vec::new();
        self.collect_layout(root_node, &mut result_nodes)?;

        Ok(LayoutResult {
            nodes: result_nodes,
            width: available_width,
            height: available_height,
        })
    }

    fn collect_layout(&self, node_id: NodeId, result_nodes: &mut Vec<LayoutNode>) -> Result<(), String> {
        let layout = self.tree.layout(node_id).map_err(|e| format!("Layout failed: {}", e))?;
        
        result_nodes.push(LayoutNode {
            id: self.get_node_id(node_id).unwrap_or(0),
            x: layout.location.x,
            y: layout.location.y,
            width: layout.size.width,
            height: layout.size.height,
        });

        // Recurse into children
        for child in self.tree.children(node_id) {
            self.collect_layout(child, result_nodes)?;
        }

        Ok(())
    }

    fn get_node_id(&self, node_id: NodeId) -> Option<u64> {
        self.node_map.iter().find(|(_, &v)| v == node_id).map(|(&k, _)| k)
    }
}

impl Default for TaffyLayoutEngine {
    fn default() -> Self {
        Self::new()
    }
}

/// Native CSS Layout Engine wrapper for AngNative.
pub struct NativeStyleEngine {
    taffy: TaffyLayoutEngine,
    tailwind_jit: Option<crate::tailwind::TailwindJIT>,
}

impl NativeStyleEngine {
    /// Create a new native style engine.
    pub fn new() -> Self {
        Self {
            taffy: TaffyLayoutEngine::new(),
            tailwind_jit: None,
        }
    }

    /// Initialize with Tailwind JIT.
    pub fn with_tailwind(mut self) -> Self {
        self.tailwind_jit = Some(crate::tailwind::TailwindJIT::new(Default::default()));
        self
    }

    /// Compute layout for a node tree.
    pub fn compute_layout(
        &mut self,
        inputs: &HashMap<u64, LayoutNodeInput>,
        root_id: u64,
        available_width: f32,
        available_height: f32,
    ) -> Result<LayoutResult, String> {
        // Build the Taffy tree
        for (id, input) in inputs {
            self.taffy.create_node(input);
        }

        // Set children relationships
        for (id, input) in inputs {
            if !input.children.is_empty() {
                self.taffy.set_children(id, &input.children)?;
            }
        }

        self.taffy.compute_layout(root_id, available_width, available_height)
    }

    /// Compile Tailwind classes to style props.
    pub fn compile_tailwind(&mut self, classes: &str) -> Result<HashMap<String, String>, String> {
        if let Some(jit) = &self.tailwind_jit {
            let result = jit.compile(classes);
            Ok(result.styles)
        } else {
            Err("Tailwind JIT not initialized".to_string())
        }
    }
}

impl Default for NativeStyleEngine {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_taffy_engine_creation() {
        let engine = TaffyLayoutEngine::new();
        assert_eq!(engine.next_node_id, 1);
    }

    #[test]
    fn test_taffy_create_node() {
        let mut engine = TaffyLayoutEngine::new();
        let input = LayoutNodeInput {
            styles: HashMap::from([
                ("display".to_string(), "flex".to_string()),
                ("flexDirection".to_string(), "column".to_string()),
            ]),
            children: vec![],
        };
        let id = engine.create_node(&input);
        assert_eq!(id, 1);
    }

    #[test]
    fn test_native_style_engine_creation() {
        let engine = NativeStyleEngine::new();
        // Just test creation
    }
}