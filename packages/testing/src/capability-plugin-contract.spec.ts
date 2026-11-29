// Cross-language contract: TS probe kinds must match the Rust registry.
// Source-text check only — no device plugin and no ABI claim.

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  HARDWARE_CAPABILITY_TOKENS,
} from './capability-tokens';
import {
  HOST_TASK_KINDS,
  allProbeKinds,
  capabilityProbeKind,
} from './capability-plugin-contract';

const RUST_REGISTRY = new URL(
  '../../../crates/angnative-services-core/src/capability_plugins.rs',
  import.meta.url,
);

describe('capability plugin contract (contract only)', () => {
  it('maps each hardware token to a probe task kind', () => {
    expect([...HOST_TASK_KINDS]).toEqual(['fetch', 'timerSchedule', 'timerCancel']);
    expect(allProbeKinds()).toEqual(HARDWARE_CAPABILITY_TOKENS.map((t) => `${t}-probe`));
    expect(capabilityProbeKind('camera')).toBe('camera-probe');
  });

  it('matches the Rust registry source', () => {
    const source = readFileSync(RUST_REGISTRY, 'utf8');
    for (const kind of HOST_TASK_KINDS) {
      expect(source, `${kind} must be a known host task kind`).toContain(`"${kind}"`);
    }
    expect(source).toContain('format!("{}-probe"');
    expect(source).toContain('no permissions, device detection or host');
  });
});
