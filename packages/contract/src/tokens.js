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
];
export function isDesignTokenName(value) {
    return DESIGN_TOKEN_NAMES.includes(value);
}
export function themeSwitchFor(name) {
    return { name };
}
export function isThemeSwitch(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const name = value.name;
    return typeof name === 'string' && isDesignTokenName(name);
}
//# sourceMappingURL=tokens.js.map