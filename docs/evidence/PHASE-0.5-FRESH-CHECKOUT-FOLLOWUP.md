# Phase 0.5 follow-up — fresh-checkout fixes on pnpm 11 (2026-11-28)

Scope: release-engineering fixes only. No iOS/Mac files touched (Ammar's scope).
Worktree: `feat/phase-0.6.1-component-harness` (isolated from `master`).

## Environment (observed)

```
node --version                 v24.13.1
pnpm --version                 11.18.0
Angular                        22.3.0
TypeScript                     6.0.3 (plus typescript7 alias 7.0.2)
cargo --version                1.102.0-nightly (auto-installed nightly-2026-11-14)
```

The v0.4.0 evidence (`docs/evidence/RELEASE-0.4.0-FRESH-CHECKOUT.md`) was
recorded with an earlier toolchain. Two gates that passed there fail on a
genuinely fresh checkout with current pnpm unless fixed.

## Issue 1 — `pnpm install --frozen-lockfile` exits 1

Observed on a clean worktree:

```
Scope: all 10 workspace projects
Lockfile is up to date, resolution step is skipped
Packages: +108
...
[ERR_PNPM_IGNORED_BUILDS] Ignored build scripts: esbuild@0.28.2
Run "pnpm approve-builds" to pick which dependencies should be allowed to run scripts.
Exit code: 1
```

Cause: `pnpm-workspace.yaml` contained the unfilled placeholder:

```yaml
allowBuilds:
  esbuild: set this to true or false
```

Fix: `esbuild: true` with a comment explaining that its postinstall selects
the platform binary (needed by AOT/bundle scripts). This is a policy change,
not a dependency change — `pnpm-lock.yaml` is untouched.

Verified after fix:

```
$ pnpm install --frozen-lockfile
.../esbuild@0.28.2/node_modules/esbuild postinstall$ node install.js
.../esbuild@0.28.2/node_modules/esbuild postinstall: Done
Done in 470ms using pnpm v11.18.0
Exit code: 0
```

## Issue 2 — `pnpm run build:packages` is order-dependent

Original script: `pnpm -r --filter "!@angnative/native-ui-core" build`.
Starting from `rm -rf packages/*/dist && rm -f packages/*/tsconfig.tsbuildinfo`,
the command failed three consecutive times with missing declaration files:

1. `packages/core`: `Cannot find module '@angnative/contract/elements'` /
   `'@angnative/contract/style'` / `'@angnative/contract/protocol'`.
2. `packages/testing`: `Cannot find module '@angnative/platform'` /
   `'@angnative/platform/testing'` / `'@angnative/common'`.
3. `packages/testing`: `Cannot find module '@angnative/common'`.

A fourth run succeeded only because earlier partial runs had emitted enough
`dist/*.d.ts` files. `pnpm exec pwd` under `-r --sort` showed alphabetical
order (`cli, common, contract, core, platform, testing, web`), not the
dependency order the packages' `dependencies` require. Adding
`--workspace-concurrency=1` alone still put `common` (ngc, needs `core`) before
`core`; `--sort` did not change the order in pnpm 11.18.0.

Fix (deterministic explicit chain in root `package.json`):

```
contract → core → common → platform → testing → web → cli
```

Verified from a clean `packages/*/dist` state:

```
$ rm -rf packages/*/dist && rm -f packages/*/tsconfig.tsbuildinfo
$ pnpm run build:packages
$ pnpm --filter @angnative/contract build && pnpm --filter @angnative/core build && \
  pnpm --filter @angnative/common build && pnpm --filter @angnative/platform build && \
  pnpm --filter @angnative/testing build && pnpm --filter @angnative/web build && \
  pnpm --filter @angnative/cli build
[angnative library ngc] partial compilation complete (Ivy metadata verified).
EXIT=0
```

## Regression gate

```
$ pnpm test
 Test Files  22 passed (22)
      Tests  287 passed (287)
EXIT=0
```

## Not verified here

- iOS/Mac build, simulator and device runs (owner: Ammar; excluded by scope).
- A real GitHub Actions runner (local replay only).
- Android device/emulator runs — unchanged, not repeated.
- Whether older pnpm versions had the same ordering behaviour; the fix is
  version-independent because it no longer relies on recursive sorting.
