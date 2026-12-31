import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash, generateKeyPairSync, createPrivateKey, createPublicKey, sign } from 'node:crypto';
import { VERSION } from '@angular/core';
import { validate } from '../packages/federation/dist/index.js';

// The generated hosts bundle @angnative/web/renderer through esbuild, so the
// workspace packages must be built before this script (pnpm build:packages).
if (!existsSync('packages/web/dist/renderer.js')) {
  throw new Error('packages/web/dist/renderer.js is missing. Run `pnpm build:packages` before `pnpm build:federation`.');
}

const dest = process.env.ANGNATIVE_FEDERATION_OUT ?? 'dist/federation';
const web = dest + '/web';
await mkdir(web + '/remotes', { recursive: true });
await mkdir(dest + '/native', { recursive: true });
const config = process.argv.slice(2).find(arg => !arg.startsWith('--'));
const specs = JSON.parse(await readFile(config ?? 'packages/testing/fixtures/federation/remotes.json', 'utf8'));
const entries = [], catalog = [];
for (const { name, version, path, entry } of specs) {
  const result = await build({
    entryPoints: [entry], write: false, bundle: true, format: 'cjs', target: 'es2022',
    platform: 'neutral', external: ['@angular/core'], define: { ngDevMode: 'false' },
  });
  if (result.outputFiles[0].text.includes('require("@angular/core")') === false) {
    throw Error('Expected an Angular remote sharing @angular/core: ' + name);
  }
  const factory = '(shared) => { const module = { exports: {} }; const require = id => shared[id];\n' +
    result.outputFiles[0].text + '\nreturn module.exports; }';
  const source = 'export default ' + factory + ';\n';
  const sha256 = createHash('sha256').update(source).digest('hex');
  entries.push({ name, version, path, angular: VERSION.full, sha256 });
  catalog.push('[' + JSON.stringify(sha256) + ',' + factory + ']');
  await writeFile(web + '/remotes/' + sha256 + '.mjs', source);
}

const manifest = validate({ protocol: 1, entries });
const key = process.env.ANGNATIVE_SIGNING_KEY;
if (!key && process.argv.includes('--remotes-only')) throw Error('Set ANGNATIVE_SIGNING_KEY for independent deployments');
const privateKey = key ? createPrivateKey(await readFile(key)) :
  generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey;
if (!key) console.warn('Using temporary demo signing key. Rebuild the web host when this key changes.');
const publicKey = createPublicKey(privateKey).export({ format: 'jwk' });
if (publicKey.crv !== 'P-256') throw Error('Expected P-256 signing key');
const payload = Buffer.from(JSON.stringify(manifest));
const signature = sign('sha256', payload, { key: privateKey, dsaEncoding: 'ieee-p1363' });
await writeFile(web + '/remotes/manifest.json', JSON.stringify({
  payload: payload.toString('base64'), signature: signature.toString('base64'),
}));
if (!process.argv.includes('--remotes-only')) {
  for (const browser of [false, true]) {
    const startup = browser ? `
      import { WebRendererFactory2 } from '@angnative/web/renderer';
      import { webRegistry } from './packages/federation/dist/web.js';
      (async () => {
        const registry = await webRegistry(new URL('./remotes/', location.href), ${JSON.stringify(publicKey)});
        await start(new WebRendererFactory2(), true, await registry.manifest(), registry.load, registry.manifest);
      })().catch(error => { document.querySelector('angnative-root').textContent = error.message; });`
    : `
      import { AngNativeRendererFactory2 } from '@angnative/core/renderer';
      import { packaged } from './packages/federation/dist/index.js';
      start(new AngNativeRendererFactory2({
        flush: { onFlush: json => globalThis.__angnativeDispatchBatch(json) }
      }), false, ${JSON.stringify(manifest)}, packaged(new Map([${catalog.join(',')}])));
    `;
    await build({
      stdin: { contents: "import { start } from './scripts/federation-shell.mjs';\n" + startup,
        resolveDir: process.cwd() },
      platform: browser ? 'browser' : 'neutral', bundle: true, target: 'es2022',
      format: browser ? 'esm' : 'iife', define: { ngDevMode: 'false' },
      outfile: dest + (browser ? '/web/host.js' : '/native/federation.js'),
    });
  }
  await writeFile(web + '/index.html', `<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="icon" href="data:,"><title>AngNative | Operations</title>
    <style>body{font:18px system-ui;background:#f4f7fb;color:#153653;margin:8vw}
    angnative-root{display:block;max-width:600px;margin:auto;padding:32px;background:white;border-radius:18px}
    button{font:inherit;margin:0 8px 18px 0;padding:12px 16px;border:0;background:#164d51;color:white;border-radius:9px;cursor:pointer}
    section{display:block} h2{font-size:28px}</style>
    <angnative-root>Loading operations…</angnative-root><script type="module" src="./host.js"></script></html>`);
}
