/**
 * payloads.ts — validation for the JSON-string payloads of promoted primitives.
 *
 * The wire format stays a string (like attr:bars). This module only validates
 * shape before a component emits it; it does not render, parse HTML or claim
 * device behavior. Failures are reported as data, not thrown.
 */
export const PRIMITIVE_PAYLOAD_KEYS = {
    dataGrid: 'attr:rows',
    chart: 'attr:series',
    calendar: 'attr:events',
    richText: 'attr:document',
    card: 'attr:card',
};
export function primitiveErrorKey(kind) {
    return `attr:${kind}-error`;
}
function isObject(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function parse(value) {
    try {
        return JSON.parse(value);
    }
    catch {
        return undefined;
    }
}
export function validatePrimitivePayload(kind, value) {
    const payload = parse(value);
    if (!isObject(payload)) {
        return { ok: false, errors: ['payload must be a JSON object'] };
    }
    const errors = [];
    switch (kind) {
        case 'dataGrid':
            if (!Array.isArray(payload['columns']))
                errors.push('columns must be an array');
            if (!Array.isArray(payload['rows']))
                errors.push('rows must be an array');
            if (payload['rowHeightDp'] !== undefined && typeof payload['rowHeightDp'] !== 'number') {
                errors.push('rowHeightDp must be a number');
            }
            if (payload['stableIdKey'] !== undefined && typeof payload['stableIdKey'] !== 'string') {
                errors.push('stableIdKey must be a string');
            }
            break;
        case 'chart':
            if (typeof payload['kind'] !== 'string')
                errors.push('kind must be a string');
            if (typeof payload['title'] !== 'string')
                errors.push('title must be a string');
            if (!Array.isArray(payload['entries']))
                errors.push('entries must be an array');
            break;
        case 'calendar':
            if (typeof payload['year'] !== 'number')
                errors.push('year must be a number');
            if (typeof payload['month'] !== 'number')
                errors.push('month must be a number');
            if (!Array.isArray(payload['events']))
                errors.push('events must be an array');
            break;
        case 'richText':
            if (payload['version'] !== 1)
                errors.push('version must be 1');
            if (!Array.isArray(payload['selection']) || payload['selection'].length !== 2) {
                errors.push('selection must be a [start,end] pair');
            }
            if (!Array.isArray(payload['runs']))
                errors.push('runs must be an array');
            break;
        case 'card':
            if (typeof payload['title'] !== 'string')
                errors.push('title must be a string');
            if (payload['subtitle'] !== undefined && typeof payload['subtitle'] !== 'string') {
                errors.push('subtitle must be a string');
            }
            if (payload['actions'] !== undefined && !Array.isArray(payload['actions'])) {
                errors.push('actions must be an array');
            }
            break;
    }
    return { ok: errors.length === 0, errors };
}
//# sourceMappingURL=payloads.js.map