import { getStyleProperty } from '@angnative/contract/style';

interface ElementInfo {
  tag: string;
  classes: string[];
}

interface Rule {
  parts: (ElementInfo & { direct: boolean })[];
  classCount: number;
  tagCount: number;
  min: number;
  max: number;
  values: Map<string, string>;
}

/** Small native subset of Angular's compiled component CSS. */
export function componentRules(styles: string[]): Rule[] {
  const result: Rule[] = [];
  const text = styles.join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  function parse(css: string, min = 0, max = Infinity): void {
    for (const [, raw, body] of css.matchAll(/([^{}]+)\{((?:[^{}]|\{[^{}]*\})*)\}/g)) {
      const selector = raw!.trim().replace(/\[_ngcontent-%COMP%\]/g, '');
      if (/^@media\b/i.test(selector)) {
        const query = selector.replace(/^@media\s*(?:screen\s+and\s+)?/i, '');
        let lower = min;
        let upper = max;
        let valid = true;
        for (const term of query.split(/\s+and\s+/i)) {
          const bound = /^\(\s*(min|max)-width\s*:\s*(\d+(?:\.\d+)?|\.\d+)px\s*\)$/i.exec(term.trim());
          if (!bound) {
            valid = false;
            break;
          }
          const width = Number(bound[2]);
          if (bound[1]!.toLowerCase() === 'min') lower = Math.max(lower, width);
          else upper = Math.min(upper, width);
        }
        if (valid && lower <= upper) parse(body!, lower, upper);
        continue;
      }
      const values = new Map<string, string>();
      for (const declaration of body!.split(';')) {
        const [key, value] = declaration.split(':').map(part => part.trim());
        if (!key || !value) continue;
        const property = getStyleProperty(key === 'flex' && /^\d+$/.test(value) ? 'flexGrow' : key);
        if (property) {
          try { values.set(property.name, property.parse(value)); }
          catch { /* Ignore unsupported CSS values without dropping the entire rule. */ }
        }
      }
      for (const part of selector.split(',')) {
        const name = part.trim();
        const tokens = name.replace(/\s*>\s*/g, '>').split(/(>|\s+)/);
        const names = tokens.filter((_, i) => i % 2 === 0);
        if (names.some(n => !n || !/^(?:[a-z][\w-]*)?(?:\.[\w-]+)*$/i.test(n))) continue;
        const parts = names.map((n, i) => {
          const [tag = '', ...classes] = n.split('.');
          return { tag, classes, direct: tokens[2 * i - 1] === '>' };
        });
        const classCount = parts.reduce((sum, p) => sum + p.classes.length, 0);
        const tagCount = parts.filter(p => p.tag).length;
        result.push({ parts, classCount, tagCount, values, min, max });
      }
    }
  }
  parse(text);
  return result.sort((a, b) => a.classCount - b.classCount || a.tagCount - b.tagCount);
}

function matches(part: ElementInfo, el: ElementInfo) {
  return (!part.tag || part.tag === el.tag) && part.classes.every(c => el.classes.includes(c));
}

export function resolveStyles(rules: Rule[], tag: string, classes: string[], width: number, ancestors: ElementInfo[] = []) {
  const values = new Map<string, string>();
  for (const rule of rules) {
    if (width < rule.min || width > rule.max) continue;
    const last = rule.parts.length - 1;
    if (!matches(rule.parts[last]!, { tag, classes })) continue;
    // Walk outermost first, keeping every possible match for repeated ancestor tags.
    if (last > 0) {
      let candidates = new Set<number>();
      for (let i = ancestors.length - 1; i >= 0; i--) {
        const el = ancestors[i]!;
        const next = new Set<number>();
        if (matches(rule.parts[0]!, el)) next.add(0);
        for (const index of candidates) {
          const part = rule.parts[index + 1]!;
          if (!part.direct) next.add(index);
          if (index + 1 < last && matches(part, el)) next.add(index + 1);
        }
        candidates = next;
      }
      if (!candidates.has(last - 1)) continue;
    }
    for (const [key, value] of rule.values) values.set(key, value);
  }
  return values;
}
