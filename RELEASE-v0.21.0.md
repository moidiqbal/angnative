# AngNative v0.21.0

## Angular screen reuse and Android device APIs

The new component preview runs a standalone Angular screen in a browser
or on Android. The [profile example](packages/testing/fixtures/hmr/profile.component.ts)
uses Angular reactive forms, `ngModel`, injected configuration, component
CSS and a mix of Material and PrimeNG selectors.

```sh
node packages/cli/dist/cli.js dev --component tsconfig.aot.hmr.json packages/testing/fixtures/hmr/out/profile.component.js
```

Start from a built workspace. Follow the [Android setup and test guide](docs/ANDROID-COMPONENT-PREVIEW.md)
to connect a debug shell or configure Firebase.

## Changes

- Component HMR preserves compatible writable signals and refreshes computed
  values. Versioned bundles and event replay support reconnecting clients.
- Android text fields send input, change and focus events to Angular. Programmatic
  writes avoid duplicate input events.
- Common HTML tags map to native controls. Simple class and tag rules, flex
  properties and min/max width queries support responsive layouts.
- Import standalone adapters from `@angnative/common/template-adapters` for
  supported Material containers, labels and control attributes or a PrimeNG-style
  button. Custom selector mappings are available through `elementAdapters`.
- `provideNativeRouter` registers Angular routes and navigation providers.
  It now returns environment providers. Pass it directly in the providers array.
- Android exposes camera capture, strong biometric authentication, foreground
  location fixes and watches, local notifications and Firebase Messaging through
  `deviceCapabilities()` in `@angnative/platform`.
- Rust view cleanup handles detach followed by deletion and keeps pending
  device requests available after a reload.

- Package builds now include the router. CSS and GSAP subpaths point to the
  compiled modules, and Nx and schematics expose their package entry points.

## Verification and limits

Browser and Android emulator checks covered component edits and form updates.
Android 14 emulator checks also covered responsive layout, photo capture,
simulated biometrics and location, local notifications and synthetic push taps.
Router navigation with an injected guard was tested in a simulated browser.

Physical phone validation, video capture and live Firebase delivery remain
unverified. Remote push requires a matching Firebase Android configuration.
The adapters cover selected APIs. Complex CSS, full widget libraries and
restoring form state across edits remain outside this release's coverage.
