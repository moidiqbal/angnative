/**
 * @angnative/plugin-sdk — Native Plugin SDK
 *
 * Provides capability contracts and TypeScript APIs for native plugins.
 */

export * from './capability/index.js';

/** Native plugin interface (implemented by Kotlin/Swift) */
export interface NativePlugin {
  /** Unique plugin identifier */
  readonly id: string;
  /** Plugin version */
  readonly version: string;
  /** Capabilities this plugin provides */
  readonly capabilities: string[];
  /** Initialize the plugin */
  initialize(config: Record<string, unknown>): Promise<void>;
  /** Handle a method call from JS */
  invoke(capability: string, method: string, args: unknown): Promise<unknown>;
  /** Clean up resources */
  dispose(): Promise<void>;
}

/** Native plugin registry */
export class NativePluginRegistry {
  private plugins = new Map<string, NativePlugin>();

  register(plugin: NativePlugin): void {
    this.plugins.set(plugin.id, plugin);
  }

  unregister(id: string): boolean {
    return this.plugins.delete(id);
  }

  get(id: string): NativePlugin | undefined {
    return this.plugins.get(id);
  }

  getAll(): NativePlugin[] {
    return Array.from(this.plugins.values());
  }

  getByCapability(capability: string): NativePlugin[] {
    return Array.from(this.plugins.values()).filter((p) =>
      p.capabilities.includes(capability)
    );
  }
}

/** Global plugin registry instance */
export const nativePluginRegistry = new NativePluginRegistry();

/** Invoke a capability method on the native side */
export async function invokeNative<T>(
  capability: string,
  method: string,
  args: unknown
): Promise<T> {
  const plugins = nativePluginRegistry.getByCapability(capability);
  if (plugins.length === 0) {
    throw new Error(`No plugin registered for capability: ${capability}`);
  }
  // Use first plugin that provides this capability
  const plugin = plugins[0];
  if (!plugin) {
    throw new Error(`No plugin available for capability: ${capability}`);
  }
  return plugin.invoke(capability, method, args) as Promise<T>;
}

/** Subscribe to native events */
export function onNativeEvent<T = unknown>(
  capability: string,
  event: string,
  handler: (payload: T) => void
): () => void {
  const plugins = nativePluginRegistry.getByCapability(capability);
  if (plugins.length === 0) {
    throw new Error(`No plugin registered for capability: ${capability}`);
  }
  // In real implementation, this would use native event emitter
  // For now, return empty cleanup
  return () => {};
}

/** Check if a capability is available */
export async function isCapabilityAvailable(capability: string): Promise<boolean> {
  const plugins = nativePluginRegistry.getByCapability(capability);
  if (plugins.length === 0) return false;
  // In real implementation, check native availability
  return true;
}

/** Request permissions for a capability */
export async function requestCapabilityPermissions(capability: string): Promise<Record<string, boolean>> {
  const plugins = nativePluginRegistry.getByCapability(capability);
  if (plugins.length === 0) {
    throw new Error(`No plugin registered for capability: ${capability}`);
  }
  const plugin = plugins[0];
  if (!plugin) {
    throw new Error(`No plugin available for capability: ${capability}`);
  }
  return plugin.invoke(capability, 'requestPermissions', {}) as Promise<Record<string, boolean>>;
}

/** Check permissions for a capability */
export async function checkCapabilityPermissions(capability: string): Promise<Record<string, boolean>> {
  const plugins = nativePluginRegistry.getByCapability(capability);
  if (plugins.length === 0) {
    throw new Error(`No plugin registered for capability: ${capability}`);
  }
  const plugin = plugins[0];
  if (!plugin) {
    throw new Error(`No plugin available for capability: ${capability}`);
  }
  return plugin.invoke(capability, 'checkPermissions', {}) as Promise<Record<string, boolean>>;
}

/** Camera convenience API */
export const Camera = {
  takePhoto: (options?: CameraOptions) => invokeNative<CameraResult>('camera', 'takePhoto', options),
  startVideoRecording: (options?: VideoOptions) => invokeNative<VideoResult>('camera', 'startVideoRecording', options),
  stopVideoRecording: () => invokeNative<VideoResult>('camera', 'stopVideoRecording', {}),
  checkPermissions: () => invokeNative<CameraPermissions>('camera', 'checkPermissions', {}),
  requestPermissions: () => invokeNative<CameraPermissions>('camera', 'requestPermissions', {}),
};

export interface CameraOptions {
  quality?: number;
  allowEditing?: boolean;
  sourceType?: 'camera' | 'library' | 'savedPhotosAlbum';
  mediaType?: 'photo' | 'video' | 'all';
  cameraDirection?: 'front' | 'back';
}

export interface VideoOptions {
  quality?: number;
  maxDuration?: number;
  cameraDirection?: 'front' | 'back';
}

export interface CameraResult {
  uri: string;
  base64?: string;
  width: number;
  height: number;
  exif?: Record<string, unknown>;
}

export interface VideoResult {
  uri: string;
  duration: number;
}

export interface CameraPermissions {
  camera: boolean;
  storage: boolean;
}

/** Biometrics convenience API */
export const Biometrics = {
  authenticate: (options?: BiometricsAuthOptions) => invokeNative<BiometricsResult>('biometrics', 'authenticate', options),
  checkAvailability: () => invokeNative<BiometricsAvailability>('biometrics', 'checkAvailability', {}),
  hasEnrolledBiometrics: () => invokeNative<{ enrolled: boolean }>('biometrics', 'hasEnrolledBiometrics', {}),
};

export interface BiometricsAuthOptions {
  promptMessage?: string;
  cancelButtonText?: string;
  fallbackLabel?: string;
  allowDeviceCredential?: boolean;
}

export interface BiometricsResult {
  success: boolean;
  error?: string;
}

export interface BiometricsAvailability {
  available: boolean;
  biometryType: 'fingerprint' | 'face' | 'iris' | 'none';
  error?: string;
}

/** Geolocation convenience API */
export const Geolocation = {
  getCurrentPosition: (options?: GeolocationOptions) => invokeNative<GeolocationPosition>('geolocation', 'getCurrentPosition', options),
  watchPosition: (options?: GeolocationWatchOptions) => invokeNative<{ watchId: number }>('geolocation', 'watchPosition', options),
  clearWatch: (watchId: number) => invokeNative('geolocation', 'clearWatch', { watchId }),
  checkPermissions: () => invokeNative<GeolocationPermissions>('geolocation', 'checkPermissions', {}),
  requestPermissions: (background?: boolean) => invokeNative<GeolocationPermissions>('geolocation', 'requestPermissions', { background }),
};

export interface GeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
}

export interface GeolocationWatchOptions {
  enableHighAccuracy?: boolean;
  distanceFilter?: number;
}

export interface GeolocationPosition {
  latitude: number;
  longitude: number;
  altitude: number;
  accuracy: number;
  altitudeAccuracy?: number;
  heading?: number;
  speed?: number;
  timestamp: number;
}

export interface GeolocationPermissions {
  location: boolean;
  locationBackground: boolean;
}

/** Push Notifications convenience API */
export const PushNotifications = {
  register: (topics?: string[]) => invokeNative<PushToken>('push', 'register', { topics }),
  unregister: () => invokeNative('push', 'unregister', {}),
  subscribeToTopic: (topic: string) => invokeNative('push', 'subscribeToTopic', { topic }),
  unsubscribeFromTopic: (topic: string) => invokeNative('push', 'unsubscribeFromTopic', { topic }),
  checkPermissions: () => invokeNative<PushPermissions>('push', 'checkPermissions', {}),
  requestPermissions: () => invokeNative<PushPermissions>('push', 'requestPermissions', {}),
  getToken: () => invokeNative<PushToken>('push', 'getToken', {}),
  onNotificationReceived: (handler: (notification: PushNotification) => void) =>
    onNativeEvent('push', 'notificationReceived', handler),
  onNotificationOpened: (handler: (notification: PushNotificationOpened) => void) =>
    onNativeEvent('push', 'notificationOpened', handler),
  onTokenReceived: (handler: (token: string) => void) =>
    onNativeEvent('push', 'tokenReceived', (payload) => handler((payload as { token: string }).token)),
};

export interface PushToken {
  token: string;
}

export interface PushPermissions {
  notifications: boolean;
  push: boolean;
}

export interface PushNotification {
  title: string;
  body: string;
  data?: Record<string, unknown>;
  tapAction?: string;
}

export interface PushNotificationOpened {
  title: string;
  body: string;
  data?: Record<string, unknown>;
  actionId?: string;
}