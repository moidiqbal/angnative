/**
 * native-style-engine.ts - Native Style Engine for AngNative.
 *
 * High-level API that combines Taffy layout engine, Tailwind JIT,
 * and CSS parsing to provide a complete styling solution for native rendering.
 */

import { TaffyLayoutEngine, type LayoutNodeInput, type LayoutResult } from '../taffy/taffy-engine.js';
import { TailwindJIT, type TailwindConfig } from '../tailwind/tailwind-jit.js';
import { CSSParser } from '../parser/css-parser.js';
import { StyleSheet, createStyleSheet } from '../stylesheet/stylesheet.js';
import type { NativeElement } from '@angnative/core';

/** Native Style Engine options */
export interface StyleEngineOptions {
  taffy?: {
    useWasm?: boolean;
    wasmPath?: string;
  };
  tailwind?: TailwindConfig;
  baseStyles?: Record<string, any>;
  css?: string;
}

/** Computed style result for an element */
export interface ComputedStyle {
  taffy: any; // Taffy style object
  tailwind: any[];
  css: any;
  layout?: any;
}

/** Element style context */
export interface StyleContext {
  element: NativeElement;
  selector: string;
  tailwindClasses: string;
  inlineStyles: Record<string, string>;
  cssRules: string;
}

/**
 * Native Style Engine - main entry point for styling
 */
export class NativeStyleEngine {
  private taffyEngine: TaffyLayoutEngine;
  private tailwindJIT: TailwindJIT;
  private styleSheet: any; // StyleSheet
  private styleCache = new Map<string, any>();
  private initialized = false;

  constructor(options: StyleEngineOptions = {}) {
    this.taffyEngine = new TaffyLayoutEngine();
    this.tailwindJIT = new TailwindJIT(options.tailwind);
    this.styleSheet = new StyleSheet({ css: options.css, baseStyles: options.baseStyles });
  }

  /**
   * Initialize the engine
   */
  async init(): Promise<void> {
    // Initialization logic
  }

  /**
   * Compute complete styles for an element
   */
  computeStyles(context: StyleContext): ComputedStyle {
    const cacheKey = `${context.selector}|${context.tailwindClasses}|${JSON.stringify(context.inlineStyles)}`;

    const cached = this.styleCache.get(cacheKey);
    if (cached) return cached;

    // 1. Tailwind JIT compilation
    const tailwindResult = this.tailwindJIT.compile(context.tailwindClasses);

    // 2. CSS stylesheet resolution
    const cssStyles = this.styleSheet.computeStyles(context.selector);

    // 3. Inline styles (highest priority)
    const inlineStyles = this.parseInlineStyles(context.inlineStyles);

    // Merge all styles (priority: inline > context > tailwind > css > base)
    const mergedStyles = this.mergeStyles(
      {},
      cssStyles,
      tailwindResult.styles,
      context.inlineStyles,
    );

    const result: ComputedStyle = {
      taffy: mergedStyles,
      tailwind: tailwindResult.classes,
      css: mergedStyles,
    };

    this.styleCache.set(cacheKey, result);
    return result;
  }

  /**
   * Compute and apply layout for an element tree
   */
  computeLayout(
    rootContext: StyleContext,
    childrenContexts: StyleContext[],
    availableWidth: number,
    availableHeight: number,
  ): any {
    // Build Taffy node tree
    const rootNode = this.buildTaffyTree(rootContext, childrenContexts);

    // Compute layout
    const layout = this.taffyEngine.computeLayout(rootNode, availableWidth, availableHeight);

    // Apply layout to native elements
    this.taffyEngine.applyLayout(rootNode);

    return layout;
  }

  /**
   * Build Taffy node tree from style contexts
   */
  private buildTaffyTree(
    rootContext: StyleContext,
    childrenContexts: StyleContext[],
  ): any {
    const rootStyles = this.computeStyles(rootContext);
    const rootNode = this.taffyEngine.createNode(rootStyles.taffy, [], rootContext.element);

    // Group children by parent (simplified - assumes flat list with root as parent)
    for (const childContext of childrenContexts) {
      const childStyles = this.computeStyles(childContext);
      const childNode = this.taffyEngine.createNode(childStyles.taffy, [], childContext.element);
      this.taffyEngine.setChildren(rootNode, [childNode]);
    }

    return rootNode;
  }

  /**
   * Parse inline styles object to Taffy styles
   */
  private parseInlineStyles(styles: Record<string, string>): any {
    const result: any = {};

    for (const [prop, value] of Object.entries(styles)) {
      const camelProp = prop.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
      // Simplified inline style application - apply directly to result
      result[camelProp] = value;
    }

    return result;
  }

  /**
   * Merge multiple style objects with proper priority
   */
  private mergeStyles(...styleObjects: any[]): any {
    const result: any = {};

    for (const styles of styleObjects) {
      for (const [key, value] of Object.entries(styles)) {
        if (value !== undefined && value !== null) {
          result[key] = value;
        }
      }
    }

    return result;
  }

  /**
   * Add CSS to the stylesheet
   */
  addCSS(css: string): void {
    this.styleSheet.addCSS(css);
    this.styleCache.clear(); // Invalidate cache
  }

  /**
   * Add Tailwind config
   */
  setTailwindConfig(config: any): void {
    this.tailwindJIT = new TailwindJIT(config);
    this.styleCache.clear();
  }

  /**
   * Get Taffy engine instance
   */
  getTaffyEngine() {
    return this.taffyEngine;
  }

  /**
   * Get Tailwind JIT instance
   */
  getTailwindJIT() {
    return this.tailwindJIT;
  }

  /**
   * Get StyleSheet instance
   */
  getStyleSheet() {
    return this.styleSheet;
  }

  /**
   * Clear all caches
   */
  clearCache(): void {
    this.styleCache.clear();
    this.tailwindJIT.clearCache();
  }

  /**
   * Create a style context for an element
   */
  createContext(element: NativeElement, selector: string): StyleContext {
    return {
      element,
      selector,
      tailwindClasses: '',
      inlineStyles: {},
      cssRules: '',
    };
  }
}

/**
 * Create a NativeStyleEngine with default options
 */
export function createStyleEngine(options: StyleEngineOptions = {}): NativeStyleEngine {
  return new NativeStyleEngine(options);
}