/**
 * Taffy Engine - Flexbox/Grid layout computation via Taffy
 *
 * Taffy is a Rust library implementing the Flexbox and CSS Grid specifications.
 * This module provides a TypeScript interface that can work with:
 * 1. Native Rust Taffy compiled to WASM (preferred for performance)
 * 2. JavaScript fallback implementation
 */

import type { NativeElement } from '@angnative/core';

/** Taffy's dimension type - mirrors Taffy's Dimension */
export type TaffyDimension =
  | { type: 'points'; value: number }
  | { type: 'percent'; value: number }
  | { type: 'auto' }
  | { type: 'minContent' }
  | { type: 'maxContent' }
  | { type: 'fitContent'; value: number };

/** Taffy's length percentage type */
export type TaffyLengthPercentage = TaffyDimension;

/** Taffy's length percentage auto type */
export type TaffyLengthPercentageAuto = TaffyDimension | { type: 'auto' };

/** Taffy's display type */
export type TaffyDisplay = 'flex' | 'grid' | 'none';

/** Taffy's position type */
export type TaffyPosition = 'relative' | 'absolute';

/** Taffy's direction type */
export type TaffyDirection = 'ltr' | 'rtl';

/** Taffy's flex direction */
export type TaffyFlexDirection = 'row' | 'row-reverse' | 'column' | 'column-reverse';

/** Taffy's flex wrap */
export type TaffyFlexWrap = 'nowrap' | 'wrap' | 'wrap-reverse';

/** Taffy's justify content */
export type TaffyJustifyContent =
  | 'flex-start'
  | 'flex-end'
  | 'center'
  | 'space-between'
  | 'space-around'
  | 'space-evenly'
  | 'stretch';

/** Taffy's align items */
export type TaffyAlignItems = 'flex-start' | 'flex-end' | 'center' | 'baseline' | 'stretch';

/** Taffy's align self */
export type TaffyAlignSelf = TaffyAlignItems | 'auto';

/** Taffy's align content */
export type TaffyAlignContent = 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly' | 'stretch';

/** Taffy's overflow */
export type TaffyOverflow = 'visible' | 'hidden' | 'scroll' | 'auto';

/** Taffy's grid template track */
export type TaffyGridTrack =
  | { type: 'minContent' }
  | { type: 'maxContent' }
  | { type: 'auto' }
  | { type: 'flex'; value: number }
  | { type: 'points'; value: number }
  | { type: 'percent'; value: number }
  | { type: 'minMax'; min: TaffyGridTrack; max: TaffyGridTrack }
  | { type: 'repeat'; count: number; tracks: TaffyGridTrack[] };

/** Taffy's style - mirrors Taffy's Style struct */
export interface TaffyStyle {
  display?: TaffyDisplay;
  position?: TaffyPosition;
  direction?: TaffyDirection;
  flexDirection?: TaffyFlexDirection;
  flexWrap?: TaffyFlexWrap;
  justifyContent?: TaffyJustifyContent;
  alignItems?: TaffyAlignItems;
  alignSelf?: TaffyAlignSelf;
  alignContent?: TaffyAlignContent;
  flexGrow?: number;
  flexShrink?: number;
  flexBasis?: TaffyLengthPercentageAuto;
  flex?: string | number;
  gap?: TaffyLengthPercentage;
  rowGap?: TaffyLengthPercentage;
  columnGap?: TaffyLengthPercentage;
  width?: TaffyLengthPercentageAuto;
  height?: TaffyLengthPercentageAuto;
  minWidth?: TaffyLengthPercentageAuto;
  minHeight?: TaffyLengthPercentageAuto;
  maxWidth?: TaffyLengthPercentageAuto;
  maxHeight?: TaffyLengthPercentageAuto;
  paddingTop?: TaffyLengthPercentage;
  paddingRight?: TaffyLengthPercentage;
  paddingBottom?: TaffyLengthPercentage;
  paddingLeft?: TaffyLengthPercentage;
  marginTop?: TaffyLengthPercentageAuto;
  marginRight?: TaffyLengthPercentageAuto;
  marginBottom?: TaffyLengthPercentageAuto;
  marginLeft?: TaffyLengthPercentageAuto;
  borderTopWidth?: number;
  borderRightWidth?: number;
  borderBottomWidth?: number;
  borderLeftWidth?: number;
  insetTop?: TaffyLengthPercentageAuto;
  insetRight?: TaffyLengthPercentageAuto;
  insetBottom?: TaffyLengthPercentageAuto;
  insetLeft?: TaffyLengthPercentageAuto;
  aspectRatio?: number;
  overflowX?: TaffyOverflow;
  overflowY?: TaffyOverflow;
  gridTemplateColumns?: TaffyGridTrack[];
  gridTemplateRows?: TaffyGridTrack[];
  gridAutoColumns?: TaffyGridTrack[];
  gridAutoRows?: TaffyGridTrack[];
  gridAutoFlow?: 'row' | 'column' | 'dense' | 'row-dense' | 'column-dense';
  gridColumnStart?: number;
  gridColumnEnd?: number;
  gridRowStart?: number;
  gridRowEnd?: number;
}

/** Computed layout result from Taffy */
export interface LayoutResult {
  x: number;
  y: number;
  width: number;
  height: number;
  order: number;
  children: LayoutResult[];
}

/** Input for creating a layout node */
export interface LayoutNodeInput {
  style: TaffyStyle;
  children: number[];
}

/** Taffy node - represents a node in the layout tree */
export interface LayoutNode {
  id: string;
  style: TaffyStyle;
  children: LayoutNode[];
  data?: NativeElement;
  layout?: LayoutResult;
}

/** Taffy engine options */
export interface TaffyEngineOptions {
  useWasm?: boolean;
  wasmPath?: string;
}

/** Computed layout result from Taffy */
export interface LayoutResult {
  x: number;
  y: number;
  width: number;
  height: number;
  order: number;
  children: LayoutResult[];
}

/** Taffy node - represents a node in the layout tree */
export interface TaffyNode {
  id: string;
  style: TaffyStyle;
  children: TaffyNode[];
  data?: NativeElement;
  layout?: LayoutResult;
}

/** Taffy engine options */
export interface TaffyEngineOptions {
  useWasm?: boolean;
  wasmPath?: string;
}

/**
 * Taffy Engine - computes Flexbox/Grid layouts
 *
 * This is a TypeScript implementation that mirrors Taffy's API.
 * In production, this would call the native Rust Taffy via WASM.
 */
export class TaffyLayoutEngine {
  private wasmModule: any = null;
  private useWasm: boolean;
  private nodeCounter = 0;

  constructor(options: TaffyEngineOptions = {}) {
    this.useWasm = options.useWasm ?? false;
  }

  /**
   * Initialize the engine - loads WASM module if available
   */
  async init(): Promise<void> {
    if (this.useWasm) {
      try {
        // In a real implementation, this would load the Rust Taffy WASM module
        // const wasmPath = options.wasmPath || '/taffy.wasm';
        // this.wasmModule = await WebAssembly.instantiateStreaming(fetch(wasmPath));
        console.log('[TaffyEngine] WASM mode requested but not yet implemented; using JS fallback');
        this.useWasm = false;
      } catch (e) {
        console.warn('[TaffyEngine] Failed to load WASM, falling back to JS:', e);
        this.useWasm = false;
      }
    }
  }

  /**
   * Create a new layout node
   */
  createNode(style: TaffyStyle, children: TaffyNode[] = [], data?: NativeElement): TaffyNode {
    return {
      id: `taffy-node-${this.nodeCounter++}`,
      style,
      children,
      data,
    };
  }

  /**
   * Compute layout for a node tree
   */
  computeLayout(root: TaffyNode, availableWidth: number, availableHeight: number): LayoutResult {
    // This is a simplified Flexbox implementation
    // A full implementation would use the Taffy algorithm
    return this.computeFlexLayout(root, availableWidth, availableHeight);
  }

  /**
   * Compute Flexbox layout (simplified implementation)
   */
  private computeFlexLayout(node: TaffyNode, availableWidth: number, availableHeight: number): LayoutResult {
    const style = node.style;
    const isFlex = style.display === 'flex';
    const flexDirection = style.flexDirection || 'row';
    const flexWrap = style.flexWrap || 'nowrap';
    const justifyContent = style.justifyContent || 'flex-start';
    const alignItems = style.alignItems || 'stretch';
    const gap = this.resolveDimension(style.gap, availableWidth) || 0;
    const rowGap = this.resolveDimension(style.rowGap, availableHeight) || 0;
    const columnGap = this.resolveDimension(style.columnGap, availableWidth) || 0;

    const padding = {
      top: this.resolveDimension(style.paddingTop, availableHeight) || 0,
      right: this.resolveDimension(style.paddingRight, availableWidth) || 0,
      bottom: this.resolveDimension(style.paddingBottom, availableHeight) || 0,
      left: this.resolveDimension(style.paddingLeft, availableWidth) || 0,
    };

    const border = {
      top: style.borderTopWidth || 0,
      right: style.borderRightWidth || 0,
      bottom: style.borderBottomWidth || 0,
      left: style.borderLeftWidth || 0,
    };

    const margin = {
      top: this.resolveDimension(style.marginTop, availableHeight) ?? 0,
      right: this.resolveDimension(style.marginRight, availableWidth) ?? 0,
      bottom: this.resolveDimension(style.marginBottom, availableHeight) ?? 0,
      left: this.resolveDimension(style.marginLeft, availableWidth) ?? 0,
    };

    const contentWidth = availableWidth - padding.left - padding.right - border.left - border.right - margin.left - margin.right;
    const contentHeight = availableHeight - padding.top - padding.bottom - border.top - border.bottom - margin.top - margin.bottom;

    let x = padding.left + border.left + margin.left;
    let y = padding.top + border.top + margin.top;

    const childrenResults: LayoutResult[] = [];

    if (isFlex && node.children.length > 0) {
      // Compute flex layout
      const flexResults = this.computeFlexChildren(
        node.children,
        contentWidth,
        contentHeight,
        flexDirection,
        flexWrap,
        justifyContent,
        alignItems,
        gap,
        rowGap,
        columnGap,
        padding,
        border,
        margin,
      );

      childrenResults.push(...flexResults);
    } else {
      // Block layout (default)
      for (const child of node.children) {
        const childResult = this.computeLayout(child, contentWidth, contentHeight);
        childResult.x += x;
        childResult.y += y;
        childrenResults.push(childResult);
        y += childResult.height + (flexDirection === 'column' ? gap : 0);
      }
    }

    return {
      x,
      y,
      width: availableWidth,
      height: availableHeight,
      order: 0,
      children: childrenResults,
    };
  }

  /**
   * Compute flex children layout
   */
  private computeFlexChildren(
    children: TaffyNode[],
    contentWidth: number,
    contentHeight: number,
    flexDirection: TaffyFlexDirection,
    flexWrap: TaffyFlexWrap,
    justifyContent: TaffyJustifyContent,
    alignItems: TaffyAlignItems,
    gap: number,
    rowGap: number,
    columnGap: number,
    padding: { top: number; right: number; bottom: number; left: number },
    border: { top: number; right: number; bottom: number; left: number },
    margin: { top: number; right: number; bottom: number; left: number },
  ): LayoutResult[] {
    const isRow = flexDirection === 'row' || flexDirection === 'row-reverse';
    const isReverse = flexDirection === 'row-reverse' || flexDirection === 'column-reverse';
    const mainGap = isRow ? columnGap : rowGap;
    const crossGap = isRow ? rowGap : columnGap;

    // First pass: measure all children
    const childMetrics = children.map((child) => {
      const childStyle = child.style;
      const flexGrow = childStyle.flexGrow ?? 0;
      const flexShrink = childStyle.flexShrink ?? 1;
      const flexBasis = this.resolveDimension(childStyle.flexBasis, isRow ? contentWidth : contentHeight) ?? 'auto';
      const minWidth = this.resolveDimension(childStyle.minWidth, contentWidth) ?? 0;
      const minHeight = this.resolveDimension(childStyle.minHeight, contentHeight) ?? 0;
      const maxWidth = this.resolveDimension(childStyle.maxWidth, contentWidth) ?? Infinity;
      const maxHeight = this.resolveDimension(childStyle.maxHeight, contentHeight) ?? Infinity;
      const width = this.resolveDimension(childStyle.width, contentWidth);
      const height = this.resolveDimension(childStyle.height, contentHeight);

      let mainSize = 0;
      let crossSize = 0;

      if (isRow) {
        mainSize = typeof width === 'number' ? width : 0;
        crossSize = typeof height === 'number' ? height : 0;
      } else {
        mainSize = typeof height === 'number' ? height : 0;
        crossSize = typeof width === 'number' ? width : 0;
      }

      return {
        node: child,
        flexGrow,
        flexShrink,
        flexBasis,
        minMain: isRow ? minWidth : minHeight,
        minCross: isRow ? minHeight : minWidth,
        maxMain: isRow ? maxWidth : maxHeight,
        maxCross: isRow ? maxHeight : maxWidth,
        mainSize: Math.max(mainSize, isRow ? minWidth : minHeight),
        crossSize: Math.max(crossSize, isRow ? minHeight : minWidth),
      };
    });

    // Calculate available main space
    const totalGap = mainGap * Math.max(0, children.length - 1);
    let availableMainSpace = isRow ? contentWidth : contentHeight;
    let totalFlexGrow = 0;
    let totalFlexBasis = 0;

    for (const metric of childMetrics) {
      if (metric.flexBasis === 'auto') {
        totalFlexBasis += metric.mainSize;
      } else if (typeof metric.flexBasis === 'number') {
        totalFlexBasis += metric.flexBasis;
      }
      totalFlexGrow += metric.flexGrow;
    }

    const remainingSpace = Math.max(0, availableMainSpace - totalFlexBasis - totalGap);

    // Distribute remaining space
    for (const metric of childMetrics) {
      if (metric.flexGrow > 0 && totalFlexGrow > 0) {
        metric.mainSize += (remainingSpace * metric.flexGrow) / totalFlexGrow;
      }
      metric.mainSize = Math.min(Math.max(metric.mainSize, metric.minMain), metric.maxMain);
    }

    // Justify content
    let mainStart = 0;
    const usedMainSpace = childMetrics.reduce((sum, m) => sum + m.mainSize, 0) + totalGap;
    const freeSpace = Math.max(0, availableMainSpace - usedMainSpace);

    switch (justifyContent) {
      case 'flex-start':
        mainStart = 0;
        break;
      case 'flex-end':
        mainStart = freeSpace;
        break;
      case 'center':
        mainStart = freeSpace / 2;
        break;
      case 'space-between':
        mainStart = 0;
        break;
      case 'space-around':
        mainStart = freeSpace / (children.length * 2);
        break;
      case 'space-evenly':
        mainStart = freeSpace / (children.length + 1);
        break;
      case 'stretch':
        mainStart = 0;
        break;
    }

    // Layout children
    const results: LayoutResult[] = [];
    let currentMain = mainStart;
    let maxCross = 0;

    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      const metric = childMetrics[i];
      if (!child || !metric) continue;
      const childStyle = child.style;

      const childContentWidth = isRow ? metric.mainSize : contentWidth;
      const childContentHeight = isRow ? contentHeight : metric.mainSize;

      const childResult = this.computeLayout(child, childContentWidth, childContentHeight);

      // Position child
      if (isRow) {
        childResult.x = currentMain + padding.left + border.left + margin.left;
        childResult.y = padding.top + border.top + margin.top;
      } else {
        childResult.x = padding.left + border.left + margin.left;
        childResult.y = currentMain + padding.top + border.top + margin.top;
      }

      // Align items in cross axis
      const crossSize = isRow ? childResult.height : childResult.width;
      const availableCross = isRow ? contentHeight : contentWidth;

      switch (alignItems) {
        case 'flex-start':
          // Already at start
          break;
        case 'flex-end':
          if (isRow) {
            childResult.y += availableCross - crossSize;
          } else {
            childResult.x += availableCross - crossSize;
          }
          break;
        case 'center':
          if (isRow) {
            childResult.y += (availableCross - crossSize) / 2;
          } else {
            childResult.x += (availableCross - crossSize) / 2;
          }
          break;
        case 'stretch':
          // Stretch to fill cross axis
          if (isRow) {
            childResult.height = availableCross;
          } else {
            childResult.width = availableCross;
          }
          break;
        case 'baseline':
          // Baseline alignment - simplified
          break;
      }

      results.push(childResult);
      currentMain += metric.mainSize + mainGap;
      maxCross = Math.max(maxCross, crossSize);
    }

    return results;
  }

  /**
   * Resolve a Taffy dimension to a number
   */
  private resolveDimension(dim: TaffyLengthPercentage | undefined, base: number): number | undefined {
    if (!dim) return undefined;
    switch (dim.type) {
      case 'points':
        return dim.value;
      case 'percent':
        return (dim.value / 100) * base;
      case 'auto':
        return undefined;
      case 'minContent':
      case 'maxContent':
      case 'fitContent':
        return undefined; // Would need text measurement
      default:
        return undefined;
    }
  }

  /**
   * Apply computed layout to native elements
   */
  applyLayout(root: TaffyNode): void {
    const applyToElement = (node: TaffyNode, parentX = 0, parentY = 0) => {
      if (node.data && node.layout) {
        const el = node.data as NativeElement;
        const layout = node.layout;

        // Set position
        if (el && el.style) {
          el.style['left'] = `${parentX + layout.x}px`;
          el.style['top'] = `${parentY + layout.y}px`;
          el.style['width'] = `${layout.width}px`;
          el.style['height'] = `${layout.height}px`;
        }
      }

      for (const child of node.children ?? []) {
        applyToElement(
          child,
          parentX + (node.layout?.x || 0),
          parentY + (node.layout?.y || 0),
        );
      }
    };

    applyToElement(root);
  }

  /**
   * Set children for a node
   */
  setChildren(parent: TaffyNode, children: TaffyNode[]): void {
    parent.children = children;
  }
}