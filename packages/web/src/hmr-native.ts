/**
 * hmr-native.ts — device/emulator half of the shared HMR pipeline.
 *
 * The dev server broadcasts a versioned `/hmr` event. This client loads the
 * new native bundle (IIFE format evaluated in QuickJS), applies the shared
 * HmrRuntime contract and calls `onApplied` so the host can re-render.
 * No full process restart occurs; the QuickJS realm stays alive.
 */

import {
  applyHmrUpdate,
  isHmrUpdate,
  type HmrModulePayload,
  type HmrRuntime,
  type HmrUpdate,
} from '@angnative/contract/hmr';
import { startWebHmr } from './hmr.js';

/**
 * Configuration for native HMR client.
 */
export interface NativeHmrOptions<T> {
  runtime: HmrRuntime;
  moduleId: string;
  endpoint?: string;
  /** Called after a successful replacement with the live instance. */
  onApplied?: (instance: T, update: HmrUpdate) => void;
  /** Injectable for tests / non-browser hosts. */
  fetchImpl?: typeof fetch;
  /** Custom EventSource implementation (for QuickJS host). */
  EventSourceImpl?: { new (url: string): EventSourceLike };
  /** Custom module loader; defaults to blob-module import of native bundle. */
  loadModule?: (update: HmrUpdate) => HmrModulePayload<T> | Promise<HmrModulePayload<T>>;
}

/** Minimal EventSource-like interface for QuickJS hosts. */
export interface EventSourceLike {
  addEventListener(type: string, listener: (event: MessageEvent) => void): void;
  removeEventListener(type: string, listener: (event: MessageEvent) => void): void;
  close(): void;
  readyState: number;
  onerror: ((event: any) => void) | null;
}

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

/**
 * Compute next delay with exponential backoff and jitter.
 */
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

/**
 * Load native HMR bundle as a blob ES module evaluated in the current realm.
 *
 * The native bundle is an IIFE that registers itself on a global
 * `__angnativeDevModule`. This function evaluates it in the current realm
 * and extracts the `hmrModule` export.
 */
export async function loadNativeHmrModule<T>(
  update: HmrUpdate,
  fetchImpl: typeof fetch = fetch,
): Promise<HmrModulePayload<T>> {
  const response = await fetchImpl(update.bundles.native);
  if (!response.ok) {
    throw new Error(`Native HMR bundle fetch failed: ${response.status}`);
  }
  const source = await response.text();

  // Evaluate the IIFE bundle in the current realm
  // The bundle assigns to globalThis.__angnativeDevModule = { factory, hooks }
  const globalEval = globalThis.eval;
  globalEval(source);

  const payload = (globalThis as any).__angnativeDevModule;
  if (!payload || typeof payload.factory !== 'function') {
    throw new Error('Native HMR bundle does not export __angnativeDevModule');
  }

  return payload;
}

/**
 * Start listening for native HMR updates; returns an unsubscribe function.
 */
export function startNativeHmr<T>(options: NativeHmrOptions<T>): () => void {
  const last = { value: 0 };
  const fetchImpl = options.fetchImpl ?? fetch;
  const load = options.loadModule ?? ((update: HmrUpdate) => loadNativeHmrModule<T>(update, fetchImpl));

  let currentSource: EventSourceLike | null = null;
  let closed = false;
  let attempt = 0;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  const backoffConfig = DEFAULT_BACKOFF_CONFIG;

  const endpoint = options.endpoint || '/hmr';

  const EsImpl = options.EventSourceImpl ?? (globalThis as any).EventSource;

  const close = () => {
    closed = true;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (currentSource) {
      try { currentSource.close(); } catch {}
      currentSource = null;
    }
  };

  const connect = async (): Promise<void> => {
    if (closed) return;

    const fullUrl = last.value > 0
      ? `${endpoint}?lastEventId=${last.value}`
      : endpoint;

    try {
      const es = new EsImpl(fullUrl);
      currentSource = es;

      const onHmr = (event: MessageEvent) => {
        let parsed: unknown;
        try {
          parsed = JSON.parse(event.data);
        } catch {
          return;
        }
        if (isHmrUpdate(parsed)) {
          handler(parsed);
        }
      };

      es.addEventListener('hmr', onHmr);

      es.onerror = (error: any) => {
        if (closed) return;
        scheduleReconnect();
      };

      return;
    } catch (error) {
      if (!closed) {
        // Cannot await here in catch, just call without await
        scheduleReconnect();
      }
    }
  };

  const scheduleReconnect = async (): Promise<void> => {
    if (closed) return;

    if (reconnectTimer) clearTimeout(reconnectTimer);

    if (backoffConfig.maxRetries > 0 && attempt >= backoffConfig.maxRetries) {
      console.error('[Native HMR] Max retries exceeded, giving up');
      return;
    }

    const delay = computeBackoffDelay(attempt, backoffConfig);
    attempt++;

    console.log(`[Native HMR] Reconnecting in ${delay}ms (attempt ${attempt})...`);

    reconnectTimer = setTimeout(async () => {
      if (!closed) {
        await connect();
      }
    }, delay);
  };

  const handler = (update: HmrUpdate) => {
    if (update.moduleId !== options.moduleId) return;
    last.value = update.version; // Update lastEventId for reconnection
    void applyHmrUpdate(options.runtime, update, load, last).then((applied) => {
      if (applied) {
        options.onApplied?.(options.runtime.instance<T>(options.moduleId)!, update);
      }
    });
  };

  // Start the connection without awaiting - it runs in the background
  connect();

  return close;
}

/**
 * HMR client options with reconnection support.
 */
export interface HmrClientOptions<T> {
  runtime: HmrRuntime;
  moduleId: string;
  platform: 'web' | 'native';
  endpoint?: string;
  onApplied?: (instance: T, update: HmrUpdate) => void;
  fetchImpl?: typeof fetch;
  EventSourceImpl?: { new (url: string): EventSourceLike };
  backoffConfig?: BackoffConfig;
  loadModule?: (update: HmrUpdate) => HmrModulePayload<T> | Promise<HmrModulePayload<T>>;
}

/**
 * Start HMR client for the given platform with reconnection support.
 */
export function startHmrClient<T>(options: HmrClientOptions<T>): () => void {
  if (options.platform === 'web') {
    return startWebHmr({
      runtime: options.runtime,
      moduleId: options.moduleId,
      endpoint: options.endpoint,
      onApplied: options.onApplied,
      fetchImpl: options.fetchImpl,
      backoffConfig: options.backoffConfig,
      loadModule: options.loadModule,
    });
  } else {
    return startNativeHmr({
      runtime: options.runtime,
      moduleId: options.moduleId,
      endpoint: options.endpoint,
      onApplied: options.onApplied,
      fetchImpl: options.fetchImpl,
      EventSourceImpl: options.EventSourceImpl,
      loadModule: options.loadModule,
    });
  }
}