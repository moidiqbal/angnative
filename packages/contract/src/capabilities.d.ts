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
/** Capability categories for grouping and permission scoping. */
export type CapabilityCategory = 'camera' | 'biometric' | 'location' | 'notification' | 'storage' | 'network' | 'sensor' | 'custom';
/** Permission states returned by capability probes. */
export type PermissionState = 'granted' | 'denied' | 'prompt' | 'unavailable';
/** Capability availability and permission status. */
export interface CapabilityStatus {
    readonly name: string;
    readonly category: CapabilityCategory;
    readonly available: boolean;
    readonly permission: PermissionState;
    readonly version?: string;
    readonly metadata?: Record<string, unknown>;
}
/** Camera capability contract. */
export interface CameraCapability {
    readonly name: 'camera';
    readonly category: 'camera';
    /** Request camera permission and availability. */
    readonly request: (options?: CameraOptions) => Promise<CameraResult>;
    /** Take a photo. */
    readonly takePhoto: (options?: PhotoOptions) => Promise<PhotoResult>;
    /** Start video recording. */
    readonly startRecording: (options?: VideoOptions) => Promise<RecordingResult>;
    /** Stop video recording. */
    readonly stopRecording: () => Promise<RecordingResult>;
    /** Get camera info (front/back, flash, etc.). */
    readonly getInfo: () => Promise<CameraInfo>;
}
export interface CameraOptions {
    readonly facing?: 'front' | 'back' | 'external';
    readonly flash?: 'auto' | 'on' | 'off';
    readonly resolution?: 'low' | 'medium' | 'high' | 'max';
}
export interface PhotoOptions {
    readonly quality?: number;
    readonly format?: 'jpeg' | 'png' | 'webp' | 'heic';
    readonly width?: number;
    readonly height?: number;
    readonly saveToGallery?: boolean;
}
export interface VideoOptions {
    readonly quality?: 'low' | 'medium' | 'high' | 'max';
    readonly duration?: number;
    readonly mute?: boolean;
}
export interface CameraResult {
    readonly success: boolean;
    readonly error?: string;
    readonly permission?: PermissionState;
}
export interface PhotoResult {
    readonly success: boolean;
    readonly uri?: string;
    readonly width?: number;
    readonly height?: number;
    readonly size?: number;
    readonly error?: string;
}
export interface RecordingResult {
    readonly success: boolean;
    readonly uri?: string;
    readonly duration?: number;
    readonly size?: number;
    readonly error?: string;
}
export interface CameraInfo {
    readonly available: boolean;
    readonly cameras: readonly CameraDevice[];
    readonly error?: string;
}
export interface CameraDevice {
    readonly id: string;
    readonly facing: 'front' | 'back' | 'external';
    readonly flashAvailable: boolean;
    readonly resolutions: readonly string[];
    readonly maxZoom: number;
}
/** Biometric capability contract. */
export interface BiometricCapability {
    readonly name: 'biometric';
    readonly category: 'biometric';
    /** Check biometric availability and enrolled credentials. */
    readonly isAvailable: (options?: BiometricOptions) => Promise<BiometricAvailability>;
    /** Authenticate with biometric. */
    readonly authenticate: (options?: BiometricAuthOptions) => Promise<BiometricAuthResult>;
    /** Cancel ongoing authentication. */
    readonly cancelAuthentication: () => Promise<void>;
}
export interface BiometricOptions {
    readonly types?: readonly BiometricType[];
}
export type BiometricType = 'fingerprint' | 'face' | 'iris' | 'strong' | 'weak' | 'device_credential';
export interface BiometricAvailability {
    readonly available: boolean;
    readonly enrolled: boolean;
    readonly types: readonly BiometricType[];
    readonly error?: string;
}
export interface BiometricAuthOptions {
    readonly title?: string;
    readonly subtitle?: string;
    readonly description?: string;
    readonly negativeButtonText?: string;
    readonly allowedTypes?: readonly BiometricType[];
    readonly timeout?: number;
    readonly fallbackToDeviceCredential?: boolean;
}
export interface BiometricAuthResult {
    readonly success: boolean;
    readonly error?: string;
    readonly errorCode?: BiometricErrorCode;
    readonly cryptoObjectUsed?: boolean;
}
export type BiometricErrorCode = 'authentication_failed' | 'user_cancelled' | 'timeout' | 'lockout' | 'lockout_permanent' | 'no_biometrics' | 'no_device_credential' | 'hardware_unavailable' | 'invalid_context';
/** Location capability contract. */
export interface LocationCapability {
    readonly name: 'location';
    readonly category: 'location';
    /** Get current location. */
    readonly getCurrentPosition: (options?: LocationOptions) => Promise<LocationResult>;
    /** Watch position changes. */
    readonly watchPosition: (callback: (position: LocationPosition) => void, options?: LocationOptions) => Promise<WatchId>;
    /** Clear watch. */
    readonly clearWatch: (watchId: WatchId) => Promise<void>;
    /** Check location permission and availability. */
    readonly checkPermission: () => Promise<LocationPermission>;
}
export interface LocationOptions {
    readonly enableHighAccuracy?: boolean;
    readonly timeout?: number;
    readonly maximumAge?: number;
    readonly priority?: 'high_accuracy' | 'balanced' | 'low_power' | 'no_power';
}
export type WatchId = number;
export interface LocationPermission {
    readonly granted: boolean;
    readonly fineGranted: boolean;
    readonly coarseGranted: boolean;
    readonly backgroundGranted: boolean;
    readonly error?: string;
}
export interface LocationResult {
    readonly success: boolean;
    readonly position?: LocationPosition;
    readonly error?: string;
    readonly errorCode?: LocationErrorCode;
}
export type LocationErrorCode = 'permission_denied' | 'position_unavailable' | 'timeout' | 'play_services_unavailable' | 'settings_not_satisfied';
export interface LocationPosition {
    readonly latitude: number;
    readonly longitude: number;
    readonly altitude?: number;
    readonly accuracy: number;
    readonly altitudeAccuracy?: number;
    readonly heading?: number;
    readonly speed?: number;
    readonly timestamp: number;
}
/** Notification capability contract. */
export interface NotificationCapability {
    readonly name: 'notification';
    readonly category: 'notification';
    /** Request notification permission. */
    readonly requestPermission: () => Promise<NotificationPermission>;
    /** Check notification permission. */
    readonly checkPermission: () => Promise<NotificationPermission>;
    /** Show a local notification. */
    readonly show: (options: NotificationOptions) => Promise<NotificationResult>;
    /** Cancel a notification. */
    readonly cancel: (id: string | number) => Promise<void>;
    /** Cancel all notifications. */
    readonly cancelAll: () => Promise<void>;
    /** Schedule a notification. */
    readonly schedule: (options: ScheduledNotificationOptions) => Promise<NotificationResult>;
}
export interface NotificationPermission {
    readonly granted: boolean;
    readonly canAskAgain: boolean;
    readonly error?: string;
}
export interface NotificationOptions {
    readonly id?: string | number;
    readonly title: string;
    readonly body: string;
    readonly icon?: string;
    readonly color?: string;
    readonly sound?: string | 'default' | 'none';
    readonly vibration?: boolean | readonly number[];
    readonly priority?: 'min' | 'low' | 'default' | 'high' | 'max';
    readonly category?: string;
    readonly actions?: readonly NotificationAction[];
    readonly data?: Record<string, unknown>;
    readonly channelId?: string;
    readonly autoCancel?: boolean;
    readonly ongoing?: boolean;
    readonly showWhen?: boolean;
    readonly when?: number;
}
export interface ScheduledNotificationOptions extends NotificationOptions {
    readonly trigger?: {
        readonly type: 'date' | 'interval' | 'daily' | 'weekly';
        readonly at?: number;
        readonly every?: number;
        readonly hour?: number;
        readonly minute?: number;
        readonly daysOfWeek?: readonly number[];
    };
}
export interface NotificationAction {
    readonly id: string;
    readonly title: string;
    readonly icon?: string;
    readonly foreground?: boolean;
    readonly destructive?: boolean;
}
export interface NotificationResult {
    readonly success: boolean;
    readonly id?: string | number;
    readonly error?: string;
}
/** Capability probe request/response for the host capability system. */
export interface CapabilityProbeRequest {
    readonly kind: 'capability_probe';
    readonly capability: string;
    readonly options?: Record<string, unknown>;
}
export interface CapabilityProbeResponse {
    readonly success: boolean;
    readonly status?: CapabilityStatus;
    readonly error?: string;
}
/** Capability result callback from native to JS. */
export interface CapabilityCallback {
    readonly kind: 'capability_result';
    readonly requestId: number;
    readonly capability: string;
    readonly result: unknown;
    readonly error?: string;
}
/** Built-in capability names. */
export declare const BUILTIN_CAPABILITIES: {
    readonly camera: 'camera';
    readonly biometric: 'biometric';
    readonly location: 'location';
    readonly notification: 'notification';
    readonly storage: 'storage';
    readonly network: 'network';
    readonly sensor: 'sensor';
};
export type BuiltinCapability = (typeof BUILTIN_CAPABILITIES)[keyof typeof BUILTIN_CAPABILITIES];
/** Capability registry entry. */
export interface CapabilityRegistryEntry {
    readonly name: string;
    readonly category: CapabilityCategory;
    readonly permissionNames: readonly string[];
    readonly minApiLevel?: number;
    readonly iosEquivalent?: string;
}
//# sourceMappingURL=capabilities.d.ts.map