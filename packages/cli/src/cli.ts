#!/usr/bin/env node
/**
 * cli.ts — AngNative CLI binary entry point.
 * Compiled to dist/cli.js and registered as the `angnative` bin.
 */

import { main } from './commands.js';

// Let stdout drain before exiting, especially for large JSON scan reports.
main(process.argv).then((code) => { process.exitCode = code; }).catch((err) => {
  console.error('fatal:', err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
