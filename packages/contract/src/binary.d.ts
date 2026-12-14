/**
 * binary.ts — versioned ANB1 binary mutation protocol.
 *
 * This is an opt-in companion to the JSON wire format in protocol.ts. Both
 * formats decode to the same CommandBatch model; JSON remains the fallback.
 *
 * Framing (all integers little-endian):
 *   magic "ANB1" | u16 version | u64 frameId | u64 timestampMs
 *   | u32 commandCount | commands...
 *
 * Commands:
 *   0x01 CreateNode   { id:u64, nodeType:string }
 *   0x02 SetProperty  { id:u64, key:string, valueJson:string }
 *   0x03 SetText      { id:u64, text:string }
 *   0x04 InsertChild  { parentId:u64, childId:u64, index:u32 }
 *   0x05 RemoveChild  { parentId:u64, childId:u64 }
 *   0x06 DropNode     { id:u64 }
 *   0x07 SetStyle     { id:u64, key:string, value:string }
 *
 * Strings are u32 byte length followed by UTF-8 bytes. Node ids, frame ids
 * and timestamps are u64 but must be safe JS integers (< 2^53).
 */
import { type CommandBatch } from './protocol';
export declare const BINARY_MAGIC = "ANB1";
export declare const BINARY_VERSION = 1;
export declare const BINARY_HEADER_SIZE = 26;
/** Canonical opcode numbers shared with the Rust decoder. */
export declare const OPCODE: {
    readonly CreateNode: 1;
    readonly SetProperty: 2;
    readonly SetText: 3;
    readonly InsertChild: 4;
    readonly RemoveChild: 5;
    readonly DropNode: 6;
    readonly SetStyle: 7;
};
/** A decode failure names the field and byte offset that caused it. */
export declare class BinaryDecodeError extends Error {
    readonly field: string;
    readonly offset: number;
    constructor(message: string, field: string, offset: number);
}
/** Encode a batch into the versioned ANB1 wire format. */
export declare function encodeBinaryBatch(batch: CommandBatch): Uint8Array;
/** Decode and strictly validate an ANB1 batch. */
export declare function decodeBinaryBatch(input: Uint8Array | ArrayBufferLike): CommandBatch;
/** Round-trip a batch through the binary wire format (useful in tests). */
export declare function binaryRoundTrip(batch: CommandBatch): CommandBatch;
//# sourceMappingURL=binary.d.ts.map