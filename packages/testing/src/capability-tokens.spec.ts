// JS contract tests for the hardware capability tokens and their fixtures.
// No device API is exercised; these assert the Rust/TS/fixture id lockstep.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadManifest } from './conformance';
import {
  HARDWARE_CAPABILITY_FALLBACKS,
  HARDWARE_CAPABILITY_TOKENS,
  capabilityFixtureName,
  capabilityPropertyKey,
} from './capability-tokens';

const FIXTURES_DIR = fileURLToPath(new URL('../fixtures/', import.meta.url));

function readFixture(name: string): any {
  return JSON.parse(readFileSync(`${FIXTURES_DIR}${name}.json`, 'utf8'));
}

describe('hardware capability token contract', () => {
  it('declares exactly the four canonical token ids', () => {
    expect([...HARDWARE_CAPABILITY_TOKENS]).toEqual([
      'camera',
      'biometrics',
      'geolocation',
      'push-notifications',
    ]);
    expect(Object.keys(HARDWARE_CAPABILITY_FALLBACKS).sort()).toEqual(
      [...HARDWARE_CAPABILITY_TOKENS].sort(),
    );
  });

  it('every token has a fixture in the shared manifest', () => {
    const manifest = loadManifest();
    for (const token of HARDWARE_CAPABILITY_TOKENS) {
      expect(manifest, `manifest contains ${token}`).toContain(capabilityFixtureName(token));
    }
  });

  it('fixtures record and diagnose each token (never silently dropped)', () => {
    for (const token of HARDWARE_CAPABILITY_TOKENS) {
      const fixture = readFixture(capabilityFixtureName(token));
      const key = capabilityPropertyKey(token);
      expect(fixture.name).toBe(capabilityFixtureName(token));
      expect(fixture.commands).toContainEqual({
        kind: 'SetProperty', id: 1, key, value: true,
      });
      expect(fixture.expect.capability).toEqual({
        nodeId: 1, key, value: true, diagnosed: true,
      });
      expect(fixture.expect.nodes['1'].properties[key]).toBe(true);
    }
  });

  it('fallback ids are explicit contract stubs', () => {
    expect(HARDWARE_CAPABILITY_FALLBACKS).toEqual({
      camera: 'image-picker',
      biometrics: 'pin-code',
      geolocation: 'network-location',
      'push-notifications': 'polling',
    });
  });
});
