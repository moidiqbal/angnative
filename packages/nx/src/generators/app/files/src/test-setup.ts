import { vi } from 'vitest';

// Mock AngNative platform APIs
vi.mock('@angnative/core', () => ({
  provideAngNative: vi.fn(),
}));

vi.mock('@angnative/platform', () => ({
  bootstrapAngNative: vi.fn(),
}));

vi.mock('@angnative/common', () => ({
  NaViewComponent: vi.fn(),
  NaTextComponent: vi.fn(),
  NaButtonComponent: vi.fn(),
}));