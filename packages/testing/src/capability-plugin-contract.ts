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

/** Declarative host-task envelope; no host callback or device API. */
export interface CapabilityProbeTask {
  readonly id: string;
  readonly kind: string;
  readonly capability: HardwareCapabilityToken;
  readonly payload: unknown;
}

export function probeTaskFor(
  id: string,
  capability: HardwareCapabilityToken,
  payload: unknown,
): CapabilityProbeTask {
  return { id, kind: capabilityProbeKind(capability), capability, payload };
}

export function isProbeTask(value: unknown): value is CapabilityProbeTask {
  if (typeof value !== 'object' || value === null) return false;
  const task = value as Partial<CapabilityProbeTask>;
  return typeof task.id === 'string' && task.id.length > 0
    && typeof task.kind === 'string'
    && typeof task.capability === 'string'
    && (HARDWARE_CAPABILITY_TOKENS as readonly string[]).includes(task.capability)
    && task.kind === capabilityProbeKind(task.capability as HardwareCapabilityToken);
}
