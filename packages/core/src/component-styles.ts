import { getStyleProperty } from '@angnative/contract/style';

interface ElementInfo {
  tag: string;
  classes: string[];
}

export interface StyleDeclarations {
  values: Map<string, string>;
  important: Set<string>;
}

interface Rule extends StyleDeclarations {
  parts: (ElementInfo & { direct: boolean })[];
  classCount: number;
  tagCount: number;
  min: number;
  max: number;
}

export const isCustomProperty = (key: string) => /^--[\w-]+$/.test(key);
// Keep offsets stable while scanning delimiters or references outside CSS strings.
function maskStrings(text: string) {
  return text.replace(/"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/g, s => '_'.repeat(s.length));
}

export const hasVariable = (value: string) => /\bvar\(/i.test(maskStrings(value));

function* declarations(body: string) {
  const masked = maskStrings(body);
  let start = 0;
  let level = 0;
  for (let i = 0; i < masked.length; i++) {
    if (masked[i] === '(') level++;
    else if (masked[i] === ')' && level) level--;
    else if (!level && masked[i] === ';') {
      yield body.slice(start, i);
      start = i + 1;
    }
  }
  yield body.slice(start);
}

function* blocks(css: string) {
  const masked = maskStrings(css);
  let start = 0;
  let open = -1;
  let level = 0;
  for (let i = 0; i < masked.length; i++) {
    if (masked[i] === '{' && level++ === 0) open = i;
    else if (masked[i] === '}' && level && --level === 0) {
      yield { selector: css.slice(start, open), body: css.slice(open + 1, i) };
      start = i + 1;
    }
  }
}

export function parseDeclarations(body: string): StyleDeclarations {
  const values = new Map<string, string>();
  const important = new Set<string>();
  for (const declaration of declarations(body)) {
    const colon = declaration.indexOf(':');
    if (colon < 1) continue;
    const key = declaration.slice(0, colon).trim();
    const raw = declaration.slice(colon + 1).trim();
    const value = raw.replace(/\s*!\s*important$/i, '');
    if (!value) continue;
    const priority = raw !== value;
    const custom = isCustomProperty(key);
    const deferred = hasVariable(value);
    const property = getStyleProperty(key === 'flex' && (deferred || /^\d+$/.test(value)) ? 'flexGrow' : key);
    const name = custom ? key : property?.name;
    if (!name || (!priority && important.has(name))) continue;
    try {
      values.set(name, custom || deferred ? value : property!.parse(value));
      if (priority) important.add(name);
    } catch { /* Ignore invalid declarations without losing the previous valid value. */ }
  }
  return { values, important };
}

/** Small native subset of Angular's compiled component CSS. */
export function componentRules(styles: string[]): Rule[] {
  const result: Rule[] = [];
  const text = styles.join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  function parse(css: string, min = 0, max = Infinity, depth = 0): void {
    if (depth > 64) return;
    for (const { selector: raw, body } of blocks(css)) {
      const selector = raw.trim().replace(/\[_ngcontent-%COMP%\]/g, '');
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
        if (valid && lower <= upper) parse(body, lower, upper, depth + 1);
        continue;
      }
      const declarations = parseDeclarations(body);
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
        result.push({ parts, classCount, tagCount, ...declarations, min, max });
      }
    }
  }
  parse(text);
  return result.sort((a, b) => a.classCount - b.classCount || a.tagCount - b.tagCount);
}

function matches(part: ElementInfo, el: ElementInfo) {
  return (!part.tag || part.tag === el.tag) && part.classes.every(c => el.classes.includes(c));
}

export function resolveStyles(...args: Parameters<typeof computeStyles>) {
  return computeStyles(...args).styles;
}

type Variables = ReadonlyMap<string, string>;
const emptyVariables: Variables = new Map();

/** Resolve balanced var() calls including nested fallback functions. */
function substitute(text: string, lookup: (name: string) => string | undefined, depth = 0): string | undefined {
  if (depth > 64 || text.length > 65536) return undefined;
  const pattern = /\bvar\(/ig;
  const masked = maskStrings(text);
  let out = '';
  let start = 0;
  for (let match; (match = pattern.exec(masked));) {
    out += text.slice(start, match.index);
    let level = 1;
    let end = pattern.lastIndex;
    let comma = -1;
    for (; end < text.length; end++) {
      if (masked[end] === '(') level++;
      else if (masked[end] === ')' && --level === 0) break;
      else if (masked[end] === ',' && level === 1 && comma < 0) comma = end;
    }
    if (level !== 0) return undefined;
    const name = text.slice(pattern.lastIndex, comma < 0 ? end : comma).trim();
    if (!isCustomProperty(name)) return undefined;
    const value = lookup(name) ?? (comma < 0 ? undefined : substitute(text.slice(comma + 1, end).trim(), lookup, depth + 1));
    if (value === undefined || out.length + value.length > 65536) return undefined;
    out += value;
    start = pattern.lastIndex = end + 1;
  }
  return out + text.slice(start);
}

function computeVariables(local: Map<string, string>, inherited: Variables): Variables {
  const computed = new Map(inherited);
  const pending = new Set(local.keys());
  const path: string[] = [];
  const cyclic = new Set<string>();
  function visit(key: string): string | undefined {
    if (!pending.has(key)) return computed.get(key);
    const cycle = path.indexOf(key);
    if (cycle >= 0) {
      for (const member of path.slice(cycle)) cyclic.add(member);
      return undefined;
    }
    if (path.length >= 64) return undefined;
    path.push(key);
    const raw = local.get(key)!;
    // Even a reference in an unused fallback contributes a dependency.
    for (const ref of maskStrings(raw).matchAll(/\bvar\(\s*(--[\w-]+)/ig)) visit(ref[1]!);
    const value = cyclic.has(key) ? undefined : substitute(raw, visit);
    path.pop();
    pending.delete(key);
    if (value === undefined) computed.delete(key);
    else computed.set(key, value);
    return value;
  }
  for (const name of local.keys()) visit(name);
  return computed;
}

export function computeStyles(rules: Rule[], tag: string, classes: string[], width: number, ancestors: ElementInfo[] = [], inline?: StyleDeclarations, inherited: Variables = emptyVariables) {
  const values = new Map<string, string>();
  const important = new Set<string>();
  // Rules arrive in ascending specificity and source order. Inline declarations
  // come last, but an ordinary value can never displace an important one.
  function apply(declarations: StyleDeclarations) {
    for (const [key, value] of declarations.values) {
      if (declarations.important.has(key)) important.add(key);
      else if (important.has(key)) continue;
      values.set(key, value);
    }
  }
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
    apply(rule);
  }
  if (inline) apply(inline);
  let local: Map<string, string> | undefined;
  for (const [key, value] of values) {
    if (!isCustomProperty(key)) continue;
    (local ??= new Map()).set(key, value);
    values.delete(key);
  }
  const variables = local ? computeVariables(local, inherited) : inherited;
  for (const [key, raw] of values) {
    if (!hasVariable(raw)) continue;
    values.delete(key);
    const expanded = substitute(raw, name => variables.get(name));
    if (expanded === undefined) continue;
    try { values.set(key, getStyleProperty(key)!.parse(expanded)); }
    catch { /* An invalid computed value cannot be sent to a native host. */ }
  }
  return { styles: values, variables };
}
