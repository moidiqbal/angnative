/**
 * StyleSheet for AngNative
 *
 * Manages a collection of CSS rules and provides methods for
 * resolving styles for elements, including cascade and specificity.
 */

import { CSSParser } from '../parser/css-parser.js';
import type { CSSRule, ParsedStylesheet } from '../parser/css-parser.js';
import type { TaffyStyle } from '../taffy/taffy-engine.js';

/** StyleSheet options */
export interface StyleSheetOptions {
  css?: string;
  rules?: CSSRule[];
  baseStyles?: TaffyStyle;
}

/** Specificity tuple [inline, id, class, element] */
export type Specificity = [number, number, number, number];

/**
 * StyleSheet - manages CSS rules and computes styles for elements
 */
export class StyleSheet {
  private rules: CSSRule[] = [];
  private baseStyles: TaffyStyle;
  private parser: CSSParser;

  constructor(options: StyleSheetOptions = {}) {
    this.baseStyles = options.baseStyles || {};
    this.parser = new CSSParser('');

    if (options.css) {
      this.addCSS(options.css);
    }

    if (options.rules) {
      this.rules.push(...options.rules);
    }
  }

  /**
   * Add CSS string to the stylesheet
   */
  addCSS(css: string): void {
    this.parser = new CSSParser(css);
    const { rules, errors } = this.parser.parse();
    this.rules.push(...rules);

    if (errors.length > 0) {
      console.warn('[StyleSheet] CSS parsing errors:', errors);
    }
  }

  /**
   * Add a rule directly
   */
  addRule(rule: CSSRule): void {
    this.rules.push(rule);
  }

  /**
   * Compute styles for an element selector
   */
  computeStyles(elementSelector: string): TaffyStyle {
    const styles: TaffyStyle = { ...this.baseStyles };

    // Sort rules by specificity
    const sortedRules = [...this.rules].sort((a, b) => {
      const specA = this.calculateSpecificity(a.selector);
      const specB = this.calculateSpecificity(b.selector);
      return this.compareSpecificity(specA, specB);
    });

    for (const rule of sortedRules) {
      if (this.matchesSelector(rule.selector, elementSelector)) {
        for (const decl of rule.declarations) {
          this.applyDeclaration(styles, decl);
        }
      }
    }

    return styles;
  }

  /**
   * Calculate selector specificity
   * Returns [inline, id, class, element]
   */
  private calculateSpecificity(selector: string): Specificity {
    let ids = 0;
    let classes = 0;
    let elements = 0;

    // Count IDs
    const idMatches = selector.match(/#[\w-]+/g);
    if (idMatches) ids = idMatches.length;

    // Count classes, attributes, pseudo-classes
    const classMatches = selector.match(/\.[\w-]+/g);
    if (classMatches) classes += classMatches.length;

    const attrMatches = selector.match(/\[[^\]]+\]/g);
    if (attrMatches) classes += attrMatches.length;

    const pseudoMatches = selector.match(/:[a-z-]+/g);
    if (pseudoMatches) classes += pseudoMatches.length;

    // Count elements
    const elementMatches = selector.match(/^[a-z][\w-]*/);
    if (elementMatches) elements = 1;

    return [0, ids, classes, elements];
  }

  /**
   * Compare two specificities
   */
  private compareSpecificity(a: Specificity, b: Specificity): number {
    for (let i = 0; i < 4; i++) {
      const av = a[i] ?? 0;
      const bv = b[i] ?? 0;
      if (av !== bv) return bv - av; // Higher specificity first
    }
    return 0;
  }

  /**
   * Check if selector matches element
   */
  private matchesSelector(selector: string, elementSelector: string): boolean {
    const sel = selector.trim().toLowerCase();
    const el = elementSelector.trim().toLowerCase();

    if (sel === el) return true;
    if (sel.startsWith('.') && el.includes(sel.slice(1))) return true;
    if (sel.startsWith('#') && el.includes(sel.slice(1))) return true;

    // Handle compound selectors (e.g., "div.container")
    const parts = sel.split(/\s+/);
    for (const part of parts) {
      if (part.startsWith('.') && el.includes(part.slice(1))) return true;
      if (part.startsWith('#') && el.includes(part.slice(1))) return true;
      if (part === el) return true;
    }

    return false;
  }

  /**
   * Apply a declaration to styles
   */
  private applyDeclaration(styles: TaffyStyle, decl: { property: string; value: string; important: boolean }): void {
    const prop = decl.property.trim().toLowerCase();
    const value = decl.value.trim();

    // Only apply if not already set by higher specificity (important handled by sort order)
    if (prop in styles && !decl.important) return;

    // Same mapping as CSSParser
    switch (prop) {
      case 'display':
        if (value === 'flex') styles.display = 'flex';
        else if (value === 'grid') styles.display = 'grid';
        else if (value === 'none') styles.display = 'none';
        break;

      case 'flex-direction':
        if (['row', 'row-reverse', 'column', 'column-reverse'].includes(value)) {
          styles.flexDirection = value as any;
        }
        break;

      case 'flex-wrap':
        if (['nowrap', 'wrap', 'wrap-reverse'].includes(value)) {
          styles.flexWrap = value as any;
        }
        break;

      case 'justify-content':
        if (['flex-start', 'flex-end', 'center', 'space-between', 'space-around', 'space-evenly', 'stretch'].includes(value)) {
          styles.justifyContent = value as any;
        }
        break;

      case 'align-items':
        if (['flex-start', 'flex-end', 'center', 'baseline', 'stretch'].includes(value)) {
          styles.alignItems = value as any;
        }
        break;

      case 'align-self':
        if (['auto', 'flex-start', 'flex-end', 'center', 'baseline', 'stretch'].includes(value)) {
          styles.alignSelf = value as any;
        }
        break;

      case 'align-content':
        if (['flex-start', 'flex-end', 'center', 'space-between', 'space-around', 'stretch'].includes(value)) {
          styles.alignContent = value as any;
        }
        break;

      case 'flex-grow':
        styles.flexGrow = parseFloat(value) || 0;
        break;

      case 'flex-shrink':
        styles.flexShrink = parseFloat(value) || 1;
        break;

      case 'flex-basis':
        styles.flexBasis = this.parseDimension(value);
        break;

      case 'flex':
        styles.flex = value;
        break;

      case 'gap':
        styles.gap = this.parseDimension(value);
        break;

      case 'row-gap':
        styles.rowGap = this.parseDimension(value);
        break;

      case 'column-gap':
        styles.columnGap = this.parseDimension(value);
        break;

      case 'padding':
        styles.paddingTop = styles.paddingRight = styles.paddingBottom = styles.paddingLeft = this.parseDimension(value);
        break;

      case 'padding-top':
        styles.paddingTop = this.parseDimension(value);
        break;

      case 'padding-right':
        styles.paddingRight = this.parseDimension(value);
        break;

      case 'padding-bottom':
        styles.paddingBottom = this.parseDimension(value);
        break;

      case 'padding-left':
        styles.paddingLeft = this.parseDimension(value);
        break;

      case 'margin':
        styles.marginTop = styles.marginRight = styles.marginBottom = styles.marginLeft = this.parseDimension(value);
        break;

      case 'margin-top':
        styles.marginTop = this.parseDimension(value);
        break;

      case 'margin-right':
        styles.marginRight = this.parseDimension(value);
        break;

      case 'margin-bottom':
        styles.marginBottom = this.parseDimension(value);
        break;

      case 'margin-left':
        styles.marginLeft = this.parseDimension(value);
        break;

      case 'width':
        styles.width = this.parseDimension(value);
        break;

      case 'height':
        styles.height = this.parseDimension(value);
        break;

      case 'min-width':
        styles.minWidth = this.parseDimension(value);
        break;

      case 'min-height':
        styles.minHeight = this.parseDimension(value);
        break;

      case 'max-width':
        styles.maxWidth = this.parseDimension(value);
        break;

      case 'max-height':
        styles.maxHeight = this.parseDimension(value);
        break;

      case 'position':
        if (['relative', 'absolute', 'fixed', 'sticky'].includes(value)) {
          styles.position = value as any;
        }
        break;

      case 'top':
        styles.insetTop = this.parseDimension(value);
        break;

      case 'right':
        styles.insetRight = this.parseDimension(value);
        break;

      case 'bottom':
        styles.insetBottom = this.parseDimension(value);
        break;

      case 'left':
        styles.insetLeft = this.parseDimension(value);
        break;

      case 'overflow':
      case 'overflow-x':
        if (['visible', 'hidden', 'scroll', 'auto'].includes(value)) {
          styles.overflowX = value as any;
        }
        break;

      case 'overflow-y':
        if (['visible', 'hidden', 'scroll', 'auto'].includes(value)) {
          styles.overflowY = value as any;
        }
        break;

      case 'aspect-ratio':
        styles.aspectRatio = parseFloat(value) || undefined;
        break;
    }
  }

  /**
   * Parse dimension string
   */
  private parseDimension(value: string): TaffyStyle['width'] {
    value = value.trim();

    if (value === 'auto') return { type: 'auto' };
    if (value === 'min-content') return { type: 'minContent' };
    if (value === 'max-content') return { type: 'maxContent' };
    if (value.startsWith('fit-content(')) {
      const inner = value.slice(11, -1);
      return { type: 'fitContent', value: parseFloat(inner) || 0 };
    }

    if (value.endsWith('px')) {
      return { type: 'points', value: parseFloat(value) };
    }
    if (value.endsWith('rem')) {
      return { type: 'points', value: parseFloat(value) * 16 };
    }
    if (value.endsWith('em')) {
      return { type: 'points', value: parseFloat(value) * 16 };
    }
    if (value.endsWith('%')) {
      return { type: 'percent', value: parseFloat(value) };
    }
    if (value.endsWith('vw')) {
      return { type: 'percent', value: parseFloat(value) };
    }
    if (value.endsWith('vh')) {
      return { type: 'percent', value: parseFloat(value) };
    }

    const num = parseFloat(value);
    if (!isNaN(num)) {
      return { type: 'points', value: num };
    }

    return { type: 'auto' };
  }

  /**
   * Get all rules
   */
  getRules(): CSSRule[] {
    return [...this.rules];
  }

  /**
   * Clear all rules
   */
  clear(): void {
    this.rules = [];
  }
}

/**
 * Create a StyleSheet from CSS string
 */
export function createStyleSheet(css: string, baseStyles?: TaffyStyle): StyleSheet {
  return new StyleSheet({ css, baseStyles });
}