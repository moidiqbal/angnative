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

export interface WebHmrOptions<T> {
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

  // Module-level state (shared across reconnects)
  const last = { value: 0 };

  const handler = (update: HmrUpdate) => {
    if (update.moduleId !== options.moduleId) return;
    void applyHmrUpdate(options.runtime, update, load, { value: last.value }).then((applied) => {
      if (applied) {
        last.value = update.version;
        options.onApplied?.(options.runtime.instance<T>(options.moduleId)!, update);
      }
    });
  };

  // Internal subscribe implementation with reconnection support
  const defaultSubscribe = (): () => void => {
    const backoffConfig = options.backoffConfig ?? DEFAULT_BACKOFF_CONFIG;
    let source: EventSource | null = null;
    let onHmrListener: ((event: Event) => void) | null = null;
    let closed = false;
    let attempt = 0;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const connect = (): void => {
      if (closed) return;

      const fullUrl = last.value > 0
        ? `${options.endpoint || '/hmr'}?lastEventId=${last.value}`
        : (options.endpoint || '/hmr');

      try {
        const es = new EventSource(fullUrl);
        source = es;

        const onHmr = (event: Event) => {
          let parsed: unknown;
          try {
            parsed = JSON.parse((event as MessageEvent<string>).data);
          } catch {
            return;
          }
          if (isHmrUpdate(parsed)) {
            handler(parsed);
          }
        };

        onHmrListener = onHmr;
        source.addEventListener('hmr', onHmr);

        source.onerror = (error: any) => {
          if (closed) return;
          scheduleReconnect();
        };

        return;
      } catch (error) {
        if (!closed) {
          scheduleReconnect();
        }
      }
    };

    const scheduleReconnect = (): void => {
      if (closed) return;

      if (reconnectTimer) clearTimeout(reconnectTimer);

      if (backoffConfig.maxRetries > 0 && attempt >= backoffConfig.maxRetries) {
        console.error('[HMR] Max retries exceeded, giving up');
        return;
      }

      const delay = computeBackoffDelay(attempt, backoffConfig);
      attempt++;

      console.log(`[HMR] Reconnecting in ${delay}ms (attempt ${attempt})...`);

      reconnectTimer = setTimeout(() => {
        if (!closed) {
          connect();
        }
      }, delay);
    };

    connect();

    return () => {
      closed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (source) {
        if (onHmrListener) {
          source.removeEventListener('hmr', onHmrListener);
          onHmrListener = null;
        }
        try { source.close(); } catch {}
        source = null;
      }
    };
  };

  return options.subscribe
    ? options.subscribe(handler)
    : defaultSubscribe();
}
