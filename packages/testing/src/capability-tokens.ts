/**
 * capability-tokens.ts — TS side of the contract-level hardware capability ids.
 *
 * Must stay in lockstep with `CapabilityToken` in
 * crates/angnative-services-core/src/capability.rs. These are ids for
 * declaration, resolution and degradation tests only. No camera, biometric,
 * location or push device API is implemented or claimed here.
 */

export const HARDWARE_CAPABILITY_TOKENS = [
  'camera',
  'biometrics',
  'geolocation',
  'push-notifications',
] as const;

export type HardwareCapabilityToken = (typeof HARDWARE_CAPABILITY_TOKENS)[number];

/** Contract-only fallbacks; also not device-backed implementations. */
export const HARDWARE_CAPABILITY_FALLBACKS: Record<HardwareCapabilityToken, string> = {
  camera: 'image-picker',
  biometrics: 'pin-code',
  geolocation: 'network-location',
  'push-notifications': 'polling',
};

export function capabilityPropertyKey(token: HardwareCapabilityToken): string {
  return `capability:${token}`;
}

export function capabilityFixtureName(token: HardwareCapabilityToken): string {
  return `capability-${token}`;
}
