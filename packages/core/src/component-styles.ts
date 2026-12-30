import { getStyleProperty } from '@angnative/contract/style';

interface Rule {
  tag: string;
  classes: string[];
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
      const media = /^@media\s*(?:screen\s+and\s+)?\((min|max)-width:\s*([\d.]+)px\)$/i.exec(selector);
      if (media) {
        const width = Number(media[2]);
        parse(body!, media[1] === 'min' ? width : min, media[1] === 'max' ? width : max);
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
        if (!name || !/^(?:[a-z][\w-]*)?(?:\.[\w-]+)*$/i.test(name)) continue;
        const [tag, ...classes] = name.split('.');
        result.push({ tag: tag!, classes, values, min, max });
      }
    }
  }
  parse(text);
  return result.sort((a, b) => a.classes.length - b.classes.length || Number(!!a.tag) - Number(!!b.tag));
}

export function resolveStyles(rules: Rule[], tag: string, classes: string[], width: number) {
  const values = new Map<string, string>();
  for (const rule of rules) {
    if (width < rule.min || width > rule.max || (rule.tag && rule.tag !== tag)) continue;
    if (!rule.classes.every(name => classes.includes(name))) continue;
    for (const [key, value] of rule.values) values.set(key, value);
  }
  return values;
}
