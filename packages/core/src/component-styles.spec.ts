import { expect, it } from 'vitest';
import { componentRules, computeStyles, resolveStyles } from './component-styles';

it('preserves semicolons in CSS strings and URLs', () => {
  const rules = componentRules(['div { --u: url("data:image/svg+xml;utf8,x"); --raw: url(data:image/png;base64,X); gap: 3px }']);
  const result = computeStyles(rules, 'div', [], 500);
  expect(result.variables.get('--u')).toBe('url("data:image/svg+xml;utf8,x")');
  expect(result.variables.get('--raw')).toBe('url(data:image/png;base64,X)');
  expect(result.styles.get('gap')).toBe('3px');
});

it('ignores quoted references in substitutions and cycle detection', () => {
  const rules = componentRules(['div { --x: red; --y: "var(--x)"; --z: "var(--z)" var(--x) }']);
  const result = computeStyles(rules, 'div', [], 500);
  expect(result.variables.get('--y')).toBe('"var(--x)"');
  expect(result.variables.get('--z')).toBe('"var(--z)" red');
});

it('intersects nested media constraints', () => {
  const rules = componentRules(['@media (min-width:600px){@media (max-width:800px){.a{gap:3px}}}']);
  const gaps = [500, 600, 800, 900].map(w => resolveStyles(rules, 'div', ['a'], w).get('gap'));
  expect(gaps).toEqual([undefined, '3px', '3px', undefined]);
});

it('inherits computed aliases, preserves case and excludes custom values from host styles', () => {
  const rules = componentRules([
    'section { --space: 2px; --saved: var(--space); --Space: 8px }',
    'div { --space: 4px; padding: var(--saved); gap: var(--space); margin: var(--Space) }',
  ]);
  const parent = computeStyles(rules, 'section', [], 500);
  const child = computeStyles(rules, 'div', [], 500, [], undefined, parent.variables);
  expect(parent.styles.size).toBe(0);
  expect(Object.fromEntries(child.styles)).toEqual({ padding: '2px', gap: '4px', margin: '8px' });
  expect(parent.variables.get('--space')).toBe('2px');
});

it('resolves nested fallbacks and validates the substituted value against the native contract', () => {
  const rules = componentRules([
    'div { --n: 2; --invalid: junk; flex: var(--n); gap: var(--missing, var(--other, 3px)); padding: var(--invalid); margin: var(--unset) }',
  ]);
  expect(Object.fromEntries(resolveStyles(rules, 'div', [], 480))).toEqual({ flexGrow: '2', gap: '3px' });
});

it('invalidates cycles including unused fallback references without discarding healthy siblings', () => {
  const rules = componentRules([
    'div { --x: var(--y); --y: var(--x, 9px); --ok: 2px; --self: var(--ok, var(--self)); --safe: var(--x, 4px); gap: var(--safe); padding: var(--self, var(--ok)) }',
  ]);
  const result = computeStyles(rules, 'div', [], 480, [], undefined, new Map([['--x', '1px']]));
  expect(Object.fromEntries(result.variables)).toEqual({ '--ok': '2px', '--safe': '4px' });
  expect(Object.fromEntries(result.styles)).toEqual({ gap: '4px', padding: '2px' });
});

it('applies importance per declaration before specificity and source order', () => {
  const rules = componentRules([
    'div.card { padding: 3px !important; gap: 1px; margin: 9px }',
    '.card { padding: 4px !important; gap: 2px ! IMPORTANT; margin: 6px }',
    'div.card { padding: 7px !important; padding: 5px; gap: 8px; margin: 1px }',
  ]);
  const result = resolveStyles(rules, 'div', ['card'], 400);
  expect(result.get('padding')).toBe('7px');
  expect(result.get('gap')).toBe('2px');
  expect(result.get('margin')).toBe('1px');
});

it('normalizes aliases before comparing priority within a rule', () => {
  const rules = componentRules(['div { margin-top: 7px!important; marginTop: 9px }']);
  expect(resolveStyles(rules, 'div', [], 400).get('marginTop')).toBe('7px');
});

it('applies inclusive width ranges and drops them on resize', () => {
  const rules = componentRules([
    '.card { padding: 4px }',
    '@media screen and (MIN-width: 480px) and (max-width: 800.5px) { .card { padding: 12px } }',
  ]);
  const padding = (width: number) => resolveStyles(rules, 'div', ['card'], width).get('padding');
  expect([479, 480, 800.5, 801, 600].map(padding)).toEqual(['4px', '12px', '12px', '4px', '12px']);
});

it('does not leak unsupported or contradictory media conditions into base styles', () => {
  for (const query of ['(min-width: 700px) and (max-width: 600px)', '(min-width: 1px) and (hover: hover)', '(max-width: 2..5px)']) {
    expect(componentRules(['@media ' + query + ' { .card { padding: 12px } }'])).toEqual([]);
  }
});

it('matches each tag in a selector list independently', () => {
  const rules = componentRules(['h1, h2 { padding: 8px }']);
  const padding = (tag: string) => resolveStyles(rules, tag, [], 320).get('padding');
  expect(['h1', 'h2', 'h3'].map(padding)).toEqual(['8px', '8px', undefined]);
});

it('matches class-only compounds on any tag regardless of class order', () => {
  const rules = componentRules(['.card.active { padding: 8px }']);
  for (const tag of ['div', 'section']) {
    expect(resolveStyles(rules, tag, ['active', 'card'], 320).get('padding')).toBe('8px');
  }
});

it('requires the tag and every class when a compound includes a tag', () => {
  const rules = componentRules(['div.card.active { padding: 8px }']);
  expect(resolveStyles(rules, 'div', ['card', 'active'], 320).get('padding')).toBe('8px');
  expect(resolveStyles(rules, 'section', ['card', 'active'], 320).size).toBe(0);
  expect(resolveStyles(rules, 'div', ['card'], 320).size).toBe(0);
});

it('prefers the more specific earlier rule and falls back when a class is removed', () => {
  const rules = componentRules([
    '.a.b { padding: 2px }',
    'div.a { padding: 4px }',
  ]);

  expect(resolveStyles(rules, 'div', ['a', 'b'], 400).get('padding')).toBe('2px');
  expect(resolveStyles(rules, 'div', ['a'], 400).get('padding')).toBe('4px');
});

it('uses the later rule for equal specificity regardless of class order', () => {
  const rules = componentRules([
    'div.a { padding: 6px }',
    'div.b { padding: 8px }',
  ]);

  expect(resolveStyles(rules, 'div', ['a', 'b'], 400).get('padding')).toBe('8px');
  expect(resolveStyles(rules, 'div', ['b', 'a'], 400).get('padding')).toBe('8px');
});
