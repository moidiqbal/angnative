/**
 * tokens.ts — cross-language design preset name contract.
 *
 * The values are the stable ids used by Kotlin `DesignTokens.ALL` in
 * packages/native-ui-core. This is a name contract only: no OS dark-mode,
 * repaint or device claim, and no new Rust layout/style keys.
 */

export const DESIGN_TOKEN_NAMES = [
  'material',
  'primeng',
  'ngzorro',
  'taiga',
  'spartan',
  'cupertino',
] as const;

export type DesignTokenName = (typeof DESIGN_TOKEN_NAMES)[number];

export function isDesignTokenName(value: string): value is DesignTokenName {
  return (DESIGN_TOKEN_NAMES as readonly string[]).includes(value);
}

/**
 * App-level runtime theme switch descriptor. It selects a preset by name only;
 * no OS dark-mode detection, repaint or device behavior is implied.
 */
export interface ThemeSwitch {
  readonly name: DesignTokenName;
}

export function themeSwitchFor(name: DesignTokenName): ThemeSwitch {
  return { name };
}

export function isThemeSwitch(value: unknown): value is ThemeSwitch {
  if (typeof value !== 'object' || value === null) return false;
  const name = (value as { name?: unknown }).name;
  return typeof name === 'string' && isDesignTokenName(name);
}
