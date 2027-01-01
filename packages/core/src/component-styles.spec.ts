import { expect, it } from 'vitest';
import { componentRules, resolveStyles } from './component-styles';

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
