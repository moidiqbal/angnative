/**
 * @angnative/signal-store — Native SignalStore for AngNative
 *
 * @ngrx/signals compatible state management with devtools bridge.
 */

// Native @ngrx/signals compatible SignalStore (primary API)
export {
  signalStore,
  signalStoreFeature,
  provideSignalStoreFeature,
  isWritableSignal,
  isComputedSignal,
  signal,
  computed,
  effect,
  untracked,
  batch,
  SIGNAL_STORE,
  provideSignalStore,
  injectSignalStore,
} from './signal-store-native.js';

export type {
  Signal,
  WritableSignal,
  ComputedOptions,
  EffectCallback,
  EffectCleanup,
  SignalStore,
  SignalStoreConfig,
} from './signal-store-native.js';

// Legacy class-based signals (deprecated, use native API above)
export {
  Signal as LegacySignal,
  signal as legacySignal,
  computed as legacyComputed,
  effect as legacyEffect,
  untracked as legacyUntracked,
  batch as legacyBatch,
  SIGNAL_STORE as LEGACY_SIGNAL_STORE,
  provideSignalStore as provideLegacySignalStore,
  injectSignalStore as injectLegacySignalStore,
} from './signal.js';

export type {
  ComputedOptions as LegacyComputedOptions,
  EffectCallback as LegacyEffectCallback,
  EffectCleanup as LegacyEffectCleanup,
} from './signal.js';

// Entity management
export {
  EntityAdapter,
  createEntityAdapter,
  createEntityStore,
} from './entities/entity-adapter.js';

export type {
  Entity,
  EntityState,
  EntityAdapterOptions,
  EntityStore,
} from './entities/entity-adapter.js';

// DevTools — EntityStore (legacy)
export {
  EntityStoreDevTools,
  WebSocketDevToolsConnection,
  InMemoryDevToolsConnection,
  createDevTools,
  createInMemoryDevTools,
} from './devtools/devtools-bridge.js';

export type {
  DevToolsMessageType,
  DevToolsMessage,
  DevToolsConnection,
  DevToolsOptions,
  StoreSnapshot,
} from './devtools/devtools-bridge.js';

// DevTools — SignalStore (general)
export {
  SignalStoreDevTools,
  InMemorySignalStoreDevToolsConnection,
  createInMemorySignalStoreDevTools,
  createSignalStoreDevTools,
  SignalStoreDevToolsComponent,
} from './devtools/index.js';

export type {
  SignalStoreMessageType,
  SignalStoreMessage,
  SignalMetadata,
  SignalStoreDevToolsConnection,
  SignalStoreDevToolsOptions,
} from './devtools/index.js';

// RxJS Interop
export {
  signalToObservable,
  observableToSignal,
  observableToSignalWithAccumulator,
  combineObservablesToSignal,
  switchMapSignal,
  mergeMapSignal,
  fromObservable,
  fromSignal,
  signalToBehaviorSubject,
  behaviorSubjectToSignal,
  debounceSignal,
  throttleSignal,
  distinctUntilChangedSignal,
  mapSignal,
  filterSignal,
  scanSignal,
  fromPromise,
  fromAsyncIterator,
  combineSignals,
  selectSignal,
  pickSignal,
  omitSignal,
  toggleSignal,
  countSignal,
  withPrevious,
  whenSignal,
  bufferSignal,
} from './rxjs-interop/index.js';