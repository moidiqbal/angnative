#!/usr/bin/env node
/**
 * Check the per-platform size budget on the linked release runtime. Cargo's
 * static archives include compiler bitcode and objects that a linker can drop.
 */

import { spawnSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { extname } from 'node:path';

const DEFAULT_TARGETS = [
  'x86_64-unknown-linux-gnu',
  'aarch64-apple-darwin',
  'x86_64-apple-darwin',
  'aarch64-apple-ios',
  'aarch64-linux-android',
  'armv7-linux-androideabi',
  'x86_64-pc-windows-msvc',
];
const RUNTIME_PACKAGE = 'angnative-runtime-bridge';
const RUNTIME_TARGET = 'angnative_runtime_bridge';
const DYNAMIC_LIBRARY_EXTENSIONS = new Set(['.so', '.dylib', '.dll']);

function parseArgs(args) {
  let budgetBytes;
  const targets = [];
  let host = false;
  let reportOnly = false;
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--budget-bytes':
      case '-b':
        budgetBytes = Number(args[++i]);
        if (!Number.isSafeInteger(budgetBytes) || budgetBytes <= 0) {
          throw new Error('--budget-bytes requires a positive integer');
        }
        break;
      case '--target':
      case '-t': {
        const target = args[++i];
        if (!target || target.startsWith('-')) throw new Error('--target requires a target triple');
        targets.push(target);
        break;
      }
      case '--host':
        host = true;
        break;
      case '--report-only':
        reportOnly = true;
        break;
      default:
        throw new Error(`unknown argument: ${args[i]}`);
    }
  }
  if (host && targets.length) throw new Error('choose either --host or --target');
  return { budgetBytes, reportOnly, targets: host ? [null] : targets.length ? targets : DEFAULT_TARGETS };
}

function buildRuntime(target) {
  const args = ['build', '--release', '--locked', '--package', RUNTIME_PACKAGE,
    '--message-format=json-render-diagnostics'];
  if (target) args.push('--target', target);

  const build = spawnSync('cargo', args, {
    encoding: 'utf8',
    timeout: 600_000,
    maxBuffer: 16 * 1024 * 1024,
  });
  if (build.error) throw build.error;
  if (build.status !== 0) {
    throw new Error(build.stderr.trim() || `Cargo exited with ${build.status ?? build.signal}`);
  }

  const libraries = [];
  for (const line of build.stdout.trim().split('\n')) {
    if (!line.startsWith('{')) continue;
    const message = JSON.parse(line);
    if (message.reason !== 'compiler-artifact' || message.target.name !== RUNTIME_TARGET ||
        !message.target.crate_types.includes('cdylib')) continue;
    libraries.push(...message.filenames.filter((path) => DYNAMIC_LIBRARY_EXTENSIONS.has(extname(path))));
  }
  if (libraries.length !== 1) {
    throw new Error(`expected one linked runtime library from Cargo, found ${libraries.length}`);
  }
  return libraries[0];
}

function formatBytes(bytes) {
  return `${bytes.toLocaleString('en-US')} bytes (${(bytes / 1_048_576).toFixed(2)} MiB)`;
}

function main(args) {
  if (args.includes('--help') || args.includes('-h')) {
    console.log(`Usage: node scripts/check-rust-size.mjs [--host | --target <triple>...] [--budget-bytes <bytes>] [--report-only]

Measures the linked ${RUNTIME_PACKAGE} release library.
Budget source: packages/cli/src/budgets.json.
--report-only warns on size overages and still fails on build or artifact errors.
Default targets: ${DEFAULT_TARGETS.join(', ')}`);
    return;
  }

  const options = parseArgs(args);
  const budgets = JSON.parse(readFileSync(new URL('../packages/cli/src/budgets.json', import.meta.url), 'utf8'));
  const budgetBytes = options.budgetBytes ?? budgets.rustCoreMaxBytesPerPlatform;
  if (!Number.isSafeInteger(budgetBytes) || budgetBytes <= 0) {
    throw new Error('rustCoreMaxBytesPerPlatform must be a positive integer');
  }

  for (const target of options.targets) {
    const label = target ?? 'host';
    try {
      const artifact = buildRuntime(target);
      const size = statSync(artifact).size;
      if (size <= 0) throw new Error(`linked runtime is empty: ${artifact}`);

      const passed = size <= budgetBytes;
      const summary = `${label}: ${formatBytes(size)} (budget: ${formatBytes(budgetBytes)})`;
      if (passed) {
        console.log(`✓ ${summary}`);
      } else if (options.reportOnly) {
        console.warn(`warning: linked Rust runtime exceeds the size target for ${summary}`);
      } else {
        console.error(`✗ ${summary}`);
        process.exitCode = 1;
      }
      console.log(`  ${artifact}`);
    } catch (error) {
      console.error(`✗ ${label}: ${error.message}`);
      process.exitCode = 1;
    }
  }
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(`error: ${error.message}`);
  process.exitCode = 1;
}
