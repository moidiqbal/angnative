/**
 * bundle-router.mjs — self-contained QuickJS bundle for the Router AOT demo.
 *
 * Usage:
 *   pnpm compile:aot:router && pnpm bundle:router
 *
 * The bundle includes @angular/compiler explicitly so the decorated
 * @angnative/common primitives can be JIT-compiled.
 */
import { build } from 'esbuild';
import path from 'node:path';
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const pnpmStore = path.join(root, 'node_modules', '.pnpm', 'node_modules');
const compilerEntry = require
  .resolve('@angular/compiler', { paths: [pnpmStore] })
  .replaceAll('\\', '/');
const entry = path.join(root, 'dist', 'aot-router', 'router', 'main.router.js');
const outfile = path.join(root, 'dist', 'aot', 'router-bundle.js');
const quickjsEntry = path.join(root, 'dist', 'aot', 'router-entry.js');

await writeFile(
  quickjsEntry,
  `import ${JSON.stringify(compilerEntry)};\nimport ${JSON.stringify(entry)};\n`,
  'utf8',
);

await build({
  entryPoints: [quickjsEntry],
  outfile,
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2018',
  minify: true,
  legalComments: 'none',
  define: { ngDevMode: 'false' },
  logLevel: 'info',
});

console.log(`Wrote ${outfile}`);