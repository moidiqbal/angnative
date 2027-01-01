/**
 * Tailwind CSS JIT Compiler for AngNative
 *
 * Compiles Tailwind utility classes to native styles at runtime.
 * Generates Taffy-compatible style objects from Tailwind classes.
 */

import type { TaffyStyle, TaffyDimension, TaffyLengthPercentage, TaffyLengthPercentageAuto } from '../taffy/taffy-engine.js';

/** Tailwind configuration */
export interface TailwindConfig {
  content?: string[];
  theme?: TailwindTheme;
  plugins?: TailwindPlugin[];
  corePlugins?: Record<string, boolean>;
  prefix?: string;
  important?: boolean | string;
  separator?: string;
}

/** Tailwind theme configuration */
export interface TailwindTheme {
  screens?: Record<string, string>;
  colors?: Record<string, string | Record<string, string>>;
  spacing?: Record<string, string>;
  fontSize?: Record<string, string | [string, { lineHeight?: string; letterSpacing?: string }]>;
  fontFamily?: Record<string, string[]>;
  fontWeight?: Record<string, number | string>;
  lineHeight?: Record<string, string | number>;
  letterSpacing?: Record<string, string>;
  borderRadius?: Record<string, string>;
  borderWidth?: Record<string, string>;
  boxShadow?: Record<string, string>;
  opacity?: Record<string, string | number>;
  zIndex?: Record<string, string | number>;
  transitionDuration?: Record<string, string>;
  transitionTimingFunction?: Record<string, string>;
  animation?: Record<string, string>;
  transform?: Record<string, string>;
  extend?: Partial<TailwindTheme>;
}

/** Tailwind plugin */
export interface TailwindPlugin {
  name: string;
  handler: (api: TailwindPluginAPI) => void;
}

/** Tailwind plugin API */
export interface TailwindPluginAPI {
  addUtilities: (utilities: Record<string, Record<string, string>>) => void;
  addComponents: (components: Record<string, Record<string, string>>) => void;
  addBase: (base: Record<string, Record<string, string>>) => void;
  addVariant: (name: string, definition: (css: string) => string) => void;
  theme: (path: string) => any;
  config: (path: string) => any;
  prefix: (selector: string) => string;
}

/** Parsed Tailwind class */
export interface TailwindClass {
  base: string;
  variant?: string;
  value?: string;
  important: boolean;
}

/** JIT compilation result */
export interface JITResult {
  styles: TaffyStyle;
  classes: TailwindClass[];
  warnings: string[];
}

/**
 * Tailwind JIT Compiler
 *
 * Compiles Tailwind utility classes to Taffy style objects.
 * Supports a subset of Tailwind utilities relevant for native layout.
 */
export class TailwindJIT {
  private config: TailwindConfig;
  private classCache = new Map<string, JITResult>();
  private theme: TailwindTheme;

  constructor(config: TailwindConfig = {}) {
    this.config = {
      prefix: '',
      separator: ':',
      important: false,
      ...config,
    };
    this.theme = this.mergeTheme(config.theme || {});
  }

  /**
   * Compile a space-separated string of Tailwind classes to Taffy styles
   */
  compile(classString: string): JITResult {
    const cacheKey = classString;
    const cached = this.classCache.get(cacheKey);
    if (cached) return cached;

    const classes = classString.trim().split(/\s+/).filter(Boolean);
    const result: JITResult = {
      styles: {},
      classes: [],
      warnings: [],
    };

    for (const cls of classes) {
      const parsed = this.parseClass(cls);
      if (parsed) {
        result.classes.push(parsed);
        if (parsed.variant) {
          result.warnings.push(`Skipped unsupported variant in ${cls}`);
          continue;
        }
        const styles = this.classToStyles(parsed);
        Object.assign(result.styles, styles);
      }
    }

    this.classCache.set(cacheKey, result);
    return result;
  }

  /**
   * Parse a single Tailwind class
   */
  private parseClass(cls: string): TailwindClass | null {
    // Handle important prefix
    let important = false;
    let working = cls;
    if (working.startsWith('!')) {
      important = true;
      working = working.slice(1);
    }

    // Handle variants (hover:, focus:, etc.)
    let variant: string | undefined;
    const variantMatch = working.match(/^([a-z-]+):(.+)$/);
    if (variantMatch && variantMatch[1]) {
      variant = variantMatch[1];
      working = variantMatch[2] ?? '';
    }

    // Handle arbitrary values [value]
    let value: string | undefined;
    const arbitraryMatch = working.match(/^(.+)-\[(.+)\]$/);
    if (arbitraryMatch && arbitraryMatch[1]) {
      working = arbitraryMatch[1];
      value = arbitraryMatch[2]?.replace(/_/g, ' ') ?? '';
    }

    return {
      base: working,
      variant,
      value,
      important,
    };
  }

  /**
   * Convert a parsed Tailwind class to Taffy styles
   */
  private classToStyles(parsed: TailwindClass): TaffyStyle {
    const { base, variant, value, important } = parsed;
    const styles: TaffyStyle = {};

    // Layout utilities
    if (base === 'flex') styles.display = 'flex';
    else if (base === 'grid') styles.display = 'grid';
    else if (base === 'block') styles.display = 'flex'; // Map block to flex for native
    else if (base === 'inline-flex') styles.display = 'flex';
    else if (base === 'inline-grid') styles.display = 'grid';
    else if (base === 'hidden') styles.display = 'none';

    // Flex direction
    else if (base === 'flex-row') styles.flexDirection = 'row';
    else if (base === 'flex-row-reverse') styles.flexDirection = 'row-reverse';
    else if (base === 'flex-col') styles.flexDirection = 'column';
    else if (base === 'flex-col-reverse') styles.flexDirection = 'column-reverse';

    // Flex wrap
    else if (base === 'flex-wrap') styles.flexWrap = 'wrap';
    else if (base === 'flex-nowrap') styles.flexWrap = 'nowrap';
    else if (base === 'flex-wrap-reverse') styles.flexWrap = 'wrap-reverse';

    // Justify content
    else if (base === 'justify-start') styles.justifyContent = 'flex-start';
    else if (base === 'justify-end') styles.justifyContent = 'flex-end';
    else if (base === 'justify-center') styles.justifyContent = 'center';
    else if (base === 'justify-between') styles.justifyContent = 'space-between';
    else if (base === 'justify-around') styles.justifyContent = 'space-around';
    else if (base === 'justify-evenly') styles.justifyContent = 'space-evenly';

    // Align items
    else if (base === 'items-start') styles.alignItems = 'flex-start';
    else if (base === 'items-end') styles.alignItems = 'flex-end';
    else if (base === 'items-center') styles.alignItems = 'center';
    else if (base === 'items-baseline') styles.alignItems = 'baseline';
    else if (base === 'items-stretch') styles.alignItems = 'stretch';

    // Align self
    else if (base === 'self-auto') styles.alignSelf = 'auto';
    else if (base === 'self-start') styles.alignSelf = 'flex-start';
    else if (base === 'self-end') styles.alignSelf = 'flex-end';
    else if (base === 'self-center') styles.alignSelf = 'center';
    else if (base === 'self-stretch') styles.alignSelf = 'stretch';
    else if (base === 'self-baseline') styles.alignSelf = 'baseline';

    // Align content
    else if (base === 'content-start') styles.alignContent = 'flex-start';
    else if (base === 'content-end') styles.alignContent = 'flex-end';
    else if (base === 'content-center') styles.alignContent = 'center';
    else if (base === 'content-between') styles.alignContent = 'space-between';
    else if (base === 'content-around') styles.alignContent = 'space-around';
    else if (base === 'content-evenly') styles.alignContent = 'space-evenly';

    // Flex
    else if (base === 'flex-1') styles.flex = '1 1 0%';
    else if (base === 'flex-auto') styles.flex = '1 1 auto';
    else if (base === 'flex-initial') styles.flex = '0 1 auto';
    else if (base === 'flex-none') styles.flex = 'none';
    else if (base.startsWith('flex-') && !['flex-row', 'flex-col', 'flex-wrap', 'flex-nowrap'].some(p => base.startsWith(p))) {
      const flexVal = base.slice(5);
      if (!isNaN(Number(flexVal))) {
        styles.flexGrow = Number(flexVal);
      }
    }

    // Gap
    else if (base.startsWith('gap-')) {
      const gapVal = this.resolveSpacing(base.slice(4));
      if (gapVal !== null) styles.gap = gapVal;
    }
    else if (base.startsWith('gap-x-')) {
      const gapVal = this.resolveSpacing(base.slice(6));
      if (gapVal !== null) styles.columnGap = gapVal;
    }
    else if (base.startsWith('gap-y-')) {
      const gapVal = this.resolveSpacing(base.slice(6));
      if (gapVal !== null) styles.rowGap = gapVal;
    }

    // Padding
    else if (base.startsWith('p-')) {
      const padVal = this.resolveSpacing(base.slice(2));
      if (padVal !== null) {
        styles.paddingTop = padVal;
        styles.paddingRight = padVal;
        styles.paddingBottom = padVal;
        styles.paddingLeft = padVal;
      }
    }
    else if (base.startsWith('px-')) {
      const padVal = this.resolveSpacing(base.slice(3));
      if (padVal !== null) {
        styles.paddingLeft = padVal;
        styles.paddingRight = padVal;
      }
    }
    else if (base.startsWith('py-')) {
      const padVal = this.resolveSpacing(base.slice(3));
      if (padVal !== null) {
        styles.paddingTop = padVal;
        styles.paddingBottom = padVal;
      }
    }
    else if (base.startsWith('pt-')) {
      const padVal = this.resolveSpacing(base.slice(3));
      if (padVal !== null) styles.paddingTop = padVal;
    }
    else if (base.startsWith('pr-')) {
      const padVal = this.resolveSpacing(base.slice(3));
      if (padVal !== null) styles.paddingRight = padVal;
    }
    else if (base.startsWith('pb-')) {
      const padVal = this.resolveSpacing(base.slice(3));
      if (padVal !== null) styles.paddingBottom = padVal;
    }
    else if (base.startsWith('pl-')) {
      const padVal = this.resolveSpacing(base.slice(3));
      if (padVal !== null) styles.paddingLeft = padVal;
    }

    // Margin
    else if (base.startsWith('m-')) {
      const marginVal = this.resolveSpacing(base.slice(2));
      if (marginVal !== null) {
        styles.marginTop = marginVal;
        styles.marginRight = marginVal;
        styles.marginBottom = marginVal;
        styles.marginLeft = marginVal;
      }
    }
    else if (base.startsWith('mx-')) {
      const marginVal = this.resolveSpacing(base.slice(3));
      if (marginVal !== null) {
        styles.marginLeft = marginVal;
        styles.marginRight = marginVal;
      }
    }
    else if (base.startsWith('my-')) {
      const marginVal = this.resolveSpacing(base.slice(3));
      if (marginVal !== null) {
        styles.marginTop = marginVal;
        styles.marginBottom = marginVal;
      }
    }
    else if (base.startsWith('mt-')) {
      const marginVal = this.resolveSpacing(base.slice(3));
      if (marginVal !== null) styles.marginTop = marginVal;
    }
    else if (base.startsWith('mr-')) {
      const marginVal = this.resolveSpacing(base.slice(3));
      if (marginVal !== null) styles.marginRight = marginVal;
    }
    else if (base.startsWith('mb-')) {
      const marginVal = this.resolveSpacing(base.slice(3));
      if (marginVal !== null) styles.marginBottom = marginVal;
    }
    else if (base.startsWith('ml-')) {
      const marginVal = this.resolveSpacing(base.slice(3));
      if (marginVal !== null) styles.marginLeft = marginVal;
    }

    // Width/Height
    else if (base.startsWith('w-')) {
      const widthVal = this.resolveDimension(base.slice(2));
      if (widthVal !== null) styles.width = widthVal;
    }
    else if (base.startsWith('h-')) {
      const heightVal = this.resolveDimension(base.slice(2));
      if (heightVal !== null) styles.height = heightVal;
    }
    else if (base.startsWith('min-w-')) {
      const val = this.resolveDimension(base.slice(6));
      if (val !== null) styles.minWidth = val;
    }
    else if (base.startsWith('min-h-')) {
      const val = this.resolveDimension(base.slice(6));
      if (val !== null) styles.minHeight = val;
    }
    else if (base.startsWith('max-w-')) {
      const val = this.resolveDimension(base.slice(6));
      if (val !== null) styles.maxWidth = val;
    }
    else if (base.startsWith('max-h-')) {
      const val = this.resolveDimension(base.slice(6));
      if (val !== null) styles.maxHeight = val;
    }

    // Position
    else if (base === 'relative') styles.position = 'relative';
    else if (base === 'absolute') styles.position = 'absolute';
    else if (base === 'fixed') styles.position = 'absolute'; // Map fixed to absolute
    else if (base === 'sticky') styles.position = 'relative'; // Map sticky to relative
    else if (base === 'inset-0') {
      styles.insetTop = { type: 'points', value: 0 };
      styles.insetRight = { type: 'points', value: 0 };
      styles.insetBottom = { type: 'points', value: 0 };
      styles.insetLeft = { type: 'points', value: 0 };
    }

    // Overflow
    else if (base === 'overflow-auto') {
      styles.overflowX = 'auto';
      styles.overflowY = 'auto';
    }
    else if (base === 'overflow-hidden') {
      styles.overflowX = 'hidden';
      styles.overflowY = 'hidden';
    }
    else if (base === 'overflow-scroll') {
      styles.overflowX = 'scroll';
      styles.overflowY = 'scroll';
    }
    else if (base === 'overflow-x-auto') styles.overflowX = 'auto';
    else if (base === 'overflow-y-auto') styles.overflowY = 'auto';

    // Aspect ratio
    else if (base.startsWith('aspect-')) {
      const ratio = base.slice(7);
      if (ratio.includes('/')) {
        const parts = ratio.split('/');
        const w = Number(parts[0]);
        const h = Number(parts[1]);
        if (!isNaN(w) && !isNaN(h) && h !== 0) styles.aspectRatio = w / h;
      }
    }

    return styles;
  }

  /**
   * Resolve Tailwind spacing value to Taffy dimension
   */
  private resolveSpacing(key: string): TaffyLengthPercentage | null {
    const spacing = this.theme.spacing || {};
    if (spacing[key]) {
      const val = spacing[key];
      if (val.endsWith('rem')) {
        return { type: 'points', value: parseFloat(val) * 16 };
      }
      if (val.endsWith('px')) {
        return { type: 'points', value: parseFloat(val) };
      }
    }
    // Handle numeric keys (Tailwind spacing scale)
    const num = Number(key);
    if (!isNaN(num)) {
      return { type: 'points', value: num * 4 }; // 1 unit = 4px = 0.25rem
    }
    return null;
  }

  /**
   * Resolve Tailwind dimension to Taffy dimension
   */
  private resolveDimension(key: string): TaffyLengthPercentageAuto | null {
    // Handle full, screen, etc.
    if (key === 'full') return { type: 'percent', value: 100 };
    if (key === 'screen') return { type: 'percent', value: 100 };
    if (key === 'auto') return { type: 'auto' };

    // Handle fractions
    if (key.includes('/')) {
      const parts = key.split('/');
      const num = Number(parts[0]);
      const den = Number(parts[1]);
      if (!isNaN(num) && !isNaN(den) && den !== 0) {
        return { type: 'percent', value: (num / den) * 100 };
      }
    }

    // Handle spacing
    const spacing = this.resolveSpacing(key);
    if (spacing) return spacing;

    // Handle arbitrary values
    if (key.startsWith('[') && key.endsWith(']')) {
      const val = key.slice(1, -1);
      if (val.endsWith('px')) return { type: 'points', value: parseFloat(val) };
      if (val.endsWith('rem')) return { type: 'points', value: parseFloat(val) * 16 };
      if (val.endsWith('%')) return { type: 'percent', value: parseFloat(val) };
    }

    return null;
  }

  /**
   * Merge theme with defaults
   */
  private mergeTheme(userTheme: Partial<TailwindTheme>): TailwindTheme {
    const defaultTheme: TailwindTheme = {
      spacing: {
        '0': '0',
        '1': '0.25rem',
        '2': '0.5rem',
        '3': '0.75rem',
        '4': '1rem',
        '5': '1.25rem',
        '6': '1.5rem',
        '8': '2rem',
        '10': '2.5rem',
        '12': '3rem',
        '16': '4rem',
        '20': '5rem',
        '24': '6rem',
        '32': '8rem',
        '40': '10rem',
        '48': '12rem',
        '56': '14rem',
        '64': '16rem',
      },
      colors: {},
      fontSize: {},
      fontFamily: {},
      fontWeight: {},
      lineHeight: {},
      borderRadius: {},
      borderWidth: {},
      boxShadow: {},
      opacity: {},
      zIndex: {},
      transitionDuration: {},
      transitionTimingFunction: {},
      animation: {},
      transform: {},
    };

    if (userTheme.extend) {
      for (const key of Object.keys(defaultTheme) as Array<keyof TailwindTheme>) {
        if (userTheme.extend[key]) {
          (defaultTheme[key] as any) = { ...(defaultTheme[key] as any), ...(userTheme.extend[key] as any) };
        }
      }
    }

    for (const key of Object.keys(userTheme) as Array<keyof TailwindTheme>) {
      if (key !== 'extend') {
        (defaultTheme[key] as any) = { ...(defaultTheme[key] as any), ...(userTheme[key] as any) };
      }
    }

    return defaultTheme;
  }

  /**
   * Clear the compilation cache
   */
  clearCache(): void {
    this.classCache.clear();
  }

  /**
   * Get the current theme
   */
  getTheme(): TailwindTheme {
    return this.theme;
  }
}