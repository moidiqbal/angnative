/**
 * CSS Parser for AngNative
 *
 * Parses CSS strings into structured rule objects that can be
 * converted to Taffy styles or applied directly to native elements.
 */

import type { TaffyStyle } from '../taffy/taffy-engine.js';

/** CSS rule */
export interface CSSRule {
  selector: string;
  declarations: CSSDeclaration[];
  media?: string;
  layer?: string;
}

/** CSS declaration */
export interface CSSDeclaration {
  property: string;
  value: string;
  important: boolean;
}

/** Parsed stylesheet */
export interface ParsedStylesheet {
  rules: CSSRule[];
  errors: string[];
}

/**
 * CSS Parser - parses CSS into structured rules
 */
export class CSSParser {
  private css: string;
  private pos = 0;
  private errors: string[] = [];

  constructor(css: string) {
    this.css = css;
  }

  /**
   * Parse the CSS string
   */
  parse(): ParsedStylesheet {
    this.pos = 0;
    this.errors = [];
    const rules: CSSRule[] = [];

    while (this.pos < this.css.length) {
      this.skipWhitespace();

      if (this.pos >= this.css.length) break;

      if (this.css[this.pos] === '@') {
        const atRule = this.parseAtRule();
        if (atRule) {
          if (atRule.type === 'media' && atRule.rules) {
            rules.push(...atRule.rules);
          }
        }
      } else {
        const rule = this.parseRule();
        if (rule) rules.push(rule);
      }
    }

    return { rules, errors: this.errors };
  }

  /**
   * Skip whitespace and comments
   */
  private skipWhitespace(): void {
    while (this.pos < this.css.length) {
      if (this.css[this.pos] === '/' && this.pos + 1 < this.css.length && this.css[this.pos + 1] === '*') {
        this.pos += 2;
        while (this.pos + 1 < this.css.length) {
          if (this.css[this.pos] === '*' && this.css[this.pos + 1] === '/') {
            this.pos += 2;
            break;
          }
          this.pos++;
        }
      } else if (this.pos < this.css.length) {
        const char = this.css[this.pos];
        if (char !== undefined && /\s/.test(char)) {
          this.pos++;
        } else {
          break;
        }
      } else {
        break;
      }
    }
  }

  /**
   * Parse an @-rule (media, layer, etc.)
   */
  private parseAtRule(): { type: string; rules?: CSSRule[] } | null {
    this.pos++; // Skip @
    const start = this.pos;
    while (this.pos < this.css.length) {
      const char = this.css[this.pos];
      if (char !== undefined && /[a-zA-Z-]/.test(char)) {
        this.pos++;
      } else {
        break;
      }
    }
    const name = this.css.slice(start, this.pos).trim();

    this.skipWhitespace();

    let params = '';
    if (this.pos < this.css.length && this.css[this.pos] !== '{') {
      const paramStart = this.pos;
      while (this.pos < this.css.length && this.css[this.pos] !== '{') {
        this.pos++;
      }
      params = this.css.slice(paramStart, this.pos).trim();
    }

    this.skipWhitespace();

    if (this.pos < this.css.length && this.css[this.pos] === '{') {
      this.pos++; // Skip {
      this.skipWhitespace();

      const rules: CSSRule[] = [];
      while (this.pos < this.css.length && this.css[this.pos] !== '}') {
        const rule = this.parseRule();
        if (rule) rules.push(rule);
        this.skipWhitespace();
      }

      if (this.pos < this.css.length && this.css[this.pos] === '}') {
        this.pos++; // Skip }
      }

      return { type: name, rules };
    }

    return null;
  }

  /**
   * Parse a CSS rule (selector { declarations })
   */
  private parseRule(): CSSRule | null {
    const selectorStart = this.pos;
    let braceDepth = 0;

    while (this.pos < this.css.length) {
      if (this.css[this.pos] === '{') {
        if (braceDepth === 0) break;
        braceDepth++;
      } else if (this.css[this.pos] === '}') {
        braceDepth--;
      }
      this.pos++;
    }

    const selector = this.css.slice(selectorStart, this.pos).trim();
    if (!selector) return null;

    this.skipWhitespace();

    if (this.pos >= this.css.length || this.css[this.pos] !== '{') return null;
    this.pos++; // Skip {
    this.skipWhitespace();

    const declarations = this.parseDeclarations();

    this.skipWhitespace();
    if (this.pos < this.css.length && this.css[this.pos] === '}') {
      this.pos++; // Skip }
    }

    // Parse selector for media query
    let media: string | undefined;
    const mediaMatch = selector.match(/^@media\s+(.+)\s*{/);
    if (mediaMatch && mediaMatch[1]) {
      media = mediaMatch[1].trim();
    }

    return {
      selector: selector.replace(/^@media\s+[^{]+\{\s*/, '').replace(/\s*\}\s*$/, ''),
      declarations,
      media,
    };
  }

  /**
   * Parse declarations inside a rule
   */
  private parseDeclarations(): CSSDeclaration[] {
    const declarations: CSSDeclaration[] = [];

    while (this.pos < this.css.length && this.css[this.pos] !== '}') {
      this.skipWhitespace();
      if (this.pos >= this.css.length || this.css[this.pos] === '}') break;

      const propStart = this.pos;
      while (this.pos < this.css.length && this.css[this.pos] !== ':' && this.css[this.pos] !== '}') {
        this.pos++;
      }

      const property = this.css.slice(propStart, this.pos).trim();
      if (!property) break;

      this.skipWhitespace();
      if (this.pos >= this.css.length || this.css[this.pos] !== ':') break;
      this.pos++; // Skip :
      this.skipWhitespace();

      const valueStart = this.pos;
      while (this.pos < this.css.length && this.css[this.pos] !== ';' && this.css[this.pos] !== '}') {
        this.pos++;
      }

      let value = this.css.slice(valueStart, this.pos).trim();
      let important = false;

      if (value.endsWith('!important')) {
        important = true;
        value = value.replace(/!important\s*$/, '').trim();
      }

      declarations.push({ property, value, important });

      this.skipWhitespace();
      if (this.pos < this.css.length && this.css[this.pos] === ';') {
        this.pos++; // Skip ;
      }
    }

    return declarations;
  }

  /**
   * Convert parsed rules to Taffy styles for a given element selector
   */
  rulesToTaffyStyles(rules: CSSRule[], elementSelector: string): TaffyStyle {
    const styles: TaffyStyle = {};

    for (const rule of rules) {
      if (this.matchesSelector(rule.selector, elementSelector)) {
        for (const decl of rule.declarations) {
          this.applyDeclaration(styles, decl);
        }
      }
    }

    return styles;
  }

  /**
   * Simple selector matching (supports tag, class, id, attribute)
   */
  private matchesSelector(selector: string, elementSelector: string): boolean {
    // Simplified - in reality would use a proper selector engine
    const sel = selector.trim().toLowerCase();
    const el = elementSelector.trim().toLowerCase();

    if (sel === el) return true;
    if (sel.startsWith('.') && el.includes(sel.slice(1))) return true;
    if (sel.startsWith('#') && el.includes(sel.slice(1))) return true;
    if (sel.includes('[') && sel.includes(']')) {
      const attrMatch = sel.match(/\[([^\]]+)\]/);
      if (attrMatch && attrMatch[1] && el.includes(attrMatch[1])) return true;
    }

    return false;
  }

  /**
   * Apply a CSS declaration to Taffy styles
   */
  private applyDeclaration(styles: TaffyStyle, decl: CSSDeclaration): void {
    const prop = decl.property.trim().toLowerCase();
    const value = decl.value.trim();
    const important = decl.important;

    // Map CSS properties to Taffy style properties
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

      case 'flex-direction':
        break;

      case 'flex':
        if (value === '1') styles.flex = '1 1 0%';
        else if (value === 'auto') styles.flex = '1 1 auto';
        else if (value === 'initial') styles.flex = '0 1 auto';
        else if (value === 'none') styles.flex = 'none';
        break;
    }
  }

  /**
   * Parse CSS dimension string to Taffy dimension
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
}

/**
 * Parse CSS string to Taffy styles for an element
 */
export function parseCSSToTaffy(css: string, selector: string): TaffyStyle {
  const parser = new CSSParser(css);
  const { rules } = parser.parse();
  return parser.rulesToTaffyStyles(rules, selector);
}