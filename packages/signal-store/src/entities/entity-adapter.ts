/**
 * SignalStore — Entity Management
 *
 * Provides entity adapter pattern for managing collections of entities
 * with signal-based reactivity.
 */

import { signal, computed, Signal } from '../signal.js';

/** Entity with required ID field */
export interface Entity {
  id: string | number;
  [key: string]: any;
}

/** Entity state */
export interface EntityState<T extends Entity> {
  ids: (string | number)[];
  entities: Record<string | number, T>;
  selectedId?: string | number;
  loading: boolean;
  error?: string;
}

/** Entity adapter options */
export interface EntityAdapterOptions<T extends Entity> {
  selectId: (entity: T) => string | number;
  sortComparer?: (a: T, b: T) => number;
}

/** Entity adapter — provides CRUD operations for entity collections */
export class EntityAdapter<T extends Entity> {
  private selectId: (entity: T) => string | number;
  private sortComparer?: (a: T, b: T) => number;

  constructor(options: EntityAdapterOptions<T>) {
    this.selectId = options.selectId;
    this.sortComparer = options.sortComparer;
  }

  /** Create initial state */
  getInitialState(): EntityState<T> {
    return {
      ids: [],
      entities: {},
      loading: false,
      error: undefined,
    };
  }

  /** Add one entity */
  addOne(state: EntityState<T>, entity: T): EntityState<T> {
    const id = this.selectId(entity);
    if (state.entities[id]) return state;

    const newIds = [...state.ids, id];
    const newEntities = { ...state.entities, [id]: entity };
    
    return this._sortIfNeeded({
      ...state,
      ids: newIds,
      entities: newEntities,
    });
  }

  /** Add many entities */
  addMany(state: EntityState<T>, entities: T[]): EntityState<T> {
    let newState = state;
    for (const entity of entities) {
      newState = this.addOne(newState, entity);
    }
    return newState;
  }

  /** Set all entities (replace) */
  setAll(state: EntityState<T>, entities: T[]): EntityState<T> {
    const newEntities: Record<string | number, T> = {};
    const ids: (string | number)[] = [];

    for (const entity of entities) {
      const id = this.selectId(entity);
      newEntities[id] = entity;
      ids.push(id);
    }

    return this._sortIfNeeded({
      ...state,
      ids,
      entities: newEntities,
    });
  }

  /** Remove one entity */
  removeOne(state: EntityState<T>, id: string | number): EntityState<T> {
    if (!state.entities[id]) return state;

    const newIds = state.ids.filter((i) => i !== id);
    const { [id]: removed, ...newEntities } = state.entities;

    return {
      ...state,
      ids: newIds,
      entities: newEntities,
      selectedId: state.selectedId === id ? undefined : state.selectedId,
    };
  }

  /** Remove many entities */
  removeMany(state: EntityState<T>, ids: (string | number)[]): EntityState<T> {
    let newState = state;
    for (const id of ids) {
      newState = this.removeOne(newState, id);
    }
    return newState;
  }

  /** Update one entity */
  updateOne(state: EntityState<T>, update: { id: string | number; changes: Partial<T> }): EntityState<T> {
    const entity = state.entities[update.id];
    if (!entity) return state;

    const updated = { ...entity, ...update.changes };
    const newEntities = { ...state.entities, [update.id]: updated };

    return {
      ...state,
      entities: newEntities,
    };
  }

  /** Update many entities */
  updateMany(state: EntityState<T>, updates: { id: string | number; changes: Partial<T> }[]): EntityState<T> {
    let newState = state;
    for (const update of updates) {
      newState = this.updateOne(newState, update);
    }
    return newState;
  }

  /** Upsert one entity (add or update) */
  upsertOne(state: EntityState<T>, entity: T): EntityState<T> {
    const id = this.selectId(entity);
    if (state.entities[id]) {
      return this.updateOne(state, { id, changes: entity });
    }
    return this.addOne(state, entity);
  }

  /** Upsert many entities */
  upsertMany(state: EntityState<T>, entities: T[]): EntityState<T> {
    let newState = state;
    for (const entity of entities) {
      newState = this.upsertOne(newState, entity);
    }
    return newState;
  }

  /** Select all entities as array */
  selectAll(state: EntityState<T>): T[] {
    return state.ids.map((id) => state.entities[id]).filter((v): v is T => v !== undefined);
  }

  /** Select entity by ID */
  selectEntity(state: EntityState<T>, id: string | number): T | undefined {
    return state.entities[id];
  }

  /** Select selected entity */
  selectSelected(state: EntityState<T>): T | undefined {
    return state.selectedId ? state.entities[state.selectedId] : undefined;
  }

  /** Select total count */
  selectTotal(state: EntityState<T>): number {
    return state.ids.length;
  }

  /** Select loading state */
  selectLoading(state: EntityState<T>): boolean {
    return state.loading;
  }

  /** Select error state */
  selectError(state: EntityState<T>): string | undefined {
    return state.error;
  }

  /** Set selected ID */
  setSelectedId(state: EntityState<T>, id: string | number | undefined): EntityState<T> {
    return { ...state, selectedId: id };
  }

  /** Set loading state */
  setLoading(state: EntityState<T>, loading: boolean): EntityState<T> {
    return { ...state, loading };
  }

  /** Set error state */
  setError(state: EntityState<T>, error: string | undefined): EntityState<T> {
    return { ...state, error };
  }

  /** Apply sorting if comparer provided */
  private _sortIfNeeded(state: EntityState<T>): EntityState<T> {
    if (this.sortComparer) {
      return {
        ...state,
        ids: [...state.ids].sort((a, b) => {
          const entityA = state.entities[a];
          const entityB = state.entities[b];
          if (!entityA || !entityB) return 0;
          return this.sortComparer!(entityA, entityB);
        }),
      };
    }
    return state;
  }
}

/** Create entity adapter */
export function createEntityAdapter<T extends Entity>(options: EntityAdapterOptions<T>): EntityAdapter<T> {
  return new EntityAdapter(options);
}

/** Entity store — combines adapter with signals */
export interface EntityStore<T extends Entity> {
  /** Adapter for CRUD operations */
  adapter: EntityAdapter<T>;
  
  /** Current state signal */
  state: Signal<EntityState<T>>;
  
  /** Computed selectors */
  selectAll: Signal<T[]>;
  selectTotal: Signal<number>;
  selectLoading: Signal<boolean>;
  selectError: Signal<string | undefined>;
  selectSelected: Signal<T | undefined>;
  
  /** Actions */
  addOne: (entity: T) => void;
  addMany: (entities: T[]) => void;
  setAll: (entities: T[]) => void;
  removeOne: (id: string | number) => void;
  removeMany: (ids: (string | number)[]) => void;
  updateOne: (id: string | number, changes: Partial<T>) => void;
  updateMany: (updates: { id: string | number; changes: Partial<T> }[]) => void;
  upsertOne: (entity: T) => void;
  upsertMany: (entities: T[]) => void;
  setSelectedId: (id: string | number | undefined) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | undefined) => void;
  clear: () => void;
}

/** Create entity store with signals */
export function createEntityStore<T extends Entity>(
  adapter: EntityAdapter<T>,
  initialState?: Partial<EntityState<T>>
): EntityStore<T> {
  const initial = adapter.getInitialState();
  const state = signal(adapter.setAll(initial, initialState?.entities ? Object.values(initialState.entities) : []) as EntityState<T>);

  const selectAll = computed(() => adapter.selectAll(state.get()));
  const selectTotal = computed(() => adapter.selectTotal(state.get()));
  const selectLoading = computed(() => adapter.selectLoading(state.get()));
  const selectError = computed(() => adapter.selectError(state.get()));
  const selectSelected = computed(() => adapter.selectSelected(state.get()));

  const store: EntityStore<T> = {
    adapter,
    state,
    selectAll,
    selectTotal,
    selectLoading,
    selectError,
    selectSelected,
    addOne: (entity: T) => state.update((s: EntityState<T>) => adapter.addOne(s, entity)),
    addMany: (entities: T[]) => state.update((s: EntityState<T>) => adapter.addMany(s, entities)),
    setAll: (entities: T[]) => state.update((s: EntityState<T>) => adapter.setAll(s, entities)),
    removeOne: (id: string | number) => state.update((s: EntityState<T>) => adapter.removeOne(s, id)),
    removeMany: (ids: (string | number)[]) => state.update((s: EntityState<T>) => adapter.removeMany(s, ids)),
    updateOne: (id: string | number, changes: Partial<T>) => state.update((s: EntityState<T>) => adapter.updateOne(s, { id, changes })),
    updateMany: (updates: { id: string | number; changes: Partial<T> }[]) => state.update((s: EntityState<T>) => adapter.updateMany(s, updates)),
    upsertOne: (entity: T) => state.update((s: EntityState<T>) => adapter.upsertOne(s, entity)),
    upsertMany: (entities: T[]) => state.update((s: EntityState<T>) => adapter.upsertMany(s, entities)),
    setSelectedId: (id: string | number | undefined) => state.update((s: EntityState<T>) => adapter.setSelectedId(s, id)),
    setLoading: (loading: boolean) => state.update((s: EntityState<T>) => adapter.setLoading(s, loading)),
    setError: (error: string | undefined) => state.update((s: EntityState<T>) => adapter.setError(s, error)),
    clear: () => state.set(adapter.getInitialState()),
  };

  return store;
}