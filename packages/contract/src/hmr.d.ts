/**
 * hmr.ts — shared hot-module-replacement contract.
 *
 * A module opts into HMR by registering a factory plus optional lifecycle
 * hooks. `replace()` snapshots the live instance, disposes it, creates the new
 * instance in the same JS realm, and restores the snapshot. No page reload,
 * JS-context reset or native-view teardown is implied.
 *
 * Apps that do not register hooks are not covered by the state-preservation
 * claim; this contract is deliberately explicit rather than assuming Angular
 * internals can be hot-swapped.
 */
export interface HmrHooks<T> {
    /** Capture local state (for example a signal value) before replacement. */
    snapshot?(instance: T): unknown;
    /** Restore captured state into the freshly created instance. */
    restore?(instance: T, state: unknown): void;
    /** Release resources owned by the outgoing instance. */
    dispose?(instance: T): void;
}
export interface HmrRegistration<T> {
    factory: () => T;
    hooks: HmrHooks<T>;
    instance: T;
    snapshot: unknown;
    generation: number;
}
/** Versioned reload message published by the dev server's `/hmr` stream. */
export interface HmrUpdate {
    readonly type: 'hmr';
    readonly moduleId: string;
    readonly version: number;
    readonly bundles: Readonly<Record<'web' | 'native', string>>;
}
export declare function isHmrUpdate(value: unknown): value is HmrUpdate;
/**
 * Tiny synchronous runtime used by both the web adapter and embedded QuickJS.
 * All state is plain data, so it works in a restricted JS engine too.
 */
export declare class HmrRuntime {
    private readonly modules;
    /** Register the first version of a module. Returns false if id exists. */
    register<T>(id: string, factory: () => T, hooks?: HmrHooks<T>): boolean;
    /**
     * Replace a registered module in place. The previous instance is snapshotted
     * before disposal; the new one receives that snapshot. Returns false when
     * the id was not registered (callers can fall back to a full reload).
     */
    replace<T>(id: string, factory: () => T, hooks?: HmrHooks<T>): boolean;
    has(id: string): boolean;
    instance<T>(id: string): T | undefined;
    state(id: string): unknown;
    generation(id: string): number;
    ids(): string[];
    clear(): void;
}
/**
 * Apply a dev-server update once the caller has loaded the new module.
 * `load` returns the new factory/hooks from whichever bundle variant the
 * platform uses. Stale versions are ignored.
 */
export declare function applyHmrUpdate<T>(runtime: HmrRuntime, update: HmrUpdate, load: (update: HmrUpdate) => HmrModulePayload<T> | Promise<HmrModulePayload<T>>, lastVersion: {
    value: number;
}): Promise<boolean>;
/** Shape produced by a dev HMR bundle on web or QuickJS. */
export interface HmrModulePayload<T> {
    readonly factory: () => T;
    readonly hooks?: HmrHooks<T>;
}
//# sourceMappingURL=hmr.d.ts.map