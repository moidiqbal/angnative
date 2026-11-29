// Cross-language contract: TS preset ids must match the Kotlin DesignTokens
// names. This checks source text only — no Kotlin/JS runtime coupling.

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DESIGN_TOKEN_NAMES,
  isDesignTokenName,
  isThemeSwitch,
  themeSwitchFor,
} from './tokens';

const KOTLIN_TOKENS = new URL(
  '../../native-ui-core/android/native-ui-core/src/main/java/com/angnative/ui/core/DesignTokens.kt',
  import.meta.url,
);

describe('design token name contract', () => {
  it('exposes the six stable preset ids', () => {
    expect([...DESIGN_TOKEN_NAMES]).toEqual([
      'material', 'primeng', 'ngzorro', 'taiga', 'spartan', 'cupertino',
    ]);
    expect(DESIGN_TOKEN_NAMES).toHaveLength(6);
    expect(isDesignTokenName('cupertino')).toBe(true);
    expect(isDesignTokenName('unknown')).toBe(false);
  });

  it('validates an app-level theme switch descriptor', () => {
    const sw = themeSwitchFor('cupertino');
    expect(sw).toEqual({ name: 'cupertino' });
    expect(isThemeSwitch(sw)).toBe(true);
    expect(isThemeSwitch({ name: 'unknown' })).toBe(false);
    expect(isThemeSwitch(null)).toBe(false);
  });

  it('matches the Kotlin preset ids exactly', () => {
    const source = readFileSync(KOTLIN_TOKENS, 'utf8');
    for (const name of DESIGN_TOKEN_NAMES) {
      expect(source, `${name} must exist in DesignTokens.kt`).toContain(`"${name}" to `);
    }
    const presetPairs = source.match(/"[a-z]+" to /g) ?? [];
    expect(presetPairs).toHaveLength(DESIGN_TOKEN_NAMES.length);
  });
});
