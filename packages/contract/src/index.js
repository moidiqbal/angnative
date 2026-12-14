/**
 * @angnative/public contract API.
 *
 * Exports the element contracts (§8), the CSS-subset style table (§5.6),
 * and the versioned TS↔Rust command protocol — the boundary between the
 * Angular TypeScript layer and the Rust host.
 */
export { ELEMENT_TAGS, ELEMENT_CONTRACTS, getContract, isKnownElement, validateElementStyles, } from './elements';
export { PROPERTY_TABLE, getStyleProperty, isKnownStyle, parseStyleValue, validateStyleMap, parseDimension, parseColor, parseEnum, parseNumber, parsePercentage01, } from './style';
export { PRIMITIVE_PAYLOAD_KEYS, primitiveErrorKey, validatePrimitivePayload, } from './payloads';
export { DESIGN_TOKEN_NAMES, isDesignTokenName, themeSwitchFor, isThemeSwitch, } from './tokens';
export { PROTOCOL_VERSION, COMMAND_KINDS, createBatch, encodeBatch, decodeBatch, roundTrip, } from './protocol';
export { BINARY_MAGIC, BINARY_VERSION, BINARY_HEADER_SIZE, OPCODE, BinaryDecodeError, encodeBinaryBatch, decodeBinaryBatch, binaryRoundTrip, } from './binary';
export { HmrRuntime, applyHmrUpdate, isHmrUpdate, } from './hmr';
export { BUILTIN_CAPABILITIES, } from './capabilities';
//# sourceMappingURL=index.js.map