/**
 * capability-plugin-contract.ts — TS side of the contract-only plugin registry.
 *
 * No device camera/biometric/geolocation/push API is implemented. These ids
 * describe probe task descriptors that a host may decline with a diagnostic.
 */

import { HARDWARE_CAPABILITY_TOKENS, type HardwareCapabilityToken } from './capability-tokens';

export const HOST_TASK_KINDS = ['fetch', 'timerSchedule', 'timerCancel'] as const;
export type HostTaskKind = (typeof HOST_TASK_KINDS)[number];

export function capabilityProbeKind(token: HardwareCapabilityToken): string {
  return `${token}-probe`;
}

export function allProbeKinds(): string[] {
  return HARDWARE_CAPABILITY_TOKENS.map(capabilityProbeKind);
}
