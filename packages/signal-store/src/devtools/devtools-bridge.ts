/**
 * EntityStore DevTools Bridge
 *
 * Provides debugging capabilities for EntityStore with a remote devtools connection.
 * Supports time-travel debugging, state inspection, and action logging.
 */

import { Signal, effect, computed } from '../signal.js';
import type { EntityStore, Entity } from '../entities/entity-adapter.js';

/** DevTools message types */
export type DevToolsMessageType = 
  | 'INIT'
  | 'STATE_UPDATE'
  | 'ACTION_DISPATCHED'
  | 'SUBSCRIBE'
  | 'UNSUBSCRIBE'
  | 'TIME_TRAVEL'
  | 'GET_STATE'
  | 'SET_STATE';

/** DevTools message */
export interface DevToolsMessage<T = any> {
  type: DevToolsMessageType;
  payload: T;
  timestamp: number;
  id: string;
}

/** DevTools connection */
export interface DevToolsConnection {
  send(message: DevToolsMessage): void;
  onMessage(handler: (message: DevToolsMessage) => void): () => void;
  close(): void;
}

/** Store snapshot for time-travel */
export interface StoreSnapshot {
  timestamp: number;
  state: any;
  action?: string;
}

/** DevTools configuration */
export interface DevToolsOptions {
  name?: string;
  maxSnapshots?: number;
  autoConnect?: boolean;
  connection?: DevToolsConnection;
}

/** Default max snapshots for time-travel */
const DEFAULT_MAX_SNAPSHOTS = 50;

/** DevTools bridge for EntityStore */
export class EntityStoreDevTools {
  private name: string;
  private maxSnapshots: number;
  private connection?: DevToolsConnection;
  private snapshots: StoreSnapshot[] = [];
  private currentSnapshotIndex = -1;
  private isRecording = true;
  private subscribers = new Set<(message: DevToolsMessage) => void>();
  private signalStore?: EntityStore<any>;

  constructor(options: DevToolsOptions = {}) {
    this.name = options.name || 'EntityStore';
    this.maxSnapshots = options.maxSnapshots ?? DEFAULT_MAX_SNAPSHOTS;
    this.connection = options.connection;

    if (options.autoConnect && this.connection) {
      this.connect();
    }
  }

  /** Connect to devtools */
  connect(): void {
    if (!this.connection) return;

    this.connection.onMessage((message) => this.handleMessage(message));
    this.broadcast({ type: 'INIT', payload: { name: this.name }, timestamp: Date.now(), id: this.generateId() });
  }

  /** Disconnect from devtools */
  disconnect(): void {
    this.connection = undefined;
  }

  /** Attach a EntityStore for monitoring */
  attachStore<T extends Entity>(store: EntityStore<T>): void {
    this.signalStore = store;

    // Record initial state
    this.recordSnapshot('INIT', store);

    // Watch for state changes
    effect(() => {
      if (this.isRecording && this.signalStore) {
        this.recordSnapshot('STATE_UPDATE', this.signalStore);
      }
    });
  }

  /** Record a state snapshot */
  private recordSnapshot(action: string, store: EntityStore<any>): void {
    const snapshot: StoreSnapshot = {
      timestamp: Date.now(),
      state: this.serializeState(store),
      action,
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
      payload: { snapshot, index: this.currentSnapshotIndex },
      timestamp: Date.now(),
      id: this.generateId(),
    });
  }

  /** Serialize store state for devtools */
  private serializeState(store: EntityStore<any>): any {
    // Handle EntityStore
    if ('adapter' in store && 'state' in store) {
      const entityStore = store as any;
      const state = entityStore.state.get();
      return {
        type: 'EntityStore',
        ids: state.ids,
        entities: state.entities,
        selectedId: state.selectedId,
        loading: state.loading,
        error: state.error,
      };
    }

    // Regular signal store
    return store;
  }

  /** Handle incoming devtools message */
  private handleMessage(message: DevToolsMessage): void {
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

    if (this.signalStore && 'state' in this.signalStore) {
      const entityStore = this.signalStore as any;
      entityStore.state.set(snapshot.state);
    }

    this.isRecording = true;
    this.broadcast({
      type: 'STATE_UPDATE',
      payload: { snapshot, index: this.currentSnapshotIndex },
      timestamp: Date.now(),
      id: this.generateId(),
    });
  }

  /** Send current state to devtools */
  private sendState(): void {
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

  /** Set state from devtools */
  private setState(payload: any): void {
    if (this.signalStore && 'state' in this.signalStore) {
      this.isRecording = false;
      const entityStore = this.signalStore as any;
      entityStore.state.set(payload);
      this.isRecording = true;
    }
  }

  /** Broadcast message to all subscribers */
  private broadcast(message: DevToolsMessage): void {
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
  subscribe(handler: (message: DevToolsMessage) => void): () => void {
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
}

/** WebSocket DevTools connection */
export class WebSocketDevToolsConnection implements DevToolsConnection {
  private ws?: WebSocket;
  private url: string;
  private messageHandler?: (message: any) => void;

  constructor(url: string) {
    this.url = url;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.url);
      
      this.ws.onopen = () => resolve();
      this.ws.onerror = (e) => reject(e);
      this.ws.onmessage = (event) => {
        if (this.messageHandler) {
          try {
            const message = JSON.parse(event.data);
            this.messageHandler(message);
          } catch (e) {
            console.error('DevTools message parse error:', e);
          }
        }
      };
      this.ws.onclose = () => {
        this.ws = undefined;
      };
    });
  }

  send(message: any): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  onMessage(handler: (message: any) => void): () => void {
    this.messageHandler = handler;
    return () => { this.messageHandler = undefined; };
  }

  close(): void {
    this.ws?.close();
    this.ws = undefined;
  }
}

/** Create devtools with WebSocket connection */
export function createDevTools(options: DevToolsOptions & { url?: string } = {}): EntityStoreDevTools {
  let connection: DevToolsConnection | undefined;

  if (options.url) {
    connection = new WebSocketDevToolsConnection(options.url);
  }

  const devtools = new EntityStoreDevTools({
    ...options,
    connection,
    autoConnect: !!options.url,
  });

  // Auto-connect if URL provided
  if (options.url && connection instanceof WebSocketDevToolsConnection) {
    connection.connect().catch(console.error);
  }

  return devtools;
}

/** In-memory DevTools connection (for testing/embedded) */
export class InMemoryDevToolsConnection implements DevToolsConnection {
  private handlers = new Set<(message: any) => void>();
  private devtools?: EntityStoreDevTools;

  setDevTools(devtools: EntityStoreDevTools): void {
    this.devtools = devtools;
  }

  send(message: any): void {
    // Echo back to devtools for processing
    if (this.devtools) {
      this.devtools['handleMessage'](message);
    }
  }

  onMessage(handler: (message: any) => void): () => void {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  close(): void {
    this.handlers.clear();
  }
}

/** Create devtools with in-memory connection (for embedded use) */
export function createInMemoryDevTools(options: DevToolsOptions = {}): EntityStoreDevTools {
  const connection = new InMemoryDevToolsConnection();
  const devtools = new EntityStoreDevTools({
    ...options,
    connection,
    autoConnect: true,
  });
  connection.setDevTools(devtools);
  return devtools;
}