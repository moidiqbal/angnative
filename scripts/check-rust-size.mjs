#!/usr/bin/env node
/**
 * check-rust-size.mjs — Rust core size budget gate (Task R8 / identity D-8).
 *
 * Measures the release library artifact size of
 *   angnative-host-core + angnative-host-layout + angnative-host-view +
 *   angnative-host-engine
 * per target platform and enforces the 1 MB budget.
 *
 * Exits 0 if all measured artifacts are within budget; exits 1 if any exceed
 * the budget or if a target fails to build.
 *
 * Usage:
 *   node scripts/check-rust-size.mjs [--budget-bytes <bytes>] [--target <triple>...] [--host]
 *
 * Default budget: rustCoreMaxBytesPerPlatform from
 * packages/cli/src/budgets.json (no hardcoded 1 MB default).
 * Default targets: the crates in the AngNative workspace release profile.
 * `--host` measures the host target without a --target flag.
 */

import { execSync } from 'child_process';
import { existsSync, statSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';

const BUDGETS_PATH = join(process.cwd(), 'packages', 'cli', 'src', 'budgets.json');

function loadDefaultBudgetBytes() {
  try {
    const budgets = JSON.parse(readFileSync(BUDGETS_PATH, 'utf8'));
    const value = budgets.rustCoreMaxBytesPerPlatform;
    if (!Number.isFinite(value) || value <= 0) {
      throw new Error(`invalid rustCoreMaxBytesPerPlatform in ${BUDGETS_PATH}`);
    }
    return value;
  } catch (err) {
    throw new Error(`cannot read size budget from ${BUDGETS_PATH}: ${err.message}`);
  }
}

// The Rust host crates that contribute to the 1 MB budget (identity D-8).
const HOST_CRATES = [
  'angnative-host-core',
  'angnative-host-layout',
  'angnative-host-view',
  'angnative-host-engine',
];

// Default target triples for cross-platform size measurement.
// Platform shells build these crates as static libs / cdylibs.
const DEFAULT_TARGETS = [
  'x86_64-unknown-linux-gnu',   // Linux desktop
  'aarch64-apple-darwin',       // macOS Apple Silicon
  'x86_64-apple-darwin',        // macOS Intel
  'aarch64-apple-ios',          // iOS
  'aarch64-linux-android',      // Android 64-bit
  'armv7-linux-androideabi',    // Android 32-bit
  'x86_64-pc-windows-msvc',     // Windows
];

function parseArgs() {
  const args = process.argv.slice(2);
  let budgetBytes = loadDefaultBudgetBytes();
  const targets = [];
  let hostOnly = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--budget-bytes' || args[i] === '-b') {
      budgetBytes = Number(args[++i]);
      if (!Number.isFinite(budgetBytes) || budgetBytes <= 0) {
        console.error(`error: invalid budget-bytes: ${args[i]}`);
        process.exit(1);
      }
    } else if (args[i] === '--target' || args[i] === '-t') {
      targets.push(args[++i]);
    } else if (args[i] === '--host') {
      hostOnly = true;
    } else if (args[i] === '--help' || args[i] === '-h') {
      console.log(`
Usage: node scripts/check-rust-size.mjs [options]

Options:
  --budget-bytes, -b <bytes>  Size budget in bytes (default: rustCoreMaxBytesPerPlatform
                              from packages/cli/src/budgets.json)
  --target, -t <triple>       Target triple to measure (repeatable)
  --host                      Measure the host target (no --target flag)
  --help, -h                  Show this help

Default targets: ${DEFAULT_TARGETS.join(', ')}
`);
      process.exit(0);
    } else {
      console.error(`error: unknown argument: ${args[i]}`);
      process.exit(1);
    }
  }

  return { budgetBytes, targets: hostOnly ? [null] : targets.length ? targets : DEFAULT_TARGETS };
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1_048_576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1_048_576).toFixed(2)} MB`;
}

function cargoTargetDir() {
  // Respect CARGO_TARGET_DIR if set, otherwise default to target/
  return process.env.CARGO_TARGET_DIR || join(process.cwd(), 'target');
}

// Extensions a host crate can produce. Cargo normalizes hyphens to
// underscores in artifact file names (e.g. angnative-host-core →
// libangnative_host_core.rlib), and rlib is what library-only crates emit.
const ARTIFACT_EXTENSIONS = ['.rlib', '.so', '.dylib', '.dll', '.a'];

// Artifacts can land in target/<triple>/release/ or, on some nightly
// toolchains, in target/release/build/<crate>/<hash>/out/. Search a bounded
// subtree instead of assuming a single flat directory.
function findArtifact(targetDir, target, crateName) {
  const name = crateName.replace(/-/g, '_');
  const releaseDir = target
    ? join(targetDir, target, 'release')
    : join(targetDir, 'release');
  if (!existsSync(releaseDir)) return null;

  // Cargo appends a metadata hash to artifact names on some toolchains:
  // libangnative_host_core-1a0f788665e9b207.rlib
  const extPattern = ARTIFACT_EXTENSIONS.map((e) => e.replace('.', '\\.')).join('|');
  const matcher = new RegExp(`^(lib)?${name}(-[0-9a-f]+)?(${extPattern})$`);

  const queue = [{ dir: releaseDir, depth: 0 }];
  const seen = new Set();
  const matches = [];
  while (queue.length) {
    const { dir, depth } = queue.shift();
    if (seen.has(dir)) continue;
    seen.add(dir);

    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (entry.isFile() && matcher.test(entry.name)) {
        matches.push(join(dir, entry.name));
      }
    }
    if (depth < 5) {
      for (const entry of entries) {
        if (entry.isDirectory()) queue.push({ dir: join(dir, entry.name), depth: depth + 1 });
      }
    }
  }

  if (!matches.length) return null;
  // Prefer the most recently produced artifact (BFS order is not meaningful).
  matches.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  return matches[0];
}

// An rlib can contain LLVM IR that will be optimized at the final link.
// Cargo's strip setting alone cannot turn that archive into a native binary.
function bitcodeBytesInArchive(artifactPath) {
  if (!artifactPath.endsWith('.rlib') && !artifactPath.endsWith('.a')) return 0;
  const artifact = readFileSync(artifactPath);
  if (artifact.toString('ascii', 0, 8) !== '!<arch>\n') return 0;

  let bitcodeBytes = 0;
  for (let offset = 8; offset + 60 <= artifact.length;) {
    const name = artifact.toString('ascii', offset, offset + 16).trim();
    const size = Number(artifact.toString('ascii', offset + 48, offset + 58).trim());
    const start = offset + 60;
    const end = start + size;
    if (!Number.isSafeInteger(size) || size < 0 || end > artifact.length) break;

    // BSD archives can include an extended member name before the contents.
    const nameBytes = name.startsWith('#1/') ? Number(name.slice(3)) : 0;
    const payload = start + nameBytes;
    if (Number.isSafeInteger(nameBytes) && nameBytes >= 0 && payload + 4 <= end) {
      const magic = artifact.readUInt32LE(payload);
      if (magic === 0xdec04342 || magic === 0x0b17c0de) bitcodeBytes += end - payload;
    }
    offset = end + (size % 2);
  }
  return bitcodeBytes;
}

async function main() {
  const { budgetBytes, targets } = parseArgs();
  const targetDir = cargoTargetDir();

  console.log('AngNative Rust core size budget gate (Task R8 / identity D-8)');
  console.log(`Budget: ${formatBytes(budgetBytes)} per platform`);
  console.log(`Targets: ${targets.map((target) => target || 'host').join(', ')}`);
  console.log(`Target dir: ${targetDir}`);
  console.log('');

  // Ensure the release profile is configured for LTO + strip.
  // We check the workspace Cargo.toml for strip = true.
  const cargoTomlPath = join(process.cwd(), 'Cargo.toml');
  const cargoToml = await import('fs').then((f) => f.readFileSync(cargoTomlPath, 'utf8'));
  if (!cargoToml.includes('strip = true')) {
    console.warn(
      'warning: Cargo.toml release profile does not set strip = true; ' +
        'measured sizes may include debug symbols.',
    );
  }

  let allPassed = true;
  const results = [];

  for (const target of targets) {
    console.log(`\n=== Target: ${target || 'host'} ===`);

    // Build each host crate for the target.
    for (const crate of HOST_CRATES) {
      try {
        execSync(
          `cargo build --release ${target ? `--target ${target} ` : ''}--package ${crate}`,
          {
            stdio: ['pipe', 'pipe', 'pipe'],
            cwd: process.cwd(),
            timeout: 600_000, // 10 minutes per crate
          },
        );
      } catch (err) {
        console.error(`  ✗ ${crate}: build failed`);
        console.error(`    ${err.message}`);
        allPassed = false;
        results.push({ target, crate, status: 'build_failed' });
        continue;
      }

      const artifactPath = findArtifact(targetDir, target, crate);
      if (!artifactPath) {
        console.error(`  ✗ ${crate}: artifact not found after build`);
        allPassed = false;
        results.push({ target, crate, status: 'artifact_not_found' });
        continue;
      }

      const size = statSync(artifactPath).size;
      const passed = size <= budgetBytes;
      const bitcodeBytes = bitcodeBytesInArchive(artifactPath);

      if (!passed) {
        allPassed = false;
      }

      console.log(
        `  ${passed ? '✓' : '✗'} ${crate}: ${formatBytes(size)} ` +
          `(budget: ${formatBytes(budgetBytes)})`,
      );
      console.log(`    artifact: ${artifactPath}`);
      if (bitcodeBytes > 0) {
        console.log(`    LLVM bitcode: ${formatBytes(bitcodeBytes)} before final linking`);
      }

      results.push({ target, crate, size, budgetBytes, passed });
    }
  }

  // Summary.
  console.log('\n=== Summary ===');
  const passed = results.filter((r) => r.passed);
  const failed = results.filter((r) => r.status === 'build_failed' || r.status === 'artifact_not_found' || (r.passed === false && r.size !== undefined));

  console.log(`Total artifacts measured: ${results.filter((r) => r.size !== undefined).length}`);
  console.log(`Within budget: ${passed.length}`);
  console.log(`Over budget or failed: ${failed.length}`);

  if (failed.length > 0) {
    console.log('\nFailures:');
    for (const r of failed) {
      if (r.size !== undefined) {
        console.log(`  ✗ ${r.target || 'host'}/${r.crate}: ${formatBytes(r.size)} (budget: ${formatBytes(budgetBytes)})`);
      } else {
        console.log(`  ✗ ${r.target || 'host'}/${r.crate}: ${r.status}`);
      }
    }
  }

  if (!allPassed) {
    console.log(`\n❌ SIZE BUDGET EXCEEDED — Rust core exceeds ${formatBytes(budgetBytes)} on at least one target.`);
    console.log('   This is a finding, not a reason to move the goalpost (identity D-8).');
    process.exit(1);
  } else {
    console.log(`\n✅ SIZE BUDGET MET — Rust core is within ${formatBytes(budgetBytes)} on every measured target.`);
    process.exit(0);
  }
}

main().catch((err) => {
  console.error(`fatal: ${err.message}`);
  process.exit(1);
});
