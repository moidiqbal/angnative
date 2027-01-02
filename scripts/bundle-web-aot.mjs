#!/usr/bin/env node
/**
 * bundle-web-aot.mjs — bundle the ngc AOT web entry for the browser demo.
 *
 * Prerequisite: `pnpm compile:aot:web` (real ngc output in dist/aot/web).
 *
 * Unlike the old JIT demo, this entry has no @angular/compiler import. The
 * build fails if the metafile shows a JIT compiler package was pulled in.
 */
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { angularLinkerEsbuildPlugin } from './angular-linker-plugin.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const entry = join(root, 'dist', 'aot', 'web', 'main.web.js');
const outDir = join(root, 'dist', 'web-demo');
const outfile = join(outDir, 'app.js');
const metafilePath = join(outDir, 'app.meta.json');

if (!existsSync(entry)) {
  console.error(`error: AOT web entry not found: ${entry}`);
  console.error('  Run: pnpm compile:aot:web');
  process.exit(1);
}

// Guard against accidentally bundling the old non-AOT main.web.js output.
for (const name of ['app.component.js', 'counter.component.js']) {
  const path = join(root, 'dist', 'aot', 'web', name);
  if (!existsSync(path) || !/ɵɵdefineComponent/.test(readFileSync(path, 'utf-8'))) {
    console.error(`error: missing Ivy definition in AOT web output: ${path}`);
    console.error('  Run: pnpm compile:aot:web');
    process.exit(1);
  }
}

mkdirSync(outDir, { recursive: true });

/**
 * The renderer only reads `ELEMENT_TAGS`, `isKnownElement`, and each
 * contract's `defaultStyles`. The full element contract module carries
 * metadata for all 304 components (capabilities, accessibility, allowed
 * children), which otherwise stays in the web demo bundle because the
 * contract map is a runtime value. Project the compiled, single-source
 * contract data down to the fields the renderer actually consumes.
 */
async function loadContractTables() {
  const elementsPath = join(root, 'packages', 'contract', 'dist', 'elements.js');
  const bundled = await build({
    entryPoints: [elementsPath],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    logLevel: 'silent',
  });
  const source = bundled.outputFiles[0].text;
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
  const contractsModule = await import(moduleUrl);
  const tables = {};
  const presets = [];
  const presetIndexes = new Map();
  const defaults = {};
  for (const [tag, contract] of contractsModule.ELEMENT_CONTRACTS) {
    let index = presetIndexes.get(contract.defaultStyles);
    if (index === undefined) {
      index = presets.length;
      presets.push(contract.defaultStyles);
      presetIndexes.set(contract.defaultStyles, index);
    }
    defaults[tag] = index;
  }
  for (const [key, tag] of Object.entries(contractsModule.ELEMENT_TAGS)) {
    tables[key] = tag;
  }
  return [
    `export const ELEMENT_TAGS = ${JSON.stringify(tables)};`,
    `const presets = ${JSON.stringify(presets)};`,
    `const defaults = ${JSON.stringify(defaults)};`,
    'export function getContract(tag) {',
    '  if (!Object.prototype.hasOwnProperty.call(defaults, tag)) return undefined;',
    '  return { tag, defaultStyles: presets[defaults[tag]] };',
    '}',
    'export function isKnownElement(tag) {',
    '  return Object.prototype.hasOwnProperty.call(defaults, tag);',
    '}',
  ].join('\n');
}

function webElementsRuntimePlugin(runtimeSource) {
  const namespace = 'angnative-elements-runtime';
  const rendererImport = /(?:^|[\\/])packages[\\/](?:core|web)[\\/]dist[\\/].*\.js$/i;

  return {
    name: 'angnative-web-elements-runtime',
    setup(buildApi) {
      buildApi.onResolve({ filter: /^@angnative\/contract\/elements$/ }, (args) => {
        if (!rendererImport.test(args.importer)) return null;
        return { path: 'angnative-elements-runtime', namespace };
      });
      buildApi.onLoad({ filter: /.*/, namespace }, () => ({
        contents: runtimeSource,
        loader: 'js',
      }));
    },
  };
}

const elementsRuntimeSource = await loadContractTables();
const result = await build({
  entryPoints: [entry],
  outfile,
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  minify: true,
  sourcemap: true,
  metafile: true,
  logLevel: 'info',
  // Angular packages ship partial declarations; link them instead of loading JIT.
  plugins: [angularLinkerEsbuildPlugin(), webElementsRuntimePlugin(elementsRuntimeSource)],
  // The workspace link for @angnative/web lives under apps/demo-app, while the
  // compiled entry lives under dist/aot/web. Alias explicitly so the AOT
  // bundle resolves the same package the source entry used.
  alias: {
    '@angnative/web': join(root, 'packages', 'web', 'dist', 'index.js'),
  },
  define: {
    ngDevMode: 'false',
    ngJitMode: 'false',
    ngI18nClosureMode: 'false',
    ngRuntimeStrictMode: 'true',
    ngDevModeAndNotTest: 'false',
    ngBrowserAnimation: 'false',
  },
});

writeFileSync(metafilePath, JSON.stringify(result.metafile, null, 2), 'utf-8');

const inputs = Object.keys(result.metafile.inputs).join('\n');
const jitPackages = ['@angular/compiler', '@angular/platform-browser-dynamic'];
const pulledJit = jitPackages.filter((pkg) => inputs.includes(pkg));
if (pulledJit.length > 0) {
  console.error(`error: AOT web bundle pulled in JIT packages: ${pulledJit.join(', ')}`);
  console.error('  Inputs containing a JIT package:\n' + inputs.split('\n').filter((line) => jitPackages.some((pkg) => line.includes(pkg))).join('\n'));
  process.exit(1);
}

console.log(`[angnative web] AOT bundle written to ${outfile}`);
console.log(`[angnative web] JIT compiler packages absent from metafile inputs`);
