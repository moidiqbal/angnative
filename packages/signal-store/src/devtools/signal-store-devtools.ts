/**
 * SignalStore DevTools — General purpose debugging for any SignalStore
 *
 * Provides store inspection, time-travel debugging, action logging,
 * and an embedded UI component for debugging.
 */

import { Signal, effect, computed, untracked } from '../signal.js';
import type { SignalStore } from '../signal.js';

/** DevTools message types */
export type SignalStoreMessageType =
  | 'INIT'
  | 'STATE_UPDATE'
  | 'ACTION_DISPATCHED'
  | 'SUBSCRIBE'
  | 'UNSUBSCRIBE'
  | 'TIME_TRAVEL'
  | 'GET_STATE'
  | 'SET_STATE'
  | 'GET_HISTORY'
  | 'CLEAR_HISTORY'
  | 'PAUSE_RECORDING'
  | 'RESUME_RECORDING'
  | 'GET_SIGNAL_METADATA';

/** DevTools message */
export interface SignalStoreMessage<T = any> {
  type: SignalStoreMessageType;
  payload: T;
  timestamp: number;
  id: string;
}

/** Store snapshot for time-travel */
export interface StoreSnapshot {
  timestamp: number;
  state: Record<string, any>;
  action?: string;
  signalVersions: Record<string, number>;
}

/** Signal metadata for inspection */
export interface SignalMetadata {
  key: string;
  value: any;
  version: number;
  isComputed: boolean;
  dependencies: string[];
  dependents: string[];
}

/** DevTools connection */
export interface SignalStoreDevToolsConnection {
  send(message: SignalStoreMessage): void;
  onMessage(handler: (message: SignalStoreMessage) => void): () => void;
  close(): void;
}

/** DevTools configuration */
export interface SignalStoreDevToolsOptions {
  name?: string;
  maxSnapshots?: number;
  autoConnect?: boolean;
  connection?: SignalStoreDevToolsConnection;
}

/** Default max snapshots for time-travel */
const DEFAULT_MAX_SNAPSHOTS = 100;

/** SignalStore DevTools — General purpose debugging for any SignalStore */
export class SignalStoreDevTools {
  private name: string;
  private maxSnapshots: number;
  private connection?: SignalStoreDevToolsConnection;
  private snapshots: StoreSnapshot[] = [];
  private currentSnapshotIndex = -1;
  private isRecording = true;
  private subscribers = new Set<(message: SignalStoreMessage) => void>();
  private signalStore?: SignalStore;
  private signalRefs = new Map<string, Signal<any>>();

  constructor(options: SignalStoreDevToolsOptions = {}) {
    this.name = options.name || 'SignalStore';
    this.maxSnapshots = options.maxSnapshots ?? 100;
    this.connection = options.connection;

    if (options.autoConnect && this.connection) {
      this.connect();
    }
  }

  /** Connect to devtools */
  connect(): void {
    if (!this.connection) return;

    this.connection.onMessage((message) => this.handleMessage(message));
    this.broadcast({
      type: 'INIT',
      payload: { name: this.name, maxSnapshots: this.maxSnapshots },
      timestamp: Date.now(),
      id: this.generateId(),
    });
  }

  /** Disconnect from devtools */
  disconnect(): void {
    this.connection = undefined;
  }

  /** Attach a SignalStore for monitoring */
  attachStore(store: SignalStore): void {
    this.signalStore = store;

    // Extract signal references from store
    this.extractSignalRefs(store);

    // Record initial state
    this.recordSnapshot('INIT');

    // Watch for state changes
    effect(() => {
      if (this.isRecording && this.signalStore) {
        this.recordSnapshot('STATE_UPDATE');
      }
    });
  }

  /** Extract signal references from store */
  private extractSignalRefs(store: SignalStore): void {
    // Try to access internal signals if store has a _signals property
    if ('_signals' in store) {
      const signals = (store as any)._signals as Map<string, Signal<any>>;
      if (signals) {
        signals.forEach((signal, key) => {
          this.signalRefs.set(key, signal);
        });
      }
    }
  }

  /** Record a state snapshot */
  private recordSnapshot(action: string): void {
    if (!this.signalStore) return;

    const state: Record<string, any> = {};
    const signalVersions: Record<string, number> = {};

    // Get all signal values
    for (const [key, signalRef] of this.signalRefs) {
      try {
        state[key] = signalRef.get();
        signalVersions[key] = signalRef.version;
      } catch (e) {
        state[key] = { _error: 'Cannot read value' };
      }
    }

    const snapshot: StoreSnapshot = {
      timestamp: Date.now(),
      state,
      action,
      signalVersions,
    };

    // Trim future snapshots if we're in the middle of history
    if (this.currentSnapshotIndex < this.snapshots.length - 1) {
      this.snapshots = this.snapshots.slice(0, this.currentSnapshotIndex + 1);
    }

    this.snapshots.push(snapshot);
    this.currentSnapshotIndex = this.snapshots.length - 1;

    // Trim old snapshots
    if (this.snapshots.length > this.maxSnapshots) {
      this.snapshots.shift();
      this.currentSnapshotIndex--;
    }

    this.broadcast({
      type: 'STATE_UPDATE',
      payload: { snapshot, index: this.currentSnapshotIndex, state },
      timestamp: Date.now(),
      id: this.generateId(),
    });
  }

  /** Handle incoming devtools message */
  private handleMessage(message: SignalStoreMessage): void {
    switch (message.type) {
      case 'TIME_TRAVEL':
        this.timeTravel(message.payload.index);
        break;
      case 'GET_STATE':
        this.sendState();
        break;
      case 'SET_STATE':
        this.setState(message.payload);
        break;
      case 'GET_HISTORY':
        this.sendHistory();
        break;
      case 'CLEAR_HISTORY':
        this.clearHistory();
        break;
      case 'PAUSE_RECORDING':
        this.isRecording = false;
        break;
      case 'RESUME_RECORDING':
        this.isRecording = true;
        break;
      case 'GET_SIGNAL_METADATA':
        this.sendSignalMetadata();
        break;
      case 'SUBSCRIBE':
        this.isRecording = true;
        break;
      case 'UNSUBSCRIBE':
        this.isRecording = false;
        break;
    }
  }

  /** Time-travel to a specific snapshot */
  timeTravel(index: number): void {
    if (index < 0 || index >= this.snapshots.length || !this.signalStore) return;

    this.isRecording = false;
    this.currentSnapshotIndex = index;
    const snapshot = this.snapshots[index];
    if (!snapshot) return;

    // Apply snapshot state to store
    if (this.signalStore) {
      for (const [key, value] of Object.entries(snapshot.state)) {
        try {
          this.signalStore.set(key, value);
        } catch (e) {
          console.warn(`Failed to restore ${key}:`, e);
        }
      }
    }

    this.isRecording = true;
    this.broadcast({
      type: 'STATE_UPDATE',
      payload: { snapshot, index: this.currentSnapshotIndex, state: snapshot.state },
      timestamp: Date.now(),
      id: this.generateId(),
    });
  }

  /** Send current state to devtools */
  private sendState(): void {
    this.broadcast({
      type: 'STATE_UPDATE',
      payload: {
        snapshot: this.snapshots[this.currentSnapshotIndex],
        index: this.currentSnapshotIndex,
        state: this.snapshots[this.currentSnapshotIndex]?.state || {},
      },
      timestamp: Date.now(),
      id: this.generateId(),
    });
  }

  /** Send full history to devtools */
  private sendHistory(): void {
    this.broadcast({
      type: 'STATE_UPDATE',
      payload: {
        snapshots: this.snapshots,
        currentIndex: this.currentSnapshotIndex,
      },
      timestamp: Date.now(),
      id: this.generateId(),
    });
  }

  /** Clear history */
  private clearHistory(): void {
    this.snapshots = [];
    this.currentSnapshotIndex = -1;
    this.broadcast({
      type: 'STATE_UPDATE',
      payload: { snapshots: [], currentIndex: -1 },
      timestamp: Date.now(),
      id: this.generateId(),
    });
  }

  /** Send signal metadata */
  private sendSignalMetadata(): void {
    const metadata: SignalMetadata[] = [];

    for (const [key, signalRef] of this.signalRefs) {
      metadata.push({
        key,
        value: signalRef.get(),
        version: signalRef.version,
        isComputed: Signal.isComputed(signalRef),
        dependencies: Array.from(signalRef._dependencies).map(d => d.constructor.name),
        dependents: Array.from(signalRef._dependents).map(d => d.constructor.name),
      });
    }

    this.broadcast({
      type: 'STATE_UPDATE',
      payload: { type: 'SIGNAL_METADATA', metadata },
      timestamp: Date.now(),
      id: this.generateId(),
    });
  }

  /** Set state from devtools */
  private setState(payload: Record<string, any>): void {
    if (!this.signalStore) return;

    this.isRecording = false;
    for (const [key, value] of Object.entries(payload)) {
      try {
        this.signalStore.set(key, value);
      } catch (e) {
        console.warn(`Failed to set ${key}:`, e);
      }
    }
    this.isRecording = true;
  }

  /** Broadcast message to all subscribers */
  private broadcast(message: SignalStoreMessage): void {
    for (const subscriber of this.subscribers) {
      try {
        subscriber(message);
      } catch (e) {
        console.error('DevTools subscriber error:', e);
      }
    }

    if (this.connection) {
      this.connection.send(message);
    }
  }

  /** Subscribe to devtools messages */
  subscribe(handler: (message: SignalStoreMessage) => void): () => void {
    this.subscribers.add(handler);
    return () => this.subscribers.delete(handler);
  }

  /** Generate unique ID */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /** Get current snapshot history */
  getHistory(): StoreSnapshot[] {
    return [...this.snapshots];
  }

  /** Get current snapshot index */
  getCurrentIndex(): number {
    return this.currentSnapshotIndex;
  }

  /** Enable/disable recording */
  setRecording(enabled: boolean): void {
    this.isRecording = enabled;
  }

  /** Get all signal values */
  getAllValues(): Record<string, any> {
    const values: Record<string, any> = {};
    for (const [key, signalRef] of this.signalRefs) {
      values[key] = signalRef.get();
    }
    return values;
  }

  /** Get signal metadata */
  getSignalMetadata(): Array<{ key: string; value: any; version: number; isComputed: boolean }> {
    const metadata: Array<{ key: string; value: any; version: number; isComputed: boolean }> = [];
    for (const [key, signalRef] of this.signalRefs) {
      metadata.push({
        key,
        value: signalRef.get(),
        version: signalRef.version,
        isComputed: Signal.isComputed(signalRef),
      });
    }
    return metadata;
  }
}

/** In-memory DevTools connection (for testing/embedded) */
export class InMemorySignalStoreDevToolsConnection implements SignalStoreDevToolsConnection {
  private handlers = new Set<(message: SignalStoreMessage) => void>();
  private devtools?: SignalStoreDevTools;

  setDevTools(devtools: SignalStoreDevTools): void {
    this.devtools = devtools;
  }

  send(message: SignalStoreMessage): void {
    if (this.devtools) {
      this.devtools['handleMessage'](message);
    }
  }

  onMessage(handler: (message: SignalStoreMessage) => void): () => void {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  close(): void {
    this.handlers.clear();
  }
}

/** Create devtools with in-memory connection (for embedded use) */
export function createInMemorySignalStoreDevTools(options: { name?: string; maxSnapshots?: number } = {}): SignalStoreDevTools {
  const connection = new InMemorySignalStoreDevToolsConnection();
  const devtools = new SignalStoreDevTools({
    ...options,
    connection,
    autoConnect: true,
  });
  connection.setDevTools(devtools);
  return devtools;
}

/** Create devtools for a SignalStore instance */
export function createSignalStoreDevTools(store: any, options: { name?: string; maxSnapshots?: number } = {}): SignalStoreDevTools {
  const devtools = createInMemorySignalStoreDevTools(options);
  devtools.attachStore(store);
  return devtools;
}