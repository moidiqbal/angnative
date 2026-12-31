export { angularMount } from './mount.js';
import * as core from '@angular/core';

export interface Entry {
  name: string;
  version: string;
  path: string;
  angular: string;
  sha256: string;
}
export interface Manifest { protocol: 1; entries: Entry[] }
export interface Remote {
  component: core.Type<unknown>;
  providers?: core.Provider[];
}
export type Factory = (shared: { '@angular/core': typeof core }) => Remote;
export type Loader = (entry: Readonly<Entry>) => Promise<Factory>;
export type Mount = (remote: Remote, entry: Readonly<Entry>) => () => void;

export function validate(manifest: Manifest): Manifest {
  if (manifest?.protocol !== 1 || !Array.isArray(manifest.entries)) throw Error('Invalid manifest');
  const names = new Set<string>(), paths = new Set<string>();
  const entries = manifest.entries.map(entry => {
    if (!entry || ![entry.name, entry.path, entry.version, entry.sha256].every(v => typeof v === 'string') ||
        !/^[a-z][a-z0-9-]*$/.test(entry.name) || !/^[a-z][a-z0-9-]*$/.test(entry.path) ||
        !/^\d+\.\d+\.\d+$/.test(entry.version) || !/^[a-f0-9]{64}$/.test(entry.sha256) ||
        names.has(entry.name) || paths.has(entry.path)) throw Error('Invalid or duplicate remote');
    if (entry.angular !== core.VERSION.full) throw Error('Incompatible Angular singleton');
    names.add(entry.name);
    paths.add(entry.path);
    return Object.freeze({ ...entry });
  });
  return { protocol: 1, entries };
}

export function packaged(catalog: ReadonlyMap<string, Factory>): Loader {
  return async entry => {
    const factory = catalog.get(entry.sha256);
    if (!factory) throw Error('Remote missing from app package');
    return factory;
  };
}

/** Mount must return a synchronous disposer. Rejected loads leave the active view intact. */
export class Federation {
  private entries: Entry[];
  private readonly modules = new Map<string, Promise<Remote>>();
  private readonly lastGood = new Map<string, Entry>();
  private readonly history = new Map<string, Entry>();
  private active?: { entry: Entry; dispose: () => void };
  private generation = 0;
  constructor(manifest: Manifest, private readonly load: Loader, private readonly mount: Mount,
              private readonly onCleanupError: (error: unknown) => void = console.error) {
    this.entries = validate(manifest).entries;
  }

  update(manifest: Manifest): void {
    this.entries = validate(manifest).entries;
    ++this.generation;
  }

  get current() { return this.active?.entry; }

  private resolve(entry: Entry): Promise<Remote> {
    const key = [entry.name, entry.version, entry.sha256].join(':');
    let result = this.modules.get(key);
    if (!result) {
      result = this.load(entry).then(factory => {
        const remote = factory({ '@angular/core': core });
        if (!core.reflectComponentType(remote.component)?.isStandalone) throw Error('Standalone component required');
        return remote;
      }).catch(error => { if (this.modules.get(key) === result) this.modules.delete(key); throw error; });
      this.modules.set(key, result);
    }
    return result;
  }

  /** Compatible with Angular Router's lazy loadChildren callback. */
  routes() {
    return this.entries.map(entry => ({
      path: entry.path,
      loadChildren: async () => {
        const remote = await this.resolve(entry);
        return [{ path: '', component: remote.component, providers: remote.providers ?? [] }];
      },
    }));
  }

  async navigate(path: string): Promise<boolean> {
    const entry = this.entries.find(e => e.path === path);
    if (!entry) throw Error('Unknown route: ' + path);
    return this.activate(entry);
  }

  async rollback(path: string): Promise<boolean> {
    const previous = this.history.get(path);
    if (!previous || !this.entries.some(e => e.path === path && e.name === previous.name)) {
      throw Error('No previous version for ' + path);
    }
    const success = await this.activate(previous);
    if (success) this.entries = this.entries.map(e => e.path === path ? previous : e);
    return success;
  }

  private async activate(entry: Entry): Promise<boolean> {
    const generation = ++this.generation;
    const remote = await this.resolve(entry);
    if (generation !== this.generation) return false;
    const old = this.active;
    if (old?.entry === entry) return true;
    const dispose = this.mount(remote, entry);
    this.active = { entry, dispose };
    const good = this.lastGood.get(entry.path);
    if (good && good.name === entry.name && good.sha256 !== entry.sha256) this.history.set(entry.path, good);
    this.lastGood.set(entry.path, entry);
    if (old) this.cleanup(old.dispose);
    return true;
  }

  private cleanup(dispose: () => void) {
    try { dispose(); } catch (error) { this.onCleanupError(error); }
  }

  close() {
    ++this.generation;
    const old = this.active;
    this.active = undefined;
    if (old) this.cleanup(old.dispose);
    this.modules.clear();
    this.history.clear();
    this.lastGood.clear();
  }
}
