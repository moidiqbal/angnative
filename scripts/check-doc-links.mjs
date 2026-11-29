#!/usr/bin/env node
/**
 * check-doc-links.mjs — offline link checker for the curated docs portal.
 *
 * Validates local targets in README.md, STATUS.md, the generated portal HTML
 * and its manifest. External URLs, anchors, mailto/data/tel are skipped: this
 * checks existence, not whether a historical claim is still current.
 */

import { existsSync, readFileSync } from 'fs';
import { dirname, isAbsolute, join, resolve } from 'path';

const ROOT = process.cwd();
const SOURCES = ['README.md', 'STATUS.md', 'docs/portal/index.html', 'docs/portal/manifest.json'];
const SKIP = /^(https?:|mailto:|tel:|data:|#)/i;

export function extractTargets(text) {
  const out = [];
  for (const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    out.push(match[1].trim().split(/\s+/)[0]);
  }
  for (const match of text.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    out.push(match[1]);
  }
  // dist/ holds generated, gitignored artifacts; absence in a fresh checkout
  // is expected and is not a broken documentation link.
  return out.filter((target) => target && !SKIP.test(target) && !/^dist\//.test(target));
}

const problems = [];

for (const source of SOURCES) {
  const full = join(ROOT, source);
  if (!existsSync(full)) {
    problems.push(`${source}: source file missing (run \`pnpm docs:portal\` first)`);
    continue;
  }
  const text = readFileSync(full, 'utf8');
  let targets;
  let baseDir = dirname(full);
  if (source.endsWith('.json')) {
    const manifest = JSON.parse(text);
    targets = (manifest.entries || []).map((entry) => entry.path).filter(Boolean);
    // Manifest paths are repo-relative by generator contract.
    baseDir = ROOT;
  } else {
    targets = extractTargets(text);
  }
  for (const target of targets) {
    const cleaned = target.split('#')[0];
    if (!cleaned) continue;
    const resolved = isAbsolute(cleaned) ? cleaned : resolve(baseDir, cleaned);
    if (!existsSync(resolved)) {
      problems.push(`${source}: missing local target ${target}`);
    }
  }
}

if (problems.length > 0) {
  console.error(`[doc-links] ${problems.length} broken local link(s):`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}

console.log(`[doc-links] checked ${SOURCES.length} sources — all local targets exist`);
