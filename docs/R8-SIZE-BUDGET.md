# R8 — Rust runtime size budget

The CI `size` job measures Cargo's stripped, LTO-linked
`angnative-runtime-bridge` dynamic library. This library includes the host,
layout, native view code, and embedded QuickJS runtime. It exposes the same
runtime ABI that the platform shells use. The check reads its limit from
`rustCoreMaxBytesPerPlatform` in `packages/cli/src/budgets.json`. CI reports
overages against the 1 MiB optimization target and continues to the web and JS
size gates. A failed runtime build or missing artifact still fails the job.

The former check measured pre-link `.rlib` files. For example, the Linux
`angnative-host-engine` archive measured 6.71 MiB and contained 6.19 MiB of
LLVM bitcode. Link-time optimization can transform or discard that data before
shipping. Cargo reports the actual linked library path to the size check.

## Run the check

```bash
node scripts/check-rust-size.mjs --host
node scripts/check-rust-size.mjs --host --report-only
node scripts/check-rust-size.mjs --target aarch64-linux-android
node scripts/check-rust-size.mjs --host --budget-bytes 1048576
```

An explicit target needs its Rust target and native linker installed. The
Linux CI job checks its host target. Apple, Windows, and Android size results
require builds on runners with the matching toolchains. The default check
exits 1 on a build failure or if the linked library exceeds the configured
limit. `--report-only` changes a size overage to a warning.

See [the Linux measurement](evidence/RUST-SIZE-GATE.md) for the artifact,
toolchain, and byte counts.
