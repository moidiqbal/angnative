/**
 * native-css-engine.ts — TypeScript bindings for the Rust Native CSS Engine.
 *
 * Provides native Flexbox/Grid layout via Taffy and Tailwind JIT compilation
 * directly in the QuickJS runtime on Android/iOS/Desktop.
 */

import type { NativeElement } from './native-element.js';

/** Native CSS Engine API exposed via `na.css.*` in the QuickJS runtime */
export interface NativeCssEngine {
  /** Create a new native node with initial CSS styles */
  createNode(cssText: string): number;
  /** Update CSS styles for a node */
  setStyles(nodeId: number, cssText: string): void;
  /** Set parent-child relationship in the layout tree */
  appendChild(parentId: number, childId: number): void;
  /** Compute layout for all dirty nodes */
  computeLayout(): Array<{ nodeId: number; x: number; y: number; width: number; height: number }>;
  /** Get computed layout for a node */
  getLayout(nodeId: number): { x: number; y: number; width: number; height: number } | null;
  /** Remove a node from the layout tree */
  removeNode(nodeId: number): void;
}

/** Tailwind JIT Engine API exposed via `na.tailwind.*` in the QuickJS runtime */
export interface TailwindEngine {
  /** Compile space-separated Tailwind classes to native style properties */
  compile(classes: string): Array<[property: string, value: string]>;
  /** Configure the Tailwind engine with a custom theme */
  configure(configJson: string): void;
}

/** Native CSS + Tailwind API namespace */
export interface NaCssApi {
  css: NativeCssEngine;
  tailwind: TailwindEngine;
}

/** Style property that can be set on native elements */
export interface NaStyleProperty {
  /** CSS property name (e.g., "flex-direction", "gap", "width") */
  property: string;
  /** CSS property value (e.g., "column", "1rem", "100%") */
  value: string;
}

/** Layout result from native CSS engine */
export interface NaLayoutResult {
  nodeId: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Tailwind configuration theme */
export interface TailwindTheme {
  colors: Record<string, string>;
  spacing: Record<string, string>;
  fontSize: Record<string, string>;
  borderRadius: Record<string, string>;
  boxShadow: Record<string, string>;
}

/** Tailwind configuration */
export interface TailwindConfig {
  theme: TailwindTheme;
  content: string[];
  plugins: string[];
}

/** Default Tailwind theme (matches Rust default) */
export const DEFAULT_TAILWIND_THEME: TailwindTheme = {
  colors: {
    transparent: 'transparent',
    current: 'currentColor',
    black: '#000',
    white: '#fff',
  },
  spacing: {
    '0': '0',
    px: '1px',
    '0.5': '0.125rem',
    '1': '0.25rem',
    '1.5': '0.375rem',
    '2': '0.5rem',
    '2.5': '0.625rem',
    '3': '0.75rem',
    '3.5': '0.875rem',
    '4': '1rem',
    '5': '1.25rem',
    '6': '1.5rem',
    '7': '1.75rem',
    '8': '2rem',
    '9': '2.25rem',
    '10': '2.5rem',
    '11': '2.75rem',
    '12': '3rem',
    '14': '3.5rem',
    '16': '4rem',
    '20': '5rem',
    '24': '6rem',
    '28': '7rem',
    '32': '8rem',
    '36': '9rem',
    '40': '10rem',
    '44': '11rem',
    '48': '12rem',
    '52': '13rem',
    '56': '14rem',
    '60': '15rem',
    '64': '16rem',
    '72': '18rem',
    '80': '20rem',
    '96': '24rem',
  },
  fontSize: {},
  borderRadius: {
    none: '0',
    sm: '0.125rem',
    DEFAULT: '0.25rem',
    md: '0.25rem',
    lg: '0.5rem',
    xl: '0.75rem',
    '2xl': '1rem',
    '3xl': '1.5rem',
    full: '9999px',
  },
  boxShadow: {},
};

/** Default Tailwind config */
export const DEFAULT_TAILWIND_CONFIG: TailwindConfig = {
  theme: DEFAULT_TAILWIND_THEME,
  content: [],
  plugins: [],
};

/**
 * Get the native CSS + Tailwind API from the QuickJS runtime.
 * Returns null if not available (e.g., on Web platform).
 */
export function getNaCssApi(): NaCssApi | null {
  if (typeof globalThis !== 'undefined' && (globalThis as any).na?.css) {
    return (globalThis as any).na as NaCssApi;
  }
  return null;
}

/**
 * Create a native node with CSS styles using the Rust Taffy engine.
 * @param cssText CSS styles string (e.g., "display: flex; flex-direction: column; gap: 16px;")
 * @returns Native node ID for use with appendChild, setStyles, etc.
 */
export function naCssCreateNode(cssText: string): number | null {
  const api = getNaCssApi();
  if (!api) return null;
  return api.css.createNode(cssText);
}

/**
 * Update CSS styles for a native node.
 * @param nodeId Node ID returned by createNode
 * @param cssText CSS styles string
 */
export function naCssSetStyles(nodeId: number, cssText: string): void {
  const api = getNaCssApi();
  if (!api) return;
  api.css.setStyles(nodeId, cssText);
}

/**
 * Append a child node to a parent in the layout tree.
 * @param parentId Parent node ID
 * @param childId Child node ID
 */
export function naCssAppendChild(parentId: number, childId: number): void {
  const api = getNaCssApi();
  if (!api) return;
  api.css.appendChild(parentId, childId);
}

/**
 * Compute layout for all dirty nodes in the tree.
 * @returns Array of layout results for each node
 */
export function naCssComputeLayout(): Array<NaLayoutResult> | null {
  const api = getNaCssApi();
  if (!api) return null;
  return api.css.computeLayout();
}

/**
 * Get computed layout for a specific node.
 * @param nodeId Node ID
 * @returns Layout object or null if not computed
 */
export function naCssGetLayout(nodeId: number): NaLayoutResult | null {
  const api = getNaCssApi();
  if (!api) return null;
  const layout = api.css.getLayout(nodeId);
  if (!layout) return null;
  return { nodeId, ...layout };
}

/**
 * Remove a node from the layout tree.
 * @param nodeId Node ID to remove
 */
export function naCssRemoveNode(nodeId: number): void {
  const api = getNaCssApi();
  if (!api) return;
  api.css.removeNode(nodeId);
}

/**
 * Compile Tailwind utility classes to native style properties.
 * @param classes Space-separated Tailwind classes (e.g., "flex flex-col gap-4 p-4")
 * @returns Array of [property, value] pairs
 */
export function naTailwindCompile(classes: string): Array<[string, string]> | null {
  const api = getNaCssApi();
  if (!api) return null;
  return api.tailwind.compile(classes);
}

/**
 * Configure the Tailwind JIT engine with a custom theme.
 * @param configJson JSON string of TailwindConfig
 */
export function naTailwindConfigure(configJson: string): void {
  const api = getNaCssApi();
  if (!api) return;
  api.tailwind.configure(configJson);
}

/**
 * Apply Tailwind classes to a native element by compiling and setting styles.
 * @param element Native element (from na.createElement or component)
 * @param classes Tailwind classes string
 */
export function applyTailwindClasses(element: NativeElement, classes: string): void {
  const styles = naTailwindCompile(classes);
  if (!styles) return;
  
  for (const [property, value] of styles) {
    element.style[property as any] = value;
  }
}

/**
 * Apply CSS text to a native element using the native CSS engine.
 * @param element Native element
 * @param cssText CSS styles string
 */
export function applyNativeCss(element: NativeElement, cssText: string): void {
  const api = getNaCssApi();
  if (!api) {
    // Fallback: apply directly to element.style
    const styles = parseCssText(cssText);
    for (const [property, value] of Object.entries(styles)) {
      element.style[property as any] = value;
    }
    return;
  }
  
  // Create a native node if needed
  if (!element._naNodeId) {
    element._naNodeId = api.css.createNode(cssText);
  } else {
    api.css.setStyles(element._naNodeId, cssText);
  }
}

/** Parse simple CSS text into property-value pairs (fallback for web) */
function parseCssText(cssText: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const part of cssText.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [prop, val] = trimmed.split(':');
    if (prop && val) {
      result[prop.trim()] = val.trim();
    }
  }
  return result;
}