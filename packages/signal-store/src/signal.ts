import { inject, InjectionToken, type Provider } from '@angular/core';

/** Unique symbol for signal identity */
const SIGNAL_BRAND = Symbol('angnative.signal');

/** Signal value getter type */
export type SignalGetter<T> = () => T;

/** Signal value setter type */
export type SignalSetter<T> = (value: T) => void;

/** Computed signal options */
export interface ComputedOptions<T> {
  equal?: (a: T, b: T) => boolean;
}

/** Effect cleanup function */
export type EffectCleanup = () => void;

/** Effect callback */
export type EffectCallback = (onCleanup: (fn: EffectCleanup) => void) => void;

/** Base signal interface for dependency tracking */
interface SignalBase {
  _version: number;
  _dependencies: Set<SignalBase>;
  _dependents: Set<SignalBase>;
  _markDirty(): void;
  _notifyDependents(): void;
}

/**
 * Signal — Reactive value container
 *
 * Provides get/set interface with automatic dependency tracking.
 * Compatible with @ngrx/signals Signal<T> interface.
 */
export class Signal<T> implements SignalBase {
  private _value: T;
  _version = 0;
  _dependencies = new Set<SignalBase>();
  _dependents = new Set<SignalBase>();
  private _computedFn?: () => T;
  private _equal: (a: T, b: T) => boolean;

  constructor(initialValue: T, computedFn?: () => T, equal?: (a: T, b: T) => boolean) {
    this._value = initialValue;
    this._computedFn = computedFn;
    this._equal = equal ?? Object.is;
    if (computedFn) {
      (this as any)[SIGNAL_BRAND] = true;
    }
  }

  /** Get current value (tracks dependency if in computation context) */
  get(): T {
    if (this._computedFn) {
      this._recomputeIfNeeded();
    }
    Signal._trackDependency(this);
    return this._value;
  }

  /** Set value and notify dependents */
  set(value: T): void {
    if (this._computedFn) {
      throw new Error('Cannot set value on computed signal');
    }
    if (!this._equal(this._value, value)) {
      this._value = value;
      this._version++;
      this._notifyDependents();
    }
  }

  /** Update value using a function */
  update(fn: (current: T) => T): void {
    this.set(fn(this.get()));
  }

  /** Mutate value (for objects/arrays) and notify */
  mutate(fn: (value: T) => void): void {
    if (this._computedFn) {
      throw new Error('Cannot mutate computed signal');
    }
    fn(this._value);
    this._version++;
    this._notifyDependents();
  }

  /** Check if two signals are equal */
  equals(other: Signal<T>): boolean {
    return this._equal(this.get(), other.get());
  }

  /** Get current version (for change detection) */
  get version(): number {
    return this._version;
  }

  /** Called when this signal is accessed during another signal's computation */
  static _trackDependency(signal: SignalBase): void {
    const computation = Signal._activeComputation;
    if (computation && computation !== signal) {
      computation._dependencies.add(signal);
      signal._dependents.add(computation);
    }
  }

  /** Notify all dependents that this signal changed */
  _notifyDependents(): void {
    for (const dependent of this._dependents) {
      dependent._markDirty();
    }
  }

  /** Mark computed signal as needing recomputation */
  _markDirty(): void {
    this._computedFn = this._computedFn; // Keep reference
    this._version++;
    this._notifyDependents();
  }

  /** Recompute value if dirty */
  _recomputeIfNeeded(): void {
    if (!this._computedFn) return;
    
    const prevComputation = Signal._activeComputation;
    Signal._activeComputation = this;
    
    try {
      const newValue = this._computedFn!();
      if (!this._equal(this._value, newValue)) {
        this._value = newValue;
      }
    } finally {
      Signal._activeComputation = prevComputation;
    }
  }

  /** Active computation context for dependency tracking */
  private static _activeComputation: SignalBase | null = null;

  /** Run a function in a computation context */
  static _runComputation<T>(fn: () => T): T {
    const prev = Signal._activeComputation;
    Signal._activeComputation = null as any;
    try {
      return fn();
    } finally {
      Signal._activeComputation = prev;
    }
  }

  /** Create a computed signal */
  static computed<T>(fn: () => T, options?: ComputedOptions<T>): Signal<T> {
    return new Signal(undefined as any, fn, options?.equal);
  }

  /** Brand check for computed signals */
  static isComputed(signal: SignalBase): boolean {
    return SIGNAL_BRAND in signal;
  }
}

/**
 * Create a writable signal
 */
export function signal<T>(initialValue: T, options?: { equal?: (a: T, b: T) => boolean }): Signal<T> {
  return new Signal(initialValue, undefined, options?.equal);
}

/**
 * Create a computed signal
 */
export function computed<T>(fn: () => T, options?: ComputedOptions<T>): Signal<T> {
  return Signal.computed(fn, options);
}

/**
 * Effect — Runs side effects when signal dependencies change
 */
export function effect(fn: EffectCallback): EffectCleanup {
  let cleanupFn: EffectCleanup | undefined;
  
  const computation = new Signal(undefined as any, () => {
    fn((cleanup) => { cleanupFn = cleanup; });
  });

  return () => {
    cleanupFn?.();
  };
}

/**
 * Untracked — Run a function without tracking signal dependencies
 */
export function untracked<T>(fn: () => T): T {
  return Signal._runComputation(fn);
}

/**
 * Batch — Batch multiple signal updates into a single notification
 */
export function batch(fn: () => void): void {
  // In this simple implementation, just run the function
  // A more sophisticated version would defer notifications
  fn();
}

/**
 * Injection token for SignalStore
 */
export const SIGNAL_STORE = new InjectionToken<SignalStore>('SIGNAL_STORE');

/**
 * SignalStore — Centralized state management with signals
 */
export interface SignalStore {
  /** Get a signal by key */
  select<K extends string>(key: K): Signal<any>;
  
  /** Set a signal value */
  set<K extends string>(key: K, value: any): void;
  
  /** Update a signal value */
  update<K extends string>(key: K, fn: (current: any) => any): void;
  
  /** Register a computed signal */
  computed<K extends string>(key: K, fn: () => any, options?: ComputedOptions<any>): void;
}

/**
 * Create a SignalStore provider
 */
export function provideSignalStore(store: SignalStore): Provider {
  return {
    provide: SIGNAL_STORE,
    useValue: store,
  };
}

/**
 * Inject the SignalStore
 */
export function injectSignalStore(): SignalStore {
  return inject(SIGNAL_STORE);
}