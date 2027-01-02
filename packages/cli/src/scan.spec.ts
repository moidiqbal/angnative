import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { main } from './commands.js';

describe('angnative scan', () => {
  const dir = mkdtempSync(join(tmpdir(), 'angnative scan '));
  const file = join(dir, 'component.ts');
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  afterEach(() => vi.restoreAllMocks());

  it.each([
    ['document.execCommand("copy")', [], 0],
    ['document.execCommand("copy")', ['--strict'], 1],
    ['document.body', ['--strict'], 0],
    ['document.body', ['--fail-on', 'high'], 0],
    ['document.body', ['--fail-on=medium'], 1],
    ['document.execCommand("copy")', ['--fail-on', 'medium'], 1],
    ['document.createElement("div")', ['--fail-on', 'medium'], 0],
    ['document.createElement("div")', ['--fail-on', 'low'], 1],
    ['const value = 1', ['--fail-on', 'low'], 0],
  ] as const)('scans %s with %j and returns %i', async (code, flags, expected) => {
    const out = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
    writeFileSync(file, '// fixture\n  ' + code);
    expect(await main(['node', 'angnative', 'scan', '--json', ...flags, file])).toBe(expected);
    const report = JSON.parse(String(out.mock.calls[0]?.[0]));
    expect(report.scannedFiles).toBe(1);
    if (code.startsWith('document.')) {
      expect(report.findings).toHaveLength(1);
      expect(report.findings[0]).toMatchObject({ file: expect.stringContaining('component.ts'), line: 2, column: 3 });
    } else expect(report.findings).toEqual([]);
  });

  it('rejects invalid or missing thresholds before scanning', async () => {
    const err = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
    for (const flags of [['--fail-on'], ['--fail-on', 'unknown']]) {
      expect(await main(['node', 'angnative', 'scan', file, ...flags])).toBe(2);
    }
    expect(err.mock.calls[0]?.[0]).toContain('Usage: angnative scan');
  });
});
