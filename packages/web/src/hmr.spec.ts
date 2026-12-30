import { describe, it, expect, vi } from 'vitest';
import { Window } from 'happy-dom';
import { HmrRuntime, type HmrUpdate } from '@angnative/contract/hmr';
import { DomBackend } from './dom-backend';
import { startWebHmr } from './hmr';
import { startNativeHmr, loadNativeHmrModule } from './hmr-native';

interface Counter {
  value: number;
  label: string;
  increment(): void;
}

function factory(value: number, label: string): () => Counter {
  return () => ({
    value,
    label,
    increment() {
      this.value += 1;
    },
  });
}

const hooks = {
  snapshot: (instance: Counter) => ({ value: instance.value }),
  restore: (instance: Counter, state: unknown) => {
    instance.value = (state as { value: number }).value;
  },
};

function update(version: number): HmrUpdate {
  return {
    type: 'hmr',
    moduleId: 'counter',
    version,
    bundles: { web: `/dev-bundle.js?v=${version}`, native: `/dev-bundle.native.js?v=${version}` },
  };
}

describe('web HMR client', () => {
  it('applies a reload without losing counter state and re-renders the DOM', async () => {
    const win = new Window({ url: 'http://localhost/' });
    const backend = new DomBackend(win.document as unknown as Document);
    backend.adoptRoot(1, win.document.body as unknown as Element);
    backend.apply([
      { kind: 'Create', node_id: 2, view_type: 'Text' },
      { kind: 'Append', parent_id: 1, child_id: 2 },
      { kind: 'SetText', node_id: 2, text: '0' },
    ]);

    const runtime = new HmrRuntime();
    runtime.register('counter', factory(0, 'v1'), hooks);
    const instance = runtime.instance<Counter>('counter')!;
    instance.increment();
    instance.increment();
    instance.increment();
    backend.apply([{ kind: 'SetText', node_id: 1, text: String(instance.value) }]);
    expect(backend.getNode(1)?.textContent).toBe('3');

    let emit: ((value: HmrUpdate) => void) | undefined;
    let applied = 0;
    const stop = startWebHmr<Counter>({
      runtime,
      moduleId: 'counter',
      subscribe: (handler) => {
        emit = handler;
        return () => {
          emit = undefined;
        };
      },
      loadModule: () => ({ factory: factory(0, 'v2'), hooks }),
      onApplied: (current) => {
        applied += 1;
        backend.apply([{ kind: 'SetText', node_id: 1, text: String(current.value) }]);
      },
    });

    emit!(update(2));
    // applyHmrUpdate resolves through a Promise chain.
    await Promise.resolve();
    await Promise.resolve();

    expect(applied).toBe(1);
    expect(runtime.generation('counter')).toBe(2);
    expect(runtime.instance<Counter>('counter')).toEqual({ value: 3, label: 'v2', increment: expect.any(Function) });
    expect(backend.getNode(1)?.textContent).toBe('3');

    emit!(update(1)); // stale version must be ignored
    await Promise.resolve();
    expect(applied).toBe(1);

    stop();
    expect(emit).toBeUndefined();
  });

  it('subscribes to the named "hmr" SSE event by default', () => {
    const added: string[] = [];
    const removed: string[] = [];
    const listeners = new Map<string, EventListenerOrEventListenerObject>();
    const removedListeners: Array<{ type: string; listener: EventListenerOrEventListenerObject }> = [];
    let closed = 0;
    let onmessageAssigned = false;

    class FakeEventSource {
      readonly url: string;
      private messageHandler: ((event: MessageEvent<string>) => void) | null = null;
      private errorHandler: ((event: Event) => void) | null = null;
      constructor(url: string) {
        this.url = url;
      }
      set onmessage(handler: ((event: MessageEvent<string>) => void) | null) {
        onmessageAssigned = true;
        this.messageHandler = handler;
      }
      get onmessage(): ((event: MessageEvent<string>) => void) | null {
        return this.messageHandler;
      }
      set onerror(handler: ((event: Event) => void) | null) {
        this.errorHandler = handler;
      }
      get onerror(): ((event: Event) => void) | null {
        return this.errorHandler;
      }
      addEventListener(type: string, listener: EventListenerOrEventListenerObject): void {
        added.push(type);
        listeners.set(type, listener);
      }
      removeEventListener(type: string, listener: EventListenerOrEventListenerObject): void {
        removed.push(type);
        removedListeners.push({ type, listener });
      }
      close(): void {
        closed += 1;
      }
    }

    const original = (globalThis as { EventSource?: unknown }).EventSource;
    (globalThis as { EventSource?: unknown }).EventSource = FakeEventSource;
    try {
      const runtime = new HmrRuntime();
      runtime.register('counter', factory(0, 'v1'), hooks);
      const stop = startWebHmr<Counter>({ runtime, moduleId: 'counter' });

      // DevServer publishes `event: hmr`; a default `onmessage` subscription
      // would silently miss every update. This guard fails if that regresses.
      expect(added).toEqual(['hmr']);
      expect(typeof listeners.get('hmr')).toBe('function');
      expect(onmessageAssigned).toBe(false);

      stop();
      expect(removed).toEqual(['hmr']);
      expect(removedListeners).toEqual([{ type: 'hmr', listener: listeners.get('hmr') }]);
      expect(closed).toBe(1);
    } finally {
      (globalThis as { EventSource?: unknown }).EventSource = original;
    }
  });
});

describe('shared HMR transport', () => {
  it('applies native updates before advancing the reconnect cursor and closes the old stream', async () => {
    const streams: FakeSource[] = [];
    class FakeSource {
      readyState = 1;
      onerror: (() => void) | null = null;
      listener?: (event: MessageEvent) => void;
      constructor(readonly url: string) { streams.push(this); }
      addEventListener(_: string, listener: (event: MessageEvent) => void) { this.listener = listener; }
      removeEventListener() { this.listener = undefined; }
      close() { this.readyState = 2; }
    }
    vi.useFakeTimers();
    const runtime = new HmrRuntime();
    runtime.register('counter', factory(7, 'initial'), hooks);
    const stop = startNativeHmr<Counter>({
      runtime, moduleId: 'counter', endpoint: '/hmr?platform=native',
      EventSourceImpl: FakeSource,
      loadModule: event => ({ factory: factory(0, 'v' + event.version), hooks }),
    });
    try {
      streams[0]!.onerror!();
      expect(streams[0]!.readyState).toBe(2);
      await vi.runAllTimersAsync();
      expect(streams[1]!.url).toBe('/hmr?platform=native&lastEventId=0');
      streams[1]!.listener!({ data: JSON.stringify(update(2)) } as MessageEvent);
      await vi.runAllTimersAsync();
      expect(runtime.instance('counter')).toMatchObject({ value: 7, label: 'v2' });
      streams[1]!.onerror!();
      await vi.runAllTimersAsync();
      expect(streams[2]!.url).toBe('/hmr?platform=native&lastEventId=2');
    } finally {
      stop();
      vi.useRealTimers();
    }
  });

  it('loads the native esbuild namespace and rejects a missing export', async () => {
    const fetchBundle = (source: string) => async () => new Response(source);
    try {
      const source = 'var __angnativeDevModule = { hmrModule: { factory: () => 42 } };';
      const payload = await loadNativeHmrModule(update(1), fetchBundle(source));
      expect(payload.factory()).toBe(42);
      await expect(loadNativeHmrModule(update(2), fetchBundle('void 0'))).rejects.toThrow('hmrModule');
    } finally {
      Reflect.deleteProperty(globalThis, '__angnativeDevModule');
    }
  });

  it('keeps the newer replacement when two browser fetches finish out of order', async () => {
    const runtime = new HmrRuntime();
    runtime.register('counter', factory(4, 'initial'), hooks);
    let send!: (event: HmrUpdate) => void;
    let release!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; });
    const stop = startWebHmr<Counter>({
      runtime, moduleId: 'counter',
      subscribe: handler => { send = handler; return () => {}; },
      loadModule: async event => {
        if (event.version === 1) await pending;
        return { factory: factory(0, 'v' + event.version), hooks };
      },
    });
    send(update(1));
    send(update(2));
    await vi.waitFor(() => expect(runtime.generation('counter')).toBe(2));
    release();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(runtime.instance('counter')).toMatchObject({ value: 4, label: 'v2' });
    expect(runtime.generation('counter')).toBe(2);
    stop();
  });
});
