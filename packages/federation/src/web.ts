import { validate, type Remote, type Factory, type Loader, type Manifest } from './index.js';

const decode = (base64: string) => Uint8Array.from(atob(base64), c => c.charCodeAt(0));
const hex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');

export async function verifyManifest(envelope: { payload: string; signature: string }, publicKey: JsonWebKey) {
  const algorithm = { name: 'ECDSA', namedCurve: 'P-256' };
  const key = await crypto.subtle.importKey('jwk', publicKey, algorithm, false, ['verify']);
  const body = decode(envelope.payload);
  if (!await crypto.subtle.verify({ ...algorithm, hash: 'SHA-256' }, key, decode(envelope.signature), body)) {
    throw Error('Invalid federation signature');
  }
  return validate(JSON.parse(new TextDecoder().decode(body)));
}

export async function verifyBytes(bytes: ArrayBuffer, digest: string) {
  if (hex(await crypto.subtle.digest('SHA-256', bytes)) !== digest) throw Error('Remote integrity mismatch');
}

/** One fixed trust root per deployment. Fall back to cache only on transport failure. */
export async function webRegistry(base: URL, publicKey: JsonWebKey) {
  if (!base.pathname.endsWith('/') || (base.protocol !== 'https:' &&
      !(base.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(base.hostname)))) {
    throw Error('Remote directory requires HTTPS or local development');
  }
  const directory = new URL(base.href);
  const cache = await globalThis.caches?.open('angnative-federation-v1');
  async function read<T>(name: string, verify: (response: Response) => Promise<T>): Promise<T> {
    const url = new URL(name, directory).href;
    let response: Response;
    try {
      response = await fetch(url, { cache: 'no-store', credentials: 'omit', redirect: 'error',
        signal: AbortSignal.timeout(12000) });
    } catch (error) {
      const saved = await cache?.match(url);
      if (!saved) throw error;
      return verify(saved);
    }
    if (!response.ok) throw Error('Remote HTTP ' + response.status);
    const result = await verify(response.clone());
    if (cache) await cache.put(url, response).catch(() => {});
    return result;
  }
  const manifest = (): Promise<Manifest> =>
    read('manifest.json', async r => verifyManifest(await r.json(), publicKey));
  const load: Loader = async entry => {
    const bytes = await read(entry.sha256 + '.mjs', async r => {
      const data = await r.arrayBuffer();
      await verifyBytes(data, entry.sha256);
      return data;
    });
    const url = URL.createObjectURL(new Blob([bytes], { type: 'text/javascript' }));
    try {
      const module = await import(/* @vite-ignore */ url);
      return module.default as Factory;
    } finally { URL.revokeObjectURL(url); }
  };
  return { manifest, load };
}

/** Use the application's already configured browser Native Federation runtime. */
export function nativeFederationLoader(
  loadRemoteModule: (name: string, exposed: string) => Promise<unknown>,
  exposed = './Screen',
  select: (module: unknown) => Remote = module => module as Remote,
): Loader {
  return async entry => {
    const module = await loadRemoteModule(entry.name, exposed);
    return () => select(module);
  };
}

/** Adapter for an existing Webpack Module Federation container with an initialized shared scope. */
export function containerLoader(
  container: { init(scope: unknown): Promise<void> | void; get(key: string): Promise<() => unknown> },
  scope: unknown, exposed: string,
): Loader {
  let ready: Promise<void> | undefined;
  return async () => {
    ready ??= Promise.resolve(container.init(scope)).catch(error => {
      ready = undefined;
      throw error;
    });
    await ready;
    const create = await container.get(exposed);
    return () => create() as ReturnType<Factory>;
  };
}
