/**
 * @angnative/signal-store — Native SignalStore for AngNative
 *
 * @ngrx/signals compatible state management with devtools bridge.
 */

// Core signals
export {
  Signal,
  signal,
  computed,
  effect,
  untracked,
  batch,
  SIGNAL_STORE,
  provideSignalStore,
  injectSignalStore,
} from './signal.js';

export type {
  ComputedOptions,
  EffectCallback,
  EffectCleanup,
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