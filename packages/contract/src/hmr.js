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
export function isHmrUpdate(value) {
    if (!value || typeof value !== 'object')
        return false;
    const update = value;
    return (update.type === 'hmr' &&
        typeof update.moduleId === 'string' &&
        typeof update.version === 'number' &&
        Number.isFinite(update.version) &&
        !!update.bundles &&
        typeof update.bundles.web === 'string' &&
        typeof update.bundles.native === 'string');
}
/**
 * Tiny synchronous runtime used by both the web adapter and embedded QuickJS.
 * All state is plain data, so it works in a restricted JS engine too.
 */
export class HmrRuntime {
    constructor() {
        this.modules = new Map();
    }
    /** Register the first version of a module. Returns false if id exists. */
    register(id, factory, hooks = {}) {
        if (this.modules.has(id))
            return false;
        const instance = factory();
        this.modules.set(id, {
            factory: factory,
            hooks: hooks,
            instance,
            snapshot: hooks.snapshot?.(instance),
            generation: 1,
        });
        return true;
    }
    /**
     * Replace a registered module in place. The previous instance is snapshotted
     * before disposal; the new one receives that snapshot. Returns false when
     * the id was not registered (callers can fall back to a full reload).
     */
    replace(id, factory, hooks = {}) {
        const current = this.modules.get(id);
        if (!current)
            return false;
        const state = current.hooks.snapshot?.(current.instance);
        current.hooks.dispose?.(current.instance);
        const instance = factory();
        current.hooks.restore?.(instance, state);
        current.factory = factory;
        current.hooks = hooks;
        current.instance = instance;
        current.snapshot = state;
        current.generation += 1;
        return true;
    }
    has(id) {
        return this.modules.has(id);
    }
    instance(id) {
        return this.modules.get(id)?.instance;
    }
    state(id) {
        return this.modules.get(id)?.snapshot;
    }
    generation(id) {
        return this.modules.get(id)?.generation ?? 0;
    }
    ids() {
        return [...this.modules.keys()];
    }
    clear() {
        this.modules.clear();
    }
}
/**
 * Apply a dev-server update once the caller has loaded the new module.
 * `load` returns the new factory/hooks from whichever bundle variant the
 * platform uses. Stale versions are ignored.
 */
export function applyHmrUpdate(runtime, update, load, lastVersion) {
    if (update.version <= lastVersion.value)
        return Promise.resolve(false);
    return Promise.resolve(load(update)).then((payload) => {
        // Re-check after the async load: two overlapping events can both pass the
        // pre-check, and an older bundle must never win just because it resolved
        // last. lastVersion advances only on a successful replacement.
        if (update.version <= lastVersion.value)
            return false;
        const replaced = runtime.replace(update.moduleId, payload.factory, payload.hooks ?? {});
        if (replaced)
            lastVersion.value = update.version;
        return replaced;
    });
}
//# sourceMappingURL=hmr.js.map