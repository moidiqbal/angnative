#!/usr/bin/env node
// Keep the repository script and the packaged CLI on one scanner implementation.
import { pathToFileURL } from 'node:url';
import { main } from '../../packages/cli/src/scan.mjs';

export * from '../../packages/cli/src/scan.mjs';

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2), 'node scripts/compat/scan.mjs');
}
