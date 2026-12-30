/**
 * hmr-native.ts — device/emulator half of the shared HMR pipeline.
 *
 * The dev server broadcasts a versioned `/hmr` event. This client loads the
 * new native bundle (IIFE format evaluated in QuickJS), applies the shared
 * HmrRuntime contract and calls `onApplied` so the host can re-render.
 * No full process restart occurs; the QuickJS realm stays alive.
 */

import type { HmrModulePayload, HmrUpdate } from '@angnative/contract/hmr';
import { startWebHmr, type WebHmrOptions } from './hmr.js';

export { computeBackoffDelay, DEFAULT_BACKOFF_CONFIG } from './hmr.js';
export type { BackoffConfig, EventSourceLike } from './hmr.js';
export type NativeHmrOptions<T> = Omit<WebHmrOptions<T>, 'subscribe'>;

/**
 * Load native HMR bundle as an IIFE evaluated in the current realm.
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

  // esbuild emits a namespace containing hmrModule. Do not reuse the previous
  // namespace when a malformed bundle fails to register a replacement.
  const realm = globalThis as typeof globalThis & {
    __angnativeDevModule?: HmrModulePayload<T> & { hmrModule?: HmrModulePayload<T> };
  };
  realm.__angnativeDevModule = undefined;
  const globalEval = globalThis.eval;
  globalEval(source);
  const namespace = Reflect.get(realm, '__angnativeDevModule');
  const payload = namespace?.hmrModule ?? namespace;
  if (typeof payload?.factory !== 'function') {
    throw new Error('Native HMR bundle does not export hmrModule');
  }
  return payload;
}

export function startNativeHmr<T>(options: NativeHmrOptions<T>): () => void {
  return startWebHmr<T>({
    ...options,
    loadModule: options.loadModule ?? (update => loadNativeHmrModule<T>(update, options.fetchImpl)),
  });
}

export interface HmrClientOptions<T> extends NativeHmrOptions<T> {
  platform: 'web' | 'native';
}

export function startHmrClient<T>(options: HmrClientOptions<T>): () => void {
  return options.platform === 'web' ? startWebHmr(options) : startNativeHmr(options);
}
