import '@angular/platform-browser-dynamic';
import * as core from '@angular/core';
import { describe, it, expect, vi } from 'vitest';
import { Federation, packaged, validate, type Entry, type Factory } from '../src/index';
import { containerLoader, verifyManifest, verifyBytes } from '../src/web';

@core.Component({ standalone: true, template: '' })
class Screen {}

function entry(name = 'finance', digit = '1'): Entry {
  return { name, path: name, version: digit + '.0.0', sha256: digit.repeat(64), angular: core.VERSION.full };
}
const manifest = (...entries: Entry[]) => ({ protocol: 1 as const, entries });
const factory: Factory = shared => {
  expect(shared['@angular/core'].VERSION).toBe(core.VERSION);
  return { component: Screen };
};

describe('federation lifecycle', () => {
  it('validates identity, route and shared runtime compatibility before loading', () => {
    for (const changes of [{ path: '../x' }, { angular: '1.0.0' }, { sha256: 'x' }]) {
      expect(() => validate(manifest({ ...entry(), ...changes }))).toThrow();
    }
    expect(() => validate(manifest(entry(), entry()))).toThrow();
  });

  it('loads a route once and supplies the shared component to Angular', async () => {
    const loader = vi.fn(packaged(new Map([[entry().sha256, factory]])));
    const app = new Federation(manifest(entry()), loader, () => () => {});
    const route = app.routes()[0]!;
    expect(loader).not.toHaveBeenCalled();
    const [child] = await route.loadChildren();
    expect(child?.component).toBe(Screen);
    await app.navigate('finance');
    expect(loader).toHaveBeenCalledTimes(1);
    await expect(app.navigate('missing')).rejects.toThrow('Unknown route');
  });

  it('deduplicates concurrent requests and prevents stale activation after close', async () => {
    const load = vi.fn(async () => factory);
    const mount = vi.fn(() => () => {});
    const app = new Federation(manifest(entry()), load, mount);
    const first = app.navigate('finance');
    const second = app.navigate('finance');
    app.close();
    expect(await Promise.all([first, second])).toEqual([false, false]);
    expect(load).toHaveBeenCalledTimes(1);
    expect(mount).not.toHaveBeenCalled();
  });

  it('keeps the old module on failure and can roll back a successful upgrade', async () => {
    const disposed = vi.fn();
    const app = new Federation(manifest(entry()), async () => factory, (_, e) => {
      if (e.version === '3.0.0') throw Error('broken view');
      return disposed;
    });
    await app.navigate('finance');
    app.update(manifest(entry('finance', '2')));
    await app.navigate('finance');
    app.update(manifest(entry('finance', '3')));
    await expect(app.navigate('finance')).rejects.toThrow('broken view');
    expect(app.current?.version).toBe('2.0.0');
    expect(disposed).toHaveBeenCalledTimes(1);
    await app.rollback('finance');
    expect(app.current?.version).toBe('1.0.0');
    app.close();
    app.close();
    expect(disposed).toHaveBeenCalledTimes(3);
  });

  it('evicts failed loads and retries without reloading the shell', async () => {
    const load = vi.fn(async () => factory).mockRejectedValueOnce(Error('offline'));
    const app = new Federation(manifest(entry()), load, () => () => {});
    await expect(app.navigate('finance')).rejects.toThrow('offline');
    await expect(app.navigate('finance')).resolves.toBe(true);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('initializes a trusted Webpack container once', async () => {
    const init = vi.fn();
    const get = vi.fn(async () => () => ({ component: Screen }));
    const scope = {};
    const loader = containerLoader({ init, get }, scope, './Screen');
    const app = new Federation(manifest(entry()), loader, () => () => {});
    await app.navigate('finance');
    await loader(entry());
    expect(init).toHaveBeenCalledExactlyOnceWith(scope);
    expect(get).toHaveBeenCalledWith('./Screen');
  });

  it('rejects a changed signed manifest and mismatched remote contents', async () => {
    const keys = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const key = await crypto.subtle.exportKey('jwk', keys.publicKey);
    const body = Buffer.from(JSON.stringify(manifest(entry())));
    const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, keys.privateKey, body);
    const envelope = { payload: body.toString('base64'), signature: Buffer.from(sig).toString('base64') };
    expect(await verifyManifest(envelope, key)).toEqual(manifest(entry()));
    await expect(verifyManifest({ ...envelope, payload: btoa('{}') }, key)).rejects.toThrow('signature');
    await expect(verifyBytes(new ArrayBuffer(5), entry().sha256)).rejects.toThrow('integrity');
  });
});
