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
] as const;

export type DesignTokenName = (typeof DESIGN_TOKEN_NAMES)[number];

export function isDesignTokenName(value: string): value is DesignTokenName {
  return (DESIGN_TOKEN_NAMES as readonly string[]).includes(value);
}
