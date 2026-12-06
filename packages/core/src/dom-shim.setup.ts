// Vitest setup for dom-shim tests
// This runs BEFORE any test files are imported
import { vi } from 'vitest';

const mockNaCreateElement = vi.fn((tag: string) => Math.floor(Math.random() * 10000) + 1);
const mockNaAppendChild = vi.fn();
const mockNaSetStyle = vi.fn();
const mockNaSetProperty = vi.fn();
const mockNaSetTextContent = vi.fn();
const mockNaAddEventListener = vi.fn();
const mockNaRemoveEventListener = vi.fn();
const mockNaFlush = vi.fn();

(globalThis as any).na_createElement = mockNaCreateElement;
(globalThis as any).na_appendChild = mockNaAppendChild;
(globalThis as any).na_setStyle = mockNaSetStyle;
(globalThis as any).na_setProperty = mockNaSetProperty;
(globalThis as any).na_setTextContent = mockNaSetTextContent;
(globalThis as any).na_addEventListener = mockNaAddEventListener;
(globalThis as any).na_removeEventListener = mockNaRemoveEventListener;
(globalThis as any).na_flush = mockNaFlush;

// Make mocks available globally for tests
(globalThis as any).__DOM_SHIM_MOCKS__ = {
  mockNaCreateElement,
  mockNaAppendChild,
  mockNaSetStyle,
  mockNaSetProperty,
  mockNaSetTextContent,
  mockNaAddEventListener,
  mockNaRemoveEventListener,
  mockNaFlush,
};