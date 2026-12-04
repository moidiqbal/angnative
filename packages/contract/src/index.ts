/**
 * @angnative/public contract API.
 *
 * Exports the element contracts (§8), the CSS-subset style table (§5.6),
 * and the versioned TS↔Rust command protocol — the boundary between the
 * Angular TypeScript layer and the Rust host.
 */

export {
  ELEMENT_TAGS,
  type ElementTag,
  type ElementKind,
  type ElementContract,
  ELEMENT_CONTRACTS,
  getContract,
  isKnownElement,
  validateElementStyles,
} from './elements';

export {
  type StyleProperty,
  type StyleMap,
  type StyleCategory,
  PROPERTY_TABLE,
  getStyleProperty,
  isKnownStyle,
  parseStyleValue,
  validateStyleMap,
  parseDimension,
  parseColor,
  parseEnum,
  parseNumber,
  parsePercentage01,
} from './style';

export {
  PRIMITIVE_PAYLOAD_KEYS,
  primitiveErrorKey,
  validatePrimitivePayload,
  type PayloadValidation,
  type PrimitiveKind,
} from './payloads';

export {
  DESIGN_TOKEN_NAMES,
  isDesignTokenName,
  themeSwitchFor,
  isThemeSwitch,
  type DesignTokenName,
  type ThemeSwitch,
} from './tokens';

export {
  type Command,
  type CommandBatch,
  type CommandCreateNode,
  type CommandRemoveNode,
  type CommandInsertChild,
  type CommandRemoveChild,
  type CommandSetProperty,
  type CommandSetStyle,
  type CommandSetTextContent,
  PROTOCOL_VERSION,
  COMMAND_KINDS,
  createBatch,
  encodeBatch,
  decodeBatch,
  roundTrip,
} from './protocol';

export {
  BINARY_MAGIC,
  BINARY_VERSION,
  BINARY_HEADER_SIZE,
  OPCODE,
  BinaryDecodeError,
  encodeBinaryBatch,
  decodeBinaryBatch,
  binaryRoundTrip,
} from './binary';

export {
  HmrRuntime,
  applyHmrUpdate,
  isHmrUpdate,
  type HmrHooks,
  type HmrModulePayload,
  type HmrRegistration,
  type HmrUpdate,
} from './hmr';

export {
  type CapabilityCategory,
  type PermissionState,
  type CapabilityStatus,
  type CameraCapability,
  type CameraOptions,
  type PhotoOptions,
  type VideoOptions,
  type CameraResult,
  type PhotoResult,
  type RecordingResult,
  type CameraInfo,
  type CameraDevice,
  type BiometricCapability,
  type BiometricOptions,
  type BiometricType,
  type BiometricAvailability,
  type BiometricAuthOptions,
  type BiometricAuthResult,
  type BiometricErrorCode,
  type LocationCapability,
  type LocationOptions,
  type WatchId,
  type LocationPermission,
  type LocationResult,
  type LocationErrorCode,
  type LocationPosition,
  type NotificationCapability,
  type NotificationPermission,
  type NotificationOptions,
  type ScheduledNotificationOptions,
  type NotificationAction,
  type NotificationResult,
  type CapabilityProbeRequest,
  type CapabilityProbeResponse,
  type CapabilityCallback,
  type BuiltinCapability,
  type CapabilityRegistryEntry,
  BUILTIN_CAPABILITIES,
} from './capabilities';
