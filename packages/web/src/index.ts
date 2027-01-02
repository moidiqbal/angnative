/** Public API of `@angnative/web`. */
export * from './dom-backend';
export * from './renderer';
export * from './bootstrap';
export {
  startWebHmr,
  loadWebHmrModule,
  computeBackoffDelay,
} from './hmr';
export type {
  WebHmrOptions,
  BackoffConfig,
  DEFAULT_BACKOFF_CONFIG,
} from './hmr';
export {
  startNativeHmr,
  loadNativeHmrModule,
  startHmrClient,
} from './hmr-native';
export type {
  NativeHmrOptions,
  HmrClientOptions,
  EventSourceLike,
  BackoffConfig as NativeBackoffConfig,
  DEFAULT_BACKOFF_CONFIG as NativeDefaultBackoffConfig,
  computeBackoffDelay as computeNativeBackoffDelay,
  EventSourceLike as NativeEventSourceLike,
} from './hmr-native';
// Re-export the shared runtime so shipping entries need only @angnative/web.
export { HmrRuntime } from '@angnative/contract/hmr';
export type { HmrUpdate } from '@angnative/contract/hmr';
export * from './primitives';
export * from './input';
