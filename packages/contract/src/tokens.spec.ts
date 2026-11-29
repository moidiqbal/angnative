// Cross-language contract: TS preset ids must match the Kotlin DesignTokens
// names. This checks source text only — no Kotlin/JS runtime coupling.

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DESIGN_TOKEN_NAMES, isDesignTokenName } from './tokens';

const KOTLIN_TOKENS = new URL(
  '../../native-ui-core/android/native-ui-core/src/main/java/com/angnative/ui/core/DesignTokens.kt',
  import.meta.url,
);

describe('design token name contract', () => {
  it('exposes the five stable preset ids', () => {
    expect([...DESIGN_TOKEN_NAMES]).toEqual(['material', 'primeng', 'ngzorro', 'taiga', 'spartan']);
    expect(isDesignTokenName('material')).toBe(true);
    expect(isDesignTokenName('unknown')).toBe(false);
  });

  it('matches the Kotlin preset ids exactly', () => {
    const source = readFileSync(KOTLIN_TOKENS, 'utf8');
    for (const name of DESIGN_TOKEN_NAMES) {
      expect(source, `${name} must exist in DesignTokens.kt`).toContain(`"${name}" to `);
    }
  });
});
