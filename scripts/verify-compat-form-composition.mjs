import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const compiler = createRequire(import.meta.url).resolve('@angular/compiler-cli');
await build({
  entryPoints: ['scripts/compat/form-composition.ts'],
  outfile: 'dist/compat-tools/form-composition.cjs',
  platform: 'node', bundle: true,
  alias: { '@angular/compiler': createRequire(compiler).resolve('@angular/compiler') },
  nodePaths: [resolve('dist/compat-tools/node_modules'), resolve('node_modules'), resolve('node_modules/.pnpm/node_modules')],
});
await import('../dist/compat-tools/form-composition.cjs');
