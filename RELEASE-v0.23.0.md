# AngNative v0.23.0 — Microfrontends

The new [federation package](packages/federation/README.md) lets a shell
activate independently built Angular screens. The demo switches between
Finance and Inventory using a shared Angular runtime and scoped providers.

## Browser

- Load versioned ES modules through a signed manifest and check each bundle's
  SHA-256 digest before execution.
- Update a remote independently of the host, roll back within a running session,
  and reuse previously verified cached modules during a network outage.
- Connect an existing Native Federation runtime or Webpack 5 container.
  These adapters rely on the host's trust configuration.

## Mobile

Android loads modules packaged with the application. The demo is opt-in
in debug builds. Mobile module changes require rebuilding the app.


The Swift loader is source-only and has not been tested on iOS.

## Verification

The implementation passed 538 automated tests, including eight federation
tests. Browser checks covered lazy loading, an independent update, rollback,
tamper rejection, offline recovery and Native Federation. A Webpack 5
container shared Angular with the host in a separate interop test.
Android checks used an x86_64 emulator and ARM64 translation. Physical
phone testing remains open.

After building the workspace, run `pnpm run build:federation`. See the
[setup guide](packages/federation/README.md) for signing keys and demo commands.
Use only trusted modules. A separate injector does not sandbox JavaScript.
