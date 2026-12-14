/**
 * style.ts — AngNative CSS subset style table (spec §5.6).
 *
 * This is the exact set of style properties AngNative supports. It is
 * shared by the TypeScript contract layer and the Rust layout host
 * (taffy): the host lays out only these properties, and the platform
 * shells paint only these properties.
 *
 * Anything outside this table is rejected: unknown style keys throw
 * (spec §5.3 — a silent style drop is a silent device failure).
 */
export type StyleCategory = 'layout' | 'text' | 'border' | 'background' | 'effect';
export interface StyleProperty {
    /** CamelCase style key, e.g. `flexDirection`. */
    readonly name: string;
    readonly category: StyleCategory;
    /**
     * Element kinds this property applies to. `'all'` means every element
     * kind accepts it; otherwise only the listed kinds.
     */
    readonly appliesTo: 'all' | readonly string[];
    /** Whether the value inherits from the parent element (text properties). */
    readonly inherits: boolean;
    /** Initial / default value. */
    readonly initial: string;
    /** Parse and canonicalize a raw value. Throws on invalid input. */
    readonly parse: (value: string) => string;
}
/** Canonicalized style values: `Record<property, parsed value>`. */
export type StyleMap = Readonly<Record<string, string>>;
export declare function parseDimension(value: string): string;
export declare function parseColor(value: string): string;
export declare function parseEnum(allowed: readonly string[]): (value: string) => string;
export declare function parseNumber(value: string): string;
export declare function parsePercentage01(value: string): string;
export declare const PROPERTY_TABLE: ReadonlyMap<string, StyleProperty>;
export declare function getStyleProperty(name: string): StyleProperty | undefined;
export declare function isKnownStyle(name: string): boolean;
export declare function parseStyleValue(name: string, value: string): string;
/**
 * Validate and canonicalize a style map for a given element kind.
 *
 * Throws on unknown keys (spec §5.3) and on values that don't parse.
 * Returns a new map with canonical values; initial values are not filled in.
 */
export declare function validateStyleMap(styles: Record<string, string>, elementKind: string): StyleMap;
//# sourceMappingURL=style.d.ts.map