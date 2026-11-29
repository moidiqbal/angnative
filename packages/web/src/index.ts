/** Public API of `@angnative/web`. */
export * from './dom-backend';
export * from './renderer';
export * from './bootstrap';
export * from './hmr';
// Re-export the shared runtime so shipping entries need only @angnative/web.
export { HmrRuntime } from '@angnative/contract/hmr';
export type { HmrUpdate } from '@angnative/contract/hmr';
export * from './primitives';
