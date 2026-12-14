/**
 * capabilities.ts — AngNative device capability contracts.
 *
 * Canonical capability set for native device features. Each capability has a
 * contract: name, permission requirements, and the async host function signature.
 *
 * Contracts are consumed by:
 *   - @angnative/core renderer (validate capability requests)
 *   - @angnative/common (built-in capability hooks)
 *   - Rust host-view (capability-probe envelope)
 *   - Native shells (Android/iOS implementations)
 */
/** Built-in capability names. */
export const BUILTIN_CAPABILITIES = {
    camera: 'camera',
    biometric: 'biometric',
    location: 'location',
    notification: 'notification',
    storage: 'storage',
    network: 'network',
    sensor: 'sensor',
};
//# sourceMappingURL=capabilities.js.map