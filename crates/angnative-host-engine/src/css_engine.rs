/**
 * Native CSS Engine — Minimal Taffy-backed Flexbox/Grid layout for AngNative.
 *
 * Provides basic CSS-to-Taffy translation for Flexbox and Grid layout.
 * Full lightningcss integration is TODO; this version uses simple string parsing.
 */

use taffy::{
    prelude::*, 
    style::{Dimension, LengthPercentage, LengthPercentageAuto, Style as TaffyStyle, ExpandedLengthPercentageAuto, ExpandedLengthPercentage},
    tree::NodeId as TaffyNodeId,
    TaffyTree,
    Layout,
    geometry::{Point, Rect, Size},
};
use std::collections::HashMap;

/// Native node ID (matches JS side)
pub type NodeId = u32;

/// Native CSS Engine — manages layout computation for the native tree.
pub struct NativeCssEngine {
    taffy: TaffyTree<LayoutNode>,
    node_map: HashMap<NodeId, TaffyNodeId>,
    reverse_map: HashMap<TaffyNodeId, NodeId>,
    next_node_id: NodeId,
    dirty_nodes: Vec<NodeId>,
}

/// Per-node layout data stored in Taffy.
#[derive(Debug, Clone, Default)]
pub struct LayoutNode {
    /// Whether this node needs layout recalculation
    pub dirty: bool,
    /// Computed layout result
    pub layout: Option<Layout>,
}

impl LayoutNode {
    pub fn new() -> Self {
        Self::default()
    }
}

impl NativeCssEngine {
    pub fn new() -> Self {
        Self {
            taffy: TaffyTree::new(),
            node_map: HashMap::new(),
            reverse_map: HashMap::new(),
            next_node_id: 1,
            dirty_nodes: Vec::new(),
        }
    }

    /// Create a new native node with initial CSS styles (simple string-based).
    pub fn create_node(&mut self, _css_text: &str) -> NodeId {
        let node_id = self.next_node_id;
        self.next_node_id += 1;

        let taffy_node = self.taffy.new_leaf_with_context(
            TaffyStyle::default(),
            LayoutNode { dirty: true, layout: None }
        ).expect("Failed to create Taffy node");

        self.node_map.insert(node_id, taffy_node);
        self.reverse_map.insert(taffy_node, node_id);
        self.dirty_nodes.push(node_id);

        node_id
    }

    /// Set parent-child relationship.
    pub fn append_child(&mut self, parent_id: NodeId, child_id: NodeId) -> Result<(), String> {
        let parent = self.node_map.get(&parent_id).ok_or("Parent not found")?;
        let child = self.node_map.get(&child_id).ok_or("Child not found")?;
        
        self.taffy.add_child(*parent, *child)
            .map_err(|e| format!("Failed to add child: {:?}", e))?;
        
        self.mark_dirty(parent_id);
        Ok(())
    }

    /// Update CSS styles for a node (simple string-based parsing for key properties).
    pub fn set_styles(&mut self, node_id: NodeId, css_text: &str) -> Result<(), String> {
        let taffy_node = self.node_map.get(&node_id).ok_or("Node not found")?;
        
        let taffy_style = self.parse_simple_css(css_text);
        
        self.taffy.set_style(*taffy_node, taffy_style)
            .map_err(|e| format!("Failed to set Taffy style: {:?}", e))?;

        if let Some(layout_node) = self.taffy.get_node_context_mut(*taffy_node) {
            layout_node.dirty = true;
        }

        self.mark_dirty(node_id);
        Ok(())
    }

    /// Simple CSS parser for key Flexbox/Grid properties.
    fn parse_simple_css(&self, css_text: &str) -> TaffyStyle {
        let mut style = TaffyStyle::default();
        
        // Simple key-value parsing
        for part in css_text.split(';') {
            let part = part.trim();
            if part.is_empty() { continue; }
            
            if let Some((prop, val)) = part.split_once(':') {
                let prop = prop.trim();
                let val = val.trim();
                self.apply_simple_declaration(&mut style, prop, val);
            }
        }
        
        style
    }

    /// Apply a single CSS declaration to Taffy Style (simplified).
    fn apply_simple_declaration(&self, style: &mut TaffyStyle, property: &str, value: &str) {
        match property {
            // Display
            "display" => {
                style.display = match value {
                    "flex" => taffy::style::Display::Flex,
                    "grid" => taffy::style::Display::Grid,
                    "none" => taffy::style::Display::None,
                    _ => taffy::style::Display::Block,
                };
            }

            // Flexbox
            "flex-direction" => {
                style.flex_direction = match value {
                    "row" => taffy::style::FlexDirection::Row,
                    "row-reverse" => taffy::style::FlexDirection::RowReverse,
                    "column" => taffy::style::FlexDirection::Column,
                    "column-reverse" => taffy::style::FlexDirection::ColumnReverse,
                    _ => taffy::style::FlexDirection::Row,
                };
            }
            "flex-wrap" => {
                style.flex_wrap = match value {
                    "wrap" => taffy::style::FlexWrap::Wrap,
                    "wrap-reverse" => taffy::style::FlexWrap::WrapReverse,
                    _ => taffy::style::FlexWrap::NoWrap,
                };
            }
            "justify-content" => {
                style.justify_content = match value {
                    "flex-start" => taffy::style::JustifyContent::START,
                    "flex-end" => taffy::style::JustifyContent::END,
                    "center" => taffy::style::JustifyContent::CENTER,
                    "space-between" => taffy::style::JustifyContent::SPACE_BETWEEN,
                    "space-around" => taffy::style::JustifyContent::SPACE_AROUND,
                    "space-evenly" => taffy::style::JustifyContent::SPACE_EVENLY,
                    _ => taffy::style::JustifyContent::START,
                };
            }
            "align-items" => {
                style.align_items = match value {
                    "flex-start" => taffy::style::AlignItems::START,
                    "flex-end" => taffy::style::AlignItems::END,
                    "center" => taffy::style::AlignItems::CENTER,
                    "stretch" => taffy::style::AlignItems::STRETCH,
                    "baseline" => taffy::style::AlignItems::BASELINE,
                    _ => taffy::style::AlignItems::STRETCH,
                };
            }
            "align-content" => {
                style.align_content = match value {
                    "flex-start" => taffy::style::AlignContent::START,
                    "flex-end" => taffy::style::AlignContent::END,
                    "center" => taffy::style::AlignContent::CENTER,
                    "space-between" => taffy::style::AlignContent::SPACE_BETWEEN,
                    "space-around" => taffy::style::AlignContent::SPACE_AROUND,
                    "space-evenly" => taffy::style::AlignContent::SPACE_EVENLY,
                    "stretch" => taffy::style::AlignContent::STRETCH,
                    _ => taffy::style::AlignContent::START,
                };
            }
            "gap" | "row-gap" | "column-gap" => {
                if let Ok(length) = self.parse_length_no_auto(value) {
                    match property {
                        "gap" => style.gap = Size { width: length, height: length },
                        "row-gap" => style.gap = Size { width: style.gap.width, height: length },
                        "column-gap" => style.gap = Size { width: length, height: style.gap.height },
                        _ => {}
                    }
                }
            }
            "flex" => {
                if let Ok(flex) = value.parse::<f32>() {
                    style.flex_grow = flex;
                    style.flex_shrink = 1.0;
                    style.flex_basis = Dimension::auto();
                }
            }
            "flex-grow" => { if let Ok(v) = value.parse::<f32>() { style.flex_grow = v; } }
            "flex-shrink" => { if let Ok(v) = value.parse::<f32>() { style.flex_shrink = v; } }
            "flex-basis" => { if let Ok(dim) = self.parse_dimension(value) { style.flex_basis = dim; } }
            "align-self" => {
                style.align_self = match value {
                    "auto" => None,
                    "flex-start" => Some(taffy::style::AlignItems::START),
                    "flex-end" => Some(taffy::style::AlignItems::END),
                    "center" => Some(taffy::style::AlignItems::CENTER),
                    "stretch" => Some(taffy::style::AlignItems::STRETCH),
                    "baseline" => Some(taffy::style::AlignItems::BASELINE),
                    _ => None,
                };
            }
            "order" => { /* Taffy doesn't support order property directly */ }

            // Grid (simplified)
            "grid-template-columns" => {
                style.grid_template_columns = self.parse_track_list_simple(value);
            }
            "grid-template-rows" => {
                style.grid_template_rows = self.parse_track_list_simple(value);
            }

            // Box model
            "width" => { if let Ok(dim) = self.parse_dimension(value) { style.size.width = dim; } }
            "height" => { if let Ok(dim) = self.parse_dimension(value) { style.size.height = dim; } }
            "min-width" => { if let Ok(dim) = self.parse_dimension_lp(value) { style.min_size.width = dim; } }
            "min-height" => { if let Ok(dim) = self.parse_dimension_lp(value) { style.min_size.height = dim; } }
            "max-width" => { if let Ok(dim) = self.parse_dimension_lp(value) { style.max_size.width = dim; } }
            "max-height" => { if let Ok(dim) = self.parse_dimension_lp(value) { style.max_size.height = dim; } }

            "padding" => {
                if let Ok(length) = self.parse_length_no_auto(value) {
                    style.padding = Rect { top: length, right: length, bottom: length, left: length };
                }
            }
            "padding-top" => { if let Ok(l) = self.parse_length_no_auto(value) { style.padding.top = l; } }
            "padding-right" => { if let Ok(l) = self.parse_length_no_auto(value) { style.padding.right = l; } }
            "padding-bottom" => { if let Ok(l) = self.parse_length_no_auto(value) { style.padding.bottom = l; } }
            "padding-left" => { if let Ok(l) = self.parse_length_no_auto(value) { style.padding.left = l; } }

            "margin" => {
                if let Ok(length) = self.parse_length_lp(value) {
                    style.margin = Rect { top: length, right: length, bottom: length, left: length };
                }
            }
            "margin-top" => { if let Ok(l) = self.parse_length_lp(value) { style.margin.top = l; } }
            "margin-right" => { if let Ok(l) = self.parse_length_lp(value) { style.margin.right = l; } }
            "margin-bottom" => { if let Ok(l) = self.parse_length_lp(value) { style.margin.bottom = l; } }
            "margin-left" => { if let Ok(l) = self.parse_length_lp(value) { style.margin.left = l; } }

            "border-width" => {
                if let Ok(length) = self.parse_length_no_auto(value) {
                    style.border = Rect { top: length, right: length, bottom: length, left: length };
                }
            }

            // Positioning
            "position" => {
                style.position = match value {
                    "relative" => taffy::style::Position::Relative,
                    "absolute" => taffy::style::Position::Absolute,
                    "fixed" => taffy::style::Position::Absolute,
                    "sticky" => taffy::style::Position::Relative,
                    _ => taffy::style::Position::Static,
                };
            }
            "top" => { if let Ok(l) = self.parse_length_lp(value) { style.inset.top = l; } }
            "right" => { if let Ok(l) = self.parse_length_lp(value) { style.inset.right = l; } }
            "bottom" => { if let Ok(l) = self.parse_length_lp(value) { style.inset.bottom = l; } }
            "left" => { if let Ok(l) = self.parse_length_lp(value) { style.inset.left = l; } }

            // Overflow
            "overflow" => {
                let overflow = match value {
                    "scroll" => taffy::style::Overflow::Scroll,
                    "hidden" => taffy::style::Overflow::Hidden,
                    "auto" => taffy::style::Overflow::Scroll,
                    _ => taffy::style::Overflow::Visible,
                };
                style.overflow = Point { x: overflow, y: overflow };
            }

            // Aspect ratio
            "aspect-ratio" => {
                if let Some((w, h)) = self.parse_aspect_ratio(value) {
                    style.aspect_ratio = Some(w / h);
                }
            }

            _ => {}
        }
    }

    fn parse_length_no_auto(&self, value: &str) -> Result<LengthPercentage, String> {
        if value.ends_with("px") {
            let num = value.trim_end_matches("px").parse::<f32>()
                .map_err(|_| "Invalid px value")?;
            Ok(LengthPercentage::length(num))
        } else if value.ends_with("%") {
            let num = value.trim_end_matches("%").parse::<f32>()
                .map_err(|_| "Invalid % value")?;
            Ok(LengthPercentage::percent(num / 100.0))
        } else if value == "0" {
            Ok(LengthPercentage::length(0.0))
        } else {
            let num = value.parse::<f32>().map_err(|_| "Invalid length")?;
            Ok(LengthPercentage::length(num))
        }
    }

    fn parse_length_lp(&self, value: &str) -> Result<LengthPercentageAuto, String> {
        if value == "auto" {
            Ok(LengthPercentageAuto::auto())
        } else {
            self.parse_length_no_auto(value).map(Into::into)
        }
    }

    fn parse_dimension(&self, value: &str) -> Result<Dimension, String> {
        if value == "auto" {
            Ok(Dimension::auto())
        } else if let Ok(lp) = self.parse_length_no_auto(value) {
            match lp.expand() {
                ExpandedLengthPercentage::Length(val) => Ok(Dimension::length(val)),
                ExpandedLengthPercentage::Percent(val) => Ok(Dimension::percent(val)),
                ExpandedLengthPercentage::Calc(_) => Ok(Dimension::auto()),
            }
        } else {
            Ok(Dimension::auto())
        }
    }

    fn parse_dimension_lp(&self, value: &str) -> Result<LengthPercentageAuto, String> {
        self.parse_length_lp(value)
    }

    fn parse_track_list_simple(&self, value: &str) -> Vec<taffy::style::GridTemplateComponent<String>> {
        value.split_whitespace()
            .filter_map(|s| self.parse_grid_track_combined(s))
            .map(|track| track.into())
            .collect()
    }

    /// Parse a grid track value and return combined TrackSizingFunction.
    fn parse_grid_track_combined(&self, value: &str) -> Option<taffy::style::TrackSizingFunction> {
        self.parse_grid_track(value).map(|(min, max)| taffy::style::TrackSizingFunction { min, max })
    }

    /// Parse a grid track value and return (min, max) track sizing functions.
    fn parse_grid_track(&self, value: &str) -> Option<(taffy::style::MinTrackSizingFunction, taffy::style::MaxTrackSizingFunction)> {
        if value == "auto" {
            None // TODO: implement auto track
        } else if value.ends_with("fr") {
            let num = value.trim_end_matches("fr").parse::<f32>().ok()?;
            Some((
                taffy::style::MinTrackSizingFunction::auto(),
                taffy::style::MaxTrackSizingFunction::from_fr(num),
            ))
        } else if let Ok(lp) = self.parse_length(value) {
            match lp.expand() {
                ExpandedLengthPercentageAuto::Length(val) => Some((
                    taffy::style::MinTrackSizingFunction::length(val),
                    taffy::style::MaxTrackSizingFunction::length(val),
                )),
                ExpandedLengthPercentageAuto::Percent(val) => Some((
                    taffy::style::MinTrackSizingFunction::percent(val),
                    taffy::style::MaxTrackSizingFunction::percent(val),
                )),
                ExpandedLengthPercentageAuto::Auto => None,
                ExpandedLengthPercentageAuto::Calc(_) => None,
            }
        } else if value.starts_with("minmax(") && value.ends_with(")") {
            let inner = &value[7..value.len()-1];
            let parts: Vec<&str> = inner.split(',').collect();
            if parts.len() == 2 {
                let (min_min, _min_max) = self.parse_grid_track(parts[0].trim())?;
                let (_max_min, max_max) = self.parse_grid_track(parts[1].trim())?;
                Some((min_min, max_max))
            } else {
                None
            }
        } else {
            None
        }
    }

    fn parse_length(&self, value: &str) -> Result<LengthPercentageAuto, String> {
        if value == "auto" {
            Ok(LengthPercentageAuto::auto())
        } else if value.ends_with("px") {
            let num = value.trim_end_matches("px").parse::<f32>()
                .map_err(|_| "Invalid px value")?;
            Ok(LengthPercentageAuto::length(num))
        } else if value.ends_with("%") {
            let num = value.trim_end_matches("%").parse::<f32>()
                .map_err(|_| "Invalid % value")?;
            Ok(LengthPercentageAuto::percent(num / 100.0))
        } else if value == "0" {
            Ok(LengthPercentageAuto::length(0.0))
        } else {
            let num = value.parse::<f32>().map_err(|_| "Invalid length")?;
            Ok(LengthPercentageAuto::length(num))
        }
    }

    fn parse_aspect_ratio(&self, value: &str) -> Option<(f32, f32)> {
        let parts: Vec<&str> = value.split('/').collect();
        if parts.len() == 2 {
            let w = parts[0].trim().parse::<f32>().ok()?;
            let h = parts[1].trim().parse::<f32>().ok()?;
            Some((w, h))
        } else {
            None
        }
    }

    /// Mark a node and its ancestors as dirty.
    fn mark_dirty(&mut self, node_id: NodeId) {
        if !self.dirty_nodes.contains(&node_id) {
            self.dirty_nodes.push(node_id);
        }
    }

    /// Compute layout for all dirty nodes.
    pub fn compute_layout(&mut self) -> Result<Vec<(NodeId, Layout)>, String> {
        let dirty = std::mem::take(&mut self.dirty_nodes);
        let mut results = Vec::new();

        for node_id in dirty {
            let taffy_node = self.node_map.get(&node_id).copied();
            if let Some(taffy_node) = taffy_node {
                self.taffy.compute_layout(taffy_node, Size::MAX_CONTENT)
                    .map_err(|e| format!("Layout computation failed: {:?}", e))?;
                
                // Get layout first, then update context
                let layout = self.taffy.layout(taffy_node).ok().cloned();
                if let Some(layout) = layout {
                    results.push((node_id, layout.clone()));
                    
                    if let Some(layout_node) = self.taffy.get_node_context_mut(taffy_node) {
                        layout_node.layout = Some(layout);
                        layout_node.dirty = false;
                    }
                }
            }
        }

        Ok(results)
    }

    /// Get computed layout for a node.
    pub fn get_layout(&self, node_id: NodeId) -> Option<Layout> {
        let taffy_node = self.node_map.get(&node_id)?;
        self.taffy.layout(*taffy_node).ok().cloned()
    }

    /// Remove a node from the layout tree.
    pub fn remove_node(&mut self, node_id: NodeId) -> Result<(), String> {
        let taffy_node = self.node_map.remove(&node_id).ok_or("Node not found")?;
        self.reverse_map.remove(&taffy_node);
        self.taffy.remove(taffy_node).map_err(|e| format!("Failed to remove: {:?}", e))?;
        self.dirty_nodes.retain(|&id| id != node_id);
        Ok(())
    }
}

impl Default for NativeCssEngine {
    fn default() -> Self {
        Self::new()
    }
}

/// Tailwind JIT Engine — compiles Tailwind classes to native style objects.
pub struct TailwindEngine {
    config: TailwindConfig,
    cache: HashMap<String, Vec<(String, String)>>, // class -> [(property, value)]
}

#[derive(Debug, Clone, Default, serde::Serialize, serde::Deserialize)]
pub struct TailwindConfig {
    pub theme: TailwindTheme,
    pub content: Vec<String>,
    pub plugins: Vec<String>,
}

#[derive(Debug, Clone, Default, serde::Serialize, serde::Deserialize)]
pub struct TailwindTheme {
    pub colors: HashMap<String, String>,
    pub spacing: HashMap<String, String>,
    pub font_size: HashMap<String, String>,
    pub border_radius: HashMap<String, String>,
    pub box_shadow: HashMap<String, String>,
}

impl TailwindEngine {
    pub fn new(config: TailwindConfig) -> Self {
        Self {
            config,
            cache: HashMap::new(),
        }
    }

    /// Compile a space-separated list of Tailwind classes to native style props.
    pub fn compile(&mut self, classes: &str) -> Vec<(String, String)> {
        if let Some(cached) = self.cache.get(classes) {
            return cached.clone();
        }

        let mut styles = Vec::new();
        let mut seen = std::collections::HashSet::new();

        for class in classes.split_whitespace() {
            if seen.insert(class) {
                if let Some(props) = self.class_to_styles(class) {
                    styles.extend(props);
                }
            }
        }

        self.cache.insert(classes.to_string(), styles.clone());
        styles
    }

    fn class_to_styles(&self, class: &str) -> Option<Vec<(String, String)>> {
        // Layout
        if class == "flex" { return Some(vec![("display".into(), "flex".into())]); }
        if class == "grid" { return Some(vec![("display".into(), "grid".into())]); }
        if class == "inline-flex" { return Some(vec![("display".into(), "inline-flex".into())]); }
        if class == "hidden" { return Some(vec![("display".into(), "none".into())]); }
        if class == "block" { return Some(vec![("display".into(), "block".into())]); }
        if class == "inline-block" { return Some(vec![("display".into(), "inline-block".into())]); }

        // Flex direction
        if class == "flex-row" { return Some(vec![("flex-direction".into(), "row".into())]); }
        if class == "flex-row-reverse" { return Some(vec![("flex-direction".into(), "row-reverse".into())]); }
        if class == "flex-col" { return Some(vec![("flex-direction".into(), "column".into())]); }
        if class == "flex-col-reverse" { return Some(vec![("flex-direction".into(), "column-reverse".into())]); }

        // Flex wrap
        if class == "flex-wrap" { return Some(vec![("flex-wrap".into(), "wrap".into())]); }
        if class == "flex-nowrap" { return Some(vec![("flex-wrap".into(), "nowrap".into())]); }
        if class == "flex-wrap-reverse" { return Some(vec![("flex-wrap".into(), "wrap-reverse".into())]); }

        // Justify content
        if class == "justify-start" { return Some(vec![("justify-content".into(), "flex-start".into())]); }
        if class == "justify-end" { return Some(vec![("justify-content".into(), "flex-end".into())]); }
        if class == "justify-center" { return Some(vec![("justify-content".into(), "center".into())]); }
        if class == "justify-between" { return Some(vec![("justify-content".into(), "space-between".into())]); }
        if class == "justify-around" { return Some(vec![("justify-content".into(), "space-around".into())]); }
        if class == "justify-evenly" { return Some(vec![("justify-content".into(), "space-evenly".into())]); }

        // Align items
        if class == "items-start" { return Some(vec![("align-items".into(), "flex-start".into())]); }
        if class == "items-end" { return Some(vec![("align-items".into(), "flex-end".into())]); }
        if class == "items-center" { return Some(vec![("align-items".into(), "center".into())]); }
        if class == "items-baseline" { return Some(vec![("align-items".into(), "baseline".into())]); }
        if class == "items-stretch" { return Some(vec![("align-items".into(), "stretch".into())]); }

        // Align content
        if class == "content-start" { return Some(vec![("align-content".into(), "flex-start".into())]); }
        if class == "content-end" { return Some(vec![("align-content".into(), "flex-end".into())]); }
        if class == "content-center" { return Some(vec![("align-content".into(), "center".into())]); }
        if class == "content-between" { return Some(vec![("align-content".into(), "space-between".into())]); }
        if class == "content-around" { return Some(vec![("align-content".into(), "space-around".into())]); }
        if class == "content-evenly" { return Some(vec![("align-content".into(), "space-evenly".into())]); }
        if class == "content-stretch" { return Some(vec![("align-content".into(), "stretch".into())]); }

        // Gap
        if let Some(size) = class.strip_prefix("gap-") {
            let value = self.resolve_spacing(size)?;
            return Some(vec![("gap".into(), value)]);
        }
        if class == "gap-0" { return Some(vec![("gap".into(), "0".into())]); }
        if class == "gap-x-0" { return Some(vec![("column-gap".into(), "0".into())]); }
        if class == "gap-y-0" { return Some(vec![("row-gap".into(), "0".into())]); }

        // Flex
        if class == "flex-1" { return Some(vec![("flex".into(), "1 1 0%".into())]); }
        if class == "flex-auto" { return Some(vec![("flex".into(), "1 1 auto".into())]); }
        if class == "flex-initial" { return Some(vec![("flex".into(), "0 1 auto".into())]); }
        if class == "flex-none" { return Some(vec![("flex".into(), "none".into())]); }

        // Flex grow/shrink
        if let Some(num) = class.strip_prefix("grow-") {
            return Some(vec![("flex-grow".into(), num.into())]);
        }
        if let Some(num) = class.strip_prefix("shrink-") {
            return Some(vec![("flex-shrink".into(), num.into())]);
        }
        if let Some(basis) = class.strip_prefix("basis-") {
            return Some(vec![("flex-basis".into(), self.resolve_size(basis)?)]);
        }

        // Align self
        if class == "self-auto" { return Some(vec![("align-self".into(), "auto".into())]); }
        if class == "self-start" { return Some(vec![("align-self".into(), "flex-start".into())]); }
        if class == "self-end" { return Some(vec![("align-self".into(), "flex-end".into())]); }
        if class == "self-center" { return Some(vec![("align-self".into(), "center".into())]); }
        if class == "self-stretch" { return Some(vec![("align-self".into(), "stretch".into())]); }
        if class == "self-baseline" { return Some(vec![("align-self".into(), "baseline".into())]); }

        // Order
        if let Some(num) = class.strip_prefix("order-") {
            return Some(vec![("order".into(), num.into())]);
        }

        // Grid
        if let Some(cols) = class.strip_prefix("grid-cols-") {
            return Some(vec![("grid-template-columns".into(), format!("repeat({}, minmax(0, 1fr))", cols))]);
        }
        if let Some(rows) = class.strip_prefix("grid-rows-") {
            return Some(vec![("grid-template-rows".into(), format!("repeat({}, minmax(0, 1fr))", rows))]);
        }
        if let Some(col) = class.strip_prefix("col-span-") {
            return Some(vec![("grid-column".into(), format!("span {} / span {}", col, col))]);
        }
        if let Some(row) = class.strip_prefix("row-span-") {
            return Some(vec![("grid-row".into(), format!("span {} / span {}", row, row))]);
        }
        if let Some(start) = class.strip_prefix("col-start-") {
            return Some(vec![("grid-column-start".into(), start.into())]);
        }
        if let Some(end) = class.strip_prefix("col-end-") {
            return Some(vec![("grid-column-end".into(), end.into())]);
        }
        if let Some(start) = class.strip_prefix("row-start-") {
            return Some(vec![("grid-row-start".into(), start.into())]);
        }
        if let Some(end) = class.strip_prefix("row-end-") {
            return Some(vec![("grid-row-end".into(), end.into())]);
        }

        // Size
        if let Some(size) = class.strip_prefix("w-") {
            return Some(vec![("width".into(), self.resolve_size(size)?)]);
        }
        if let Some(size) = class.strip_prefix("h-") {
            return Some(vec![("height".into(), self.resolve_size(size)?)]);
        }
        if let Some(size) = class.strip_prefix("min-w-") {
            return Some(vec![("min-width".into(), self.resolve_size(size)?)]);
        }
        if let Some(size) = class.strip_prefix("min-h-") {
            return Some(vec![("min-height".into(), self.resolve_size(size)?)]);
        }
        if let Some(size) = class.strip_prefix("max-w-") {
            return Some(vec![("max-width".into(), self.resolve_size(size)?)]);
        }
        if let Some(size) = class.strip_prefix("max-h-") {
            return Some(vec![("max-height".into(), self.resolve_size(size)?)]);
        }
        if class == "w-full" { return Some(vec![("width".into(), "100%".into())]); }
        if class == "h-full" { return Some(vec![("height".into(), "100%".into())]); }
        if class == "w-screen" { return Some(vec![("width".into(), "100vw".into())]); }
        if class == "h-screen" { return Some(vec![("height".into(), "100vh".into())]); }
        if class == "w-auto" { return Some(vec![("width".into(), "auto".into())]); }
        if class == "h-auto" { return Some(vec![("height".into(), "auto".into())]); }

        // Padding
        if let Some(pad) = class.strip_prefix("p-") {
            let value = self.resolve_spacing(pad)?;
            return Some(vec![("padding".into(), value)]);
        }
        if let Some(pad) = class.strip_prefix("px-") {
            let value = self.resolve_spacing(pad)?;
            return Some(vec![("padding-left".into(), value.clone()), ("padding-right".into(), value)]);
        }
        if let Some(pad) = class.strip_prefix("py-") {
            let value = self.resolve_spacing(pad)?;
            return Some(vec![("padding-top".into(), value.clone()), ("padding-bottom".into(), value)]);
        }
        if let Some(pad) = class.strip_prefix("pt-") {
            return Some(vec![("padding-top".into(), self.resolve_spacing(pad)? )]);
        }
        if let Some(pad) = class.strip_prefix("pr-") {
            return Some(vec![("padding-right".into(), self.resolve_spacing(pad)? )]);
        }
        if let Some(pad) = class.strip_prefix("pb-") {
            return Some(vec![("padding-bottom".into(), self.resolve_spacing(pad)? )]);
        }
        if let Some(pad) = class.strip_prefix("pl-") {
            return Some(vec![("padding-left".into(), self.resolve_spacing(pad)? )]);
        }

        // Margin
        if let Some(mar) = class.strip_prefix("m-") {
            let value = self.resolve_spacing(mar)?;
            return Some(vec![("margin".into(), value)]);
        }
        if let Some(mar) = class.strip_prefix("mx-") {
            let value = self.resolve_spacing(mar)?;
            return Some(vec![("margin-left".into(), value.clone()), ("margin-right".into(), value)]);
        }
        if let Some(mar) = class.strip_prefix("my-") {
            let value = self.resolve_spacing(mar)?;
            return Some(vec![("margin-top".into(), value.clone()), ("margin-bottom".into(), value)]);
        }
        if let Some(mar) = class.strip_prefix("mt-") {
            return Some(vec![("margin-top".into(), self.resolve_spacing(mar)? )]);
        }
        if let Some(mar) = class.strip_prefix("mr-") {
            return Some(vec![("margin-right".into(), self.resolve_spacing(mar)? )]);
        }
        if let Some(mar) = class.strip_prefix("mb-") {
            return Some(vec![("margin-bottom".into(), self.resolve_spacing(mar)? )]);
        }
        if let Some(mar) = class.strip_prefix("ml-") {
            return Some(vec![("margin-left".into(), self.resolve_spacing(mar)? )]);
        }
        if class == "m-auto" { return Some(vec![("margin".into(), "auto".into())]); }
        if class == "mx-auto" { return Some(vec![("margin-left".into(), "auto".into()), ("margin-right".into(), "auto".into())]); }
        if class == "my-auto" { return Some(vec![("margin-top".into(), "auto".into()), ("margin-bottom".into(), "auto".into())]); }

        // Border radius
        if let Some(rad) = class.strip_prefix("rounded-") {
            return Some(vec![("border-radius".into(), self.resolve_radius(rad)? )]);
        }
        if class == "rounded" { return Some(vec![("border-radius".into(), "0.25rem".into())]); }
        if class == "rounded-none" { return Some(vec![("border-radius".into(), "0".into())]); }
        if class == "rounded-full" { return Some(vec![("border-radius".into(), "9999px".into())]); }

        // Border
        if class == "border" { return Some(vec![("border-width".into(), "1px".into()), ("border-style".into(), "solid".into())]); }
        if class == "border-0" { return Some(vec![("border-width".into(), "0".into())]); }
        if let Some(w) = class.strip_prefix("border-") {
            if let Ok(_) = w.parse::<u32>() {
                return Some(vec![("border-width".into(), format!("{}px", w))]);
            }
        }

        // Position
        if class == "relative" { return Some(vec![("position".into(), "relative".into())]); }
        if class == "absolute" { return Some(vec![("position".into(), "absolute".into())]); }
        if class == "fixed" { return Some(vec![("position".into(), "fixed".into())]); }
        if class == "sticky" { return Some(vec![("position".into(), "sticky".into())]); }
        if class == "static" { return Some(vec![("position".into(), "static".into())]); }

        if let Some(pos) = class.strip_prefix("top-") {
            return Some(vec![("top".into(), self.resolve_size(pos)? )]);
        }
        if let Some(pos) = class.strip_prefix("right-") {
            return Some(vec![("right".into(), self.resolve_size(pos)? )]);
        }
        if let Some(pos) = class.strip_prefix("bottom-") {
            return Some(vec![("bottom".into(), self.resolve_size(pos)? )]);
        }
        if let Some(pos) = class.strip_prefix("left-") {
            return Some(vec![("left".into(), self.resolve_size(pos)? )]);
        }
        if class == "inset-0" { return Some(vec![("top".into(), "0".into()), ("right".into(), "0".into()), ("bottom".into(), "0".into()), ("left".into(), "0".into())]); }

        // Overflow
        if class == "overflow-auto" { return Some(vec![("overflow".into(), "auto".into())]); }
        if class == "overflow-hidden" { return Some(vec![("overflow".into(), "hidden".into())]); }
        if class == "overflow-scroll" { return Some(vec![("overflow".into(), "scroll".into())]); }
        if class == "overflow-visible" { return Some(vec![("overflow".into(), "visible".into())]); }

        // Aspect ratio
        if class == "aspect-square" { return Some(vec![("aspect-ratio".into(), "1/1".into())]); }
        if class == "aspect-video" { return Some(vec![("aspect-ratio".into(), "16/9".into())]); }
        if let Some(ratio) = class.strip_prefix("aspect-") {
            return Some(vec![("aspect-ratio".into(), ratio.into())]);
        }

        // Visibility
        if class == "invisible" { return Some(vec![("visibility".into(), "hidden".into())]); }
        if class == "visible" { return Some(vec![("visibility".into(), "visible".into())]); }

        // Z-index
        if let Some(z) = class.strip_prefix("z-") {
            return Some(vec![("z-index".into(), z.into())]);
        }

        // Opacity
        if let Some(op) = class.strip_prefix("opacity-") {
            if let Ok(v) = op.parse::<u32>() {
                return Some(vec![("opacity".into(), (v as f32 / 100.0).to_string())]);
            }
        }

        // Cursor
        if class == "cursor-pointer" { return Some(vec![("cursor".into(), "pointer".into())]); }
        if class == "cursor-default" { return Some(vec![("cursor".into(), "default".into())]); }
        if class == "cursor-wait" { return Some(vec![("cursor".into(), "wait".into())]); }
        if class == "cursor-text" { return Some(vec![("cursor".into(), "text".into())]); }
        if class == "cursor-move" { return Some(vec![("cursor".into(), "move".into())]); }
        if class == "cursor-not-allowed" { return Some(vec![("cursor".into(), "not-allowed".into())]); }

        // Select
        if class == "select-none" { return Some(vec![("user-select".into(), "none".into())]); }
        if class == "select-text" { return Some(vec![("user-select".into(), "text".into())]); }
        if class == "select-all" { return Some(vec![("user-select".into(), "all".into())]); }
        if class == "select-auto" { return Some(vec![("user-select".into(), "auto".into())]); }

        None
    }

    fn resolve_spacing(&self, token: &str) -> Option<String> {
        if let Some(custom) = self.config.theme.spacing.get(token) {
            Some(custom.clone())
        } else if let Ok(num) = token.parse::<u32>() {
            Some(format!("{}rem", num as f32 * 0.25))
        } else {
            None
        }
    }

    fn resolve_size(&self, token: &str) -> Option<String> {
        if let Some(custom) = self.config.theme.spacing.get(token) {
            Some(custom.clone())
        } else if let Ok(num) = token.parse::<u32>() {
            Some(format!("{}rem", num as f32 * 0.25))
        } else if token == "full" {
            Some("100%".into())
        } else if token == "screen" {
            Some("100vw".into())
        } else if token == "auto" {
            Some("auto".into())
        } else {
            None
        }
    }

    fn resolve_radius(&self, token: &str) -> Option<String> {
        if let Some(custom) = self.config.theme.border_radius.get(token) {
            Some(custom.clone())
        } else {
            match token {
                "none" => Some("0".into()),
                "sm" => Some("0.125rem".into()),
                "DEFAULT" | "md" => Some("0.25rem".into()),
                "lg" => Some("0.5rem".into()),
                "xl" => Some("0.75rem".into()),
                "2xl" => Some("1rem".into()),
                "3xl" => Some("1.5rem".into()),
                "full" => Some("9999px".into()),
                _ => None,
            }
        }
    }
}

impl Default for TailwindEngine {
    fn default() -> Self {
        let mut theme = TailwindTheme::default();
        theme.colors.insert("transparent".into(), "transparent".into());
        theme.colors.insert("current".into(), "currentColor".into());
        theme.colors.insert("black".into(), "#000".into());
        theme.colors.insert("white".into(), "#fff".into());
        theme.spacing.insert("0".into(), "0".into());
        theme.spacing.insert("px".into(), "1px".into());
        theme.spacing.insert("0.5".into(), "0.125rem".into());
        theme.spacing.insert("1".into(), "0.25rem".into());
        theme.spacing.insert("1.5".into(), "0.375rem".into());
        theme.spacing.insert("2".into(), "0.5rem".into());
        theme.spacing.insert("2.5".into(), "0.625rem".into());
        theme.spacing.insert("3".into(), "0.75rem".into());
        theme.spacing.insert("3.5".into(), "0.875rem".into());
        theme.spacing.insert("4".into(), "1rem".into());
        theme.spacing.insert("5".into(), "1.25rem".into());
        theme.spacing.insert("6".into(), "1.5rem".into());
        theme.spacing.insert("7".into(), "1.75rem".into());
        theme.spacing.insert("8".into(), "2rem".into());
        theme.spacing.insert("9".into(), "2.25rem".into());
        theme.spacing.insert("10".into(), "2.5rem".into());
        theme.spacing.insert("11".into(), "2.75rem".into());
        theme.spacing.insert("12".into(), "3rem".into());
        theme.spacing.insert("14".into(), "3.5rem".into());
        theme.spacing.insert("16".into(), "4rem".into());
        theme.spacing.insert("20".into(), "5rem".into());
        theme.spacing.insert("24".into(), "6rem".into());
        theme.spacing.insert("28".into(), "7rem".into());
        theme.spacing.insert("32".into(), "8rem".into());
        theme.spacing.insert("36".into(), "9rem".into());
        theme.spacing.insert("40".into(), "10rem".into());
        theme.spacing.insert("44".into(), "11rem".into());
        theme.spacing.insert("48".into(), "12rem".into());
        theme.spacing.insert("52".into(), "13rem".into());
        theme.spacing.insert("56".into(), "14rem".into());
        theme.spacing.insert("60".into(), "15rem".into());
        theme.spacing.insert("64".into(), "16rem".into());
        theme.spacing.insert("72".into(), "18rem".into());
        theme.spacing.insert("80".into(), "20rem".into());
        theme.spacing.insert("96".into(), "24rem".into());

        Self::new(TailwindConfig { theme, ..Default::default() })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_taffy_basic_layout() {
        let mut engine = NativeCssEngine::new();
        let root = engine.create_node("display: flex; flex-direction: column; gap: 16px;");
        let child1 = engine.create_node("flex: 1;");
        let child2 = engine.create_node("flex: 1;");
        engine.append_child(root, child1).unwrap();
        engine.append_child(root, child2).unwrap();
        
        let layouts = engine.compute_layout().unwrap();
        assert_eq!(layouts.len(), 3); // root + 2 children
    }

    #[test]
    fn test_tailwind_basic() {
        let mut engine = TailwindEngine::default();
        let styles = engine.compile("flex flex-col gap-4 p-4");
        assert!(styles.iter().any(|(k, v)| k == "display" && v == "flex"));
        assert!(styles.iter().any(|(k, v)| k == "flex-direction" && v == "column"));
        assert!(styles.iter().any(|(k, v)| k == "gap" && v == "1rem"));
        assert!(styles.iter().any(|(k, v)| k == "padding" && v == "1rem"));
    }

    #[test]
    fn test_tailwind_grid() {
        let mut engine = TailwindEngine::default();
        let styles = engine.compile("grid grid-cols-3 gap-2");
        assert!(styles.iter().any(|(k, v)| k == "display" && v == "grid"));
        assert!(styles.iter().any(|(k, v)| k == "grid-template-columns" && v == "repeat(3, minmax(0, 1fr))"));
    }
}