// CLI `test` command: real gate wiring, not a print-only placeholder.
// child_process is mocked so the spec never spawns a nested test run.

import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('child_process', () => ({
  execSync: vi.fn(),
  spawnSync: vi.fn(),
}));

import { spawnSync } from 'child_process';
import { runTest } from './commands.js';

const mockedSpawn = vi.mocked(spawnSync);

function result(status: number | null, error?: Error) {
  return { status, error, signal: null, output: [], pid: 1, stdout: null, stderr: null };
}

describe('angnative test command', () => {
  beforeEach(() => {
    mockedSpawn.mockReset();
  });

  it('runs pnpm test then cargo test --workspace and returns 0', () => {
    mockedSpawn.mockReturnValueOnce(result(0) as never).mockReturnValueOnce(result(0) as never);
    expect(runTest()).toBe(0);
    expect(mockedSpawn).toHaveBeenCalledTimes(2);
    expect(mockedSpawn.mock.calls[0]?.[0]).toBe('pnpm');
    expect(mockedSpawn.mock.calls[0]?.[1]).toEqual(['test']);
    expect(mockedSpawn.mock.calls[1]?.[0]).toBe('cargo');
    expect(mockedSpawn.mock.calls[1]?.[1]).toEqual(['test', '--workspace']);
  });

  it('forwards the first non-zero code and stops', () => {
    mockedSpawn.mockReturnValueOnce(result(3) as never);
    expect(runTest()).toBe(3);
    expect(mockedSpawn).toHaveBeenCalledTimes(1);
  });

  it('returns 1 when cargo fails after pnpm passes', () => {
    mockedSpawn.mockReturnValueOnce(result(0) as never).mockReturnValueOnce(result(4) as never);
    expect(runTest()).toBe(4);
  });

  it('returns 1 when a command cannot start', () => {
    mockedSpawn.mockReturnValueOnce(result(null, new Error('ENOENT')) as never);
    expect(runTest()).toBe(1);
  });
});
