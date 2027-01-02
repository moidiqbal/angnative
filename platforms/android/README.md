# AngNative Android Shell · v0.30.0

Android platform shell for AngNative. Renders native `android.view.View`
hierarchy via JNI bridge to the Rust host (`angnative-host-ffi` C ABI).

## Project Structure

```
platforms/android/
├── build.gradle.kts              # Root Gradle build
├── settings.gradle.kts           # Settings
├── gradle.properties             # Gradle properties
├── local.properties              # SDK/NDK paths (create locally)
├── gradle/wrapper/               # Gradle wrapper
├── app/                          # Android app module
│   ├── build.gradle.kts
│   ├── src/main/
│   │   ├── AndroidManifest.xml
│   │   ├── java/com/angnative/app/
│   │   │   ├── MainActivity.kt      # Entry point
│   │   │   ├── AngNativeView.kt     # Custom ViewGroup
│   │   │   ├── JniBridge.kt         # JNI → Rust FFI bridge
│   │   │   └── AngNativeApp.kt      # Bootstrap
│   │   ├── cpp/
│   │   │   ├── CMakeLists.txt       # CMake build
│   │   │   └── jni_bridge.cpp       # JNI C++ wrapper
│   │   └── res/
│   │       ├── values/
│   │       │   ├── strings.xml
│   │       │   ├── styles.xml
│   │       │   └── colors.xml
│   │       └── drawable/
│   └── proguard-rules.pro
```

## Element → Android View Mapping

| AngNative Element | Android View |
|-------------------|--------------|
| `na-view` | `ViewGroup` |
| `na-text` | `TextView` |
| `na-image` | `ImageView` |
| `na-scroll-view` | `ScrollView` / `NestedScrollView` |
| `na-list` | `RecyclerView` (recycled) |
| `na-text-input` | `EditText` |
| `na-pressable` | `View` + touch listener |
| `na-switch` | `Switch` |
| `na-activity-indicator` | `ProgressBar` |
| `na-slot` | `ViewGroup` container |

## Build

Use the Android SDK, the NDK (27.2.12479018) and the Rust Android targets. Set
`sdk.dir` in the local `platforms/android/local.properties` file or
`ANDROID_HOME`. Build the workspace packages and AOT assets using the
[repository instructions](../../README.md).

Two toolchain profiles are kept under `profiles/`:

- `latest` (the active files in `platforms/android`): AGP 9.5.2, Gradle 9.9.2,
  Kotlin built into AGP, JDK 25, compile SDK 36, build tools 37.0.0.
- `legacy`: AGP 8.2.0, Gradle 8.2, Kotlin 1.9.20, JDK 17, compile SDK 34,
  build tools 34.0.0.

The build script selects a profile, copies its Gradle files into the live
project and runs `assembleDebug`:

```powershell
pwsh -File scripts/build-android-stack.ps1 -Stack latest
pwsh -File scripts/build-android-stack.ps1 -Stack legacy -Jdk C:\path\to\jdk17
```

Pass `-Jdk` or set `ANGNATIVE_JAVA_HOME` when the required JDK is not at the
script's default location. The Gradle wrapper downloads the selected Gradle
distribution on first use. After testing `legacy`, rerun the `latest` profile
to restore the active files before producing release artifacts. From
`platforms/android` you can also install the debug shell directly:

```powershell
.\gradlew.bat :app:installDebug
```

On Unix, use `scripts/build-android-native.sh` and `./gradlew`.
The app supports API 24 and above and targets API 34.

### Release builds

Run `./gradlew.bat assembleDebug assembleDebugAndroidTest assembleRelease` (or
`./gradlew` on Unix) from `platforms/android` after regenerating the native
libraries and packaged bundles and selecting the `latest` profile. The default
release output is `app/build/outputs/apk/release/app-release-unsigned.apk`.
Both toolchain profiles leave release signing to the distributor. Sign the APK
with the intended distribution key and verify the signature before
installation. The v0.30.0 release artifact has versionCode 3000, versionName
0.30.0, and packages `assets/angnative-bundle.js` and
`assets/market-pulse-bundle.js`. The packaged federation example
(`assets/federation.js`) is available only in debug builds. For emulator
development, use `:app:installDebug` and the matching debug test APK; a
debug-signed APK is not a production release artifact.

## Component preview

From the repository root, run the following command, then use the two ADB
commands printed by the CLI to connect the debug shell.

```sh
node packages/cli/dist/cli.js dev --component tsconfig.aot.hmr.json packages/testing/fixtures/hmr/out/profile.component.js
```

Enter both names, tap Reset and check that only the required first name
clears. Widen the available content area beyond 600 dp to see the fields
move side by side.

## Device support

On the Android 14 x86_64 emulator (`AngNative34`), v0.30.0 instrumentation ran
25 tests: 18 passed and 7 skipped. `FederationTest` passed; skips were
`LiveHmrTest.drawsEachReplacement` without an explicit HMR endpoint and the
endpoint-dependent `DeviceApiTest` cases `biometricPrompt`,
`deniedCameraDoesNotInventACapture`, `localNotification`, `locationFix`,
`locationWatch` and `takePhoto`. Market Pulse was captured in English and
Arabic RTL, and the unsigned release artifact was built and verified. Live HMR
reload worked on the emulator but missed the 1 s latency budget on the 2 January
rerun (979–1103 ms save-to-draw-log); see
[Android HMR evidence](../../docs/evidence/HMR-ANDROID-20261230.md). The Android
14 emulator earlier exercised native text edits, responsive layouts, photo
capture, simulated biometric authentication, foreground location, local
notifications and synthetic push taps. Physical phone testing, video capture
and live Firebase delivery remain unverified for v0.30.0.

See the [device API guide](../../docs/ANDROID-COMPONENT-PREVIEW.md) for
permissions, instrumentation tests and Firebase configuration. Keep
`app/google-services.json` local.

## JNI bridge

CMake links the Android JNI wrapper with the Rust runtime bridge. The
Kotlin shell forwards native events to Angular and applies the resulting
view mutations and layout frames on the UI thread.
