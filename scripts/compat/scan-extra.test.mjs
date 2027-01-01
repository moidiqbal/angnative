import { test, expect } from 'vitest';
import { scanSource } from './scan.mjs';

test.each([
  ["document?.querySelector('.x')", 'document.querySelector'],
  ["document['querySelector']('.a .b')", 'document.querySelector'],
  ["document.getElementById('x')?.focus()", 'document.getElementById'],
  ["this.field.nativeElement?.focus()", 'nativeElement.focus'],
  ["this.el.nativeElement.classList.add('x')", 'nativeElement.classList.add'],
])('tracks direct DOM access in %s', (source, api) => {
  const result = scanSource(source);
  expect(result).toContainEqual(expect.objectContaining({ api, line: 1 }));
});
