# Angular component preview and Android device APIs

## Try an existing template

From the built workspace with the debug shell installed, run

```sh
node packages/cli/dist/cli.js dev --component
```

Open the printed local URL or run the two printed ADB commands. The Android
shell accepts the preview flag in debug builds only. Use a trusted dev server.
The default entry is [the counter fixture](../packages/testing/fixtures/hmr/counter.component.ts).
Tap once, change `Count:` to `Total:` and save. Expect `Total: 1` and
`Double: 2`. Tap again to get `Total: 2` and `Double: 4`.

For another screen, pass its Angular AOT config and the JavaScript entry
emitted by that config, with both paths relative to the workspace root.

```sh
node packages/cli/dist/cli.js dev --component tsconfig.aot.hmr.json packages/testing/fixtures/hmr/out/counter.component.js
```

Export one standalone component from the entry. The preview creates a fresh
injector for each generation. Entries with an exported bootstrap function
keep their manual bootstrap path. The preview restores writable signal fields
by name and JavaScript type. Computed signals recalculate. Objects retain their
references, so restart after changing state shapes or dependencies. The preview
does not supply the full application's router, providers or browser environment.

Start with a screen that uses interpolation, signals and clicks. Common
containers such as `section` become native views, headings and paragraphs
become text views, and `button` becomes an Android button. The input mapping
handles value, placeholder and disabled properties. Verify form events and
validation separately. HTML semantics, CSS layout, browser measurements and
third-party DOM widgets can differ. Keep domain services shared and isolate
platform-specific widgets behind Angular components.

## Profile screen compatibility check

Build the contract, core, common (with Angular ngc), web and CLI packages.
From the repository root run

```sh
node packages/cli/dist/cli.js dev --component tsconfig.aot.hmr.json packages/testing/fixtures/hmr/out/profile.component.js
```

The [profile screen](../packages/testing/fixtures/hmr/profile.component.ts)
uses standard Angular templates. Its exported `appConfig.providers` supplies
the title through DI. Type a first name into the reactive field, then a last
name into the `ngModel` field. The full name updates after each edit. Reset
clears only the required first name and disables the button again. Text input
and focus events are supported. Checkbox, select, IME composition and form
state restoration across edits need separate verification.

The Android renderer reads component CSS for simple element and class
selectors, including comma lists, and min/max width queries in pixels.
Android uses the available content width in dp. At 600 or below the fields
stack vertically. Above 600 they sit side by side. The native layout is
already flex-based. Supported declarations use the native style contract.
Complex selectors, full CSS shorthands, browser defaults and global theme
styles are outside this subset.

For a native build, import the standalone adapters from
`@angnative/common/template-adapters` in place of the corresponding DOM widget
modules. They cover basic Material containers, labels, fields and a PrimeNG-style
`p-button` with `label`, `disabled` and `onClick`. They do not implement the
original libraries' themes, overlays or full widget APIs. An application may
also supply `provideNativeAngular({ elementAdapters: { 'vendor-field': 'input' } })`
to map a known selector to a primitive. Angular still needs to recognize the
selector at compile time.

For an application with routing, register `provideNativeRouter(routes)` from
`@angnative/router/native` with the application's bootstrap providers. It
registers Angular Router and exposes a navigation controller through DI.
Use a normal `RouterOutlet`. The router regression test verifies navigation
with an injected guard in a simulated browser. The Android profile preview
exercises provider injection only.

## Android capabilities

Call permission prompts from an explicit user action. For example, in an
Angular click handler use

```ts
import { deviceCapabilities } from '@angnative/platform';

async function capture() {
  const api = deviceCapabilities();
  if (!api) return;
  const permission = await api.camera.requestPermission();
  if (!permission.success || !permission.granted) return;
  const photo = await api.camera.takePhoto();
  if (!photo.success) throw new Error(photo.errorCode);
  return photo.uri;
}
```

The system camera writes to app cache. Copy the content URI's data if it
must persist. The system camera controls when a video recording ends.
Use `biometric.isAvailable()` then `biometric.authenticate()` for an Android
strong biometric prompt. Android chooses the eligible biometric modality.
Use `location.requestPermission()` before a foreground fix or watch. Pass the
returned watch ID to `location.clearWatch()` during teardown. Fused location
requires Google Play services and can return approximate coordinates.

## Remote push

Register the Android application ID `com.angnative.app` in Firebase and put
the [Android configuration](https://firebase.google.com/docs/cloud-messaging/android/get-started)
in `platforms/android/app/google-services.json` before rebuilding. Without it,
registration returns `not_configured`. Local notifications work independently.

Subscribe early with `api.push.subscribe(listener)`, request notification
permission and call `api.push.register()` on opt-in. Send the token to your
own authenticated backend and handle `tokenReceived` rotations. Call the
returned unsubscribe function on teardown. Use `push.unregister()` on opt-out.
Treat intent data as untrusted. The pending event queue is in memory and
holds up to 32 events. Background notification payloads can be displayed by
Android, with data passed through the launch intent on tap.

## Verification

The Android 14 emulator exercised system photo capture, simulated fingerprint
authentication, a simulated location fix and watch, local notification display
and cancellation, synthetic notification opening and missing Firebase config.
Live FCM delivery, video capture and physical hardware remain unverified.

With the debug and instrumentation APKs installed, run the basic checks with

```sh
adb shell am instrument -w -e class com.angnative.app.DeviceApiTest,com.angnative.app.CapabilityRoundTripTest com.angnative.app.test/androidx.test.runner.AndroidJUnitRunner
```

Interactive probes skip by default. Add `-e deviceProbe camera` before the
runner to take and confirm a test photo. Other values are `biometric`,
`location`, `notification` and `denied` (camera permission revoked). Enable
the corresponding permissions first and supply changing coordinates for the
watch test. The camera test deletes the image after verifying it.
