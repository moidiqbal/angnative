import { describe, it, expect } from 'vitest';
import {
  CAMERA_CAPABILITY,
  BIOMETRICS_CAPABILITY,
  GEOLOCATION_CAPABILITY,
  PUSH_CAPABILITY,
  BUILTIN_CAPABILITIES,
  getCapability,
  validateCapability,
  CAPABILITY_IDS,
} from './index.js';

describe('Capability Contracts', () => {
  it('has 4 builtin capabilities', () => {
    expect(BUILTIN_CAPABILITIES.length).toBe(4);
  });

  it('has correct capability IDs', () => {
    expect(CAPABILITY_IDS.CAMERA).toBe('camera');
    expect(CAPABILITY_IDS.BIOMETRICS).toBe('biometrics');
    expect(CAPABILITY_IDS.GEOLOCATION).toBe('geolocation');
    expect(CAPABILITY_IDS.PUSH).toBe('push');
  });

  describe('Camera Capability', () => {
    it('has correct structure', () => {
      expect(CAMERA_CAPABILITY.id).toBe('camera');
      expect(CAMERA_CAPABILITY.name).toBe('Camera');
      expect(CAMERA_CAPABILITY.version).toBe('1.0.0');
      expect(CAMERA_CAPABILITY.permissions.length).toBe(2);
      expect(CAMERA_CAPABILITY.methods.length).toBe(5);
      expect(CAMERA_CAPABILITY.events.length).toBe(3);
    });

    it('has takePhoto method with correct signature', () => {
      const method = CAMERA_CAPABILITY.methods.find(m => m.name === 'takePhoto');
      expect(method).toBeDefined();
      expect(method?.async).toBe(true);
      expect(method?.input.type).toBe('object');
      expect(method?.output.type).toBe('object');
    });
  });

  describe('Biometrics Capability', () => {
    it('has correct structure', () => {
      expect(BIOMETRICS_CAPABILITY.id).toBe('biometrics');
      expect(BIOMETRICS_CAPABILITY.name).toBe('Biometrics');
      expect(BIOMETRICS_CAPABILITY.methods.length).toBe(3);
      expect(BIOMETRICS_CAPABILITY.events.length).toBe(0);
    });
  });

  describe('Geolocation Capability', () => {
    it('has correct structure', () => {
      expect(GEOLOCATION_CAPABILITY.id).toBe('geolocation');
      expect(GEOLOCATION_CAPABILITY.name).toBe('Geolocation');
      expect(GEOLOCATION_CAPABILITY.methods.length).toBe(5);
      expect(GEOLOCATION_CAPABILITY.events.length).toBe(1);
    });
  });

  describe('Push Capability', () => {
    it('has correct structure', () => {
      expect(PUSH_CAPABILITY.id).toBe('push');
      expect(PUSH_CAPABILITY.name).toBe('Push Notifications');
      expect(PUSH_CAPABILITY.methods.length).toBe(7);
      expect(PUSH_CAPABILITY.events.length).toBe(3);
    });
  });

  describe('getCapability', () => {
    it('returns capability by ID', () => {
      expect(getCapability('camera')).toBe(CAMERA_CAPABILITY);
      expect(getCapability('biometrics')).toBe(BIOMETRICS_CAPABILITY);
      expect(getCapability('geolocation')).toBe(GEOLOCATION_CAPABILITY);
      expect(getCapability('push')).toBe(PUSH_CAPABILITY);
    });

    it('returns undefined for unknown ID', () => {
      // @ts-expect-error - testing invalid ID
      expect(getCapability('unknown')).toBeUndefined();
    });
  });

  describe('validateCapability', () => {
    it('validates correct capability', () => {
      expect(validateCapability(CAMERA_CAPABILITY)).toBe(true);
    });

    it('rejects invalid capability', () => {
      expect(validateCapability({})).toBe(false);
      expect(validateCapability(null)).toBe(false);
      expect(validateCapability({ id: 'test' })).toBe(false);
    });
  });
});