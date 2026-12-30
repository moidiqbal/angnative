/**
 * hmr.ts — browser half of the shared HMR pipeline.
 *
 * The dev server broadcasts a versioned `/hmr` event. This client loads the
 * new bundle as a blob ES module, applies the shared HmrRuntime contract and
 * calls `onApplied` so the host can re-render (for example `appRef.tick()`).
 * No full page reload occurs, so local component state survives.
 */

import {
  applyHmrUpdate,
  isHmrUpdate,
  type HmrModulePayload,
  type HmrRuntime,
  type HmrUpdate,
} from '@angnative/contract/hmr';

/** Exponential backoff configuration. */
export interface BackoffConfig {
  /** Initial delay in ms. */
  initialDelayMs: number;
  /** Maximum delay in ms. */
  maxDelayMs: number;
  /** Multiplier for each retry. */
  multiplier: number;
  /** Maximum number of retries (0 = infinite). */
  maxRetries: number;
  /** Jitter factor (0-1) to prevent thundering herd. */
  jitterFactor: number;
}

/** Default backoff configuration. */
export const DEFAULT_BACKOFF_CONFIG: BackoffConfig = {
  initialDelayMs: 1000,
  maxDelayMs: 30000,
  multiplier: 2,
  maxRetries: 0,
  jitterFactor: 0.2,
};

/** Compute next delay with exponential backoff and jitter. */
export function computeBackoffDelay(
  attempt: number,
  config: BackoffConfig = DEFAULT_BACKOFF_CONFIG,
): number {
  const baseDelay = Math.min(
    config.initialDelayMs * Math.pow(config.multiplier, attempt),
    config.maxDelayMs,
  );
  const jitter = baseDelay * config.jitterFactor * Math.random();
  return Math.floor(baseDelay + jitter);
}

/** Minimal EventSource-like interface for QuickJS hosts. */
export interface EventSourceLike {
  addEventListener(type: string, listener: (event: MessageEvent) => void): void;
  removeEventListener(type: string, listener: (event: MessageEvent) => void): void;
  close(): void;
  readyState: number;
  onerror: ((event: any) => void) | null;
}

export interface WebHmrOptions<T> {
  EventSourceImpl?: new (url: string) => EventSourceLike;
  runtime: HmrRuntime;
  moduleId: string;
  endpoint?: string;
  /** Called after a successful replacement with the live instance. */
  onApplied?: (instance: T, update: HmrUpdate) => void;
  /** Injectable for tests; defaults to global `fetch`. */
  fetchImpl?: typeof fetch;
  /** Injectable for tests / non-browser hosts. */
  subscribe?: (handler: (update: HmrUpdate) => void) => () => void;
  /** Injectable module loader; defaults to blob-module import of the bundle. */
  loadModule?: (update: HmrUpdate) => HmrModulePayload<T> | Promise<HmrModulePayload<T>>;
  /** Backoff configuration for reconnection. */
  backoffConfig?: BackoffConfig;
}

/** Fetch and evaluate a dev bundle as a blob ES module. */
export async function loadWebHmrModule<T>(
  update: HmrUpdate,
  fetchImpl: typeof fetch = fetch,
): Promise<HmrModulePayload<T>> {
  const response = await fetchImpl(update.bundles.web);
  if (!response.ok) throw new Error(`HMR bundle fetch failed: ${response.status}`);
  const source = await response.text();
  const blobUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
  try {
    const module = (await import(/* @vite-ignore */ blobUrl)) as {
      hmrModule?: HmrModulePayload<T>;
      default?: HmrModulePayload<T>;
    };
    const payload = module.hmrModule ?? module.default;
    if (!payload || typeof payload.factory !== 'function') {
      throw new Error('HMR bundle does not export hmrModule');
    }
    return payload;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

/** Start listening for HMR updates; returns an unsubscribe function. */
export function startWebHmr<T>(options: WebHmrOptions<T>): () => void {
  const backoffConfig = options.backoffConfig ?? DEFAULT_BACKOFF_CONFIG;
  const endpoint = options.endpoint || '/hmr';

  const load = options.loadModule ?? ((update: HmrUpdate) => loadWebHmrModule<T>(update, options.fetchImpl));

  // The contract checks the same cursor before and after asynchronous loads.
  const last = { value: 0 };
  let closed = false;
  const handler = (update: HmrUpdate) => {
    if (closed || update.moduleId !== options.moduleId) return;
    void applyHmrUpdate(options.runtime, update, load, last).then(applied => {
      if (!closed && applied) options.onApplied?.(options.runtime.instance<T>(options.moduleId)!, update);
    }).catch(error => console.error('[HMR] Update failed', error));
  };

  if (options.subscribe) {
    const unsubscribe = options.subscribe(handler);
    return () => { closed = true; unsubscribe(); };
  }

  const Source = options.EventSourceImpl ?? globalThis.EventSource;
  let source: EventSourceLike | undefined;
  let attempt = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function onHmr(event: MessageEvent) {
    let parsed: unknown;
    try { parsed = JSON.parse(event.data); } catch { return; }
    if (isHmrUpdate(parsed)) {
      attempt = 0;
      handler(parsed);
    }
  }

  function disconnect() {
    if (!source) return;
    source.onerror = null;
    source.removeEventListener('hmr', onHmr);
    source.close();
    source = undefined;
  }

  function reconnect() {
    if (closed || timer !== undefined) return;
    // Native EventSource retries automatically. Close it before our own backoff.
    disconnect();
    if (backoffConfig.maxRetries > 0 && attempt >= backoffConfig.maxRetries) return;
    timer = setTimeout(connect, computeBackoffDelay(attempt++, backoffConfig));
  }

  function connect() {
    timer = undefined;
    if (closed) return;
    const separator = endpoint.includes('?') ? '&' : '?';
    const url = attempt > 0 || last.value > 0
      ? endpoint + separator + 'lastEventId=' + last.value
      : endpoint;
    try {
      source = new Source(url);
      source.addEventListener('hmr', onHmr);
      source.onerror = reconnect;
    } catch {
      reconnect();
    }
  }

  connect();
  return () => {
    closed = true;
    if (timer !== undefined) clearTimeout(timer);
    disconnect();
  };
}
