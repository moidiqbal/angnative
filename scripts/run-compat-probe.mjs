import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const name = process.argv[2];
if (!/^[a-z][a-z0-9-]+$/.test(name)) throw Error('Invalid probe name');
const compiler = createRequire(import.meta.url).resolve('@angular/compiler-cli');
const outfile = resolve('dist/compat-tools', name + '.cjs');
await build({
  entryPoints: ['scripts/compat/' + name + '.ts'],
  outfile, platform: 'node', bundle: true,
  alias: { '@angular/compiler': createRequire(compiler).resolve('@angular/compiler') },
  nodePaths: [resolve('dist/compat-tools/node_modules'), resolve('node_modules'), resolve('node_modules/.pnpm/node_modules')],
});
await import(pathToFileURL(outfile).href);
