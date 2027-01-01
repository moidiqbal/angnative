import { expect, it } from 'vitest';
import { TailwindJIT } from './tailwind-jit';

it('does not apply conditional utilities as base styles', () => {
  const jit = new TailwindJIT();
  const result = jit.compile('hover:flex dark:block');
  expect(result.styles.display).toBeUndefined();
  expect(result.warnings).toHaveLength(2);
  expect(result.classes[0]?.variant).toBe('hover');
});

it('maps block to native flex and preserves important metadata', () => {
  const jit = new TailwindJIT();
  expect(jit.compile('block').styles.display).toBe('flex');
  expect(jit.compile('!flex').classes[0]?.important).toBe(true);
});
