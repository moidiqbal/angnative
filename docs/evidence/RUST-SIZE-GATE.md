# Linked Rust runtime size — Linux x86-64

**Toolchain:** Rust `nightly-2026-11-14`, Cargo release profile, Fedora 46.

```bash
cargo build --locked --release -p angnative-runtime-bridge
file target/release/libangnative_runtime_bridge.so
wc -c target/release/libangnative_runtime_bridge.so
```

| Build | Artifact | Size |
| --- | --- | ---: |
| v0.19.0 tag (`34599d4`) | Stripped `libangnative_runtime_bridge.so` | 2,085,496 bytes |
| CI fix (`94356a1`) | Stripped `libangnative_runtime_bridge.so` | 2,085,384 bytes |

Both linked builds exceed the 1,048,576-byte target. The earlier 6.71 MiB
`angnative-host-engine.rlib` result included 6.19 MiB of LLVM bitcode and came
from a different stage of compilation.

CI uses `--host --report-only` to track size against the 1 MiB target. The
strict command remains available for runtime size optimization work.

The result represents the Linux runtime library. Platform packages also ship
platform-specific code and assets. The Linux CI job covers its host target.
