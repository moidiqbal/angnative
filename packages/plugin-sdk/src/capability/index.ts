/**
 * Plugin Capability Contract System
 *
 * Defines the interface between Angular/JS code and native plugins.
 * Each plugin declares its capabilities, and the JS side uses a typed API
 * to invoke native functionality.
 */

export interface CapabilityDescriptor {
  /** Unique identifier for the capability (e.g., 'camera', 'biometrics', 'geolocation', 'push') */
  id: string;
  /** Human-readable name */
  name: string;
  /** Version of the capability contract */
  version: string;
  /** Required permissions (platform-specific) */
  permissions: Permission[];
  /** Methods exposed by this capability */
  methods: CapabilityMethod[];
  /** Events emitted by this capability */
  events: CapabilityEvent[];
}

export interface Permission {
  /** Platform-agnostic permission name (e.g., 'camera', 'location', 'biometrics', 'notifications') */
  name: string;
  /** Human-readable description */
  description: string;
  /** Android permission string (e.g., 'android.permission.CAMERA') */
  android?: string;
  /** iOS Info.plist key (e.g., 'NSCameraUsageDescription') */
  ios?: string;
}

export interface CapabilityMethod {
  /** Method name */
  name: string;
  /** Description */
  description: string;
  /** Input parameters schema (JSON Schema) */
  input: JsonSchema;
  /** Output schema (JSON Schema) */
  output: JsonSchema;
  /** Whether this method is async */
  async: boolean;
}

export interface CapabilityEvent {
  /** Event name */
  name: string;
  /** Description */
  description: string;
  /** Event payload schema (JSON Schema) */
  payload: JsonSchema;
}

export interface JsonSchema {
  type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
  properties?: Record<string, JsonSchema>;
  items?: JsonSchema;
  required?: string[];
  enum?: unknown[];
  format?: string;
  description?: string;
  default?: unknown;
  minimum?: number;
  maximum?: number;
  minItems?: number;
  maxItems?: number;
  [key: string]: unknown;
}

/** Built-in capability IDs */
export const CAPABILITY_IDS = {
  CAMERA: 'camera',
  BIOMETRICS: 'biometrics',
  GEOLOCATION: 'geolocation',
  PUSH: 'push',
} as const;

export type CapabilityId = typeof CAPABILITY_IDS[keyof typeof CAPABILITY_IDS];

/** Camera capability contract */
export const CAMERA_CAPABILITY: CapabilityDescriptor = {
  id: CAPABILITY_IDS.CAMERA,
  name: 'Camera',
  version: '1.0.0',
  permissions: [
    {
      name: 'camera',
      description: 'Access to device camera for taking photos and videos',
      android: 'android.permission.CAMERA',
      ios: 'NSCameraUsageDescription',
    },
    {
      name: 'storage',
      description: 'Access to media storage for saving captured images',
      android: 'android.permission.WRITE_EXTERNAL_STORAGE',
      ios: 'NSPhotoLibraryAddUsageDescription',
    },
  ],
  methods: [
    {
      name: 'takePhoto',
      description: 'Take a photo using the device camera',
      async: true,
      input: {
        type: 'object',
        properties: {
          quality: { type: 'number', minimum: 0, maximum: 100, default: 90 },
          allowEditing: { type: 'boolean', default: false },
          sourceType: { type: 'string', enum: ['camera', 'library', 'savedPhotosAlbum'], default: 'camera' },
          mediaType: { type: 'string', enum: ['photo', 'video', 'all'], default: 'photo' },
          cameraDirection: { type: 'string', enum: ['front', 'back'], default: 'back' },
        },
        required: [],
      },
      output: {
        type: 'object',
        properties: {
          uri: { type: 'string', format: 'uri' },
          base64: { type: 'string' },
          width: { type: 'number' },
          height: { type: 'number' },
          exif: { type: 'object' },
        },
        required: ['uri'],
      },
    },
    {
      name: 'startVideoRecording',
      description: 'Start recording a video',
      async: true,
      input: {
        type: 'object',
        properties: {
          quality: { type: 'number', minimum: 0, maximum: 100, default: 90 },
          maxDuration: { type: 'number', default: 60 },
          cameraDirection: { type: 'string', enum: ['front', 'back'], default: 'back' },
        },
        required: [],
      },
      output: {
        type: 'object',
        properties: {
          uri: { type: 'string', format: 'uri' },
          duration: { type: 'number' },
        },
        required: ['uri'],
      },
    },
    {
      name: 'stopVideoRecording',
      description: 'Stop recording a video',
      async: true,
      input: { type: 'object', properties: {} },
      output: {
        type: 'object',
        properties: {
          uri: { type: 'string', format: 'uri' },
          duration: { type: 'number' },
        },
        required: ['uri'],
      },
    },
    {
      name: 'checkPermissions',
      description: 'Check if camera permissions are granted',
      async: true,
      input: { type: 'object', properties: {} },
      output: {
        type: 'object',
        properties: {
          camera: { type: 'boolean' },
          storage: { type: 'boolean' },
        },
        required: ['camera', 'storage'],
      },
    },
    {
      name: 'requestPermissions',
      description: 'Request camera permissions',
      async: true,
      input: { type: 'object', properties: {} },
      output: {
        type: 'object',
        properties: {
          camera: { type: 'boolean' },
          storage: { type: 'boolean' },
        },
        required: ['camera', 'storage'],
      },
    },
  ],
  events: [
    {
      name: 'photoCaptured',
      description: 'Fired when a photo is captured',
      payload: {
        type: 'object',
        properties: {
          uri: { type: 'string', format: 'uri' },
          width: { type: 'number' },
          height: { type: 'number' },
        },
        required: ['uri'],
      },
    },
    {
      name: 'videoRecordingStarted',
      description: 'Fired when video recording starts',
      payload: { type: 'object', properties: {} },
    },
    {
      name: 'videoRecordingStopped',
      description: 'Fired when video recording stops',
      payload: {
        type: 'object',
        properties: {
          uri: { type: 'string', format: 'uri' },
          duration: { type: 'number' },
        },
        required: ['uri'],
      },
    },
  ],
};

/** Biometrics capability contract */
export const BIOMETRICS_CAPABILITY: CapabilityDescriptor = {
  id: CAPABILITY_IDS.BIOMETRICS,
  name: 'Biometrics',
  version: '1.0.0',
  permissions: [
    {
      name: 'biometrics',
      description: 'Access to biometric authentication (fingerprint, face, iris)',
      android: 'android.permission.USE_BIOMETRIC',
      ios: 'NSFaceIDUsageDescription',
    },
  ],
  methods: [
    {
      name: 'authenticate',
      description: 'Authenticate user using biometrics',
      async: true,
      input: {
        type: 'object',
        properties: {
          promptMessage: { type: 'string', default: 'Authenticate to continue' },
          cancelButtonText: { type: 'string', default: 'Cancel' },
          fallbackLabel: { type: 'string', default: 'Use PIN/Password' },
          allowDeviceCredential: { type: 'boolean', default: true },
        },
        required: [],
      },
      output: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          error: { type: 'string' },
        },
        required: ['success'],
      },
    },
    {
      name: 'checkAvailability',
      description: 'Check if biometric authentication is available',
      async: true,
      input: { type: 'object', properties: {} },
      output: {
        type: 'object',
        properties: {
          available: { type: 'boolean' },
          biometryType: { type: 'string', enum: ['fingerprint', 'face', 'iris', 'none'] },
          error: { type: 'string' },
        },
        required: ['available', 'biometryType'],
      },
    },
    {
      name: 'hasEnrolledBiometrics',
      description: 'Check if user has enrolled biometrics',
      async: true,
      input: { type: 'object', properties: {} },
      output: {
        type: 'object',
        properties: {
          enrolled: { type: 'boolean' },
        },
        required: ['enrolled'],
      },
    },
  ],
  events: [],
};

/** Geolocation capability contract */
export const GEOLOCATION_CAPABILITY: CapabilityDescriptor = {
  id: CAPABILITY_IDS.GEOLOCATION,
  name: 'Geolocation',
  version: '1.0.0',
  permissions: [
    {
      name: 'location',
      description: 'Access to device location (GPS, network)',
      android: 'android.permission.ACCESS_FINE_LOCATION',
      ios: 'NSLocationWhenInUseUsageDescription',
    },
    {
      name: 'locationBackground',
      description: 'Access to location in background',
      android: 'android.permission.ACCESS_BACKGROUND_LOCATION',
      ios: 'NSLocationAlwaysAndWhenInUseUsageDescription',
    },
  ],
  methods: [
    {
      name: 'getCurrentPosition',
      description: 'Get current device position',
      async: true,
      input: {
        type: 'object',
        properties: {
          enableHighAccuracy: { type: 'boolean', default: true },
          timeout: { type: 'number', default: 10000 },
          maximumAge: { type: 'number', default: 0 },
        },
        required: [],
      },
      output: {
        type: 'object',
        properties: {
          latitude: { type: 'number' },
          longitude: { type: 'number' },
          altitude: { type: 'number' },
          accuracy: { type: 'number' },
          altitudeAccuracy: { type: 'number' },
          heading: { type: 'number' },
          speed: { type: 'number' },
          timestamp: { type: 'number' },
        },
        required: ['latitude', 'longitude', 'timestamp'],
      },
    },
    {
      name: 'watchPosition',
      description: 'Watch for position changes',
      async: true,
      input: {
        type: 'object',
        properties: {
          enableHighAccuracy: { type: 'boolean', default: true },
          distanceFilter: { type: 'number', default: 10 },
        },
        required: [],
      },
      output: {
        type: 'object',
        properties: {
          watchId: { type: 'number' },
        },
        required: ['watchId'],
      },
    },
    {
      name: 'clearWatch',
      description: 'Stop watching position',
      async: false,
      input: {
        type: 'object',
        properties: {
          watchId: { type: 'number' },
        },
        required: ['watchId'],
      },
      output: { type: 'object', properties: {} },
    },
    {
      name: 'checkPermissions',
      description: 'Check if location permissions are granted',
      async: true,
      input: { type: 'object', properties: {} },
      output: {
        type: 'object',
        properties: {
          location: { type: 'boolean' },
          locationBackground: { type: 'boolean' },
        },
        required: ['location', 'locationBackground'],
      },
    },
    {
      name: 'requestPermissions',
      description: 'Request location permissions',
      async: true,
      input: {
        type: 'object',
        properties: {
          background: { type: 'boolean', default: false },
        },
        required: [],
      },
      output: {
        type: 'object',
        properties: {
          location: { type: 'boolean' },
          locationBackground: { type: 'boolean' },
        },
        required: ['location', 'locationBackground'],
      },
    },
  ],
  events: [
    {
      name: 'positionChanged',
      description: 'Fired when device position changes (from watchPosition)',
      payload: {
        type: 'object',
        properties: {
          latitude: { type: 'number' },
          longitude: { type: 'number' },
          altitude: { type: 'number' },
          accuracy: { type: 'number' },
          heading: { type: 'number' },
          speed: { type: 'number' },
          timestamp: { type: 'number' },
        },
        required: ['latitude', 'longitude', 'timestamp'],
      },
    },
  ],
};

/** Push notifications capability contract */
export const PUSH_CAPABILITY: CapabilityDescriptor = {
  id: CAPABILITY_IDS.PUSH,
  name: 'Push Notifications',
  version: '1.0.0',
  permissions: [
    {
      name: 'notifications',
      description: 'Permission to show notifications',
      android: 'android.permission.POST_NOTIFICATIONS',
      ios: 'NSUserNotificationsUsageDescription',
    },
    {
      name: 'push',
      description: 'Permission to receive push notifications',
      android: 'com.google.android.c2dm.permission.RECEIVE',
      ios: 'APNS',
    },
  ],
  methods: [
    {
      name: 'register',
      description: 'Register for push notifications',
      async: true,
      input: {
        type: 'object',
        properties: {
          topics: { type: 'array', items: { type: 'string' }, default: [] },
        },
        required: [],
      },
      output: {
        type: 'object',
        properties: {
          token: { type: 'string' },
        },
        required: ['token'],
      },
    },
    {
      name: 'unregister',
      description: 'Unregister from push notifications',
      async: true,
      input: { type: 'object', properties: {} },
      output: { type: 'object', properties: {} },
    },
    {
      name: 'subscribeToTopic',
      description: 'Subscribe to a push topic',
      async: true,
      input: {
        type: 'object',
        properties: {
          topic: { type: 'string' },
        },
        required: ['topic'],
      },
      output: { type: 'object', properties: {} },
    },
    {
      name: 'unsubscribeFromTopic',
      description: 'Unsubscribe from a push topic',
      async: true,
      input: {
        type: 'object',
        properties: {
          topic: { type: 'string' },
        },
        required: ['topic'],
      },
      output: { type: 'object', properties: {} },
    },
    {
      name: 'checkPermissions',
      description: 'Check if push permissions are granted',
      async: true,
      input: { type: 'object', properties: {} },
      output: {
        type: 'object',
        properties: {
          notifications: { type: 'boolean' },
          push: { type: 'boolean' },
        },
        required: ['notifications', 'push'],
      },
    },
    {
      name: 'requestPermissions',
      description: 'Request push permissions',
      async: true,
      input: { type: 'object', properties: {} },
      output: {
        type: 'object',
        properties: {
          notifications: { type: 'boolean' },
          push: { type: 'boolean' },
        },
        required: ['notifications', 'push'],
      },
    },
    {
      name: 'getToken',
      description: 'Get the current push token',
      async: true,
      input: { type: 'object', properties: {} },
      output: {
        type: 'object',
        properties: {
          token: { type: 'string' },
        },
        required: ['token'],
      },
    },
  ],
  events: [
    {
      name: 'tokenReceived',
      description: 'Fired when push token is received/refreshed',
      payload: {
        type: 'object',
        properties: {
          token: { type: 'string' },
        },
        required: ['token'],
      },
    },
    {
      name: 'notificationReceived',
      description: 'Fired when a push notification is received',
      payload: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          body: { type: 'string' },
          data: { type: 'object' },
          tapAction: { type: 'string' },
        },
        required: ['title', 'body'],
      },
    },
    {
      name: 'notificationOpened',
      description: 'Fired when user taps a notification',
      payload: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          body: { type: 'string' },
          data: { type: 'object' },
          actionId: { type: 'string' },
        },
        required: ['title', 'body'],
      },
    },
  ],
};

/** All built-in capabilities */
export const BUILTIN_CAPABILITIES: CapabilityDescriptor[] = [
  CAMERA_CAPABILITY,
  BIOMETRICS_CAPABILITY,
  GEOLOCATION_CAPABILITY,
  PUSH_CAPABILITY,
];

/** Get capability by ID */
export function getCapability(id: CapabilityId): CapabilityDescriptor | undefined {
  return BUILTIN_CAPABILITIES.find((c) => c.id === id);
}

/** Validate capability contract */
export function validateCapability(capability: unknown): capability is CapabilityDescriptor {
  if (!capability || typeof capability !== 'object') return false;
  const c = capability as Record<string, unknown>;
  return (
    typeof c.id === 'string' &&
    typeof c.name === 'string' &&
    typeof c.version === 'string' &&
    Array.isArray(c.permissions) &&
    Array.isArray(c.methods) &&
    Array.isArray(c.events)
  );
}