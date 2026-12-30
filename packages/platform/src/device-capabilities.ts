/** Native QuickJS bindings. Permission prompts are explicit user actions. */
export type DeviceResult<T = object> = Promise<
  ({ success: true } & T) | { success: false; error: string; errorCode: string }
>;

type Permission = { granted: boolean; permission: 'granted' | 'prompt' };
type LocationOptions = { priority?: 'high_accuracy' | 'balanced' | 'low_power' };
export interface DevicePosition {
  latitude: number;
  longitude: number;
  timestamp: number;
  accuracy: number;
  altitude?: number;
  altitudeAccuracy?: number;
  heading?: number;
  speed?: number;
}

export type PushEvent =
  | { type: 'tokenReceived'; token: string }
  | { type: 'notificationReceived' | 'notificationOpened'; id?: string; title?: string;
      body?: string; data: Record<string, string> };

export interface DeviceCapabilities {
  camera: {
    check(): DeviceResult<Permission & { available: boolean }>;
    requestPermission(): DeviceResult<Permission>;
    getInfo(): DeviceResult<{ cameras: { id: string; position: string }[] }>;
    takePhoto(): DeviceResult<{ uri: string; width: number; height: number; size: number }>;
    startRecording(): DeviceResult<{ uri: string; duration: number; size: number }>;
  };
  biometric: {
    isAvailable(): DeviceResult<{ available: boolean; fingerprintHardware: boolean; status: number }>;
    authenticate(options?: { title?: string; description?: string; negativeButtonText?: string }): DeviceResult;
    cancelAuthentication(): DeviceResult;
  };
  location: {
    checkPermission(): DeviceResult<Permission>;
    requestPermission(): DeviceResult<Permission>;
    getCurrentPosition(options?: LocationOptions & { timeout?: number }): DeviceResult<{ position: DevicePosition }>;
    watchPosition(listener: (position: DevicePosition) => void, options?: LocationOptions & { interval?: number }): DeviceResult<{ watchId: number }>;
    clearWatch(id: number): DeviceResult;
  };
  notification: {
    checkPermission(): DeviceResult<Permission>;
    requestPermission(): DeviceResult<Permission>;
    show(options: { title: string; body: string; id?: number }): DeviceResult<{ id: number }>;
    cancel(id: number): DeviceResult;
    cancelAll(): DeviceResult;
  };
  push: {
    checkPermission(): DeviceResult<Permission>;
    requestPermission(): DeviceResult<Permission>;
    register(): DeviceResult<{ token: string }>;
    unregister(): DeviceResult;
    getToken(): DeviceResult<{ token: string }>;
    subscribeToTopic(topic: string): DeviceResult;
    unsubscribeFromTopic(topic: string): DeviceResult;
    subscribe(listener: (event: PushEvent) => void): () => void;
  };
}

/** Returns undefined on a host without the native capability bridge. */
export function deviceCapabilities(): DeviceCapabilities | undefined {
  return (globalThis.navigator as { capabilities?: DeviceCapabilities } | undefined)?.capabilities;
}
