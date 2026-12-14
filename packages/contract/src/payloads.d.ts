/**
 * payloads.ts — validation for the JSON-string payloads of promoted primitives.
 *
 * The wire format stays a string (like attr:bars). This module only validates
 * shape before a component emits it; it does not render, parse HTML or claim
 * device behavior. Failures are reported as data, not thrown.
 */
export declare const PRIMITIVE_PAYLOAD_KEYS: {
    readonly dataGrid: 'attr:rows';
    readonly chart: 'attr:series';
    readonly calendar: 'attr:events';
    readonly richText: 'attr:document';
    readonly card: 'attr:card';
};
export type PrimitiveKind = keyof typeof PRIMITIVE_PAYLOAD_KEYS;
export interface PayloadValidation {
    readonly ok: boolean;
    readonly errors: readonly string[];
}
export declare function primitiveErrorKey(kind: PrimitiveKind): string;
export declare function validatePrimitivePayload(kind: PrimitiveKind, value: string): PayloadValidation;
//# sourceMappingURL=payloads.d.ts.map