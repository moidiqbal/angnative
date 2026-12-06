/**
 * Native Style Engine for AngNative
 *
 * High-level API that combines Taffy layout engine, Tailwind JIT,
 * and CSS parsing to provide a complete styling solution for native rendering.
 */

import { TaffyEngine } from '../taffy/taffy-engine.js';
import type { TaffyNode, TaffyStyle, LayoutResult } from '../taffy/taffy-engine.js';
import { TailwindJIT } from '../tailwind/tailwind-jit.js';
import type { TailwindConfig, TailwindClass } from '../tailwind/tailwind-jit.js';
import { StyleSheet, createStyleSheet } from '../stylesheet/stylesheet.js';
import type { StyleSheetOptions } from '../stylesheet/stylesheet.js';
import { CSSParser, parseCSSToTaffy } from '../parser/css-parser.js';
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
  taffy: TaffyStyle;
  tailwind: TailwindClass[];
  css: any;
  layout?: LayoutResult;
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
  private taffyEngine: TaffyEngine;
  private tailwindJIT: TailwindJIT;
  private styleSheet: StyleSheet;
  private styleCache = new Map<string, ComputedStyle>();
  private initialized = false;

  constructor(options: StyleEngineOptions = {}) {
    this.taffyEngine = new TaffyEngine(options.taffy);
    this.tailwindJIT = new TailwindJIT(options.tailwind);
    this.styleSheet = createStyleSheet(options.css || '', options.baseStyles);
  }

  /**
   * Initialize the engine
   */
  async init(): Promise<void> {
    if (this.initialized) return;
    await this.taffyEngine.init();
    this.initialized = true;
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

    // 4. CSS rules from context
    const contextStyles = context.cssRules ? parseCSSToTaffy(context.cssRules, context.selector) : {};

    // Merge all styles (priority: inline > context > tailwind > css > base)
    const mergedStyles = this.mergeStyles(
      {},
      cssStyles,
      tailwindResult.styles,
      contextStyles,
      inlineStyles,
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
  ): LayoutResult {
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
  ): TaffyNode {
    const rootStyles = this.computeStyles(rootContext);
    const rootNode = this.taffyEngine.createNode(rootStyles.taffy, [], rootContext.element);

    // Group children by parent (simplified - assumes flat list with root as parent)
    for (const childContext of childrenContexts) {
      const childStyles = this.computeStyles(childContext);
      const childNode = this.taffyEngine.createNode(childStyles.taffy, [], childContext.element);
      rootNode.children.push(childNode);
    }

    return rootNode;
  }

  /**
   * Parse inline styles object to Taffy styles
   */
  private parseInlineStyles(styles: Record<string, string>): TaffyStyle {
    const result: TaffyStyle = {};

    for (const [prop, value] of Object.entries(styles)) {
      const camelProp = prop.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
      // Use CSSParser logic
      const parser = new (require('../parser/css-parser.js').CSSParser)('');
      // Simplified inline style application
      (parser as any).applyDeclaration(result, { property: prop, value, important: false });
    }

    return result;
  }

  /**
   * Merge multiple style objects with proper priority
   */
  private mergeStyles(...styleObjects: TaffyStyle[]): TaffyStyle {
    const result: TaffyStyle = {};

    for (const styles of styleObjects) {
      for (const [key, value] of Object.entries(styles)) {
        if (value !== undefined && value !== null) {
          result[key as keyof TaffyStyle] = value;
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
  setTailwindConfig(config: TailwindConfig): void {
    this.tailwindJIT = new TailwindJIT(config);
    this.styleCache.clear();
  }

  /**
   * Get Taffy engine instance
   */
  getTaffyEngine(): TaffyEngine {
    return this.taffyEngine;
  }

  /**
   * Get Tailwind JIT instance
   */
  getTailwindJIT(): TailwindJIT {
    return this.tailwindJIT;
  }

  /**
   * Get StyleSheet instance
   */
  getStyleSheet(): StyleSheet {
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