/**
 * SignalStore RxJS Interop
 *
 * Provides bidirectional conversion between Signals and RxJS Observables.
 * Enables seamless integration with existing RxJS-based code.
 */

import { Observable, Subject, BehaviorSubject, Subscription } from 'rxjs';
import { map, distinctUntilChanged, shareReplay, startWith, switchMap, catchError } from 'rxjs/operators';
import { Signal, computed, effect, untracked, signal as createSignal } from '../signal.js';

/** Convert a Signal to an Observable */
export function signalToObservable<T>(src: Signal<T>): Observable<T> {
  return new Observable<T>((subscriber) => {
    // Emit initial value
    subscriber.next(src.get());

    // Subscribe to changes
    const cleanup = effect(() => {
      subscriber.next(src.get());
    });

    return () => cleanup();
  }).pipe(
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true })
  );
}

/** Convert an Observable to a Signal */
export function observableToSignal<T>(source: Observable<T>, initialValue: T): Signal<T> {
  const sig = createSignal(initialValue);
  
  const subscription = source.subscribe({
    next: (value) => sig.set(value),
    error: (err) => console.error('Observable to Signal error:', err),
  });

  // Return signal with cleanup
  const cleanup = () => subscription.unsubscribe();
  
  // Attach cleanup to signal (via effect)
  effect(() => {
    sig.get(); // Track dependency
    return cleanup;
  });

  return sig;
}

/** Create a Signal from an Observable with custom accumulator */
export function observableToSignalWithAccumulator<T, A>(
  source: Observable<T>,
  accumulator: (acc: A, value: T) => A,
  initialAccumulator: A
): Signal<A> {
  const accSignal = createSignal(initialAccumulator);
  
  const subscription = source.subscribe({
    next: (value) => {
      accSignal.update((acc) => accumulator(acc, value));
    },
    error: (err) => console.error('Observable to Signal error:', err),
  });

  effect(() => {
    accSignal.get();
    return () => subscription.unsubscribe();
  });

  return accSignal;
}

/** Create a Signal from multiple Observables (combineLatest style) */
export function combineObservablesToSignal<T extends Record<string, Observable<any>>>(
  sources: T,
  initialValues: { [K in keyof T]: T[K] extends Observable<infer V> ? V : never }
): Signal<{ [K in keyof T]: T[K] extends Observable<infer V> ? V : never }> {
  const keys = Object.keys(sources) as Array<keyof T>;
  
  // Create initial state
  const initialState = keys.reduce((acc, key) => {
    acc[key] = initialValues[key];
    return acc;
  }, {} as { [K in keyof T]: T[K] extends Observable<infer V> ? V : never });

  const stateSignal = createSignal(initialState);

  // Subscribe to all sources
  const subscriptions = keys.map((key) => {
    const source = sources[key]!;
    return source.subscribe({
      next: (value) => {
        stateSignal.mutate((state) => {
          state[key] = value;
        });
      },
      error: (err) => console.error(`Observable ${String(key)} error:`, err),
    });
  });

  effect(() => {
    stateSignal.get();
    return () => subscriptions.forEach((sub) => sub.unsubscribe());
  });

  return stateSignal;
}

/** Create a Signal from an Observable with switchMap behavior */
export function switchMapSignal<T, R>(
  source: Signal<T>,
  project: (value: T) => Observable<R>,
  initialValue: R
): Signal<R> {
  const resultSignal = createSignal(initialValue);
  let currentSubscription: Subscription | null = null;

  const cleanup = effect(() => {
    const value = source.get();
    
    // Cancel previous subscription
    if (currentSubscription) {
      currentSubscription.unsubscribe();
    }

    // Start new subscription
    currentSubscription = project(value).subscribe({
      next: (val) => resultSignal.set(val),
      error: (err) => console.error('SwitchMap signal error:', err),
    });

    return () => {
      if (currentSubscription) {
        currentSubscription.unsubscribe();
        currentSubscription = null;
      }
    };
  });

  return resultSignal;
}

/** Create a Signal from an Observable with mergeMap behavior */
export function mergeMapSignal<T, R>(
  source: Signal<T>,
  project: (value: T) => Observable<R>,
  initialValue: R
): Signal<R> {
  const resultSignal = createSignal(initialValue);
  const subscriptions = new Set<Subscription>();

  const cleanup = effect(() => {
    const value = source.get();
    const sub = project(value).subscribe({
      next: (val) => resultSignal.set(val),
      error: (err) => console.error('MergeMap signal error:', err),
    });
    subscriptions.add(sub);

    return () => {
      subscriptions.forEach((s) => s.unsubscribe());
      subscriptions.clear();
    };
  });

  return resultSignal;
}

/** Create a Signal that emits the latest value from an Observable */
export function fromObservable<T>(source: Observable<T>, initialValue: T): Signal<T> {
  return observableToSignal(source, initialValue);
}

/** Create an Observable that emits when a Signal changes */
export function fromSignal<T>(sig: Signal<T>): Observable<T> {
  return signalToObservable(sig);
}

/** Convert Signal to BehaviorSubject */
export function signalToBehaviorSubject<T>(sig: Signal<T>): BehaviorSubject<T> {
  const subject = new BehaviorSubject(sig.get());
  
  const cleanup = effect(() => {
    subject.next(sig.get());
  });

  // Return subject with cleanup attached
  (subject as any)._signalCleanup = cleanup;
  return subject;
}

/** Convert BehaviorSubject to Signal */
export function behaviorSubjectToSignal<T>(subject: BehaviorSubject<T>): Signal<T> {
  return observableToSignal(subject.asObservable(), subject.value);
}

/** Debounce a Signal */
export function debounceSignal<T>(sig: Signal<T>, delay: number): Signal<T> {
  const debounced = createSignal(sig.get());
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  effect(() => {
    const value = sig.get();
    
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      debounced.set(value);
      timeoutId = null;
    }, delay);

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  });

  return debounced;
}

/** Throttle a Signal */
export function throttleSignal<T>(sig: Signal<T>, interval: number): Signal<T> {
  const throttled = createSignal(sig.get());
  let lastEmit = 0;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  effect(() => {
    const value = sig.get();
    const now = Date.now();

    if (now - lastEmit >= interval) {
      lastEmit = now;
      throttled.set(value);
    } else if (!timeoutId) {
      timeoutId = setTimeout(() => {
        lastEmit = Date.now();
        throttled.set(sig.get());
        timeoutId = null;
      }, interval - (now - lastEmit));
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  });

  return throttled;
}

/** Distinct until changed Signal */
export function distinctUntilChangedSignal<T>(sig: Signal<T>, compare?: (a: T, b: T) => boolean): Signal<T> {
  const distinct = createSignal(sig.get());
  let lastValue: T | undefined = sig.get();

  effect(() => {
    const value = sig.get();
    const isEqual = compare ? compare(lastValue as T, value) : lastValue === value;
    
    if (!isEqual) {
      lastValue = value;
      distinct.set(value);
    }
  });

  return distinct;
}

/** Map a Signal */
export function mapSignal<T, R>(sig: Signal<T>, project: (value: T) => R): Signal<R> {
  const mapped = createSignal(project(sig.get()));

  effect(() => {
    mapped.set(project(sig.get()));
  });

  return mapped;
}

/** Filter a Signal (only emits when predicate is true) */
export function filterSignal<T>(sig: Signal<T>, predicate: (value: T) => boolean): Signal<T | undefined> {
  const filtered = createSignal(predicate(sig.get()) ? sig.get() : undefined);

  effect(() => {
    const value = sig.get();
    filtered.set(predicate(value) ? value : undefined);
  });

  return filtered;
}

/** Scan a Signal (accumulate values) */
export function scanSignal<T, A>(sig: Signal<T>, accumulator: (acc: A, value: T) => A, initial: A): Signal<A> {
  const scanned = createSignal(initial);

  effect(() => {
    scanned.update((acc) => accumulator(acc, sig.get()));
  });

  return scanned;
}

/** Create a Signal from a Promise */
export function fromPromise<T>(promise: Promise<T>, initialValue: T): Signal<T> {
  const sig = createSignal(initialValue);
  let settled = false;

  promise.then(
    (value) => {
      if (!settled) {
        settled = true;
        sig.set(value);
      }
    },
    (error) => {
      if (!settled) {
        settled = true;
        console.error('Promise rejected:', error);
      }
    }
  );

  return sig;
}

/** Create a Signal from an AsyncIterator */
export function fromAsyncIterator<T>(iterator: { [Symbol.asyncIterator](): AsyncIterator<T> }, initialValue: T): Signal<T> {
  const sig = createSignal(initialValue);
  let done = false;

  (async () => {
    for await (const value of iterator) {
      if (done) break;
      sig.set(value);
    }
  })().catch(console.error);

  return sig;
}

/** Combine multiple Signals into one */
export function combineSignals<T extends Record<string, Signal<any>>>(
  signals: T
): Signal<{ [K in keyof T]: T[K] extends Signal<infer V> ? V : never }> {
  const keys = Object.keys(signals) as Array<keyof T>;
  const initialState = keys.reduce((acc, key) => {
    acc[key] = signals[key]!.get();
    return acc;
  }, {} as { [K in keyof T]: T[K] extends Signal<infer V> ? V : never });

  const combined = createSignal(initialState);

  effect(() => {
    combined.mutate((state) => {
      for (const key of keys) {
        state[key] = signals[key]!.get();
      }
    });
  });

  return combined;
}

/** Create a Signal that selects a property from another Signal */
export function selectSignal<T, K extends keyof T>(sig: Signal<T>, key: K): Signal<T[K]> {
  return mapSignal(sig, (value) => value[key]);
}

/** Create a Signal that selects multiple properties */
export function pickSignal<T, K extends keyof T>(sig: Signal<T>, keys: K[]): Signal<Pick<T, K>> {
  return mapSignal(sig, (value) => {
    const picked: any = {};
    for (const key of keys) {
      picked[key] = value[key];
    }
    return picked;
  });
}

/** Create a Signal that omits properties */
export function omitSignal<T, K extends keyof T>(sig: Signal<T>, keys: K[]): Signal<Omit<T, K>> {
  return mapSignal(sig, (value: T) => {
    const keysSet = new Set<string>(keys.map(String));
    return Object.fromEntries(
      Object.entries(value as Record<string, any>).filter(([key]) => !keysSet.has(key))
    ) as Omit<T, K>;
  });
}

/** Create a Signal that toggles a boolean */
export function toggleSignal(sig: Signal<boolean>): Signal<boolean> {
  const toggled = createSignal(!sig.get());

  effect(() => {
    toggled.set(!sig.get());
  });

  return toggled;
}

/** Create a Signal that counts changes */
export function countSignal<T>(sig: Signal<T>): Signal<number> {
  const count = createSignal(0);

  effect(() => {
    sig.get(); // Track dependency
    count.update((c) => c + 1);
  });

  return count;
}

/** Create a Signal that tracks previous value */
export function withPrevious<T>(sig: Signal<T>): Signal<{ current: T; previous: T | undefined }> {
  const withPrev = createSignal({ current: sig.get(), previous: undefined as T | undefined });
  let lastValue = sig.get();

  effect(() => {
    const current = sig.get();
    withPrev.set({ current, previous: lastValue });
    lastValue = current;
  });

  return withPrev;
}

/** Create a Signal that only updates when a condition is met */
export function whenSignal<T>(sig: Signal<T>, condition: (value: T) => boolean): Signal<T | undefined> {
  const when = createSignal(condition(sig.get()) ? sig.get() : undefined);

  effect(() => {
    const value = sig.get();
    when.set(condition(value) ? value : undefined);
  });

  return when;
}

/** Create a Signal that buffers values until a condition */
export function bufferSignal<T>(sig: Signal<T>, condition: (value: T) => boolean): Signal<T[]> {
  const buffer = createSignal<T[]>([]);
  let currentBuffer: T[] = [];

  effect(() => {
    const value = sig.get();
    currentBuffer.push(value);

    if (condition(value)) {
      buffer.set([...currentBuffer]);
      currentBuffer = [];
    }
  });

  return buffer;
}