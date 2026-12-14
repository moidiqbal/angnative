/**
 * protocol.ts — the versioned TS↔Rust command protocol.
 *
 * This is the wire format between Angular's TypeScript layer
 * (@angnative/core renderer) and the Rust host (angnative-host-core).
 * Every command maps 1:1 to a `ViewMutation` in
 * `crates/angnative-core/src/mutation.rs` — same names, same fields,
 * same JSON shape — so a command batch round-trips through Rust
 * serde without an intermediate schema.
 *
 * Commands are versioned. A batch with an unsupported
 * `protocolVersion` is rejected loudly rather than silently misread.
 */
export type JsonValue = string | number | boolean | null | JsonValue[] | {
    readonly [key: string]: JsonValue;
};
export declare const PROTOCOL_VERSION = 1;
export interface CommandCreateNode {
    readonly kind: 'CreateNode';
    /** 64-bit node id, unique across the view tree. */
    readonly id: number;
    readonly nodeType: string;
}
export interface CommandRemoveNode {
    readonly kind: 'RemoveNode';
    readonly id: number;
}
export interface CommandInsertChild {
    readonly kind: 'InsertChild';
    readonly parentId: number;
    readonly childId: number;
    readonly index: number;
}
export interface CommandRemoveChild {
    readonly kind: 'RemoveChild';
    readonly parentId: number;
    readonly childId: number;
}
export interface CommandSetProperty {
    readonly kind: 'SetProperty';
    readonly id: number;
    readonly key: string;
    readonly value: JsonValue;
}
export interface CommandSetStyle {
    readonly kind: 'SetStyle';
    readonly id: number;
    readonly key: string;
    readonly value: string;
}
export interface CommandSetTextContent {
    readonly kind: 'SetTextContent';
    readonly id: number;
    readonly text: string;
}
export type Command = CommandCreateNode | CommandRemoveNode | CommandInsertChild | CommandRemoveChild | CommandSetProperty | CommandSetStyle | CommandSetTextContent;
export declare const COMMAND_KINDS: Set<string>;
export interface CommandBatch {
    readonly protocolVersion: number;
    readonly frameId: number;
    readonly timestampMs: number;
    readonly commands: readonly Command[];
}
export declare function createBatch(frameId: number, timestampMs: number, commands?: readonly Command[]): CommandBatch;
/** Serialize a batch to the JSON wire format sent over FFI to Rust. */
export declare function encodeBatch(batch: CommandBatch): string;
/**
 * Parse and validate a batch from the JSON wire format.
 * Throws on unknown versions, unknown command kinds, or malformed commands.
 */
export declare function decodeBatch(json: string | unknown): CommandBatch;
/** Round-trip a batch through encode/decode (useful in tests). */
export declare function roundTrip(batch: CommandBatch): CommandBatch;
//# sourceMappingURL=protocol.d.ts.map