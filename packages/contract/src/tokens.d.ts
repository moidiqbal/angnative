/**
 * tokens.ts — cross-language design preset name contract.
 *
 * The values are the stable ids used by Kotlin `DesignTokens.ALL` in
 * packages/native-ui-core. This is a name contract only: no OS dark-mode,
 * repaint or device claim, and no new Rust layout/style keys.
 */
export declare const DESIGN_TOKEN_NAMES: readonly ['material', 'primeng', 'ngzorro', 'taiga', 'spartan', 'cupertino'];
export type DesignTokenName = (typeof DESIGN_TOKEN_NAMES)[number];
export declare function isDesignTokenName(value: string): value is DesignTokenName;
/**
 * App-level runtime theme switch descriptor. It selects a preset by name only;
 * no OS dark-mode detection, repaint or device behavior is implied.
 */
export interface ThemeSwitch {
    readonly name: DesignTokenName;
}
export declare function themeSwitchFor(name: DesignTokenName): ThemeSwitch;
export declare function isThemeSwitch(value: unknown): value is ThemeSwitch;
//# sourceMappingURL=tokens.d.ts.map