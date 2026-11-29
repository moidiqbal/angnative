import { describe, expect, it } from 'vitest';
import {
  PRIMITIVE_PAYLOAD_KEYS,
  primitiveErrorKey,
  validatePrimitivePayload,
  type PrimitiveKind,
} from './payloads';

const VALID: Record<PrimitiveKind, string> = {
  dataGrid: '{"columns":[],"rows":[],"rowHeightDp":56,"stableIdKey":"id"}',
  chart: '{"kind":"bar","title":"Revenue","entries":[]}',
  calendar: '{"year":2026,"month":10,"events":[]}',
  richText: '{"version":1,"selection":[0,5],"runs":[]}',
  card: '{"title":"Hello","subtitle":"Native","actions":[]}',
};

const INVALID: Record<PrimitiveKind, string> = {
  dataGrid: '{"columns":{}}',
  chart: '{"kind":"bar"}',
  calendar: '{"year":"2026","month":10}',
  richText: '{"version":2,"selection":[0],"runs":[]}',
  card: '{"title":7}',
};

describe('promoted primitive payload validation', () => {
  it('exposes one wire key per primitive', () => {
    expect(PRIMITIVE_PAYLOAD_KEYS).toEqual({
      dataGrid: 'attr:rows',
      chart: 'attr:series',
      calendar: 'attr:events',
      richText: 'attr:document',
      card: 'attr:card',
    });
    expect(primitiveErrorKey('chart')).toBe('attr:chart-error');
  });

  for (const kind of Object.keys(VALID) as PrimitiveKind[]) {
    it(`accepts a valid ${kind} payload`, () => {
      const result = validatePrimitivePayload(kind, VALID[kind]);
      expect(result.ok).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it(`reports an invalid ${kind} payload as data`, () => {
      const result = validatePrimitivePayload(kind, INVALID[kind]);
      expect(result.ok).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  }

  it('rejects malformed JSON without throwing', () => {
    const result = validatePrimitivePayload('card', '{not json');
    expect(result.ok).toBe(false);
    expect(result.errors).toEqual(['payload must be a JSON object']);
  });
});
